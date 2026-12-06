// ─────────────────────────────────────────────────────────────────────────────────────
// R10 — Smoke Suite «اتصال duel-service به lifecycle» (نقشهٔ لانچ پایدار §۱۰ فاز P0 — آیتم R10)
// ۶ مسیر اثبات‌پذیر با agent-browser headless + JSON گزارش + اسکرین‌شات:
//   ① /api/health — چک چهارم duel-service pass + ok:true (R10-ب)
//   ② هندشیک موتور duel-service روی :3003 — بستهٔ open «0{» (پروب درست — socket.io path:'/' همهٔ HTTP را می‌گیرد)
//   ③ مرورگر — باز کردن دوئل با سرویس بالا: StatusDot «متصل» بدون بنر خطا (R10 lifecycle زنده)
//   ④ مرورگر — کشتن سرویس: پیام UX تمیز «سرویس دوئل آنلاین در دسترس نیست» (R10-ج — مرگ ساکت بلند می‌شود)
//   ⑤ مرورگر — راه‌اندازی دوباره سرویس با دیمن: بازگشت خودکار به «متصل» (اتصال خودکار)
//   ⑥ /api/health پسا-بازیابی — ok:true (پروب LOUD به سبز برگشت)
//
// حالت اجرا: کاربر مهمان — صفر نوشتن سروری · صفر تغییر db (db بایت‌به‌بیت پیشا=پسا).
// گزارش: docs/qa/r10-smoke-report-<date>.json + اسکرین‌شات docs/qa/r10-smoke-*.png
// اجرا: bun scripts/r10-smoke-suite.mjs   (پیش‌نیاز: dev server روی :3000 + agent-browser)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execFileSync, execSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

// BASE = ورودی gateway (Caddy :81) — عین شکل تولید: io("/?XTransformPort=3003") فقط از مسیر
// gateway به :3003 می‌رسد؛ localhost:3000 مستقیم به Next می‌رود و gateway را دور می‌زند
// (یافتهٔ ثبت‌شدهٔ R10 — اثبات: هندشیک روی :81 = بستهٔ open؛ روی :3000 = HTML صفحهٔ Next).
const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:81";
const DUEL_PROBE = "http://127.0.0.1:3003/?EIO=4&transport=polling";
const DUEL_GATEWAY_HANDSHAKE = `${BASE}/?XTransformPort=3003&EIO=4&transport=polling`; // اثبات مسیر gateway
const SESSION = "r10";
const DATE = new Date().toISOString().slice(0, 10);
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r10-smoke-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const V1_TITLE = "ویژن وان";
const SERVICE_DOWN_MSG = "سرویس دوئل آنلاین در دسترس نیست";

const steps = [];
const incidents = [];

