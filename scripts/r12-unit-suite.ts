/**
 * R12 — تست واحد منطق خالص (نقشهٔ لانچ پایدار §۱۰ — نخستین آیتم P1 بدون ⛔)
 *
 * فرمان مالک «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها» trace 1a250812d3d4bf3d — پسا-بازیابی ۷۲ صفرتلفاتی.
 * عین متن آیتم R12: «srs-engine · next-action · mulberry32/seed · توافق XP-mirror (حداقل ~۶۰ assert در runner سبک بدون فریم‌ورک)»
 *
 * ویژگی‌ها:
 *  - runner سبک بدون فریم‌ورک (هارنس دست‌ساز assert/eq/section — بدون jest/vitest/bun:test)
 *  - صفر سرور · صفر db-write · صفر AI/VLM — فقط منطق خالص + خواندن فقط-خواندنی سورس برای آزمون توافق
 *  - هدف ۱: srs-engine (SM-2 سه‌درجه‌ای خالص — src/lib/srs-engine.ts)
 *  - هدف ۲: next-action (هستهٔ تصمیم «قدم بعدی» — src/lib/next-action.ts)
 *  - هدف ۳: mulberry32/seed (PRNG قطعی — دو کپی sengin/questions + hashSeed FNV-1a + قطعیت موتور تمرین VIU)
 *  - هدف ۴: توافق XP-mirror (فرمول XP در دو مسیر سروری: leaderboard ×۲ و class-challenge ×۱)
 *
 * اجرا: bun scripts/r12-unit-suite.ts  →  گزارش: docs/qa/r12-unit-report-2026-12-07.json
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  applyGrade,
  newState,
  previewIntervals,
  isDue,
  isNew,
  boxFromState,
  isLeech,
  mergeStates,
  sanitize,
  formatInterval,
  DAY_MS,
  RELEARN_MS,
  LEECH_LAPSES,
  MAX_INTERVAL_DAYS,
  MIN_EASE,
  DEFAULT_EASE,
  type SrsState,
} from "../src/lib/srs-engine";
import { pickNextAction, countDueSrsCards } from "../src/lib/next-action";
import { buildLessonExercises } from "../src/lib/viu-exercise-engine";
import { attemptXp } from "../src/lib/server-safe-utils";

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

// ─────────────────────────── ابزار خواندن سورس (فقط-خواندنی) ───────────────────────────

const ROOT = join(import.meta.dir, "..");
function readSrc(rel: string): string {
  return readFileSync(join(ROOT, rel), "utf8");
}
/** حذف کامنت‌های خطی و فشرده‌سازی فاصله‌ها برای مقایسهٔ ساختاری عین سورس */
function norm(s: string): string {
  return s
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, "");
}
function extractOr(src: string, re: RegExp, label: string): string {
  const m = re.exec(src);
  if (!m) {
    throw new Error(`استخراج سورس ناموفق: ${label}`);
  }
  return m[1];
}

// ═══════════════════════════ هدف ۱ — srs-engine ═══════════════════════════

section("۱ · srs-engine — موتور SM-2 سه‌درجه‌ای خالص");

const NOW = 1_700_000_000_000;

// ثابت‌های قراردادی
eq("DAY_MS = 86400000", DAY_MS, 86_400_000);
eq("RELEARN_MS = 10 دقیقه", RELEARN_MS, 10 * 60_000);
eq("LEECH_LAPSES = 4", LEECH_LAPSES, 4);
eq("MAX_INTERVAL_DAYS = 365", MAX_INTERVAL_DAYS, 365);
eq("MIN_EASE = 1.3", MIN_EASE, 1.3);
eq("DEFAULT_EASE = 2.5", DEFAULT_EASE, 2.5);

// کارت نو
const fresh = newState(NOW);
eq("کارت نو: ease پیش‌فرض 2.5", fresh.ease, 2.5);
eq("کارت نو: interval=0 · reps=0 · lapses=0 · streak=0 · lastGrade=null", [fresh.interval, fresh.reps, fresh.lapses, fresh.streak, fresh.lastGrade], [0, 0, 0, 0, null]);
eq("کارت نو: dueAt = now", fresh.dueAt, NOW);

// درجهٔ ۰ — «نمی‌دونم»
const g0 = applyGrade(undefined, 0, NOW);
eq("نمی‌دونم: بازآموزی dueAt = now+۱۰دقیقه", g0.dueAt, NOW + RELEARN_MS);
eq("نمی‌دونم: lapses=1 · reps=1 · streak=0 · lastGrade=0", [g0.lapses, g0.reps, g0.streak, g0.lastGrade], [1, 1, 0, 0]);
eq("نمی‌دونم: ease 2.5→2.3", g0.ease, 2.3);
ok("نمی‌دونم: interval ≈ RELEARN_MS/DAY_MS", Math.abs(g0.interval - RELEARN_MS / DAY_MS) < 1e-9);

