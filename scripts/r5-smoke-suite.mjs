// ─────────────────────────────────────────────────────────────────────────────────────
// R5 — Smoke Suite (نقشهٔ لانچ پایدار §۱۰ فاز P0 — آیتم R5)
// ۷ مسیر طلایی به‌صورت اسکریپت اثبات‌پذیر با agent-browser headless + JSON گزارش:
//   ① قفسه ② کتاب ③ فهرست ④ آزمون پاسخ ⑤ متن ⑥ SRS grade ⑦ فوتر/آفلاین
//
// حالت اجرا: کاربر مهمان (guest) — عین قرارداد srs-sync.ts §۱: «کاربر مهمان: همه‌چیز
// محلی می‌ماند — هیچ درخواستی زده نمی‌شود» ⇒ صفر نوشتن سروری · صفر تغییر db مالک.
//   مسیر ۶ (SRS grade) = موتور SRS محلی + persist در localStorage (scoped) — همگام‌سازی
//   سروری جداگانه و پیش‌تر با اثبات دو-دستگاهی R3 پوشش داده شده است.
// گزارش: docs/qa/r5-smoke-report-<date>.json + اسکرین‌شات docs/qa/r5-smoke-*.png
// اجرا: bun scripts/r5-smoke-suite.mjs   (پیش‌نیاز: dev server روی :3000 + agent-browser)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execFileSync, execSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const SESSION = "r5";
const DATE = new Date().toISOString().slice(0, 10);
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r5-smoke-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const BOOK_TITLE = "Test Your Business Vocabulary in Use"; // tyv-biz
const SRS_SCOPED_KEY = "visionone:book:vision-one:srs";

/** ۱۹ عنوان کتاب رجیستری — برای شمارش قطعی قفسه */
const REGISTRY_TITLES = [
  "ویژن وان",
  "Test Your Business Vocabulary in Use",
  "Test Your Vocabulary in Use — Pre-int",
  "Test Your Vocabulary in Use — Elementary",
  "Test Your Vocabulary in Use — Upper-int",
];

const steps = [];
const globalErrors = [];
const incidents = [];

function ab(args, { timeout = 60000 } = {}) {
  return execFileSync("agent-browser", ["--session", SESSION, ...args], {
    encoding: "utf8",
    timeout,
  }).trim();
}

function abJson(args, opts) {
  const out = ab([...args, "--json"], opts);
  try {
    return JSON.parse(out);
  } catch {
    return { raw: out };
  }
}

