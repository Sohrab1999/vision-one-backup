/**
 * R20 — توحید utils سرور-امن + تست توافق (نقشهٔ لانچ پایدار §۱۰ — سومین آیتم P2)
 *
 * فرمان مالک «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها» + الزام پایداری ۱۰بندی — پسا-بازیابی ۷۷ صفرتلفاتی.
 * عین متن آیتم R20: «توحید utils سرور-امن: secondsToTehranMidnight/weekStart/XP-mirror در lib مشترک + تست توافق.»
 *
 * ویژگی‌ها:
 *  - runner سبک بدون فریم‌ورک (هارنس دست‌ساز assert/eq/section — بدون jest/vitest/bun:test — الگوی R12)
 *  - صفر db-write · صفر AI/VLM — منطق خالص + خواندن فقط-خواندنی سورس (سیم‌کشی ایستا) + پروب زندهٔ GET-only
 *  - هدف ۱: زمان تهران — secondsToTehranMidnight (قرارداد U3) + توافق بایتی با quotaResetInfo مسیرهای AI + tehranEpochDay
 *  - هدف ۲: هفتهٔ ایرانی — weekStartOf/weekKeyOf/weekIndexOf + توافق با رویهٔ کلاینت (weekly-store re-export) + رفتار قراردادی
 *  - هدف ۳: XP-mirror — attemptXp (۱۰×پاسخ درست + ۲۵ پاداش) + رفتار قراردادی (جدول R12) + خطی‌بودن
 *  - هدف ۴: سیم‌کشی ایستا — صفر کپی محلی باقی‌مانده در هر ۶ نقطهٔ پیشین + گیت‌های R17 دست‌خوردهٔ صفر
 *  - هدف ۵: پروب زندهٔ GET-only — توافق runtime API با منبع واحد + db بایت‌به‌بیت پیشا=پسا
 *
 * اجرا: bun scripts/r20-server-safe-utils-suite.ts  →  گزارش: docs/qa/r20-server-safe-utils-report-2026-12-09.json
 */

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

import {
  TEHRAN_UTC_OFFSET_MS,
  tehranEpochDay,
  secondsToTehranMidnight,
  weekStartOf,
  weekKeyOf,
  weekIndexOf,
  attemptXp,
} from "../src/lib/server-safe-utils";
import { quotaResetInfo } from "../src/app/api/_lib/ai-guard";
// رویهٔ کلاینت — پسا-R20 re-export از منبع واحد است؛ توافق یعنی همان توابع
import {
  weekStartOf as clientWeekStartOf,
  weekKeyOf as clientWeekKeyOf,
  weekIndexOf as clientWeekIndexOf,
} from "../src/lib/weekly-store";

// ─────────────────────────── هارنس سبک (بدون فریم‌ورک) ───────────────────────────

let passCount = 0;
const failed: string[] = [];
const suiteCounts: { name: string; pass: number; fail: number }[] = [];
let currentSuite = "";

function section(name: string): void {
  currentSuite = name;
  suiteCounts.push({ name, pass: 0, fail: 0 });
  console.log(`\n─── ${name} ───`);
}

function ok(label: string, cond: boolean): void {
  const suite = suiteCounts[suiteCounts.length - 1];
  if (cond) {
    passCount++;
    suite.pass++;
    console.log(`  PASS · ${label}`);
  } else {
    failed.push(`[${currentSuite}] ${label}`);
    suite.fail++;
    console.log(`  FAIL · ${label}`);
  }
}

function eq(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  ok(`${label} (${a} === ${b})`, a === b);
}

// ─────────────────────────── ابزار سورس (فقط-خواندنی) ───────────────────────────

const ROOT = join(import.meta.dir, "..");
function readSrc(rel: string): string {
  return readFileSync(join(ROOT, rel), "utf8");
}
function norm(s: string): string {
  return s
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, "");
}