// درجهٔ ۱ — «سخت» روی کارت نو
const g1 = applyGrade(undefined, 1, NOW);
eq("سختِ کارت نو: interval = 0.25 روز (۶ ساعت)", g1.interval, 0.25);
eq("سختِ کارت نو: ease 2.5→2.35 · reps=1 · streak=1 · lastGrade=1", [g1.ease, g1.reps, g1.streak, g1.lastGrade], [2.35, 1, 1, 1]);
eq("سختِ کارت نو: dueAt = now+۶ساعت", g1.dueAt, NOW + 0.25 * DAY_MS);

// درجهٔ ۲ — «بلد بودم» روی کارت نو
const g2 = applyGrade(undefined, 2, NOW);
eq("بلد بودمِ کارت نو: interval = 1 روز (فردا)", g2.interval, 1);
eq("بلد بودمِ کارت نو: ease بدون تغییر 2.5", g2.ease, 2.5);

// زنجیرهٔ نمایی: ۱ → ۳ → ۷٫۵ → ۱۸٫۷۵
const s1 = applyGrade(undefined, 2, NOW);
const s2 = applyGrade(s1, 2, NOW);
const s3 = applyGrade(s2, 2, NOW);
const s4 = applyGrade(s3, 2, NOW);
eq("زنجیرهٔ بلد بودم: 1→3 (قاعدهٔ reps≤2)", s2.interval, 3);
eq("زنجیرهٔ بلد بودم: 3→7.5 (interval×ease)", s3.interval, 7.5);
eq("زنجیرهٔ بلد بودم: 7.5→18.75", s4.interval, 18.75);
eq("رشد نمایی همیشه ≥ interval+۱", s4.interval >= s3.interval + 1, true);
eq("زنجیره: reps=4 · streak=4 · lastGrade=2", [s4.reps, s4.streak, s4.lastGrade], [4, 4, 2]);

// «سخت» از میانهٔ زنجیره — ×۱.۲ محتاطانه
const hard = applyGrade(s3, 1, NOW);
eq("سخت از interval=7.5 → ×1.2 = 9", hard.interval, 9);
eq("سخت: ease 2.5→2.35", hard.ease, 2.35);

// بازآموزی پس از فراموشی — reps شامل فراموشی‌هاست؛ پس از lapse شاخهٔ رشد (interval+۱) فعال می‌شود
const relapsed = applyGrade(applyGrade(applyGrade(undefined, 2, NOW), 0, NOW), 2, NOW);
ok("پس از lapse: بلد بودم → شاخهٔ رشد interval+۱ ≈ ۱٫۰۰۷ روز", Math.abs(relapsed.interval - (1 + RELEARN_MS / DAY_MS)) < 1e-9);
eq("پس از lapse: reps شمارش کامل (۳) و streak ریست‌شده سپس ۱", [relapsed.reps, relapsed.streak, relapsed.lastGrade], [3, 1, 2]);

// کف ease — فراموشی مکرر هرگز زیر 1.3 نمی‌رود
let easeCard: SrsState | undefined = undefined;
for (let i = 0; i < 10; i++) easeCard = applyGrade(easeCard, 0, NOW);
eq("کف ease پس از ۱۰ فراموشی = 1.3", easeCard!.ease, 1.3);
eq("۱۰ فراموشی: lapses=10", easeCard!.lapses, 10);

// سقف فاصله — ۳۶۵ روز
let capped: SrsState | undefined = applyGrade(undefined, 2, NOW);
for (let i = 0; i < 30; i++) capped = applyGrade(capped, 2, NOW);
eq("سقف فاصله پس از رشد نمایی = 365", capped!.interval, 365);
ok("سقف: هرگز از MAX_INTERVAL_DAYS عبور نمی‌کند", capped!.interval <= MAX_INTERVAL_DAYS);

// leech — کارت دردسرساز
const leech4 = (() => {
  let s: SrsState | undefined = undefined;
  for (let i = 0; i < 4; i++) s = applyGrade(s, 0, NOW);
  return s!;
})();
eq("۴ فراموشی = leech", isLeech(leech4), true);
eq("۳ فراموشی هنوز leech نیست", isLeech(applyGrade(applyGrade(applyGrade(undefined, 0, NOW), 0, NOW), 0, NOW)), false);
eq("کارت ناموجود leech نیست", isLeech(undefined), false);

// isDue / isNew
eq("سررسید گذشته → isDue", isDue({ ...newState(NOW), reps: 1, dueAt: NOW - 1 }, NOW), true);
eq("سررسید همین لحظه → isDue", isDue({ ...newState(NOW), reps: 1, dueAt: NOW }, NOW), true);
eq("سررسید آینده → not isDue", isDue({ ...newState(NOW), reps: 1, dueAt: NOW + 1 }, NOW), false);
eq("کارت ناموجود → not isDue", isDue(undefined, NOW), false);
eq("کارت ناموجود → isNew", isNew(undefined), true);
eq("reps=0 → isNew", isNew(newState(NOW)), true);
eq("reps=4 → not isNew", isNew(s4), false);