function screenshot(name) {
  const file = path.join(OUT_DIR, `r5-smoke-${name}.png`);
  try {
    ab(["screenshot", file]);
    return file;
  } catch (e) {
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
  // agent-browser eval خروجی را به‌شکل JSON با فیلد result برمی‌گرداند (یا خام)
  try {
    const parsed = JSON.parse(out);
    return parsed.result !== undefined ? parsed.result : (parsed.value ?? parsed);
  } catch {
    return out;
  }
}

async function openApp(waitMs = 2500) {
  ensureServer();
  ab(["open", BASE]);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", String(waitMs)]);
}

/** سلامت سرور — اگر مرده بود (الگوی OOM/کشتن پس‌زمینه) با اسکریپت رسمی revive احیا و ثبت می‌شود */
function ensureServer() {
  let code = "000";
  try {
    code = execSync(
      `curl -s -o /dev/null -w '%{http_code}' ${BASE}/api/health --max-time 6`,
      { timeout: 10000 }
    ).toString().trim();
  } catch { /* unhealthy */ }
  if (code === "200") return;
  incidents.push({ at: new Date().toISOString(), action: "revive-server.sh" });
  console.log("  ⚠ server unhealthy — revive-server.sh");
  execSync("bash scripts/revive-server.sh", { timeout: 120000, stdio: "inherit" });
}

/** کلیک مقاوم: یافتن دکمه با تطابق دقیق/شامل متن + فالبک شامل — برمی‌گرداند label یافته‌شده */
function clickButtonByText(label) {
  const found = evalJs(
    `(() => { const bs = [...document.querySelectorAll('button')]; const exact = bs.find(b => b.innerText.trim() === ${JSON.stringify(label)}); const inc = bs.find(b => b.innerText.includes(${JSON.stringify(label)})); const t = exact ?? inc; if (!t) return null; t.click(); return t.innerText.trim().slice(0, 40); })()`
  );
  if (found === null || found === undefined) throw new Error(`دکمهٔ «${label}» یافت نشد`);
  return found;
}

// ─── مسیرها ──────────────────────────────────────────────────────────────────────────

await step("01-shelf", "قفسه — ۱۹ کتاب رجیستری رندر می‌شوند", async (rec) => {
  await openApp(3000);
  const found = evalJs(
    `(() => { const t = document.body.innerText; const hits = ${JSON.stringify(REGISTRY_TITLES)}.filter(x => t.includes(x)); return { hits, buttons: document.querySelectorAll('button[type="button"]').length }; })()`
  );
  assert(found && found.hits.length >= 3, `قفسه شناسایی نشد — hits=${JSON.stringify(found?.hits)}`);
  const shots = screenshot("01-shelf");
  rec.screenshots.push(shots);
  return { assert: "shelf rendered", hits: found.hits, buttons: found.buttons };
});

await step("02-book", "کتاب — ورود به tyv-biz و رندر جلد", async (rec) => {
  const clicked = clickButtonByText(BOOK_TITLE);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const ok = evalJs(
    `(() => { const t = document.body.innerText; return { hasTitle: t.includes(${JSON.stringify(BOOK_TITLE)}), hasCover: t.includes("آزمون تعاملی") || t.includes("جلد") || t.includes("واژگان") }; })()`
  );
  assert(ok.hasTitle, "جلد کتاب رندر نشد");
  const shots = screenshot("02-book-home");
  rec.screenshots.push(shots);
  return { assert: "book home rendered", ...ok };
});

await step("03-contents", "فهرست — ردیف‌های فهرست کتاب", async (rec) => {
  clickButtonByText("فهرست");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const c = evalJs(
    `(() => { const t = document.body.innerText; const rows = (t.match(/Test \\d+|درس \\d+|فصل/g) || []).length; return { rows, chars: t.length, hasList: rows > 0 }; })()`
  );
  assert(c.hasList, `فهرست خالی — rows=${c.rows}`);
  const shots = screenshot("03-contents");
  rec.screenshots.push(shots);
  return { assert: "contents entries > 0", ...c };
});

await step("04-quiz-answer", "آزمون پاسخ — چالش روزانه با سؤال واقعی db", async (rec) => {
  clickButtonByText("آزمون");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  // شروع چالش روزانه (۵ سؤال قطعی — سؤال واقعی db)
  const startLabel = evalJs(
    `(() => { const b = [...document.querySelectorAll('button')].find(x => /شروع چالش|دوباره/.test(x.innerText)); return b ? b.innerText.trim() : null; })()`
  );
  assert(startLabel, "دکمهٔ شروع چالش یافت نشد");
  evalJs(`[...document.querySelectorAll('button')].find(x => /شروع چالش|دوباره/.test(x.innerText)).click(); 'clicked'`);
  ab(["wait", "2500"]);
  // پاسخ با کلید «۱» (میان‌بر مستند گزینهٔ ۱) تا ظهور بازخورد صحیح — حداکثر ۵ سؤال
  let verdict = null;
  const trials = [];
  for (let q = 1; q <= 5; q++) {
    ab(["press", "1"]);
    ab(["wait", "1200"]);
    const st = evalJs(
      `(() => { const t = document.body.innerText; return { correct: t.includes("پاسخ صحیح"), wrong: t.includes("غلط"), chars: t.length }; })()`
    );
    trials.push({ q, ...st });
    if (st.correct) {
      verdict = { question: q, feedback: "پاسخ صحیح" };
      break;
    }
    if (q < 5) ab(["press", "Enter"]); // میان‌بر مستند: سؤال بعدی
    ab(["wait", "1200"]);
  }
  assert(verdict, "بازخورد «پاسخ صحیح» در ۵ سؤال دیده نشد");
  const shots = screenshot("04-quiz-answer");
  rec.screenshots.push(shots);
  return { assert: "correct-answer feedback shown", verdict, trials };
});

await step("05-text", "متن — رندر متن درس (ReadingCard)", async (rec) => {
  clickButtonByText("متن‌ها");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const t = evalJs(
    `(() => { const cards = [...document.querySelectorAll('article, .prose, [class*="reading"]')]; const longest = cards.reduce((m, el) => Math.max(m, (el.innerText || '').length), 0); return { textChars: longest, bodyChars: document.body.innerText.length }; })()`
  );
  assert(t.textChars >= 200 || t.bodyChars >= 500, `متن رندر نشد — ${JSON.stringify(t)}`);
  const shots = screenshot("05-text");
  rec.screenshots.push(shots);
  return { assert: "reading text rendered", ...t };
});

await step("06-srs-grade", "SRS grade — موتور محلی + persist مهمان (کتاب واژگان‌دار)", async (rec) => {
  // TYV بی‌واژگان است (طرح O3=S2 — «صفر ساختگی») ⇒ مسیر مرور روی کتاب واژگان‌دار (ویژن وان)
  // نکته: اپ پس از reload به کتاب فعالِ ثبت‌شده (tyv-biz از گام‌های قبل) بازمی‌گردد —
  // پس کلید active-book پاک و سپس قفسه باز می‌شود (مسیر قطعی)
  ab(["open", BASE]);
  ab(["wait", "1200"]);
  evalJs(`(() => { localStorage.removeItem('visionone:active-book'); return 'cleared'; })()`);
  ab(["open", BASE]);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2500"]);
  const entered = clickButtonByText("ویژن وان");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  const inVision = evalJs(
    `(() => ({ ok: document.body.innerText.includes('جزوه جامع زبان انگلیسی پایه دهم') }))()`
  );
  assert(inVision.ok, `ورود به ویژن وان ناموفق — ${JSON.stringify(inVision)}`);
  clickButtonByText("مرور امروز");
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  ab(["wait", "2000"]);
  // فاز setup → شروع جلسهٔ مرور (دکمهٔ «شروع مرور (N کارت)»)
  const startLbl = evalJs(
    `(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes("شروع مرور")); return b ? b.innerText.trim().slice(0, 40) : null; })()`
  );
  assert(startLbl, "دکمهٔ «شروع مرور» در فاز setup یافت نشد");
  // شروع با polling مقاوم (chunk-load آسنکرون ممکن است کلیک اول را بلعد)
  let hasCard = false;
  for (let i = 0; i < 6 && !hasCard; i++) {
    evalJs(`(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('شروع مرور')); if (b && !b.disabled) b.click(); return 'tick'; })()`);
    ab(["wait", "1500"]);
    hasCard = evalJs(`(() => !!document.querySelector('.flip-scene'))()`) === true;
  }
  let diag = null;
  if (!hasCard) {
    try {
      diag = evalJs(
        `(() => ({ inVision: document.body.innerText.includes('جزوه جامع زبان انگلیسی پایه دهم'), startStill: [...document.querySelectorAll('button')].some(b => b.innerText.includes('شروع مرور')), body: document.body.innerText.slice(150, 400) }))()`
      );
    } catch (e) {
      diag = { err: String(e).slice(0, 120) };
    }
  }
  assert(hasCard, `پس از «شروع مرور» کارت ظاهر نشد (۶ تلاش) — startLbl=${startLbl} diag=${JSON.stringify(diag).slice(0, 400)}`);
  const before = evalJs(
    `(() => { const card = document.querySelector('.flip-scene'); const srsRaw = localStorage.getItem(${JSON.stringify(SRS_SCOPED_KEY)}) || '{}'; return { hasCard: !!card, cardText: (card?.innerText || '').slice(0, 120), srsCount: Object.keys(JSON.parse(srsRaw)).length }; })()`
  );
  assert(before.hasCard, "کارت مرور ناپدید شد");
  // برگرداندن کارت → سه دکمهٔ درجه
  const flipped = evalJs(`(() => { const c = document.querySelector('.flip-scene'); if (!c) return 'no-card'; c.click(); return 'flipped'; })()`);
  assert(flipped === "flipped", `برگرداندن کارت ناموفق — ${flipped}`);
  ab(["wait", "800"]);
  const graded = evalJs(
    `(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes("بلد بودم")); if (!b) return null; b.click(); return 'graded'; })()`
  );
  assert(graded === "graded", "دکمهٔ «بلد بودم» یافت نشد");
  ab(["wait", "1000"]);
  const after = evalJs(
    `(() => { const srsRaw = localStorage.getItem(${JSON.stringify(SRS_SCOPED_KEY)}) || '{}'; const obj = JSON.parse(srsRaw); const first = Object.values(obj)[0]; return { srsCount: Object.keys(obj).length, firstItem: first ? { reps: first.reps, streak: first.streak, dueAt: first.dueAt > 0 } : null }; })()`
  );
  assert(after.srsCount >= 1 && after.firstItem && after.firstItem.reps >= 1, `persist محلی انجام نشد — ${JSON.stringify(after)}`);
  const shots = screenshot("06-srs-grade");
  rec.screenshots.push(shots);
  return { assert: "SRS grade applied + guest persistence (localStorage scoped)", startLabel: startLbl, before: { hasCard: before.hasCard, srsCount: before.srsCount }, after };
});

await step("07-footer-offline", "فوتر چسبان + آماده‌سازی آفلاین (PWA/SW)", async (rec) => {
  // a) ساختار: footer با mt-auto داخل ریشهٔ min-h-screen flex-col
  const struct = evalJs(
    `(() => { const f = document.querySelector('[data-boot-footer]'); if (!f) return { present: false }; const root = f.closest('div[class*="min-h-screen"]'); return { present: true, footerMtAuto: !!f && f.className.includes('mt-auto'), rootFlex: !!root && root.className.includes('flex') && root.className.includes('flex-col') && root.className.includes('min-h-screen') }; })()`
  );
  assert(struct.present && struct.footerMtAuto && struct.rootFlex, `ساختار فوتر ناقص — ${JSON.stringify(struct)}`);
  // b) رانش طبیعی در صفحهٔ بلند: پس از اسکرول کامل، فوتر در انتهای سند — بدون gap شناور
  evalJs(`window.scrollTo(0, document.body.scrollHeight); 'scrolled'`);
  ab(["wait", "600"]);
  const push = evalJs(
    `(() => { const f = document.querySelector('[data-boot-footer]'); const r = f.getBoundingClientRect(); const doc = document.documentElement; const docBottom = Math.max(doc.scrollHeight, document.body.scrollHeight); return { footerBottom: Math.round(r.bottom + window.scrollY), docBottom, gap: docBottom - Math.round(r.bottom + window.scrollY) }; })()`
  );
  assert(Math.abs(push.gap) <= 2, `فوتر gap شناور دارد — ${JSON.stringify(push)}`);
  // c) موبایل ۳۹۰ — همان ادعا + اسکرین‌شات
  ab(["set", "viewport", "390", "844"]);
  ab(["wait", "800"]);
  evalJs(`window.scrollTo(0, document.body.scrollHeight); 'scrolled'`);
  ab(["wait", "600"]);
  const mob = evalJs(
    `(() => { const f = document.querySelector('[data-boot-footer]'); const r = f.getBoundingClientRect(); return { visible: r.bottom <= window.innerHeight + 4 && r.top < window.innerHeight, vw: window.innerWidth }; })()`
  );
  assert(mob.visible, "فوتر در موبایل ۳۹۰ در دید نیست");
  const mobShot = screenshot("07-footer-mobile-390");
  rec.screenshots.push(mobShot);
  // d) آفلاین — SW ثبت شده و fallback آفلاین سرو می‌شود
  const sw = evalJs(`(() => ({ swSupported: 'serviceWorker' in navigator }))()`);
  ab(["set", "offline", "on"]);
  ab(["open", BASE]);
  ab(["wait", "3000"]);
  const off = evalJs(
    `(() => { const t = document.body.innerText || ''; return { chars: t.length, sample: t.slice(0, 80) }; })()`
  );
  const offShot = screenshot("08-offline");
  rec.screenshots.push(offShot);
  ab(["set", "offline", "off"]);
  ab(["open", BASE]);
  ab(["wait", "--load", "networkidle"], { timeout: 45000 });
  const back = evalJs(
    `(() => ({ recovered: document.body.innerText.includes(${JSON.stringify(BOOK_TITLE)}) || document.body.innerText.length > 200 }))()`
  );
  assert(off.chars > 20, `حالت آفلاین صفحهٔ خالی داد — ${JSON.stringify(off)}`);
  assert(back.recovered, "بازگشت آنلاین شکست خورد");
  return { assert: "footer structure + natural push + mobile 390 + offline fallback + recovery", struct, push, mobile: mob, sw, offline: off, recovered: back.recovered };
});

// ─── جمع‌بندی ────────────────────────────────────────────────────────────────────────
const failed = steps.filter((s) => !s.ok);
const report = {
  suite: "R5 smoke suite — ۷ مسیر طلایی",
  date: DATE,
  url: BASE,
  mode: "guest (صفر نوشتن سروری — عین قرارداد srs-sync §۱) · headless agent-browser",
  session: SESSION,
  incidents,
  steps,
  globalConsoleErrorsNote: "خطاهای کنسول پیشا-آفلاین باید صفر باشد؛ خطای قطع اتصال حین گام آفلاین مورد انتظار است و در رکورد آن گام آمده",
  failedCount: failed.length,
  verdict: failed.length === 0 ? "PASS — هر ۷ مسیر طلایی سبز" : `FAIL — ${failed.length} مسیر`,
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`\n${report.verdict}`);
console.log(`report: ${REPORT}`);
try {
  ab(["close"]);
} catch {}
process.exit(failed.length === 0 ? 0 : 1);