/** mُهر نیمه‌شب تهرانِ تاریخ داده‌شده — نیمه‌شب تهرانِ روز D = UTCِ D ساعت ۰۰:۰۰ منهای آفست (⇒ ۲۰:۳۰ UTC روز قبل) */
function tehranMidnight(y: number, m: number, d: number): number {
  return Date.UTC(y, m - 1, d, 0, 0, 0) - TEHRAN_UTC_OFFSET_MS;
}

// ─────────────────────────── رکوردهای پیشا-گام ───────────────────────────

const DB_PATH = join(ROOT, "db/custom.db");
const dbSha = (): string => createHash("sha256").update(readFileSync(DB_PATH)).digest("hex");
const DB_PRE = { sha: dbSha(), size: readFileSync(DB_PATH).length };
const DB_SHA_EXPECTED = "b1c28519636fc98d3ce40417a6250961074ab6c41e508dfe33d7e1f65688da95"; // رکورد پسا-R19 (باز-لنگر r14/r16) — R20 تغییر db ندارد
const HOOK_SHA_PREFIX = "ee679bc1";

// ═══════════════════════════ هدف ۱ — زمان تهران ═══════════════════════════

section("۱ · زمان تهران — secondsToTehranMidnight (U3) + توافق با quotaResetInfo + tehranEpochDay");

// ثابت آفست — عین ثابت موروثی (UTC+3:30 بدون DST)
eq("ثابت آفست تهران = ۱۲٬۶۰۰٬۰۰۰ms (UTC+3:30)", TEHRAN_UTC_OFFSET_MS, 12_600_000);

// وکتورهای مرزی قرارداد U3 — نیمه‌شب تهران دقیق = ۸۶۴۰۰ (کل شبانه‌روز بعدی)
const mid1 = tehranMidnight(2026, 12, 9); // نیمه‌شب تهرانِ ۲۰۲۶-۱۲-۰۹ (= ۲۰۲۶-۱۲-۰۸T20:30:00Z)
eq("نیمه‌شب تهران دقیق → ۸۶۴۰۰ (قرارداد U3)", secondsToTehranMidnight(mid1), 86_400);
eq("یک ثانیه پس از نیمه‌شب → ۸۶۳۹۹", secondsToTehranMidnight(mid1 + 1000), 86_399);
eq("۱۸:۴۲ تهران → ۱۹٬۰۸۰ ثانیه", secondsToTehranMidnight(mid1 + 18 * 3_600_000 + 42 * 60_000), 19_080);
eq("۲۳:۵۹:۰۰ تهران → ۶۰ ثانیه", secondsToTehranMidnight(mid1 + 23 * 3_600_000 + 59 * 60_000), 60);
eq("۲۳:۵۹:۳۰ تهران → ۳۰ ثانیه", secondsToTehranMidnight(mid1 + 23 * 3_600_000 + 59 * 60_000 + 30_000), 30);
eq("۲۳:۵۹:۵۹٫۵ تهران → نیم‌ثانیه مانده → ceil = ۱ (قرارداد ≥۱)", secondsToTehranMidnight(mid1 + 86_399_500), 1);

// توافق بایتی با quotaResetInfo مسیرهای AI (فیلد secondsToReset از منبع واحد می‌خواند)
let agreeCount = 0;
for (let i = 0; i < 300; i++) {
  const ms = 1_600_000_000_000 + i * 4_197_531; // گام نامنظم ~۷۰ دقیقه‌ای روی ~۹ روز
  if (secondsToTehranMidnight(ms) === quotaResetInfo(ms).secondsToReset) agreeCount++;
}
eq("توافق با quotaResetInfo روی ۳۰۰ نمونهٔ پراکنده", agreeCount, 300);