// جعبهٔ نمایشی — مرزهای ۱/۳/۷/۱۴/۳۰
const boxCases: [number, number][] = [
  [0, 0],
  [0.9, 0],
  [1, 1],
  [2.9, 1],
  [3, 2],
  [6.9, 2],
  [7, 3],
  [13.9, 3],
  [14, 4],
  [29.9, 4],
  [30, 5],
  [365, 5],
];
let boxOk = true;
for (const [iv, want] of boxCases) {
  const got = boxFromState({ ...newState(NOW), interval: iv });
  if (got !== want) {
    boxOk = false;
    console.log(`    boxFromState(${iv}) = ${got} — انتظار ${want}`);
  }
}
ok(`boxFromState مرزهای ۱۲گانهٔ ۰..۵ (${boxCases.length} حالت)`, boxOk);
eq("کارت ناموجود → جعبهٔ ۰", boxFromState(undefined), 0);

// mergeStates — ادغام دو دستگاه
const mA: SrsState = { ...newState(NOW), reps: 5, interval: 10, ease: 2.5, lapses: 1, streak: 3, dueAt: 1000 };
const mB: SrsState = { ...newState(NOW), reps: 7, interval: 8, ease: 2.2, lapses: 0, streak: 4, dueAt: 900 };
const merged = mergeStates(mA, mB)!;
eq("ادغام: برنده = reps بیشتر (b)", [merged.reps, merged.interval, merged.dueAt], [7, 8, 900]);
eq("ادغام: شمارنده‌ها هرگز کم نمی‌شوند (max)", [merged.lapses, merged.streak], [1, 4]);
eq("ادغام: ease محافظه‌کارانه = min", merged.ease, 2.2);
const mC = mergeStates(
  { ...newState(NOW), reps: 5, interval: 10, ease: 2.5, dueAt: 1000 },
  { ...newState(NOW), reps: 5, interval: 12, ease: 2.5, dueAt: 800 },
)!;
eq("ادغام با reps برابر: برنده = فاصلهٔ بزرگ‌تر", mC.interval, 12);
const mD = mergeStates(
  { ...newState(NOW), reps: 5, interval: 10, ease: 2.5, dueAt: 1000 },
  { ...newState(NOW), reps: 5, interval: 10, ease: 2.5, dueAt: 2000 },
)!;
eq("ادغام با reps/interval برابر: برنده = سررسید جدیدتر", mD.dueAt, 2000);
eq("ادغام با یک‌طرفهٔ ناموجود = sanitize(موجود)", mergeStates(undefined, mB)!.ease, 2.2);
eq("ادغام دو ناموجود = undefined", mergeStates(undefined, undefined), undefined);

// sanitize — پالایش دادهٔ خراب از سرور/localStorage
eq("sanitize(null) = undefined", sanitize(null), undefined);
const sEmpty = sanitize({})!;
eq("sanitize({}): ease=2.5 · interval=0", [sEmpty.ease, sEmpty.interval], [2.5, 0]);
eq("sanitize: ease 99 → سقف 3.5", sanitize({ ease: 99 })!.ease, 3.5);
eq("sanitize: ease 0 → کف 1.3", sanitize({ ease: 0 })!.ease, 1.3);
eq("sanitize: interval -5 → 0", sanitize({ interval: -5 })!.interval, 0);
eq("sanitize: interval 9999 → سقف 365", sanitize({ interval: 9999 })!.interval, 365);
eq("sanitize: reps -3 → 0", sanitize({ reps: -3 })!.reps, 0);
eq("sanitize: reps 1e9 → سقف 99999", sanitize({ reps: 1e9 })!.reps, 99999);
eq("sanitize: reps رشته‌ای «7» → 7 (عدد سازگار)", sanitize({ reps: "7" })!.reps, 7);
eq("sanitize: NaN → fallback", sanitize({ ease: NaN })!.ease, DEFAULT_EASE);
eq("sanitize: lastGrade «2» رشته‌ای → null", sanitize({ lastGrade: "2" })!.lastGrade, null);
eq("sanitize: lastGrade 1 معتبر → 1", sanitize({ lastGrade: 1 })!.lastGrade, 1);
const sBadDue = sanitize({ dueAt: 1e14 })!;
ok("sanitize: dueAt خارج از بازه → fallback معتبر", sBadDue.dueAt > 0 && sBadDue.dueAt < 1e13);

// خالص بودن — ورودی هرگز جهش نمی‌کند
const purePrev: SrsState = { ...newState(NOW), reps: 3, interval: 4, ease: 2.4, lapses: 1, streak: 2, dueAt: NOW };
const pureSnapshot = JSON.stringify(purePrev);
applyGrade(purePrev, 0, NOW);
mergeStates(purePrev, mA);
eq("applyGrade/mergeStates خالص‌اند — ورودی دست‌نخورده", JSON.stringify(purePrev), pureSnapshot);

// previewIntervals — پیش‌نمایش سه دکمه روی کارت نو
eq("پیش‌نمایش کارت نو: [۱۰دقیقه، ۶ساعت، ۱روز]", previewIntervals(undefined, NOW), [600_000, 21_600_000, 86_400_000]);
const pvMature = previewIntervals({ ...newState(NOW), reps: 5, interval: 10, ease: 2.5, dueAt: NOW }, NOW);
ok("پیش‌نمایش کارت بالغ: نمایی > سخت > فراموشی", pvMature[2] > pvMature[1] && pvMature[1] > pvMature[0]);

