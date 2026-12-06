// ─────────────────────────────────────────────────────────────────────────────────────
// R7 — Smoke Suite «گارد فیچرهای بی‌اثر» (نقشهٔ لانچ پایدار §۱۰ فاز P0 — آیتم R7)
// ۶ مسیر اثبات‌پذیر با agent-browser headless + JSON گزارش + اسکرین‌شات:
//   ① TYV home — ویجت «هدف روزانهٔ واژه» مخفی  ② TYV مرور — جایگزین صادقانهٔ SRS + CTA آزمون
//   ③ TYV فهرست — عنوان هر تست یک‌بار در کارت  ④ nav پایین موبایل — زبانهٔ «جزوه‌ها»
//   ⑤ دیالوگ تازه‌ها در موبایل — «متوجه‌شدم» بالای fold  ⑥ رگرسیون کتاب واژگان‌دار — گارد سبز
//
// حالت اجرا: کاربر مهمان — عین قرارداد srs-sync.ts §۱: صفر نوشتن سروری · صفر تغییر db.
// گزارش: docs/qa/r7-smoke-report-<date>.json + اسکرین‌شات docs/qa/r7-smoke-*.png
// اجرا: bun scripts/r7-smoke-suite.mjs   (پیش‌نیاز: dev server روی :3000 + agent-browser)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execFileSync, execSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const SESSION = "r7";
const DATE = new Date().toISOString().slice(0, 10);
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r7-smoke-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const TYV_TITLE = "Test Your Business Vocabulary in Use"; // tyv-biz
const TEST1 = "Test 1 — Work and jobs"; // عنوان دقیق تست ۱ tyv-biz
const V1_TITLE = "ویژن وان";
const V1_CH_EN = "Saving Nature"; // فصل ۲ ویژن وان
const V1_CH_FA = "نجات طبیعت"; // ترجمهٔ واقعی آن — باید همچنان رندر شود

const steps = [];
const incidents = [];

function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r7-smoke-${name}.png`);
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
  execSync("bash scripts/revive-server.sh", { timeout: 120000, stdio: "inherit" });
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

/** شمارش وقوع رشته در متن صفحه */
function countStr(needle) {
  return evalJs(
    `(() => { const t = document.body.innerText; return t.split(${JSON.stringify(needle)}).length - 1; })()`,
  );
}

// ─── مسیرها ──────────────────────────────────────────────────────────────────────────

await step("01-tyv-home-goal-hidden", "TYV home — ویجت «هدف روزانهٔ واژه» مخفی (R7-الف)", async (rec) => {
  await openApp(3000);
  evalJs(`(() => { localStorage.removeItem('visionone:active-book'); return 'cleared'; })()`);
  await openApp(2500);
  const clicked = clickButtonByText(TYV_TITLE);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2500"]);
  const t = evalJs(
    `(() => { const x = document.body.innerText; return { hasTitle: x.includes(${JSON.stringify(TYV_TITLE)}), goalWidget: x.includes('هدف روزانه') || x.includes('واژه امروز'), dailyChallenge: x.includes('چالش روزانه'), len: x.length }; })()`,
  );
  assert(t.hasTitle, "جلد tyv-biz رندر نشد");
  assert(!t.goalWidget, `ویجت هدف روزانه برای کتاب بی‌واژگان رندر شده است`);
  assert(t.dailyChallenge, "چالش روزانه (فیچر واقعی TYV) نباید حذف می‌شد");
  const shot = screenshot("01-tyv-home");
  rec.screenshots.push(shot);
  return { assert: "goal widget hidden for vocab-less book, daily challenge intact", ...t, clicked };
});

await step("02-tyv-review-honest", "TYV مرور — جایگزین صادقانهٔ تنظیمات SRS + رفتن به آزمون (R7-الف)", async (rec) => {
  clickButtonByText("مرور امروز");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const st = evalJs(
    `(() => { const x = document.body.innerText; return { honest: x.includes('این جزوه بخش مرور واژگان ندارد'), hasCta: [...document.querySelectorAll('button')].some(b => b.innerText.includes('رفتن به آزمون')), noSettings: !x.includes('سقف کارت نو روزانه') && !x.includes('پیش‌بینی بار مرور') }; })()`,
  );
  assert(st.honest, "حالت صادقانهٔ مرور برای کتاب بی‌واژگان رندر نشد");
  assert(st.hasCta, "دکمهٔ «رفتن به آزمون» یافت نشد");
  assert(st.noSettings, "تنظیمات SRS برای کتاب بی‌واژگان همچنان رندر می‌شود");
  const shot = screenshot("02-tyv-review-honest");
  rec.screenshots.push(shot);
  // CTA باید واقعاً به آزمون ببرد
  evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('رفتن به آزمون')); if (b) b.click(); return 'clicked'; })()`);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const quiz = evalJs(
    `(() => { const x = document.body.innerText; return { onQuiz: x.includes('آزمون تعاملی') || x.includes('چالش روزانه') || x.includes('بانک') }; })()`,
  );
  assert(quiz.onQuiz, "کلیک «رفتن به آزمون» به نمای آزمون نرسید");
  const shot2 = screenshot("02b-tyv-review-cta-quiz");
  rec.screenshots.push(shot2);
  return { assert: "honest empty-state replaces SRS settings; CTA navigates to quiz", ...st, ...quiz };
});