// قرارداد U3 — عدد صحیح ≥ ۱ روی ۳۰۰ نمونه
let invariantOk = true;
for (let i = 0; i < 300; i++) {
  const s = secondsToTehranMidnight(1_600_000_000_000 + i * 4_197_531);
  if (!Number.isInteger(s) || s < 1) invariantOk = false;
}
ok("قرارداد U3: عدد صحیح ≥ ۱ روی همهٔ نمونه‌ها", invariantOk);

// یکنوایی غیر-صعودی درون روز + جهش بازنشانی ۸۶۴۰۰ در گذر نیمه‌شب
let monoOk = true;
let prev = secondsToTehranMidnight(mid1);
for (let t = mid1 + 60_000; t <= mid1 + 90_000_000; t += 60_000) {
  const next = secondsToTehranMidnight(t);
  if (!(next <= prev || next === 86_400)) monoOk = false;
  prev = next;
}
ok("یکنوایی: درون‌روز غیر-صعودی · گذر نیمه‌شب فقط جهش به ۸۶۴۰۰", monoOk);

// tehranEpochDay — پیوستگی در مرز روز تهران (۳٫۵ ساعت آفست — روز تهران = [mid1، mid1+۲۴h))
eq("epochDay نیمه‌شب تهران = epochDay یک‌ms قبل + ۱", tehranEpochDay(mid1), tehranEpochDay(mid1 - 1) + 1);
eq("epochDay پایان‌ms روز تهران ثابت می‌ماند", tehranEpochDay(mid1 + 86_399_999), tehranEpochDay(mid1));
eq("epochDay نخستین‌ms روز بعد = +۱", tehranEpochDay(mid1 + 86_400_000), tehranEpochDay(mid1) + 1);

// توافق epochDay با secondsToTehranMidnight در گذر نیمه‌شب
eq("گذر نیمه‌شب (seconds=۸۶۴۰۰) هم‌زمان با تغییر epochDay",
  secondsToTehranMidnight(mid1) === 86_400 && tehranEpochDay(mid1) === tehranEpochDay(mid1 - 1) + 1, true);

// ═══════════════════════════ هدف ۲ — هفتهٔ ایرانی ═══════════════════════════

section("۲ · هفتهٔ ایرانی — توافق با رویهٔ کلاینت (weekly-store) + رفتار قراردادی");

// توافق منبع — re-export کلاینت عین همان توابع منبع واحد است (identity)
ok("weekStartOf کلاینت === منبع واحد (identity re-export)", clientWeekStartOf === weekStartOf);
ok("weekKeyOf کلاینت === منبع واحد (identity re-export)", clientWeekKeyOf === weekKeyOf);
ok("weekIndexOf کلاینت === منبع واحد (identity re-export)", clientWeekIndexOf === weekIndexOf);

// وکتورهای لنگر — شنبهٔ آغازین هفتهٔ ایرانی
eq("لنگر: چهارشنبه ۲۰۲۶-۱۲-۰۹ → شنبهٔ ۲۰۲۶-۱۲-۰۵", weekKeyOf(new Date(2026, 11, 9)), "2026-12-05");
eq("لنگر: یکشنبه ۲۰۲۶-۱۲-۰۶ → شنبهٔ ۲۰۲۶-۱۲-۰۵", weekKeyOf(new Date(2026, 11, 6)), "2026-12-05");
eq("لنگر: شنبهٔ ۲۰۲۶-۱۲-۱۲ → خودش", weekKeyOf(new Date(2026, 11, 12)), "2026-12-12");
eq("لنگر: پنجشنبه ۲۰۲۶-۰۱-۰۱ → شنبهٔ ۲۰۲۵-۱۲-۲۷", weekKeyOf(new Date(2026, 0, 1)), "2025-12-27");

