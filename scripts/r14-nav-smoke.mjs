// ─────────────────────────────────────────────────────────────────────────────────────
// R14 — Smoke Suite «یکسان‌سازی نام‌های nav» (نقشهٔ لانچ پایدار §۱۰ فاز P1 — آیتم R14)
// تعریف عین آیتم: «واژه‌نامهٔ رسمی (تمرین=تمرین درس · مرور=مرور SRS · آزمون=بانک سؤال)
// و رندر یکدست rail/چپتر»
//
// لایه‌های اثبات — صفر نوشتن سروری (db بایت‌به‌بیت پیشا=پسا):
//   ① منبع واحد واژه‌نامه: سه ثابت رسمی در app-header.tsx (هر کدام دقیقاً یک‌بار)
//     + سه مدخل NAV عیناً از ثابت‌ها می‌خوانند (صفر رشتهٔ تکراری)
//   ② رندر یکدست rail: desktop-sidebar مستقیم item.label از NAV — صفر هاردکد
//   ③ رندر یکدست چپتر: تب quiz + کارت معرفی + متنِ ارجاع، همگی از ثابت‌های رسمی
//   ④ یکدستی موبایل: زبانهٔ quiz ناوبری پایین از ثابت رسمی می‌خواند؛ کشوی «بیشتر» از NAV
//   ⑤ ریشه‌کنی نام‌های کهنه فقط در سطح‌های nav — شمارش صادقانهٔ باقی‌مانده‌های بیرون-دامنه
//   ⑥ صفر دلتای دامنه: git diff == دقیقاً ۴ فایل درون-دامنه
//   ⑦ مرزهای بیرون-دامنه دست‌نخورده: عناوین صفحات (آزمون تعاملی/تمرین فلاش‌کارت) ·
//     «مرور» فصل صفر کتاب در contents-view · دکمه‌های srs-stats-section · چیپ bookshelf
//   ⑧ runtime فقط-خواندنی: health 200 چهارچک + شلتول صفحهٔ اصلی 200
//   ⑨ کنترل‌ها: db/هوک بایت‌به‌بیت · lint=0 · tsc=0 · sync-guard ۰/۰
//
// گزارش: docs/qa/r14-nav-smoke-report-<date>.json
// اجرا: bun scripts/r14-nav-smoke.mjs   (پیش‌نیاز: dev server روی :3000)
// ─────────────────────────────────────────────────────────────────────────────────────

import { execSync } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const BASE = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3000";
/** تاریخ تهران (منطقهٔ زمانی مالک) — نه UTC */
const DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(new Date());
const OUT_DIR = "docs/qa";
const REPORT = path.join(OUT_DIR, `r14-nav-smoke-report-${DATE}.json`);
mkdirSync(OUT_DIR, { recursive: true });

const DB_PATH = "db/custom.db";
const dbSha = () => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
const DB_SHA_EXPECTED = "b1c28519636fc98d3ce40417a6250961074ab6c41e508dfe33d7e1f65688da95"; // رکورد پسا-R19 (باز-لنگر پس از تغییر db مصوب آیتم R19 — جدول SearchIndexCache) — رکورد پسا-R15 تاریخی: 550ec422…/3,268,608B در گزارش همان گام
const HOOK_SHA_EXPECTED = "ee679bc1b642db0f5ecc206544d1c10daf71cffe3827dad33d3b0177c58aed71";

const DB_PRE = { sha: dbSha(), size: readFileSync(DB_PATH).length };

const steps = [];
const incidents = [];

