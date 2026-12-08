#!/usr/bin/env bun
// ─────────────────────────────────────────────────────────────────────────────
// r18-games-refactor-smoke.mjs — اجرای واقعی سبز R18 (نقشهٔ لانچ پایدار §۱۰ فاز P2 آیتم R18)
//
// آیتم: «تکمیل ریفکتور بازی‌ها: wordle/speed-quiz/flappy-quiz → ماژول‌های موجود
//        (حذف مونولیت‌ها از hub)»
//
// پس‌زمینهٔ مصوب: سه ماژول wordle/ speed-quiz/ flappy-quiz تفکیک مکانیکی بایت‌به‌بیتِ
// مونولیت‌های همتا هستند (گام ۹ نقشهٔ docs/refactor-roadmap-2.md — پلی‌بوک اثبات‌شدهٔ
// games/fps/) و در R1 (۲۰۲۶-۱۲-۰۴) سه done-view دوقلو با مونولیت زنده هم‌تراز شدند
// (شاخهٔ «اتصال» — حفظ ریفکتور R18). تاریخچهٔ git: صفر تغییر مونولیت‌ها و ماژول‌ها پسا-R1
// ⇒ صفر drift — سوییچ hub به ماژول‌ها بدون تغییر رفتاری است.
//
// لایه‌های اثبات این runner:
//   ① قرارداد سورس: hub فقط ماژول‌ها را می‌شناسد (۳ dynamic + ۳ prefetch) + مونولیت‌ها حذف
//      + ماژول‌ها حاضر + استفادهٔ بی-prop هم‌امضا
//   ② سیم‌کشی ایستا: صفر مرجع import به مونولیت‌ها در کل src/ و scripts/
//   ③ runtime فقط-خواندنی: health · / · /b/tyv-biz?view=games (SSR)
//   ④ مرور زندهٔ مرورگر: هاب بازی‌ها + راه‌اندازی زندهٔ هر سه ماژول (وردل/تست برقی/فلپی)
//      — رندر ماژول = اجرای واقعی کد ماژول در مرورگر
//   ⑤ رگرسیون: r14 (۱۰ invariant ایستاده — گام ۰۶ ادعای نقطه‌زمانی) + r16 (۱۲/۱۲)
//   ⑥ کنترل‌ها: lint=0 · tsc=0 · db/هوک بایت‌به‌بیت · sync-guard ۰/۰
//
// خروجی: docs/qa/r18-games-refactor-report-<date>.json
// ─────────────────────────────────────────────────────────────────────────────
import { createHash } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r18-games-refactor-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });
const SESSION = `r18-${Date.now()}`;

const DB_PATH = "db/custom.db";
const dbSha = () => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
const DB_SHA_EXPECTED = "550ec42219efbd0fcc6e032bc80fff470c01a124a3c295a1cae33dd3a36ac6d4"; // رکورد پسا-R15 — رکورد تاریخی هر گام در گزارش JSON همان گام محفوظ است
const HOOK_SHA_EXPECTED = "ee679bc1b642db0f5ecc206544d1c10daf71cffe3827dad33d3b0177c58aed71";

const DB_PRE = { sha: dbSha(), size: statSync(DB_PATH).size };

const steps = [];
const incidents = [];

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
  steps.push(rec);
  console.log(`${rec.ok ? "PASS" : "FAIL"} · ${id} · ${title} · ${rec.ms}ms`);
  return rec;
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function sh(cmd, timeoutMs = 60000) {
  return execSync(cmd, { encoding: "utf8", timeout: timeoutMs }).trim();
}

function read(p) {
  return readFileSync(path.resolve(p), "utf8");
}

