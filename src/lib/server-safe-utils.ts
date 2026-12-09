/**
 * server-safe-utils — توحید utils سرور-امن (نقشهٔ لانچ پایدار §۱۰ آیتم R20)
 *
 * منبع واحدِ توابع خالصِ اشتراکیِ سمت سرور و کلاینت:
 *   ① زمان تهران — secondsToTehranMidnight (قرارداد U3) + tehranEpochDay
 *   ② هفتهٔ ایرانی — weekStartOf / weekKeyOf / weekIndexOf (شنبهٔ آغازین —
 *      «هماهنگ با weekly-store سمت کلاینت»؛ پسا-R20 هر دو از همین منبع می‌خوانند)
 *   ③ XP-mirror — attemptXp (۱۰ × پاسخ درست + ۲۵ پاداش کامل‌کردن) — فرمول
 *      مشترک رده‌بندی سراسری ×۲ و چالش کلاس ×۱ (رکورد پیشا-توحید: R12 هدف ۴)
 *
 * «سرور-امن» یعنی: تابع خالص بدون side-effect، بدون API گره‌ای، بدون API
 * مرورگر — از مسیرهای API و از ماژول‌های client به یک شکل import می‌شود.
 * پیشا-گام این گام: بازیابی ۷۷ صفرتلفاتی (ریست پنهان ۳۸م پلتفرمی) —
 * docs/qa/recovery77-proof-2026-12-09.json
 */

/** آفست ثابت تهران (UTC+3:30) — بدون DST؛ منبع واحد پسا-R20 (قبلاً در ai-guard تکرار می‌شد) */
export const TEHRAN_UTC_OFFSET_MS = 3.5 * 60 * 60 * 1000;

/** شمارهٔ روز (epochDay) به‌وقت تهران — با تغییرش سقف‌های روزانهٔ AI خودکار ریست می‌شوند */
export function tehranEpochDay(nowMs: number = Date.now()): number {
  return Math.floor((nowMs + TEHRAN_UTC_OFFSET_MS) / 86_400_000);
}

/**
 * ثانیه تا نیمه‌شب بعدی تهران — قرارداد مصوب U3 (R17):
 * عدد صحیح ≥ ۱ و در لحظهٔ دقیق نیمه‌شب = کل شبانه‌روز بعدی (۸۶۴۰۰).
 * منبع واحدِ فیلد secondsToReset در quotaResetInfo مسیرهای AI.
 */
export function secondsToTehranMidnight(nowMs: number = Date.now()): number {
  const intoDay =
    (((nowMs + TEHRAN_UTC_OFFSET_MS) % 86_400_000) + 86_400_000) % 86_400_000;
  return Math.max(1, Math.ceil((86_400_000 - intoDay) / 1000));
}

/** شنبهٔ آغازین هفتهٔ جاری (هفتهٔ ایرانی از شنبه شروع می‌شود) */
export function weekStartOf(now: Date = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  return d;
}

/** کلید هفته = تاریخ شنبهٔ آغازین به شکل YYYY-MM-DD — seed قطعی چالش هفتگی */
export function weekKeyOf(now: Date = new Date()): string {
  const s = weekStartOf(now);
  const mm = String(s.getMonth() + 1).padStart(2, "0");
  const dd = String(s.getDate()).padStart(2, "0");
  return `${s.getFullYear()}-${mm}-${dd}`;
}

/** شمارهٔ هفته برای نمایش (فاصله از شنبهٔ آغازین سال) */
export function weekIndexOf(now: Date = new Date()): number {
  const s = weekStartOf(now);
  const dayOfYear = Math.floor(
    (s.getTime() - new Date(s.getFullYear(), 0, 1).getTime()) / 86400000,
  );
  return Math.floor(dayOfYear / 7) + 1;
}

/**
 * XP هر Attempt — XP-mirror (۱۰ × پاسخ درست + ۲۵ پاداش کامل‌کردن).
 * منبع واحد پسا-R20 برای: /api/leaderboard (تجمیع + جمع دستی «جای تو»)
 * و چالش کلاس /api/class/[code]/challenge — رکورد توافق پیشا-توحید در
 * docs/qa/r12-unit-report-2026-12-07.json (هدف ۴ — ۱۴ assert).
 */
export function attemptXp(correct: number): number {
  return correct * 10 + 25;
}