async function step(id, title, fn) {
  const rec = { id, title, ok: false, evidence: {} };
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

// ─────────────────────────────────────────────────────────────────────────────────────
// ① منبع واحد واژه‌نامهٔ رسمی
await step("01", "منبع واحد واژه‌نامهٔ رسمی در app-header.tsx (سه ثابت، هر کدام دقیقاً یک‌بار)", async () => {
  const src = read("src/components/book/app-header.tsx");
  const defs = [
    ['NAV_LABEL_PRACTICE', 'تمرین درس'],
    ['NAV_LABEL_REVIEW', 'مرور SRS'],
    ['NAV_LABEL_QUIZ', 'بانک سؤال'],
  ];
  for (const [name, value] of defs) {
    const re = new RegExp(`export const ${name} = "${value}";`);
    const hits = (src.match(new RegExp(re.source, "g")) ?? []).length;
    assert(hits === 1, `ثابت ${name} باید دقیقاً یک‌بار با مقدار «${value}» تعریف شود — یافته: ${hits}`);
  }
  // سه مدخل NAV از ثابت‌ها می‌خوانند — نه از رشتهٔ literal
  assert(src.includes('{ id: "flashcards", label: NAV_LABEL_PRACTICE, icon: Layers }'), "مدخل NAV flashcards از ثابت رسمی می‌خواند");
  assert(src.includes('{ id: "review", label: NAV_LABEL_REVIEW, icon: Brain }'), "مدخل NAV review از ثابت رسمی می‌خواند");
  assert(src.includes('{ id: "quiz", label: NAV_LABEL_QUIZ, icon: ClipboardList }'), "مدخل NAV quiz از ثابت رسمی می‌خواند");
  // نام‌های کهنه در رجیستری NAV صفر
  assert(!src.includes('label: "تمرین"'), "نام کهنه «تمرین» از NAV حذف شد");
  assert(!src.includes('label: "مرور امروز"'), "نام کهنه «مرور امروز» از NAV حذف شد");
  assert(!src.includes('label: "آزمون"'), "نام کهنه «آزمون» از NAV حذف شد");
  return { assert: "PASS", constants: { practice: "تمرین درس", review: "مرور SRS", quiz: "بانک سؤال" } };
});

// ② رندر یکدست rail
await step("02", "رندر یکدست rail دسکتاپ — desktop-sidebar مستقیم از NAV می‌خواند (صفر هاردکد)", async () => {
  const src = read("src/components/book/desktop-sidebar.tsx");
  assert(src.includes('from "./app-header"'), "desktop-sidebar از منبع واحد NAV وارد می‌کند");
  assert(src.includes("item.label"), "rail لیبل هر آیتم را از NAV رندر می‌کند");
  for (const banned of ['تمرین درس', 'مرور SRS', 'بانک سؤال', 'تمرین"', 'مرور امروز', '"آزمون"']) {
    assert(!src.includes(banned), `rail نام‌ها را هاردکد نمی‌کند (یافتهٔ ممنوع: ${banned})`);
  }
  return { assert: "PASS", note: "rail با تغییر NAV خودکار یکدست شد — صفر رشتهٔ nav-نامی داخل فایل" };
});

// ③ رندر یکدست چپتر
await step("03", "رندر یکدست چپتر — تب تمرین + کارت معرفی + ارجاعِ بانک سؤال از ثابت‌های رسمی", async () => {
  const src = read("src/components/book/chapter-view.tsx");
  assert(src.includes('import { NAV_LABEL_PRACTICE, NAV_LABEL_QUIZ } from "./app-header";'), "chapter-view از منبع واحد وارد می‌کند");
  assert(src.includes("<ClipboardList size={13} /> {NAV_LABEL_PRACTICE}"), "تب quiz چپتر از ثابت «تمرین درس» رندر می‌کند");
  assert(src.includes("title: NAV_LABEL_PRACTICE,"), "کارت معرفی چپتر از ثابت «تمرین درس» رندر می‌کند");
  assert(src.includes("«{NAV_LABEL_QUIZ}»"), "متن ارجاع چپتر به بخش «بانک سؤال» از ثابت رسمی می‌خواند");
  // نام‌های کهنه در نقش nav-نام داخل چپتر صفر
  assert(!src.includes('<ClipboardList size={13} /> تمرین'), "تب کهنهٔ «تمرین» حذف شد");
  assert(!src.includes('title: "تمرین"'), "کارت کهنهٔ «تمرین» حذف شد");
  assert(!src.includes("بخش «آزمون»"), "ارجاع کهنه به «آزمون» حذف شد");
  // مرز مفهومی دست‌نخورده: «فصل مرور» کتاب (درس صفر) مفهومی جدا از nav «مرور SRS» است
  assert(src.includes("برای فصل مرور"), "مفهوم جداگانهٔ «فصل مرور» کتاب دست‌نخورده ماند");
  return { assert: "PASS", note: "سه نقطهٔ نام در چپتر از منبع واحد می‌خوانند — مفهوم مستقل «فصل مرور» لمس نشد" };
});

// ④ یکدستی موبایل
await step("04", "یکدستی nav موبایل — زبانهٔ quiz از ثابت رسمی؛ کشوی «بیشتر» از NAV", async () => {
  const src = read("src/components/book/mobile-nav.tsx");
  assert(src.includes('import { NAV, NAV_LABEL_QUIZ, type ViewId } from "./app-header";'), "mobile-nav ثابت رسمی را وارد می‌کند");
  assert(src.includes('{ id: "quiz", label: NAV_LABEL_QUIZ }'), "زبانهٔ quiz ناوبری پایین از ثابت «بانک سؤال» می‌خواند");
  assert(!src.includes('{ id: "quiz", label: "آزمون" }'), "نام کهنهٔ «آزمون» در زبانهٔ پایین حذف شد");
  assert(src.includes("NAV.filter"), "کشوی «بیشتر» بقیهٔ مقصدها را مستقیم از NAV می‌خواند");
  return { assert: "PASS", note: "زبانه‌های پایین + کشوی بیشتر با rail/چپتر هم‌نام شدند" };
});

// ⑤ ریشه‌کنی نام‌های کهنه در سطح‌های nav — با شمارش صادقانهٔ بیرون-دامنه
await step("05", "ریشه‌کنی نام‌های کهنه در سطح‌های nav + فهرست صادقانهٔ باقی‌مانده‌های بیرون-دامنه", async () => {
  const outOfScopeHits = sh(
    `grep -rn "مرور امروز\\|آزمون تعاملی\\|تمرین فلاش‌کارت" src --include="*.tsx" --include="*.ts" | wc -l`
  );
  // نام کهنهٔ «مرور امروز» نباید دیگر هیچ‌جا به‌عنوان نام nav ظاهر شود؛
  // نگه‌داشتن‌های آگاهانه (بیرون دامنهٔ R14) باید فقط این‌ها باشند:
  const remaining = sh(`grep -rln "مرور امروز" src --include="*.tsx" --include="*.ts" || true`).split("\n").filter(Boolean);
  for (const f of remaining) {
    assert(
      ["srs-stats-section.tsx", "review-view.tsx", "lesson-exercise-runner.tsx", "bookshelf-view.tsx"].includes(path.basename(f)),
      `«مرور امروز» فقط در سطح‌های بیرون-دامنهٔ ثبت‌شده مجاز است — یافتهٔ غیرمجاز: ${f}`
    );
  }
  const navOld = sh(`grep -rn 'label: "تمرین"\\|label: "مرور امروز"\\|label: "آزمون"' src --include="*.tsx" | wc -l`);
  assert(navOld === "0", `صفر label کهنه در کل src — یافته: ${navOld}`);
  return { assert: "PASS", outOfScopeRemainingFiles: remaining, outOfScopeHits, boundary: "عناوین صفحات و بخش‌های ثالث عمداً دست‌نخورده (دامنهٔ آیتم: rail/چپتر/nav)" };
});

// ⑥ صفر دلتای دامنه
await step("06", "صفر دلتای دامنه — git diff دقیقاً ۴ فایل درون-دامنه", async () => {
  const files = sh("git diff --name-only").split("\n").filter(Boolean).sort();
  const expected = [
    "src/components/book/app-header.tsx",
    "src/components/book/chapter-view.tsx",
    "src/components/book/mobile-nav.tsx",
    "src/lib/next-action.ts",
  ].sort();
  assert(JSON.stringify(files) === JSON.stringify(expected), `دلتا باید دقیقاً ۴ فایل درون-دامنه باشد — یافته: ${files.join(", ")}`);
  return { assert: "PASS", files };
});

// ⑦ مرزهای بیرون-دامنه دست‌نخورده
await step("07", "مرزهای بیرون-دامنه دست‌نخورده — عناوین صفحات و مفاهیم مستقل", async () => {
  const quizView = read("src/components/book/quiz-view.tsx");
  assert(quizView.includes("آزمون تعاملی"), "عنوان صفحهٔ quiz-view («آزمون تعاملی») بیرون دامنه — دست‌نخورده");
  const contents = read("src/components/book/contents-view.tsx");
  assert(contents.includes('? "مرور" :'), "برچسب «مرور» فصل صفر کتاب (مفهوم مستقل) دست‌نخورده");
  const srsStats = read("src/components/book/srs-stats-section.tsx");
  assert(srsStats.includes("شروع مرور امروز"), "دکمهٔ srs-stats-section بیرون دامنه — دست‌نخورده");
  const flash = read("src/components/book/flashcard-view.tsx");
  assert(flash.includes("تمرین فلاش‌کارت"), "عنوان flashcard-view بیرون دامنه — دست‌نخورده");
  return { assert: "PASS", note: "۴ مرز بیرون-دامنه بایت‌به‌بیت برقرار — تغییر نام فقط در rail/چپتر/nav" };
});

// ⑧ runtime فقط-خواندنی
await step("08", "runtime فقط-خواندنی — health چهارچک 200 + صفحهٔ اصلی 200", async () => {
  const health = await fetch(`${BASE}/api/health`, { method: "GET" });
  assert(health.status === 200, `health = ${health.status}`);
  const hj = await health.json();
  assert(hj.ok === true, `health ok=true — یافته: ${JSON.stringify(hj).slice(0, 160)}`);
  const checks = Object.entries(hj.checks ?? {}).map(([k, v]) => `${k}:${v?.ok ?? v?.status ?? "?"}`);
  const home = await fetch(`${BASE}/`, { method: "GET" });
  assert(home.status === 200, `GET / = ${home.status}`);
  const html = await home.text();
  assert(html.includes("<html") || html.includes("html"), "پاسخ HTML معتبر");
  return { assert: "PASS", healthChecks: checks, homeStatus: home.status };
});

// ⑨ کنترل‌های صفرتلفاتی
await step("09", "کنترل‌های صفرتلفاتی — db بایت‌به‌بیت پیشا=پسا + هوک دست‌نخورده", async () => {
  const post = { sha: dbSha(), size: readFileSync(DB_PATH).length };
  assert(post.sha === DB_PRE.sha && post.size === DB_PRE.size, "db پیشا=پسا بایت‌به‌بیت");
  assert(post.sha === DB_SHA_EXPECTED, `db == رکورد باز-لنگر پسا-R19 (b1c28519…) — یافته: ${post.sha.slice(0, 8)}…`);
  assert(post.size === 6168576, `اندازهٔ db = 6,168,576B (رکورد پسا-R19 — جدول SearchIndexCache) — یافته: ${post.size}`);
  const liveHook = createHash("sha256").update(readFileSync(".git/hooks/post-commit")).digest("hex");
  const trackedHook = createHash("sha256").update(readFileSync("scripts/git-hooks/post-commit")).digest("hex");
  assert(liveHook === HOOK_SHA_EXPECTED, `هوک فعال == رکورد ee679bc1… — یافته: ${liveHook.slice(0, 8)}…`);
  assert(trackedHook === HOOK_SHA_EXPECTED, "کپی tracked هوک == رکورد");
  return { assert: "PASS", db: { pre: DB_PRE, post }, hook: { live: liveHook, tracked: trackedHook } };
});

// ⑩ lint + tsc
await step("10", "کیفیت کد — lint=0 و tsc=0 (اجرای واقعی داخل سوئیت)", async () => {
  let lint = "fail";
  try { sh("bun run lint", 180000); lint = "0"; } catch { /* eslint exit≠0 */ }
  assert(lint === "0", "eslint بدون خطا");
  let tsc = "fail";
  try { sh("bunx tsc --noEmit", 180000); tsc = "0"; } catch { /* tsc exit≠0 */ }
  assert(tsc === "0", "tsc --noEmit بدون خطا");
  return { assert: "PASS", lint, tsc };
});

// ⑪ sync-guard فقط-بررسی
await step("11", "sync-guard --check — همگامی ۰/۰ با ریموت backup", async () => {
  let out = "";
  let code = 0;
  try { out = sh("bun scripts/sync-guard.mjs --check", 120000); } catch (e) {
    code = e?.status ?? 1;
    out = String(e?.stdout ?? e?.message ?? "");
  }
  assert(code === 0, `sync-guard --check exit=${code} — ${out.slice(0, 160)}`);
  assert(out.includes("in sync (۰/۰)") || out.includes("0/0"), `divergence ۰/۰ — خروجی: ${out.slice(0, 160)}`);
  return { assert: "PASS", output: out.slice(0, 200) };
});

// ─────────────────────────────────────────────────────────────────────────────────────
const passed = steps.filter((s) => s.ok).length;
const allPass = passed === steps.length;
const report = {
  suite: "R14 — یکسان‌سازی نام‌های nav (واژه‌نامهٔ رسمی + رندر یکدست rail/چپتر)",
  item: "نقشهٔ لانچ پایدار §۱۰ فاز P1 — آیتم R14",
  date: new Date().toISOString(),
  tehranDate: DATE,
  base: BASE,
  passed,
  total: steps.length,
  allPass,
  incidents,
  steps,
  zeroWriteNote: "صفر نوشتن سروری — db بایت‌به‌بیت پیشا=پسا (رکورد پسا-R15: 550ec422…/3,268,608B) · هوک فعال ee679bc1… == tracked · همهٔ درخواست‌های runtime فقط GET",
  boundaries: {
    inScope: ["app-header.tsx (منبع واحد واژه‌نامه + NAV)", "chapter-view.tsx (تب + کارت معرفی + ارجاع)", "mobile-nav.tsx (زبانهٔ quiz)", "next-action.ts (دو کامنت هم‌واژه‌نامه)"],
    outOfScopeUntouched: ["quiz-view h1 «آزمون تعاملی»", "flashcard-view h2 «تمرین فلاش‌کارت»", "srs-stats-section «شروع مرور امروز»", "bookshelf چیپ «مرور امروز»", "contents-view «مرور» فصل صفر", "whats-new (سجل تاریخی)"],
  },
};
writeFileSync(REPORT, JSON.stringify(report, null, 2));
console.log(`\n${allPass ? "ALL PASS" : "HAS FAILURES"} — ${passed}/${steps.length} — ${REPORT}`);
process.exit(allPass ? 0 : 1);