// formatInterval — قالب فارسی
eq("قالب ۳۰ثانیه = لحظه‌ای", formatInterval(30_000), "لحظه‌ای");
eq("قالب ۱۰دقیقه", formatInterval(600_000), "۱۰ دقیقه");
eq("قالب دقیقهٔ مرزی ۶۰هزارms", formatInterval(60_000), "۱ دقیقه");
eq("قالب ۲ساعت", formatInterval(7_200_000), "۲ ساعت");
eq("قالب ۳روز", formatInterval(3 * DAY_MS), "۳ روز");
eq("قالب ۳۵روز → ماه", formatInterval(35 * DAY_MS), "۱ ماه");
eq("قالب ۴۰۰روز → سال", formatInterval(400 * DAY_MS), "۱ سال");

// ═══════════════════════════ هدف ۲ — next-action ═══════════════════════════

section("۲ · next-action — هستهٔ تصمیم «قدم بعدی» (۸ سطح اولویت)");

const baseInputs = {
  freshUser: false,
  classRole: null,
  liveActive: false,
  openAssignments: [] as { title: string; dueAt?: string | null; createdAt?: string | null }[],
  dueCount: 0,
  goalRemaining: 0,
  mistakeCount: 0,
  missions: [] as { title: string; done?: boolean; claimed?: boolean }[],
  dailyDoneToday: true,
  weeklyDoneThisWeek: true,
  now: NOW,
};

// ۰) خوش‌آمد
eq("خوش‌آمد: کاربر تازهٔ بی‌سیگنال → quiz", pickNextAction({ ...baseInputs, freshUser: true }), { id: "welcome", target: "quiz" });
eq("خوش‌آمد سرکوب با خطا (A3/A8): mistakeCount=1 → دفتر خطاها", pickNextAction({ ...baseInputs, freshUser: true, mistakeCount: 1 }).id, "mistakes");
eq("خوش‌آمد سرکوب با آزمون زندهٔ دانش‌آموز", pickNextAction({ ...baseInputs, freshUser: true, classRole: "student", liveActive: true }).id, "live-quiz");
eq("خوش‌آمد سرکوب با تکلیف باز دانش‌آموز", pickNextAction({ ...baseInputs, freshUser: true, classRole: "student", openAssignments: [{ title: "تکلیف ۱" }] }).id, "assignment");
eq("نقش student به‌تنهایی خوش‌آمد را سرکوب نمی‌کند (A8)", pickNextAction({ ...baseInputs, freshUser: true, classRole: "student" }).id, "welcome");
eq("freshUser غیربولی «yes» → false سخت‌گیرانه (بهBool)", pickNextAction({ ...baseInputs, freshUser: "yes" }).id, "continue");

// ۱) قلمرو کلاس
eq("آزمون زنده مقدم بر تکلیف (A1)", pickNextAction({ ...baseInputs, classRole: "student", liveActive: true, openAssignments: [{ title: "A" }] }).id, "live-quiz");
const asgFuture = pickNextAction({
  ...baseInputs,
  classRole: "student",
  openAssignments: [{ title: "تمرین فصل ۲", dueAt: new Date(NOW + 86_400_000).toISOString(), createdAt: new Date(NOW - 1000).toISOString() }],
});
eq("تکلیف باز: id/target/title", [asgFuture.id, asgFuture.target], ["assignment", "class"]);
eq("تکلیف با مهلت آینده: overdue=false (A5)", (asgFuture as { overdue: boolean }).overdue, false);
const asgPast = pickNextAction({
  ...baseInputs,
  classRole: "student",
  openAssignments: [{ title: "تمرین فصل ۱", dueAt: new Date(NOW - 86_400_000).toISOString() }],
});
eq("تکلیف با مهلت گذشته: overdue=true — همچنان پیشنهاد می‌شود (A5)", (asgPast as { overdue: boolean }).overdue, true);
const asgNoDue = pickNextAction({ ...baseInputs, classRole: "student", openAssignments: [{ title: "بدون مهلت", dueAt: null }] });
eq("تکلیف بدون مهلت: overdue=false · dueAt=null", [(asgNoDue as { overdue: boolean }).overdue, (asgNoDue as { dueAt: string | null }).dueAt], [false, null]);
const asgBadDue = pickNextAction({ ...baseInputs, classRole: "student", openAssignments: [{ title: "مهلت خراب", dueAt: "not-a-date" }] });
eq("رشتهٔ تاریخ خراب: overdue=false (ایمن)", (asgBadDue as { overdue: boolean }).overdue, false);
eq("معلم هرگز سیگنال کلاسی دانش‌آموز ندارد (A4)", pickNextAction({ ...baseInputs, classRole: "teacher", liveActive: true, openAssignments: [{ title: "X" }], dueCount: 2 }).id, "srs-due");
eq("openAssignments غیرآرایه‌ای → بدون تکلیف، بدون کرش", pickNextAction({ ...baseInputs, classRole: "student", openAssignments: " خراب " as unknown as [] }).id, "continue");

