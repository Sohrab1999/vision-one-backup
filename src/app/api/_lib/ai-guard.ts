// ابزارهای مشترک کنترل هزینهٔ مسیرهای هوش مصنوعی (فاز ۸) — کش حافظه + سقف روزانهٔ فراخوانی
// این پوشه با پیشوند _ از روتینگ App Router مستثنی است.

import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import {
  secondsToTehranMidnight,
  tehranEpochDay,
  TEHRAN_UTC_OFFSET_MS,
} from "@/lib/server-safe-utils";

// R20 — توحید utils سرور-امن: tehranEpochDay و secondsToTehranMidnight از
// منبع واحد src/lib/server-safe-utils می‌آیند (صفر کپی محلی).
export { tehranEpochDay };

/** کش حافظهٔ کوچک با سقف تعداد ورودی (LRU ساده) — پاسخ تکراری بدون فراخوانی LLM */
export class BoundedCache {
  private readonly cap: number;
  private readonly map = new Map<string, string>();

  constructor(cap: number) {
    this.cap = cap;
  }

  get(key: string): string | undefined {
    const value = this.map.get(key);
    if (value === undefined) return undefined;
    this.map.delete(key); // تازه‌سازی ترتیب استفاده
    this.map.set(key, value);
    return value;
  }

  set(key: string, value: string): void {
    this.map.delete(key);
    this.map.set(key, value);
    while (this.map.size > this.cap) {
      const oldest = this.map.keys().next();
      if (oldest.done) break;
      this.map.delete(oldest.value);
    }
  }
}

interface DailyEntry {
  day: number;
  count: number;
}

/** Map روزانهٔ مشترک بین مسیرهای AI — اسکوپ هر مسیر با پیشوند کلید جدا می‌شود */
const DAILY = new Map<string, DailyEntry>();
const DAILY_MAX_KEYS = 400;

/**
 * یک واحد از سقف روزانهٔ کاربر را مصرف می‌کند.
 * true → مجاز است (یک واحد مصرف شد)؛ false → سقف پر شده است.
 * Map روزانه با ریست خودکار در تغییر epochDay و پاک‌سازی کلیدهای روزهای قبل.
 */
export function consumeDailyQuota(userKey: string, limit: number): boolean {
  const day = tehranEpochDay();
  const entry = DAILY.get(userKey);
  if (!entry || entry.day !== day) {
    if (DAILY.size >= DAILY_MAX_KEYS) {
      for (const [key, value] of DAILY) {
        if (value.day !== day) DAILY.delete(key);
      }
    }
    DAILY.set(userKey, { day, count: 1 });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

/** کلید کاربر برای سقف روزانه: نام مهمان از هدر x-visionone-name وگرنه IP */
export function userKeyOf(req: NextRequest, scope: string): string {
  const name = req.headers
    .get("x-visionone-name")
    ?.trim()
    .toLowerCase()
    .slice(0, 40);
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    (forwarded ? forwarded.split(",")[0] : "")?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "local";
  return `${scope}:${name || ip}`;
}

/** hash کوتاه برای کلید کش */
export function sha1Of(input: string): string {
  return createHash("sha1").update(input).digest("hex");
}

// ─── R17 — پیام شفاف سهمیه (نقشهٔ لانچ پایدار §۱۰ آیتم R17) ───
// مرز مصوب: بند «refund سهمیه در شکست» اجرا نمی‌شود — تصمیم مالک ⛔ ایستاده
// (هماهنگ با تصمیم مصوب U1: خطای upstream بازپرداخت ندارد).

/** تبدیل ارقام لاتین به فارسی — فقط برای پیام‌های کاربر */
function toFaDigits(input: string): string {
  return input.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)] ?? d);
}