// رفتار قراردادی روی ۷۳۰ روز پیوسته (دوساله — پوشش دو گذر سال)
let satOk = true, keyOk = true, idemOk = true, windowOk = true, idxOk = true, pastOk = true;
let prevIdx = -1;
let prevSatYear = -1;
for (let i = 0; i < 730; i++) {
  const d = new Date(2026, 0, 1 + i);
  const s = weekStartOf(d);
  if (s.getDay() !== 6) satOk = false; // شنبه
  const mm = String(s.getMonth() + 1).padStart(2, "0");
  const dd = String(s.getDate()).padStart(2, "0");
  if (weekKeyOf(d) !== `${s.getFullYear()}-${mm}-${dd}`) keyOk = false;
  if (weekStartOf(s).getTime() !== s.getTime()) idemOk = false; // idempotent
  if (d.getDay() !== 6) {
    // توافق window: کلید هفته در روزهای غیر-شنبه با روز قبل یکسان است (فقط در شنبه عوض می‌شود)
    const yesterday = new Date(2026, 0, i);
    if (weekKeyOf(d) !== weekKeyOf(yesterday)) windowOk = false;
  }
  // شمارهٔ هفته — نسبت به شنبهٔ آغازین سالِ همان شنبه (رفتار مستند تابع):
  // تغییر سالِ شنبه → بازنشانی به ۱ · درون یک سال → یکنوای غیر-کاهشی در بازهٔ ۱..۵۳
  const idx = weekIndexOf(d);
  const satYear = s.getFullYear();
  if (!(Number.isInteger(idx) && idx >= 1 && idx <= 53)) idxOk = false;
  if (satYear !== prevSatYear && prevSatYear !== -1 && idx !== 1) idxOk = false;
  if (satYear === prevSatYear && idx < prevIdx) idxOk = false;
  prevIdx = idx;
  prevSatYear = satYear;
  const dayFloor = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (s.getTime() > dayFloor.getTime()) pastOk = false; // هرگز آینده نیست
}
ok("۷۳۰ روز: آغاز هفته همیشه شنبه (getDay=۶)", satOk);
ok("۷۳۰ روز: weekKeyOf == تاریخ YYYY-MM-DDِ همان شنبه", keyOk);
ok("۷۳۰ روز: idempotent — weekStartOf(weekStartOf(d)) == weekStartOf(d)", idemOk);
ok("۷۳۰ روز: weekIndexOf صحیح ≥ ۱ و یکنوای غیر-کاهشی", idxOk);
ok("۷۳۰ روز: شنبهٔ آغازین هرگز آیندهٔ روزِ ورودی نیست", pastOk);
ok("توافق window: کلید هفته در گذر روزها فقط در شنبه عوض می‌شود", windowOk);

// توافق seed چالش هفتگی — کلید کلاینت و سرور از یک منبع‌اند (همان فراخوانی)
eq("weekKeyOf اکنون == کلیدِ رویهٔ کلاینت اکنون", weekKeyOf(), clientWeekKeyOf());

// ═══════════════════════════ هدف ۳ — XP-mirror ═══════════════════════════

section("۳ · XP-mirror — attemptXp منبع واحد (۱۰×پاسخ درست + ۲۵ پاداش کامل‌کردن)");

// جدول قرارداد عین R12
eq("قرارداد: ۰ پاسخ درست = ۲۵", attemptXp(0), 25);
eq("قرارداد: ۱ پاسخ = ۳۵", attemptXp(1), 35);
eq("قرارداد: ۲ پاسخ = ۴۵", attemptXp(2), 45);
eq("قرارداد: ۵ پاسخ = ۷۵", attemptXp(5), 75);
eq("قرارداد: ۱۰ پاسخ = ۱۲۵", attemptXp(10), 125);
eq("قرارداد: ۲۰ پاسخ = ۲۲۵", attemptXp(20), 225);
eq("قرارداد: ۴۰ پاسخ = ۴۲۵", attemptXp(40), 425);

// خطی‌بودن — Δ ثابت = ۱۰ روی دامنهٔ واقعی Attempt (۰..۸۰)
let linearOk = true;
for (let n = 0; n <= 80; n++) {
  if (attemptXp(n + 1) - attemptXp(n) !== 10) linearOk = false;
}
ok("خطی‌بودن: Δ=۱۰ برای هر پاسخ درست اضافی (۰..۸۰)", linearOk);