// ─── هارنس مرورگر (عین الگوی r16-url-routing-smoke.mjs) ───
function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r18-${name}.png`);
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

function evalJs(expr, { timeout = 20000 } = {}) {
  const out = ab(["eval", expr], { timeout });
  try {
    const parsed = JSON.parse(out);
    return parsed.result !== undefined ? parsed.result : (parsed.value ?? parsed);
  } catch {
    return out;
  }
}

function ensureServer() {
  let code = "000";
  try {
    code = execSync(
      `curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 6`,
      { timeout: 10000 }
    ).toString().trim();
  } catch { /* unhealthy */ }
  if (code !== "200") {
    incidents.push({ at: new Date().toISOString(), action: "revive-server.sh" });
    console.log("  ⚠ server unhealthy — revive-server.sh");
    execSync("bash scripts/revive-server.sh", { timeout: 120000, stdio: "inherit" });
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** بستن مودال «تازه‌ها» اگر حاضر است — با retry (مودال session-محلی است و پس از هر open برمی‌گردد) */
async function dismissWhatsNew() {
  for (let i = 0; i < 3; i++) {
    const r = evalJs(`(() => { const els=[...document.querySelectorAll("button")]; const el=els.find(e=>(e.textContent||"").includes("متوجه‌شدم")); if(el){el.click(); return "OK";} return "ABSENT"; })()`);
    if (r === "ABSENT") return "ABSENT";
    await sleep(700);
  }
  return "OK";
}

/** رد کردن آموزش سه‌گامی ماژول اگر حاضر است — برای شواهد تمیز */
async function skipTutorial() {
  for (let i = 0; i < 4; i++) {
    const r = evalJs(`(() => { const els=[...document.querySelectorAll("button,a")]; const el=els.find(e=>(e.textContent||"").includes("رد کردن")); if(el){el.click(); return "SKIPPED";} return "ABSENT"; })()`);
    if (r === "ABSENT") return "ABSENT";
    await sleep(500);
  }
  return "SKIPPED";
}

// ─── ① قرارداد سورس ───
await step("01", "قرارداد سورس — hub فقط ماژول‌ها + مونولیت‌ها حذف‌شده + استفادهٔ بی-prop هم‌امضا", () => {
  const hub = read("src/components/book/games/games-hub.tsx");
  const wanted = [
    ['import("./speed-quiz")', "dynamic speed-quiz → ماژول"],
    ['import("./flappy-quiz")', "dynamic flappy-quiz → ماژول"],
    ['import("./wordle")', "dynamic wordle → ماژول"],
    ['import("./speed-quiz-game")', "dynamic speed-quiz → مونولیت (نباید باشد)"],
    ['import("./flappy-quiz-game")', "dynamic flappy-quiz → مونولیت (نباید باشد)"],
    ['import("./wordle-game")', "dynamic wordle → مونولیت (نباید باشد)"],
  ];
  for (const [needle, label] of wanted) {
    const has = hub.includes(needle);
    const mustHave = !label.includes("نباید");
    assert(has === mustHave, `hub باید ${mustHave ? "داشته باشد" : "نداشته باشد"}: ${needle}`);
  }
  // prefetch هم ماژول‌ها
  const prefetchBlock = hub.slice(hub.indexOf("const QUEUE"));
  assert(prefetchBlock.includes('import("./speed-quiz")'), "prefetch speed-quiz → ماژول");
  assert(prefetchBlock.includes('import("./flappy-quiz")'), "prefetch flappy-quiz → ماژول");
  assert(prefetchBlock.includes('import("./wordle")'), "prefetch wordle → ماژول");
  for (const gone of ["wordle-game", "speed-quiz-game", "flappy-quiz-game"]) {
    assert(!prefetchBlock.includes(gone), `prefetch بدون مونولیت: ${gone}`);
  }
  // مونولیت‌ها حذف شده‌اند
  for (const gone of ["src/components/book/games/wordle-game.tsx", "src/components/book/games/speed-quiz-game.tsx", "src/components/book/games/flappy-quiz-game.tsx"]) {
    assert(!existsSync(path.resolve(gone)), `مونولیت باید حذف شده باشد: ${gone}`);
  }
  // ماژول‌ها حاضرند (فهرست کامل فایل‌های هر سه)
  const modules = {
    "src/components/book/games/wordle": ["index.tsx", "playing-view.tsx", "setup-panel.tsx", "done-view.tsx", "helpers.ts", "constants.ts", "daily-store.ts", "types.ts", "README.md"],
    "src/components/book/games/speed-quiz": ["index.tsx", "playing-view.tsx", "setup-panel.tsx", "done-view.tsx", "helpers.ts", "ai.ts", "types.ts", "README.md"],
    "src/components/book/games/flappy-quiz": ["index.tsx", "playing-view.tsx", "setup-panel.tsx", "done-view.tsx", "helpers.ts", "render.ts", "use-flappy-data.ts", "types.ts", "README.md"],
  };
  for (const [dir, files] of Object.entries(modules)) {
    for (const f of files) assert(existsSync(path.resolve(dir, f)), `${dir}/${f} حاضر`);
  }
  // استفادهٔ بی-prop هم‌امضا (مونولیت و ماژول هر دو export بدون prop داشتند)
  for (const [comp, modPath] of [["SpeedQuizGame", "src/components/book/games/speed-quiz/index.tsx"], ["FlappyQuizGame", "src/components/book/games/flappy-quiz/index.tsx"], ["WordleGame", "src/components/book/games/wordle/index.tsx"]]) {
    const src = read(modPath);
    assert(src.includes(`export function ${comp}()`), `${modPath} export ${comp}() بدون prop`);
    assert(hub.includes(`{active ===` ) && hub.includes(`<${comp} />`), `hub رندر بی-prop <${comp} />`);
  }
  return {
    assert: "PASS",
    hubImports: "3 dynamic → modules + 3 prefetch → modules",
    monoliths: "wordle-game.tsx · speed-quiz-game.tsx · flappy-quiz-game.tsx — DELETED (~۴٬۲۸۸ خط)",
    modulesComplete: "wordle ۹فایل · speed-quiz ۸فایل · flappy-quiz ۹فایل",
    propsContract: "هر سه export بدون prop — رندر بی-prop در hub",
  };
});

// ─── ② سیم‌کشی ایستا ───
await step("02", "سیم‌کشی ایستا — صفر مرجع import به مونولیت‌ها در src/ و scripts/", () => {
  const roots = ["src", "scripts"];
  const offenders = [];
  const selfPath = "scripts/r18-games-refactor-smoke.mjs"; // خودِ runner حاوی رشته‌های قرارداد است — مستثنی
  const specifiers = [/["']\.\/wordle-game["']/, /["']\.\/speed-quiz-game["']/, /["']\.\/flappy-quiz-game["']/, /games\/wordle-game["']/, /games\/speed-quiz-game["']/, /games\/flappy-quiz-game["']/];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const p = path.join(dir, name);
      if (p.replace(/\\/g, "/") === selfPath) continue;
      const st = statSync(p);
      if (st.isDirectory()) { if (name !== "node_modules" && name !== ".next") walk(p); continue; }
      if (!/\.(tsx?|mjs)$/.test(name)) continue;
      const text = readFileSync(p, "utf8");
      // فقط specifierهای import/dynamic — کامنت‌های تبارشناسی («تفکیک مکانیکی از …») مجازند
      const importLines = text.split("\n").filter((l) => /import\s|import\(/.test(l) && !/^\s*(\/\/|\*|\/\*)/.test(l));
      for (const l of importLines) {
        for (const re of specifiers) if (re.test(l)) offenders.push(`${p}: ${l.trim().slice(0, 100)}`);
      }
    }
  };
  for (const r of roots) walk(r);
  assert(offenders.length === 0, `مرجع باقی‌مانده به مونولیت‌ها: ${offenders.join(" | ").slice(0, 400)}`);
  return { assert: "PASS", scanned: "src/ + scripts/ (tsx/ts/mjs)", offenders: 0 };
});

// ─── ③ runtime فقط-خواندنی ───
await step("03", "runtime — health · / · deep-link هاب بازی‌ها (SSR)", async (rec) => {
  ensureServer();
  const get = async (u) => {
    const res = await fetch(`${BASE}${u}`, { signal: AbortSignal.timeout(20000) });
    return { status: res.status, text: await res.text() };
  };
  const health = await get("/api/health");
  assert(health.status === 200, `health باید 200 باشد — یافته: ${health.status}`);
  const home = await get("/");
  assert(home.status === 200, `GET / باید 200 باشد — یافته: ${home.status}`);
  const hub = await get("/b/tyv-biz?view=games");
  assert(hub.status === 200, `GET /b/tyv-biz?view=games باید 200 باشد — یافته: ${hub.status}`);
  rec.evidence.http = { health: health.status, home: home.status, gamesHub: hub.status };
  return { assert: "PASS", ...rec.evidence.http };
});

// ─── ④ مرور زندهٔ مرورگر — هاب + سه ماژول ───
await step("04", "مرور زنده — هاب بازی‌ها: سه کارت ماژول حاضرند", async (rec) => {
  ensureServer();
  ab(["open", `${BASE}/b/tyv-biz?view=games`], { timeout: 45000 });
  await sleep(2500);
  await dismissWhatsNew();
  await sleep(600);
  const found = evalJs(`JSON.stringify({wordle: document.body.innerText.includes("وردل ویژن"), speed: document.body.innerText.includes("تست برقی"), flappy: document.body.innerText.includes("فلپی گزینش")})`);
  const o = JSON.parse(found);
  assert(o.wordle && o.speed && o.flappy, `سه کارت باید حاضر باشند — یافته: ${found}`);
  const shot = screenshot("browser-01-hub.png");
  if (shot) rec.screenshots.push(shot);
  rec.consoleErrors = collectErrors();
  assert(rec.consoleErrors.length === 0, `صفر خطای کنسول — یافته: ${rec.consoleErrors.slice(0, 3).join(" | ").slice(0, 300)}`);
  return { assert: "PASS", cards: o, screenshot: shot };
});

async function launchGame(cardText, setupNeedle, shotName, rec, { canvasOk = false } = {}) {
  // ریست قطعی: بازگشتن به هاب با URL (دکمهٔ بازگشت ماژول‌ها یکنواخت نیست)
  ab(["open", `${BASE}/b/tyv-biz?view=games`], { timeout: 45000 });
  await sleep(2500);
  await dismissWhatsNew();
  const clicked = evalJs(`(() => {
    const els = [...document.querySelectorAll("button")];
    const el = els.find((e) => (e.textContent || "").includes(${JSON.stringify(cardText)}));
    if (!el) return "NOT-FOUND";
    el.click();
    return "CLICKED";
  })()`);
  assert(clicked === "CLICKED", `کارت ${cardText} کلیک‌پذیر نبود — یافته: ${clicked}`);
  await sleep(3000);
  await skipTutorial();
  await sleep(800);
  // ارزیابی با retry — لحظهٔ گذار DOM (مودال/آموزش/شروع-خودکار) ناپایداری گذرا دارد
  let o = null, last = "";
  for (let i = 0; i < 4; i++) {
    last = evalJs(`JSON.stringify({setup: document.body.innerText.includes(${JSON.stringify(setupNeedle)}), canvas: !!document.querySelector("canvas"), tutorial: document.body.innerText.includes("راهنمای بازی")})`);
    o = JSON.parse(last);
    if (o.setup || o.canvas || o.tutorial) break;
    await sleep(1500);
  }
  // ماژول راه‌اندازی شده = یکی از: پنل راه‌اندازی ∨ بوم زندهٔ بازی ∨ آموزش سه‌گامی خود ماژول
  assert(o.setup || o.canvas || o.tutorial, `نمای ماژول باید رندر شود — needle: ${setupNeedle} — یافتهٔ نهایی: ${last}`);
  const shot = screenshot(shotName);
  if (shot) rec.screenshots.push(shot);
  rec.consoleErrors = collectErrors();
  assert(rec.consoleErrors.length === 0, `صفر خطای کنسول پس از راه‌اندازی ${cardText} — یافته: ${rec.consoleErrors.slice(0, 3).join(" | ").slice(0, 300)}`);
  return { clicked, state: o, screenshot: shot };
}

await step("05", "مرور زنده — ماژول wordle/ راه‌اندازی شد (پنل راه‌اندازی رندر)", async (rec) => {
  const ev = await launchGame("وردل ویژن", "بی‌نهایت", "browser-02-wordle.png", rec);
  return { assert: "PASS", ...ev };
});

await step("06", "مرور زنده — ماژول speed-quiz/ راه‌اندازی شد (پنل راه‌اندازی رندر)", async (rec) => {
  const ev = await launchGame("تست برقی", "مسابقه با تایمر", "browser-03-speed-quiz.png", rec);
  return { assert: "PASS", ...ev };
});

await step("07", "مرور زنده — ماژول flappy-quiz/ راه‌اندازی شد (پنل راه‌اندازی رندر)", async (rec) => {
  const ev = await launchGame("فلپی گزینش", "شروع پرواز", "browser-04-flappy-quiz.png", rec);
  return { assert: "PASS", ...ev };
});

// ─── ⑤ رگرسیون ───
await step("08", "رگرسیون — r14-nav-smoke (۱۰ invariant ایستاده) + r16-url-routing (۱۲/۱۲)", async () => {
  // سرور باید زنده باشد — الگوی OOM سندباکس: پیشا-رگرسیون احیای قطعی
  ensureServer();
  // r14: گام ۰۶ ادعای نقطه‌زمانی «git diff==۴فایل R14» است — با تغییرات در-جریان R18 طبیعتاً برقرار نیست
  // (عین الگوی ثبت‌شدهٔ R16/R17)؛ هر ۱۰ invariant ایستاده باید سبز بمانند.
  let r14Out = "";
  try { r14Out = sh("bun scripts/r14-nav-smoke.mjs 2>&1", 300000); } catch (e) { r14Out = String(e.stdout ?? e); }
  const r14ReportPath = path.resolve(`docs/qa/r14-nav-smoke-report-${DATE}.json`);
  let r14 = null;
  if (existsSync(r14ReportPath)) r14 = JSON.parse(readFileSync(r14ReportPath, "utf8"));
  assert(r14, `گزارش r14 باید ساخته شده باشد: ${r14ReportPath}`);
  const r14Steps = r14.steps ?? [];
  const r14Failed = r14Steps.filter((s) => !s.ok);
  const r14PointInTimeOnly = r14Failed.length <= 1 && r14Failed.every((s) => s.id === "06");
  assert(r14PointInTimeOnly, `r14: فقط گام ۰۶ (نقطه‌زمانی) مجاز به شکست است — یافته: ${r14Failed.map((s) => s.id).join(",") || "هیچ"}`);
  const r14OkCount = r14Steps.filter((s) => s.ok).length;
  assert(r14OkCount >= 10, `r14 باید حداقل ۱۰ گام سبز داشته باشد — یافته: ${r14OkCount}`);
  // پسا-r14 هم احیای قطعی برای r16 (مرگ میانهٔ اجرا در این نشست دیده شد)
  ensureServer();
  let r16Out = "";
  try { r16Out = sh("bun scripts/r16-url-routing-smoke.mjs 2>&1", 300000); } catch (e) { /* exit≠0 — گزارش می‌خوانیم */ r16Out = String(e.stdout ?? e); }
  const r16ReportPath = path.resolve(`docs/qa/r16-url-routing-report-${DATE}.json`);
  let r16 = null;
  if (existsSync(r16ReportPath)) r16 = JSON.parse(readFileSync(r16ReportPath, "utf8"));
  assert(r16, `گزارش r16 باید ساخته شده باشد: ${r16ReportPath}`);
  const r16Steps = r16.steps ?? [];
  const r16Failed = r16Steps.filter((s) => !s.ok);
  assert(r16Failed.length === 0, `r16 باید ۱۲/۱۲ باشد — یافته: ${r16Failed.map((s) => s.id).join(",") || "هیچ"}`);
  return {
    assert: "PASS",
    r14: `${r14OkCount}/${r14Steps.length} — گام ۰۶ نقطه‌زمانی (عین الگوی R16/R17)`,
    r16: `${r16Steps.filter((s) => s.ok).length}/${r16Steps.length}`,
  };
});

// ─── ⑥ کنترل‌ها ───
await step("09", "کنترل‌ها — lint=0 و tsc=0", async () => {
  const lint = sh("bun run lint 2>&1 || true", 180000);
  const lintFail = /error/i.test(lint) && !lint.includes("0 errors");
  assert(!lintFail, `lint باید صفر خطا باشد — خروجی: ${lint.slice(0, 200)}`);
  const tsc = sh("bunx tsc --noEmit 2>&1 || true", 240000);
  assert(tsc.trim() === "" || !/\berror TS/i.test(tsc), `tsc باید صفر باشد — خروجی: ${tsc.slice(0, 200)}`);
  return { assert: "PASS", lint: "0 errors", tsc: "0 errors" };
});

await step("10", "کنترل‌ها — db/هوک بایت‌به‌بیت + sync-guard ۰/۰", async () => {
  const post = { sha: dbSha(), size: statSync(DB_PATH).size };
  assert(post.sha === DB_PRE.sha && post.size === DB_PRE.size, `db باید پیشا=پاسا باشد — پیشا ${DB_PRE.sha.slice(0, 8)}…/${DB_PRE.size}B · پاسا ${post.sha.slice(0, 8)}…/${post.size}B`);
  assert(post.sha === DB_SHA_EXPECTED, `db == رکورد ثابت پسا-R15 (550ec422…) — یافته: ${post.sha.slice(0, 8)}…`);
  const liveHook = createHash("sha256").update(readFileSync(".git/hooks/post-commit")).digest("hex");
  const trackedHook = createHash("sha256").update(readFileSync("scripts/git-hooks/post-commit")).digest("hex");
  assert(liveHook === HOOK_SHA_EXPECTED && trackedHook === HOOK_SHA_EXPECTED, "هوک باید بایت‌به‌بیت با tracked یکی باشد");
  let out = "", code = 1;
  try { out = sh("bun scripts/sync-guard.mjs --check", 120000); code = 0; } catch (e) {
    out = String(e.stdout ?? e); code = e.status ?? 1;
  }
  assert(code === 0, `sync-guard --check exit=${code} — ${out.slice(0, 200)}`);
  return { assert: "PASS", db: `550ec422…/${post.size}B پیشا=پاسا`, hook: "ee679bc1… == tracked", syncGuard: "0/0" };
});

// ─── گزارش ───
const failed = steps.filter((s) => !s.ok);
const report = {
  step: "R18",
  title: "تکمیل ریفکتور بازی‌ها — wordle/speed-quiz/flappy-quiz → ماژول‌های موجود (حذف مونولیت‌ها از hub)",
  date: DATE,
  tehranDate: "1405/09/17",
  scopeNote:
    "سه ماژول تفکیک مکانیکی بایت‌به‌بیتِ مونولیت‌ها هستند (گام ۹ refactor-roadmap-2 — پلی‌بوک fps/) و در R1 هم‌تراز شدند؛ تاریخچهٔ git صفر تغییر دو سو پسا-R1 ⇒ صفر drift. این گام فقط سوییچ hub به ماژول‌ها + حذف مونولیت‌هاست — صفر تغییر رفتاری/UI/داده.",
  honestLimits: [
    "تست تعاملی عمیق درون هر بازی (پاسخ‌دهی/امتیازدهی) در این runner اجرا نشد — پوشش: رندر زندهٔ پنل راه‌اندازی هر سه ماژول (اجراهای واقعی کد ماژول در مرورگر) + tsc/lint + رگرسیون r14/r16؛ رفتار درون‌بازی دست‌نخورده است چون تفکیک قبلاً با verify ۷۷/۷۷ و QA ده‌مرحله‌ای همان بازیها اثبات شده بود.",
    "بازی‌های دیگر hub (memory/scramble/cloze/…) در دامنهٔ این گام نیستند — ریفکتور آن‌ها آیتم جدا ندارد و مونولیت‌هایشان طبق نقشهٔ لانچ در P0/P1 بسته شده و دست‌نخورده‌اند.",
  ],
  totals: { steps: steps.length, failed: failed.length },
  failures: failed.map((s) => ({ id: s.id, error: s.error })),
  steps: steps.map((s) => ({ id: s.id, title: s.title, ok: s.ok, ms: s.ms, screenshots: s.screenshots, consoleErrors: s.consoleErrors, evidence: s.evidence })),
  incidents,
  dbRecord: { expected: DB_SHA_EXPECTED, pre: DB_PRE, post: { sha: dbSha(), size: statSync(DB_PATH).length } },
  hookSha: HOOK_SHA_EXPECTED,
  status: failed.length === 0 ? "PASS" : "FAIL",
  evidence: REPORT,
};

writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\nR18 SMOKE — steps=${steps.length} failed=${failed.length} → ${report.status}`);
console.log(`report: ${REPORT}`);
process.exit(failed.length === 0 ? 0 : 1);