/** ساعت تهران به‌شکل «HH:MM» با ارقام فارسی از یک مُهر epoch-ms */
function tehranClock(ms: number): string {
  const intoDay =
    (((ms + TEHRAN_UTC_OFFSET_MS) % 86_400_000) + 86_400_000) % 86_400_000;
  const totalMin = Math.floor(intoDay / 60_000);
  const hh = String(Math.floor(totalMin / 60) % 24).padStart(2, "0");
  const mm = String(totalMin % 60).padStart(2, "0");
  return toFaDigits(`${hh}:${mm}`);
}

/** اطلاعات شفاف بازنشانی سقف روزانه — خروجی خالص و تست‌پذیر (R17) */
export interface QuotaResetInfo {
  /** ثانیه تا نیمه‌شب بعدی تهران — قرارداد مصوب U3: عدد صحیح ≥ ۱ */
  secondsToReset: number;
  /** «۰۰:۰۰» — ساعت لحظهٔ بازنشانی (نیمه‌شب تهران) */
  resetAtTehranClock: string;
  /** «۱۸:۴۲» — ساعت تهرانِ اکنون */
  nowTehranClock: string;
  /** «۵ ساعت و ۱۸ دقیقه» — باقی‌ماندهٔ خوانا */
  humanRemaining: string;
  /** ISO 8601 با آفست تهران — برای UI قابل‌پارس */
  resetAtIso: string;
}

/** محاسبهٔ شفاف زمان بازنشانی سقف روزانه (نیمه‌شب تهران) — بدون side-effect */
export function quotaResetInfo(nowMs: number = Date.now()): QuotaResetInfo {
  const intoDay =
    (((nowMs + TEHRAN_UTC_OFFSET_MS) % 86_400_000) + 86_400_000) % 86_400_000;
  // قرارداد U3 — منبع واحد R20: secondsToTehranMidnight در server-safe-utils
  // (عین فرمول سابق: عدد صحیح ≥ ۱ — در لحظهٔ دقیق نیمه‌شب = کل شبانه‌روز بعدی)
  const secondsToReset = secondsToTehranMidnight(nowMs);
  const remainSec = Math.max(0, Math.round((86_400_000 - intoDay) / 1000));
  const h = Math.floor(remainSec / 3600);
  const m = Math.floor((remainSec % 3600) / 60);
  const s = remainSec % 60;
  let humanRemaining: string;
  if (h > 0) {
    humanRemaining =
      m > 0
        ? `${toFaDigits(String(h))} ساعت و ${toFaDigits(String(m))} دقیقه`
        : `${toFaDigits(String(h))} ساعت`;
  } else if (m > 0) {
    humanRemaining = `${toFaDigits(String(m))} دقیقه`;
  } else {
    humanRemaining = `${toFaDigits(String(Math.max(1, s)))} ثانیه`;
  }
  const midnightMs = nowMs + (86_400_000 - intoDay);
  const resetAtIso = `${new Date(midnightMs)
    .toISOString()
    .slice(0, 10)}T00:00:00+03:30`;
  return {
    secondsToReset,
    resetAtTehranClock: "۰۰:۰۰",
    nowTehranClock: tehranClock(nowMs),
    humanRemaining,
    resetAtIso,
  };
}

/**
 * پیام شفاف سقف روزانه — همیشه زمان بازنشانی (نیمه‌شب تهران) و باقی‌ماندهٔ
 * خوانا را می‌گوید (R17 — پیام شفاف سهمیه). متن کوتاه و بدون اصطلاح فنی.
 */
export function quotaExceededMessage(
  feature: string,
  info: QuotaResetInfo,
  emoji = "🌱",
): string {
  return `سقف روزانهٔ ${feature} پر شد — بازنشانی در نیمه‌شب تهران (۰۰:۰۰)؛ حدود ${info.humanRemaining} دیگر. الان ساعت ${info.nowTehranClock} تهران است ${emoji}`;
}

/** پاک‌سازی فهرست واژه‌های ورودی: trim/فاصله‌زدایی/dedup/سقف تعداد */
export function cleanWordList(input: unknown, max: number): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") continue;
    const w = raw.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!w) continue;
    const key = w.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(w);
    if (out.length >= max) break;
  }
  return out;
}