// تجمیع — reduce با attemptXp == جمع مستقیم (الگوی دو فراخوانی leaderboard)
const rows = [0, 2, 5, 10, 1, 20].map((correct) => ({ correct }));
const reduceSum = rows.reduce((s, r) => s + attemptXp(r.correct), 0);
const loopSum = rows.map((r) => attemptXp(r.correct)).reduce((a, b) => a + b, 0);
eq("تجمیع: reduce با attemptXp == جمع مستقیم", reduceSum, loopSum);

// ═════════════════════ هدف ۴ — سیم‌کشی ایستا (صفر کپی باقی‌مانده) ═════════════════════

section("۴ · سیم‌کشی ایستا — صفر کپی محلی در ۶ نقطهٔ پیشین + گیت‌های R17 دست‌خوردهٔ صفر");

const SAFE = readSrc("src/lib/server-safe-utils.ts");
const QUESTIONS = readSrc("src/app/api/questions/route.ts");
const LEADERBOARD = readSrc("src/app/api/leaderboard/route.ts");
const ATTEMPTS = readSrc("src/app/api/attempts/route.ts");
const WEEKLY = readSrc("src/lib/weekly-store.ts");
const AIGUARD = readSrc("src/app/api/_lib/ai-guard.ts");
const CHALLENGE = readSrc("src/app/api/class/[code]/challenge/route.ts");

// منبع واحد — هر ۷ صادرات‌پذیر عضو
ok("منبع واحد شامل هر ۶ عضو توحیدشده",
  SAFE.includes("export const TEHRAN_UTC_OFFSET_MS") &&
  SAFE.includes("export function tehranEpochDay") &&
  SAFE.includes("export function secondsToTehranMidnight") &&
  SAFE.includes("export function weekStartOf") &&
  SAFE.includes("export function weekKeyOf") &&
  SAFE.includes("export function weekIndexOf") &&
  SAFE.includes("export function attemptXp"));

// questions — سه کپی محلی حذف، import از منبع واحد
ok("questions: هر ۳ کپی محلی هفته حذف شد",
  !QUESTIONS.includes("function weekStart(") && !QUESTIONS.includes("function weekKeyOf(") && !QUESTIONS.includes("function weekIndexOf("));
ok("questions: import از منبع واحد", QUESTIONS.includes("from \"@/lib/server-safe-utils\"") && QUESTIONS.includes("weekKeyOf") && QUESTIONS.includes("weekIndexOf"));

// leaderboard — دو خط inline + دو فراخوانی XP از منبع واحد
ok("leaderboard: فرمول شنبهٔ inline حذف شد — weekStartOf", LEADERBOARD.includes("weekStartOf(now)") && !LEADERBOARD.includes("getDay() + 1"));
ok("leaderboard: هر دو فراخوانی XP از منبع واحد",
  LEADERBOARD.includes("g.xp += attemptXp(r.correct)") && LEADERBOARD.includes("s + attemptXp(r.correct)") && !norm(LEADERBOARD).includes("correct*10+25"));

// attempts — inline حذف
ok("attempts: فرمول شنبهٔ inline حذف شد — weekStartOf", ATTEMPTS.includes("weekStartOf(now)") && !ATTEMPTS.includes("getDay() + 1"));

// weekly-store — بدنهٔ محلی حذف، re-export با همان API عمومی
ok("weekly-store: بدنهٔ محلی حذف شد — re-export از منبع واحد",
  WEEKLY.includes("from \"./server-safe-utils\"") && WEEKLY.includes("export { weekStartOf, weekKeyOf, weekIndexOf }") && !WEEKLY.includes("function weekStartOf("));