await step("03-tyv-contents-title-once", "TYV فهرست — عنوان هر تست یک‌بار در کارت (R7-ج)", async (rec) => {
  clickButtonByText("فهرست");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const c = evalJs(
    `(() => { const x = document.body.innerText; return { n1: x.split(${JSON.stringify(TEST1)}).length - 1, rows: (x.match(/Test \\d+ — /g) || []).length }; })()`,
  );
  assert(c.rows >= 10, `فهرست TYV رندر نشد — rows=${c.rows}`);
  assert(c.n1 === 1, `عنوان «${TEST1}» باید دقیقاً یک‌بار در کارت باشد — یافت‌شده=${c.n1}`);
  const shot = screenshot("03-tyv-contents");
  rec.screenshots.push(shot);
  return { assert: "test title rendered exactly once per card (subtitle + quote-copy removed)", occurrences: c.n1, listRows: c.rows };
});

await step("04-mobile-nav-shelf", "nav پایین موبایل — زبانهٔ «جزوه‌ها» و بازگشت به قفسه (R7-ب)", async (rec) => {
  ab(["set", "viewport", "390", "844"]);
  ab(["wait", "800"]);
  const nav = evalJs(
    `(() => { const nav = document.querySelector('nav[aria-label="ناوبری پایین"]'); if (!nav) return null; const btns = [...nav.querySelectorAll('button')]; const shelf = btns.find(b => b.innerText.includes('جزوه‌ها')); const r = shelf ? shelf.getBoundingClientRect() : null; return { tabs: btns.length, hasShelf: !!shelf, shelfH: r ? Math.round(r.height) : 0, shelfLabel: shelf ? shelf.innerText.trim() : null }; })()`,
  );
  assert(nav && nav.hasShelf, "زبانهٔ «جزوه‌ها» در nav پایین موبایل یافت نشد");
  assert(nav.tabs === 7, `nav پایین باید ۷ زبانه باشد (۶ مقصد + بیشتر) — ${nav.tabs}`);
  assert(nav.shelfH >= 44, `ارتفاع لمسی زبانهٔ جزوه‌ها زیر ۴۴px — ${nav.shelfH}`);
  const shot = screenshot("04-mobile-nav");
  rec.screenshots.push(shot);
  evalJs(`(() => { const b = [...document.querySelectorAll('nav button')].find(x => x.innerText.includes('جزوه‌ها')); if (b) b.click(); return 'clicked'; })()`);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const shelf = evalJs(
    `(() => ({ onShelf: document.body.innerText.includes('قفسه کتاب') || document.body.innerText.includes('جزوه فعال') }))()`,
  );
  assert(shelf.onShelf, "کلیک «جزوه‌ها» به قفسه بازنگشت");
  const shot2 = screenshot("04b-mobile-shelf-return");
  rec.screenshots.push(shot2);
  return { assert: "shelf tab present (7 tabs, >=44px) and navigates back to bookshelf", ...nav, ...shelf };
});