// tie-break تکالیف
const tb = pickNextAction({
  ...baseInputs,
  classRole: "student",
  openAssignments: [
    { title: "دورتر", dueAt: new Date(NOW + 9000).toISOString(), createdAt: new Date(NOW - 1000).toISOString() },
    { title: "نزدیک‌تر", dueAt: new Date(NOW + 5000).toISOString(), createdAt: new Date(NOW - 9000).toISOString() },
  ],
});
eq("tie-break: نزدیک‌ترین مهلت مقدم بر جدیدترِ ساخت", (tb as { title: string }).title, "نزدیک‌تر");
const tbNull = pickNextAction({
  ...baseInputs,
  classRole: "student",
  openAssignments: [
    { title: "بی‌مهلت" },
    { title: "با مهلت", dueAt: new Date(NOW + 5000).toISOString() },
  ],
});
eq("tie-break: مهلت نامشخص همیشه آخر", (tbNull as { title: string }).title, "با مهلت");
const tbCreated = pickNextAction({
  ...baseInputs,
  classRole: "student",
  openAssignments: [
    { title: "کهنه‌تر", dueAt: new Date(NOW + 5000).toISOString(), createdAt: new Date(NOW - 5000).toISOString() },
    { title: "تازه‌تر", dueAt: new Date(NOW + 5000).toISOString(), createdAt: new Date(NOW - 1000).toISOString() },
  ],
});
eq("tie-break با مهلت برابر: createdAt تازه‌تر مقدم", (tbCreated as { title: string }).title, "تازه‌تر");

// ۲-۴) SRS · هدف روزانه · دفتر خطاها
eq("کارت سررسید SRS → review با count", pickNextAction({ ...baseInputs, dueCount: 3 }), { id: "srs-due", target: "review", count: 3 });
eq("dueCount نامعتبر (NaN) → ۰ (نبود سیگنال)", pickNextAction({ ...baseInputs, dueCount: Number.NaN }).id, "continue");
eq("dueCount منفی → ۰", pickNextAction({ ...baseInputs, dueCount: -5 }).id, "continue");
eq("ماندهٔ هدف روزانه → flashcards با remaining", pickNextAction({ ...baseInputs, goalRemaining: 5 }), { id: "daily-goal", target: "flashcards", remaining: 5 });
eq("هدف مقدم بر دفتر خطاها", pickNextAction({ ...baseInputs, goalRemaining: 1, mistakeCount: 2 }).id, "daily-goal");
eq("دفتر خطاها → notebook با count", pickNextAction({ ...baseInputs, mistakeCount: 4 }), { id: "mistakes", target: "notebook", count: 4 });
eq("goalRemaining نامعتبر (Infinity) → ۰", pickNextAction({ ...baseInputs, goalRemaining: Number.POSITIVE_INFINITY }).id, "continue");

// ۵) مأموریت‌ها
eq("مأموریت claimable مقدم بر ناتمامِ جلوتر", pickNextAction({
  ...baseInputs,
  missions: [{ title: "ناتمام", done: false }, { title: "قابل‌دریافت", done: true, claimed: false }],
}), { id: "mission", target: "rewards", title: "قابل‌دریافت", claimable: true });
eq("اولین ناتمام به‌ترتیب آرایه (claimable:false)", pickNextAction({
  ...baseInputs,
  missions: [{ title: "دریافت‌شده", done: true, claimed: true }, { title: "ناتمام ۱", done: false }, { title: "ناتمام ۲", done: false }],
}), { id: "mission", target: "rewards", title: "ناتمام ۱", claimable: false });
eq("done∧claimed قابل‌دریافت نیست — به بن‌بست می‌رسد", pickNextAction({ ...baseInputs, missions: [{ title: "دریافت‌شده", done: true, claimed: true }] }).id, "continue");
eq("done∧claimed: عبور تا چالش هفتگی وقتی هفتگی انجام‌نشده", pickNextAction({ ...baseInputs, weeklyDoneThisWeek: false, missions: [{ title: "دریافت‌شده", done: true, claimed: true }] }).id, "weekly-challenge");
eq("missions غیرآرایه‌ای → بدون کرش", pickNextAction({ ...baseInputs, missions: null as unknown as [] }).id, "continue");

// ۶-۷) چالش‌ها و بن‌بست
eq("چالش روزانه مقدم بر هفتگی", pickNextAction({ ...baseInputs, dailyDoneToday: false, weeklyDoneThisWeek: false }).id, "daily-challenge");
eq("روزانهٔ انجام‌شده → چالش هفتگی", pickNextAction({ ...baseInputs, dailyDoneToday: true, weeklyDoneThisWeek: false }).id, "weekly-challenge");
eq("weeklyDone غیربولی (۱) → false سخت‌گیرانه", pickNextAction({ ...baseInputs, dailyDoneToday: true, weeklyDoneThisWeek: 1 as unknown as boolean }).id, "weekly-challenge");
eq("بن‌بست: همه‌چیز انجام → ادامهٔ مطالعه contents", pickNextAction({ ...baseInputs }), { id: "continue", target: "contents" });