// ai-guard — secondsToReset از منبع واحد + صفر کپی epochDay/آفست
ok("ai-guard: secondsToReset از منبع واحد (قرارداد U3 حفظ)", AIGUARD.includes("secondsToTehranMidnight(nowMs)") && AIGUARD.includes("from \"@/lib/server-safe-utils\""));
ok("ai-guard: کپی محلی tehranEpochDay و آفست حذف شد",
  !AIGUARD.includes("function tehranEpochDay") && !AIGUARD.includes("const TEHRAN_UTC_OFFSET_MS = 3.5"));
ok("ai-guard: سطح API پابرجا — re-export tehranEpochDay برای مصرف‌کننده‌های فعلی", AIGUARD.includes("export { tehranEpochDay };"));

// challenge — attemptScore حذف، attemptXp از منبع واحد
ok("challenge: کپی محلی attemptScore حذف شد — attemptXp",
  CHALLENGE.includes("attemptXp(r.correct)") && !CHALLENGE.includes("function attemptScore"));

// گیت‌های R17 — دست‌خوردهٔ صفر (عین گیت legacy-local-helpers-gone)
let r17GatesOk = true;
for (const name of ["explain", "tutor", "asr", "tts"]) {
  const src = readSrc(`src/app/api/${name}/route.ts`);
  if (src.includes("function secondsToTehranMidnight")) r17GatesOk = false;
}
ok("گیت R17: هر ۴ مسیر AI بدون کپی محلی secondsToTehranMidnight", r17GatesOk);

// سوییپ کل src — فرمول شنبه و فرمول XP فقط در منبع واحد
const { execSync } = await import("node:child_process");
const weekHits = execSync(
  `rg -l "getDay\\(\\) \\+ 1" src/ --glob '*.ts' --glob '*.tsx' || true`,
  { cwd: ROOT, encoding: "utf8" },
).trim();
eq("سوییپ src: فرمول شنبه فقط در منبع واحد", weekHits, "src/lib/server-safe-utils.ts");
const xpHits = execSync(
  `rg -l "correct \\* 10 \\+ 25" src/ --glob '*.ts' --glob '*.tsx' || true`,
  { cwd: ROOT, encoding: "utf8" },
).trim();
eq("سوییپ src: فرمول XP فقط در منبع واحد", xpHits, "src/lib/server-safe-utils.ts");

// ═══════════════════ هدف ۵ — پروب زندهٔ GET-only + صفر نوشتن db ═══════════════════

section("۵ · پروب زندهٔ GET-only — توافق runtime API با منبع واحد + db بایت‌به‌بیت");

const BASE = "http://127.0.0.1:3000";
let healthOk = false;
let lbOk = false;
let qOk = false;
try {
  const h = await fetch(`${BASE}/api/health`, { signal: AbortSignal.timeout(15_000) });
  healthOk = h.status === 200;

  const lb = await fetch(`${BASE}/api/leaderboard?book=vision-one`, { signal: AbortSignal.timeout(20_000) });
  if (lb.status === 200) {
    const body = (await lb.json()) as { weekStart?: string };
    const ws = body.weekStart ? new Date(body.weekStart) : null;
    const expected = weekStartOf(new Date());
    lbOk = ws !== null && ws.getDay() === 6 && ws.getTime() === expected.getTime();
  }

  const q = await fetch(`${BASE}/api/questions?book=vision-one&weekly=1`, { signal: AbortSignal.timeout(20_000) });
  if (q.status === 200) {
    const body = (await q.json()) as { weekly?: { week?: string; index?: number } };
    qOk = body.weekly?.week === weekKeyOf() && typeof body.weekly?.index === "number" && body.weekly.index >= 1;
  }
} catch {
  // سرور در دسترس نیست — پروب صادقانه FAIL می‌شود (بدون جعل)
}
ok("پروب زنده: /api/health = ۲۰۰", healthOk);
ok("پروب زنده: /api/leaderboard weekStart == شنبهٔ منبع واحد (runtime توافق)", lbOk);
ok("پروب زنده: /api/questions weekly.week == weekKeyOf منبع واحد", qOk);