function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r10-smoke-${name}.png`);
  try {
    ab(["screenshot", file]);
    return file;
  } catch {
    return null;
  }
}

function collectErrors() {
  try {
    const out = ab(["errors", "--json"], { timeout: 15000 });
    const parsed = JSON.parse(out);
    const list = Array.isArray(parsed) ? parsed : (parsed.errors ?? parsed.raw ?? []);
    return list.map((e) => (typeof e === "string" ? e : JSON.stringify(e)));
  } catch {
    return [];
  }
}

async function step(id, title, fn) {
  const rec = { id, title, ok: false, evidence: {}, screenshots: [], consoleErrors: [] };
  const t0 = Date.now();
  try {
    rec.evidence = (await fn(rec)) ?? {};
    rec.ok = true;
  } catch (e) {
    rec.error = String(e?.message ?? e).slice(0, 500);
    rec.evidence.assert = rec.evidence.assert ?? "FAILED";
  }
  rec.ms = Date.now() - t0;
  rec.consoleErrors = collectErrors();
  steps.push(rec);
  console.log(`${rec.ok ? "PASS" : "FAIL"} · ${id} · ${title} · ${rec.ms}ms`);
  return rec;
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function evalJs(expr, { timeout = 20000 } = {}) {
  const out = ab(["eval", expr], { timeout });
  try {
    const parsed = JSON.parse(out);
    return parsed.result !== undefined ? parsed.result : (parsed.value ?? parsed);
  } catch {
    return out;
  }
}

function curlText(url, timeoutSec = 8) {
  try {
    return execSync(`curl -s -m ${timeoutSec} ${JSON.stringify(url)}`, { timeout: (timeoutSec + 4) * 1000 })
      .toString();
  } catch {
    return "";
  }
}

function duelAlive() {
  return curlText(DUEL_PROBE, 3).trimStart().startsWith("0{");
}

function ensureServer() {
  let code = "000";
  try {
    code = execSync(
      `curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 6`,
      { timeout: 10000 },
    ).toString().trim();
  } catch {
    /* unhealthy */
  }
  if (code === "200") return;
  incidents.push({ at: new Date().toISOString(), action: "revive-server.sh" });
  console.log("  ⚠ server unhealthy — revive-server.sh");
  execSync("bash scripts/revive-server.sh", { timeout: 180000, stdio: "inherit" });
}

function startDuelDaemon() {
  incidents.push({ at: new Date().toISOString(), action: "start duel via dev-server-daemon.mjs" });
  execSync("DAEMON_LOG=/tmp/duel-dev.log bun scripts/dev-server-daemon.mjs bun run dev:duel", {
    cwd: process.cwd(),
    timeout: 60000,
    stdio: "pipe",
  });
  // تا ۲۰ ثانیه صبر برای هندشیک
  for (let i = 0; i < 20; i++) {
    if (duelAlive()) return true;
    execSync("sleep 1");
  }
  return false;
}

function killDuel() {
  incidents.push({ at: new Date().toISOString(), action: "kill duel service (pkill duel-service)" });
  try {
    execSync('pkill -f "duel-service" 2>/dev/null; pkill -f "bun --hot index.ts" 2>/dev/null; true');
  } catch {
    /* ناپایداری pkill عادی است */
  }
  for (let i = 0; i < 10; i++) {
    if (!duelAlive()) return true;
    execSync("sleep 1");
  }
  return !duelAlive();
}

async function openApp(waitMs = 2500) {
  ensureServer();
  ab(["open", BASE]);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", String(waitMs)]);
}

function clickButtonByText(label) {
  const found = evalJs(
    `(() => { const bs = [...document.querySelectorAll('button')]; const exact = bs.find(b => b.innerText.trim() === ${JSON.stringify(label)}); const inc = bs.find(b => b.innerText.includes(${JSON.stringify(label)})); const t = exact ?? inc; if (!t) return null; t.click(); return t.innerText.trim().slice(0, 40); })()`,
  );
  if (found === null || found === undefined) throw new Error(`دکمهٔ «${label}» یافت نشد`);
  return found;
}

/** باز کردن دیالوگ دوئل: قفسه → کتاب → بازی‌ها → کارت دوئل */
async function openDuelDialog() {
  await openApp(3000);
  evalJs(`(() => { localStorage.setItem('visionone:active-book', 'vision-one'); return 'set'; })()`);
  await openApp(2500);
  // تضمین موبایل‌نما (nav پایین) — هم‌راستا با قرارداد ۳۹۰px پروژه
  ab(["set", "viewport", "390", "844"]);
  ab(["wait", "800"]);
  const nav = evalJs(
    `(() => { const nav = document.querySelector('nav[aria-label="ناوبری پایین"]'); if (!nav) return null; const games = [...nav.querySelectorAll('button')].find(b => b.innerText.includes('بازی‌ها')); if (!games) return null; games.click(); return 'games-clicked'; })()`,
  );
  assert(nav === "games-clicked", "زبانهٔ «بازی‌ها» در nav پایین یافت نشد");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const clicked = clickButtonByText("دوئل آنلاین");
  ab(["wait", "2500"]);
  return { nav, clicked };
}

// ─── مسیرها ──────────────────────────────────────────────────────────────────────────

if (!duelAlive()) {
  incidents.push({ at: new Date().toISOString(), action: "duel was down at suite start — starting via daemon" });
  if (!startDuelDaemon()) throw new Error("duel-service بالا نیامد — smoke ادامه‌پذیر نیست");
}

await step("01-api-health-duel-check", "GET /api/health — چک چهارم duel-service pass + ok:true (R10-ب)", async (rec) => {
  ensureServer();
  const raw = curlText(`${BASE}/api/health`, 20);
  assert(raw.trimStart().startsWith("{"), "پاسخ /api/health JSON نیست");
  const j = JSON.parse(raw);
  const duel = (j.checks ?? []).find((c) => c.name === "duel-service");
  assert(!!duel, "چک duel-service در /api/health غایب است");
  assert(j.ok === true, `ok=true انتظار می‌رفت — checks=${JSON.stringify(j.checks)}`);
  assert(duel.pass === true, "duel-service pass=false در حالی که سرویس بالاست");
  rec.screenshots.push(screenshot("01-api-health"));
  return { assert: "4 checks incl. duel-service pass, ok:true", ok: j.ok, names: j.checks.map((c) => `${c.name}:${c.pass ? "pass" : "fail"}`) };
});

await step("02-duel-engine-handshake-direct", "هندشیک موتور duel :3003 + مسیر gateway — بستهٔ open «0{» (پروب درست)", async (rec) => {
  assert(duelAlive(), "سرویس دوئل بالاست انتظار می‌رفت");
  const body = curlText(DUEL_PROBE, 4);
  assert(body.trimStart().startsWith("0{"), `هندشیک بستهٔ open نداد: ${body.slice(0, 60)}`);
  assert(body.includes('"sid"'), "بستهٔ open بدون sid");
  const gw = curlText(DUEL_GATEWAY_HANDSHAKE, 6);
  assert(gw.trimStart().startsWith("0{"), `هندشیک از مسیر gateway (${BASE}) بستهٔ open نداد: ${gw.slice(0, 60)}`);
  return { assert: "engine.io open packet — direct :3003 AND via gateway XTransformPort", prefix: body.slice(0, 24), gatewayPrefix: gw.slice(0, 24) };
});

await step("03-browser-duel-connected", "مرورگر — دیالوگ دوئل با سرویس بالا: StatusDot «متصل» و بدون بنر قطع (R10 lifecycle زنده)", async (rec) => {
  const nav = await openDuelDialog();
  // تا ۲۰ ثانیه صبر برای «متصل»
  let status = null;
  for (let i = 0; i < 20; i++) {
    status = evalJs(
      `(() => { const t = document.body.innerText; return { connected: t.includes('متصل'), down: t.includes(${JSON.stringify(SERVICE_DOWN_MSG)}), connecting: t.includes('در حال اتصال…') }; })()`,
    );
    if (status.connected && !status.down) break;
    execSync("sleep 1");
  }
  assert(status.connected, "StatusDot «متصل» دیده نشد");
  assert(!status.down, "بنر «سرویس در دسترس نیست» با سرویس بالا نمایش داده شد");
  const shot = screenshot("03-duel-connected");
  rec.screenshots.push(shot);
  return { assert: "duel dialog connected with service up", ...status, ...nav };
});

await step("04-browser-duel-service-down-clean-ux", "مرورگر — باز شدن دوئل وقتی سرویس نیست: پیام UX تمیز + دکمه‌های غیرفعال (R10-ج)", async (rec) => {
  assert(killDuel(), "کشتن سرویس دوئل ناموفق بود");
  // یافتهٔ تجربی ثبت‌شده (۱۲/۰۶): قطع اتصالِ برقرارشده با WS تا پینگ بعدی (~۲۵..۶۰ث) بی‌رویداد است؛
  // مسیر واقعی R10-ج = باز شدن دوبارهٔ صفحه/دیالوگ وقتی سرویس نیست → connect_error فوری → پیام تمیز.
  await openApp(3000);
  await openDuelDialog();
  let status = null;
  for (let i = 0; i < 30; i++) {
    status = evalJs(
      `(() => { const t = document.body.innerText; const bs = [...document.querySelectorAll('button')]; return { down: t.includes(${JSON.stringify(SERVICE_DOWN_MSG)}), connected: t.includes('متصل'), createDisabled: bs.find(b => b.innerText.includes('ساخت اتاق'))?.disabled ?? null }; })()`,
    );
    if (status.down) break;
    execSync("sleep 1");
  }
  assert(status.down, `پیام تمیز «${SERVICE_DOWN_MSG}» در باز شدن بدون سرویس ظاهر نشد (۳۰ث انتظار)`);
  assert(!status.connected, "وضعیت «متصل» با سرویس مرده نمایش داده شد");
  assert(status.createDisabled === true, "دکمهٔ ساخت اتاق باید با سرویسِ نیست غیرفعال باشد");
  const shot = screenshot("04-duel-service-down");
  rec.screenshots.push(shot);
  return { assert: "clean honest UX message when opening duel with service absent + disabled actions", ...status };
});

await step("05-browser-duel-recovery", "مرورگر — راه‌اندازی دوباره با دیمن: بازگشت خودکار به «متصل» بدون reload (اتصال خودکار + پاک شدن پیام)", async (rec) => {
  assert(startDuelDaemon(), "سرویس دوئل پس از راه‌اندازی دوباره بالا نیامد");
  let status = null;
  for (let i = 0; i < 60; i++) {
    status = evalJs(
      `(() => { const t = document.body.innerText; return { connected: t.includes('متصل'), down: t.includes(${JSON.stringify(SERVICE_DOWN_MSG)}) }; })()`,
    );
    if (status.connected && !status.down) break;
    execSync("sleep 1");
  }
  assert(status.connected && !status.down, "بازگشت خودکار به «متصل» رخ نداد (۶۰ث انتظار — reconnectionDelayMax=10s)");
  const shot = screenshot("05-duel-recovered");
  rec.screenshots.push(shot);
  return { assert: "auto-reconnect after service restart — serviceDown banner cleared", ...status };
});

await step("06-api-health-after-recovery", "GET /api/health پسا-بازیابی — ok:true و پروب LOUD به سبز برگشت", async (rec) => {
  const raw = curlText(`${BASE}/api/health`, 20);
  const j = JSON.parse(raw);
  const duel = (j.checks ?? []).find((c) => c.name === "duel-service");
  assert(j.ok === true, "ok=true پسا-بازیابی انتظار می‌رفت");
  assert(duel?.pass === true, "duel-service پسا-بازیابی pass=true انتظار می‌رفت");
  return { assert: "health LOUD→green after recovery", ok: j.ok, duelPass: duel?.pass === true };
});

// ─── گزارش ───────────────────────────────────────────────────────────────────────────

const passed = steps.filter((s) => s.ok).length;
const report = {
  suite: "r10-smoke-suite",
  item: "R10 — اتصال duel-service به lifecycle (نقشهٔ لانچ پایدار §۱۰)",
  date: DATE,
  base: BASE,
  duelProbe: DUEL_PROBE,
  passed,
  total: steps.length,
  allPass: passed === steps.length,
  incidents,
  steps,
  dbUntouchedNote: "صفر نوشتن سروری — kill/start فقط مدیریت پروسس؛ db بایت‌به‌بیت دست‌نخورده",
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\nR10 SMOKE: ${passed}/${steps.length} PASS — report: ${REPORT}`);
if (passed !== steps.length) process.exit(1);