// فرمول سررسید A6 — countDueSrsCards (هم‌خوان با review-view)
const dueNow = countDueSrsCards(
  {
    a: { reps: 2, dueAt: NOW - 1 },
    b: { reps: 0, dueAt: NOW - 1 },
    c: { reps: 5, dueAt: NOW + 1 },
    d: { reps: "3", dueAt: String(NOW - 1) },
    e: " خراب ",
    f: null,
  },
  NOW,
);
eq("countDueSrsCards: reps>0 ∧ dueAt≤now → فقط a و d", dueNow, 2);
eq("countDueSrsCards(null) = 0", countDueSrsCards(null, NOW), 0);
eq("countDueSrsCards({}) = 0", countDueSrsCards({}, NOW), 0);
eq("کارت با reps=0 هرگز سررسید شمرده نمی‌شود (عین فرمول A6)", countDueSrsCards({ x: { reps: 0, dueAt: NOW - 9 } }, NOW), 0);

// ═══════════════════════════ هدف ۳ — mulberry32/seed ═══════════════════════════

section("۳ · mulberry32/seed — PRNG قطعی و توافق دو کپی");

const ENGINE_SRC = readSrc("src/lib/viu-exercise-engine.ts");
const QUESTIONS_SRC = readSrc("src/app/api/questions/route.ts");
const LEADERBOARD_SRC = readSrc("src/app/api/leaderboard/route.ts");
const CHALLENGE_SRC = readSrc("src/app/api/class/[code]/challenge/route.ts");

let mbEngine = "";
let mbQuestions = "";
try {
  mbEngine = norm(extractOr(ENGINE_SRC, /function mulberry32\(seed: number\) \{([\s\S]*?)\n\}/, "mulberry32@engine"));
  mbQuestions = norm(extractOr(QUESTIONS_SRC, /function mulberry32\(seed: number\) \{([\s\S]*?)\n\}/, "mulberry32@questions"));
  ok("استخراج بدنهٔ mulberry32 از هر دو سورس موفق", mbEngine.length > 100 && mbQuestions.length > 100);
  eq("توافق بایتی دو کپی mulberry32 (engine ↔ questions)", mbEngine, mbQuestions);
  ok("ثابت canonical 0x6d2b79f5 در بدنه", mbEngine.includes("0x6d2b79f5"));
  ok("شیفت نهایی >>> 14 در بدنه", mbEngine.includes(">>>14"));
  ok("نرمال‌ساز 4294967296 در بدنه", mbEngine.includes("4294967296"));
} catch (e) {
  ok(`استخراج mulberry32: ${(e as Error).message}`, false);
}

// رفتار مرجع — الگوریتم canonical (همان ثابت‌ها) با وکتورهای طلایی
function refMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    const t = Math.imul(a ^ (a >>> 15), 1 | a);
    const u = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((u ^ (u >>> 14)) >>> 0) / 4294967296;
  };
}
const rA = refMulberry32(42);
const rA2 = refMulberry32(42);
const seq1 = [rA2(), rA2(), rA2(), rA2(), rA2()];
const seq2 = (() => {
  const r = refMulberry32(42);
  return [r(), r(), r(), r(), r()];
})();
eq("دو نمونهٔ هم‌بذر: توالی ۵تایی یکسان", seq1, seq2);
eq("قطعیت: seed 42 → سه عدد اول (وکتور ثابت)", [rA(), rA(), rA()], [0.6011037519201636, 0.44829055899754167, 0.8524657934904099]);
const rB = refMulberry32(1);
eq("حساسیت به بذر: seed 1 ≠ seed 42", refMulberry32(1)() !== 0.6011037519201636, true);
eq("اولین خروجی seed 1 (وکتور ثابت)", rB(), 0.6270739405881613);
let inRange = true;
const rRange = refMulberry32(20261207);
for (let i = 0; i < 1000; i++) {
  const v = rRange();
  if (!(v >= 0 && v < 1)) {
    inRange = false;
    break;
  }
}
ok("۱۰۰۰ نمونه: همه در [0,1)", inRange);

// hashSeed — FNV-1a ۳۲بیتی (مسیر questions)
try {
  const hs = norm(extractOr(QUESTIONS_SRC, /function hashSeed\(input: string\): number \{([\s\S]*?)\n\}/, "hashSeed"));
  ok("ثابت offset basis 2166136261 در hashSeed", hs.includes("2166136261"));
  ok("ثابت prime 16777619 در hashSeed", hs.includes("16777619"));
  ok("خروجی unsigned (>>>0) در hashSeed", hs.includes(">>>0"));
} catch (e) {
  ok(`استخراج hashSeed: ${(e as Error).message}`, false);
}
function refHashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
eq("FNV-1a رشتهٔ خالی = offset basis", refHashSeed(""), 2166136261);
eq("FNV-1a «a» = وکتور منتشرشده", refHashSeed("a"), 3826002220);
eq("FNV-1a «foobar» = وکتور قطعی", refHashSeed("foobar"), 3214735720);
eq("FNV-1a قطعیت: دو فراخوانی هم‌ارز", refHashSeed("tyv-biz") === refHashSeed("tyv-biz"), true);
eq("FNV-1a در بازهٔ ۳۲بیتی بدون علامت", refHashSeed("vision-one") <= 4294967295, true);