// db بایت‌به‌بیت — R20 صفر تغییر db دارد
const DB_POST = { sha: dbSha(), size: readFileSync(DB_PATH).length };
eq("db پیشا=پسا (بایت‌به‌بیت) و == رکورد باز-لنگر پسا-R19", JSON.stringify(DB_POST), JSON.stringify(DB_PRE));
eq("db == رکورد باز-لنگر پسا-R19 (b1c28519…)", DB_POST.sha, DB_SHA_EXPECTED);

const hookSha = createHash("sha256").update(readFileSync(join(ROOT, ".git/hooks/post-commit"))).digest("hex");
ok("هوک بایت‌به‌بیت == رکورد (ee679bc1…)", hookSha.startsWith(HOOK_SHA_PREFIX));

// ═══════════════════════════ جمع‌بندی و گزارش ═══════════════════════════

const totalFail = suiteCounts.reduce((s, x) => s + x.fail, 0);
const totalPass = suiteCounts.reduce((s, x) => s + x.pass, 0);
console.log("\n═══════════════════════════════════════");
console.log(`R20 — مجموع assert: ${totalPass + totalFail} · PASS: ${totalPass} · FAIL: ${totalFail}`);
for (const s of suiteCounts) {
  console.log(`  ${s.fail === 0 ? "✅" : "❌"} ${s.name} — ${s.pass} pass / ${s.fail} fail`);
}
if (failed.length) {
  console.log("شکست‌ها:");
  for (const f of failed) console.log(`  - ${f}`);
}

const report = {
  id: "r20-server-safe-utils-suite",
  date: "2026-12-09",
  jalali: "۱۴۰۵/۹/۱۸",
  roadmap: "نقشهٔ لانچ پایدار §۱۰ — R20 (سومین آیتم P2 پس از R18/R19) — عین متن: «توحید utils سرور-امن: secondsToTehranMidnight/weekStart/XP-mirror در lib مشترک + تست توافق.»",
  runner: "scripts/r20-server-safe-utils-suite.ts — bun — هارنس دست‌ساز بدون فریم‌ورک (الگوی R12)",
  purity: "صفر db-write · صفر AI/VLM — توابع خالص + سیم‌کشی ایستا فقط-خواندنی + پروب زندهٔ GET-only",
  suites: suiteCounts,
  totals: { asserts: totalPass + totalFail, pass: totalPass, fail: totalFail },
  failed: failed,
  gates: {
    dbSha256Prefix: DB_POST.sha.slice(0, 8),
    dbSize: DB_POST.size,
    hookSha256Prefix: hookSha.slice(0, 8),
    serverWrites: 0,
    aiVlmCalls: 0,
  },
  recovery77: "پیشا-گام این گام — ریست پنهان ۳۸م پلتفرمی (stale .git لنگر O6 عقب ۳۲۵ کامیت از ریموت سربرگ ۱۸۵مین + احیای همان ۳۱ ورودی stale بازیابی ۷۶) — بازیابی صفرتلفاتی reset ff-معادل عین الگوی بازیابی ۲۸/۷۴/۷۵/۷۶ — پشتیبان بایت‌به‌بیت /home/z/recovery77-stale-backup-2026-12-09 — tsc=۰ پس از حذف شبح‌ها — اثبات: docs/qa/recovery77-proof-2026-12-09.json",
};

try {
  writeFileSync(join(ROOT, "docs/qa/r20-server-safe-utils-report-2026-12-09.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log("گزارش نوشته شد: docs/qa/r20-server-safe-utils-report-2026-12-09.json");
} catch (e) {
  console.log(`نوشتن گزارش ناموفق: ${(e as Error).message}`);
}

process.exit(totalFail === 0 ? 0 : 1);