await step("05-whats-new-got-it", "دیالوگ تازه‌ها در موبایل — «متوجه‌شدم» بالای fold (R7-د)", async (rec) => {
  evalJs(`(() => { window.dispatchEvent(new Event('visionone:open-whats-new')); return 'opened'; })()`);
  ab(["wait", "1500"]);
  const dlg = evalJs(
    `(() => { const btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'متوجه‌شدم'); if (!btn) return { open: document.body.innerText.includes('تازه‌های ویژن‌وان'), btn: false }; const r = btn.getBoundingClientRect(); return { open: document.body.innerText.includes('تازه‌های ویژن‌وان'), btn: true, aboveFold: r.top >= 0 && r.bottom <= window.innerHeight && r.height > 0, rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) }, vh: window.innerHeight }; })()`,
  );
  assert(dlg.open, "دیالوگ تازه‌ها باز نشد");
  assert(dlg.btn, "دکمهٔ «متوجه‌شدم» یافت نشد");
  assert(dlg.aboveFold, `دکمهٔ «متوجه‌شدم» بالای fold موبایل نیست — ${JSON.stringify(dlg)}`);
  const shot = screenshot("05-whats-new-got-it");
  rec.screenshots.push(shot);
  evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'متوجه‌شدم'); if (b) b.click(); return 'clicked'; })()`);
  ab(["wait", "1000"]);
  const closed = evalJs(
    `(() => ({ closed: !document.body.innerText.includes('تازه‌های ویژن‌وان') }))()`,
  );
  assert(closed.closed, "کلیک «متوجه‌شدم» دیالوگ را نبست");
  return { assert: "متوجه‌شدم button visible above the fold on mobile and closes dialog", ...dlg, ...closed };
});

await step("06-vocab-book-regression", "رگرسیون کتاب واژگان‌دار — هدف روزانه + تنظیمات SRS پابرجا (R7-ه)", async (rec) => {
  ab(["set", "viewport", "1440", "900"]);
  evalJs(`(() => { localStorage.removeItem('visionone:active-book'); return 'cleared'; })()`);
  await openApp(2500);
  const entered = clickButtonByText(V1_TITLE);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2500"]);
  const home = evalJs(
    `(() => { const x = document.body.innerText; return { goalVisible: x.includes('هدف روزانه') && x.includes('واژه امروز'), wordOfDay: x.includes('واژه روز') || x.includes('واژه امروز') }; })()`,
  );
  assert(home.goalVisible, "ویجت هدف روزانه برای کتاب واژگان‌دار باید پابرجا باشد");
  // فهرست ویژن وان — زیرتیتر فارسی ترجمهٔ واقعی دارد و باید همچنان یک‌بار رندر شود
  clickButtonByText("فهرست");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const cont = evalJs(
    `(() => { const x = document.body.innerText; return { en: x.split(${JSON.stringify(V1_CH_EN)}).length - 1, fa: x.split(${JSON.stringify(V1_CH_FA)}).length - 1 }; })()`,
  );
  assert(cont.en === 1 && cont.fa === 1, `رگرسیون فهرست ویژن وان — EN=${cont.en} FA=${cont.fa} (هر دو باید یک‌بار باشند)`);
  // مرور امروز ویژن وان — داشبورد کامل SRS باید پابرجا باشد
  clickButtonByText("مرور امروز");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const srs = evalJs(
    `(() => { const x = document.body.innerText; return { settings: x.includes('سقف کارت نو روزانه'), forecast: x.includes('پیش‌بینی بار مرور'), honestGuard: x.includes('این جزوه بخش مرور واژگان ندارد') }; })()`,
  );
  assert(srs.settings && srs.forecast, "داشبورد SRS برای کتاب واژگان‌دار باید پابرجا باشد");
  assert(!srs.honestGuard, "حالت صادقانه نباید برای کتاب واژگان‌دار ظاهر شود");
  const shot = screenshot("06-vocab-book-regression");
  rec.screenshots.push(shot);
  return { assert: "vocab-rich book keeps daily-goal widget, FA subtitle and full SRS dashboard", home, contents: cont, srs, entered };
});

// ─── جمع‌بندی ────────────────────────────────────────────────────────────────────────
const failed = steps.filter((s) => !s.ok);
const report = {
  suite: "R7 smoke suite — گارد فیچرهای بی‌اثر (۴ زی‌مورد نقشهٔ R7 + رگرسیون)",
  date: DATE,
  url: BASE,
  mode: "guest (صفر نوشتن سروری — عین قرارداد srs-sync §۱) · headless agent-browser",
  session: SESSION,
  incidents,
  steps,
  failedCount: failed.length,
  verdict: failed.length === 0 ? "PASS — هر ۶ مسیر R7 سبز" : `FAIL — ${failed.length} مسیر`,
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\n${report.verdict}`);
console.log(`report: ${REPORT}`);
try {
  ab(["close"]);
} catch {}
process.exit(failed.length === 0 ? 0 : 1);