// قطعیت در سطح موتور واقعی (mulberry32 خصوصی داخل buildLessonExercises اجرا می‌شود)
const WORDS = [
  { word: "manage", meaning: "مدیریت کردن", lesson: 3, lessonLabel: "درس ۳", pos: "v." },
  { word: "company", meaning: "شرکت", lesson: 3, lessonLabel: "درس ۳", pos: "n." },
  { word: "employee", meaning: "کارمند", lesson: 3, lessonLabel: "درس ۳", pos: "n." },
  { word: "office", meaning: "دفتر", lesson: 3, lessonLabel: "درس ۳", pos: "n." },
  { word: "meeting", meaning: "جلسه", lesson: 3, lessonLabel: "درس ۳", pos: "n." },
  { word: "salary", meaning: "حقوق", lesson: 3, lessonLabel: "درس ۳", pos: "n." },
];
const engA = buildLessonExercises({ lesson: 3, words: WORDS, sentences: [], seed: 3 });
const engA2 = buildLessonExercises({ lesson: 3, words: WORDS, sentences: [], seed: 3 });
const engB = buildLessonExercises({ lesson: 3, words: WORDS, sentences: [], seed: 4 });
eq("موتور VIU: هم‌بذر → خروجی بایت‌به‌بیت یکسان", JSON.stringify(engA), JSON.stringify(engA2));
ok("موتور VIU: بذر متفاوت → خروجی متفاوت", JSON.stringify(engA) !== JSON.stringify(engB));
eq("بذر پیش‌فرض = شمارهٔ درس (seed ?? lesson)", JSON.stringify(buildLessonExercises({ lesson: 3, words: WORDS, sentences: [] })), JSON.stringify(engA));
ok("موتور VIU با ۶ واژه: تمرین تولید شد", engA.items.length > 0);
ok("موتور VIU: تطبیق واژه-معنی از واژه‌های واقعی", engA.items.some((it) => it.kind === "word-meaning-match"));
ok("موتور VIU: بدون جمله، تمرین جمله‌ساز صادقانه skip می‌شود نه جعل", ["contextual-meaning", "fill-blank", "sentence-completion"].every((k) => engA.skipped.some((s) => s.kind === k)));

// گار صداقت — صفر تولید محتوا از دادهٔ نامعتبر
const engEmpty = buildLessonExercises({ lesson: 1, words: [], sentences: [] });
eq("بدون واژه: صفر تمرین جعلی", engEmpty.items.length, 0);
ok("بدون واژه: skip با دلیل صادقانه ثبت می‌شود", engEmpty.skipped.length > 0);
const engFiltered = buildLessonExercises({
  lesson: 2,
  words: [
    { word: "manage", meaning: "مدیریت کردن", lesson: 2, lessonLabel: "درس ۲" },
    { word: "company", meaning: "شرکت", lesson: 2, lessonLabel: "درس ۲" },
    { word: "ghost", meaning: "", lesson: 2, lessonLabel: "درس ۲" },
    { word: "ghost2", meaning: "漢字", lesson: 2, lessonLabel: "درس ۲" },
  ],
  sentences: [],
});
const matchItem = engFiltered.items.find((it) => it.kind === "word-meaning-match") as { pairs: { word: string }[] } | undefined;
ok("واژهٔ بی‌معنا/غیرفارسی از پالایش می‌گذرد (گار validFa)", matchItem !== undefined && matchItem.pairs.length === 2);

// ═══════════════════════ هدف ۴ — توافق XP-mirror (پسا-توحید R20 — منبع واحد) ═══════════════════════

// پسا-R20: فرمول از سه نقطهٔ تکراری به منبع واحد src/lib/server-safe-utils.ts
// منتقل شد (آیتم R20 نقشهٔ لانچ پایدار). توافق اکنون از مسیر «منبع واحد + سیم‌کشی»
// اثبات می‌شود: رفتار قراردادی از import مستقیم + هر ۳ نقطهٔ پیشین از همان تابع.
section("۴ · توافق XP-mirror — پسا-توحید R20: منبع واحد attemptXp در server-safe-utils");

// رفتار قراردادی — ۱۰×پاسخ‌درست + ۲۵ پاداش کامل‌کردن (import مستقیم از منبع واحد)
eq("قرارداد: ۰ پاسخ درست = ۲۵ (پاداش کامل‌کردن)", attemptXp(0), 25);
eq("قرارداد: ۱ پاسخ = ۳۵", attemptXp(1), 35);
eq("قرارداد: ۲ پاسخ = ۴۵", attemptXp(2), 45);
eq("قرارداد: ۵ پاسخ = ۷۵", attemptXp(5), 75);
eq("قرارداد: ۱۰ پاسخ = ۱۲۵", attemptXp(10), 125);
eq("قرارداد: ۲۰ پاسخ = ۲۲۵", attemptXp(20), 225);
eq("قرارداد: ۴۰ پاسخ = ۴۲۵", attemptXp(40), 425);

// سیم‌کشی ایستا — هر ۳ نقطهٔ پیشین از منبع واحد می‌خوانند (کپی محلی حذف شده)
const SAFE_SRC = readSrc("src/lib/server-safe-utils.ts");
ok("منبع واحد: فرمول عین سورس ×۱۰ و +۲۵ (نه مقادیر دیگر)", norm(SAFE_SRC).includes("correct*10+25"));
ok("چالش کلاس: کپی محلی attemptScore حذف شد — import از منبع واحد",
  CHALLENGE_SRC.includes("server-safe-utils") && CHALLENGE_SRC.includes("attemptXp") &&
  !CHALLENGE_SRC.includes("function attemptScore"));
ok("چالش کلاس — نقطهٔ رده‌بندی از منبع واحد", CHALLENGE_SRC.includes("attemptXp(r.correct)"));
ok("رده‌بندی — تجمیع از منبع واحد", LEADERBOARD_SRC.includes("g.xp += attemptXp(r.correct)"));
ok("رده‌بندی — جمع دستی «جای تو» از منبع واحد", LEADERBOARD_SRC.includes("s + attemptXp(r.correct)"));
ok("رده‌بندی: فرمول تحت‌اللفظی باقی نمانده", !norm(LEADERBOARD_SRC).includes("correct*10+25"));
ok("توافق ۱↔۲-الف↔۲-ب: هر سه نقطهٔ پیشین یک تابع مشترک را صدا می‌زنند",
  SAFE_SRC.includes("export function attemptXp") && CHALLENGE_SRC.includes("attemptXp(r.correct)") &&
  LEADERBOARD_SRC.includes("attemptXp(r.correct)"));

// ═══════════════════════════ جمع‌بندی و گزارش ═══════════════════════════

const totalFail = suiteCounts.reduce((s, x) => s + x.fail, 0);
const totalPass = suiteCounts.reduce((s, x) => s + x.pass, 0);
console.log("\n═══════════════════════════════════════");
console.log(`R12 — مجموع assert: ${totalPass + totalFail} · PASS: ${totalPass} · FAIL: ${totalFail}`);
for (const s of suiteCounts) {
  console.log(`  ${s.fail === 0 ? "✅" : "❌"} ${s.name} — ${s.pass} pass / ${s.fail} fail`);
}
if (failed.length) {
  console.log("شکست‌ها:");
  for (const f of failed) console.log(`  - ${f}`);
}

const report = {
  id: "r12-unit-suite",
  date: "2026-12-07",
  jalali: "۱۴۰۵/۹/۱۶",
  roadmap: "نقشهٔ لانچ پایدار §۱۰ — R12 (نخستین آیتم P1) — عین متن: «srs-engine · next-action · mulberry32/seed · توافق XP-mirror (حداقل ~۶۰ assert در runner سبک بدون فریم‌ورک)»",
  runner: "scripts/r12-unit-suite.ts — bun 1.3.14 — هارنس دست‌ساز بدون فریم‌ورک (بدون jest/vitest/bun:test)",
  purity: "صفر سرور · صفر db-write · صفر AI/VLM — فقط توابع خالص + خواندن فقط-خواندنی سورس برای آزمون توافق",
  suites: suiteCounts,
  totals: { asserts: totalPass + totalFail, pass: totalPass, fail: totalFail, minRequiredAsserts: 60 },
  failed: failed,
  gates: {
    lint: "pending",
    tsc: "pending",
    healthSmoke: "pending",
    syncGuard: "pending",
    dbSha256Prefix: "b1c28519", // رکورد پسا-R19 (باز-لنگر پس از تغییر db مصوب آیتم R19 — جدول SearchIndexCache) — رکوردهای تاریخی: R12=8c9af47f · پسا-R15=550ec422 در گزارش‌های همان گام‌ها محفوظ است
    dbSize: 6168576,
    hookSha256Prefix: "ee679bc1",
    serverWrites: 0,
    aiVlmCalls: 0,
  },
  recovery72: "پیشا-گام این گام — ریست پنهان ۷۲م (واریانت rc67: stale .git + worktree هیبریدی) — بازیابی صفرتلفاتی به backup/main = c216538 (وضعیت مالک-تأیید R11 CLOSED) — اثبات: docs/qa/recovery72-proof-2026-12-07.json",
  r20Rerun: "اجرای مجدد در گام R20 (۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹) — هدف ۴ پسا-توحید انطباق یافت: توافق از مسیر «منبع واحد attemptXp + سیم‌کشی ایستا» (۱۰/۱۰ سطح قبلی — تعداد assert بخش ۴ حفظ شد: ۱۴) — رکورد db باز-لنگر شد به پسا-R19",
  r20RerunDate: "2026-12-09",
  jalaliR20Rerun: "۱۴۰۵/۹/۱۸",
};

try {
  writeFileSync(join(ROOT, "docs/qa/r12-unit-report-2026-12-07.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
  console.log("گزارش نوشته شد: docs/qa/r12-unit-report-2026-12-07.json");
} catch (e) {
  console.log(`نوشتن گزارش ناموفق: ${(e as Error).message}`);
}

process.exit(totalFail === 0 ? 0 : 1);
