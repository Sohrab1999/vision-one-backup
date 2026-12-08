import { NextRequest, NextResponse } from "next/server";
import { checkRate, rateLimited } from "../_lib/rate-limit";
import {
  consumeDailyQuota,
  quotaExceededMessage,
  quotaResetInfo,
  userKeyOf,
} from "../_lib/ai-guard";
import { withUpstreamRetry } from "../_lib/upstream-retry";
import { logEvent } from "../_lib/logger";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BASE64 = 10 * 1024 * 1024; // ~7.5MB audio

// ── محافظ مصوب N1-2 فاز ۳-ج (سند: «نقشه راه ها/نقشه-راه-ها/نقشه-راه-فاز-۳-N1-2.md») ──
const RATE_LIMIT = 20; // درخواست در دقیقه — مصوب مالک ۱۴۰۵/۸/۱ (۲۰۲۶-۱۰-۲۳)
const RATE_WINDOW_MS = 60_000;
const DAILY_LIMIT = 30; // درخواست در شبانه‌روز تهران — مصوب مالک ۱۴۰۵/۸/۱ (۲۰۲۶-۱۰-۲۳)

/**
 * POST /api/asr — تبدیل گفتار کاربر به متن (Speech-to-Text)
 * ورودی: { audioBase64: string; mime?: string }
 * خروجی: { text: string } یا { error: string }
 *
 * موتور: z-ai-web-dev-sdk سمت سرور — هیچ کلیدی در کلاینت نیست.
 */
export async function POST(req: NextRequest) {
  // ۱) محافظ نرخ — اولین دستور، پیش از خواندن بدنهٔ بزرگ (تا ~۱۰MB — ردِ ارزان پیش از parse مهم‌تر است؛ قرارداد فاز ۱/E)
  const rl = checkRate(req, "asr:post", RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.ok) {
    logEvent("asr", "rate-limited");
    return rateLimited(rl.retryAfter);
  }

  try {
    const body = (await req.json()) as { audioBase64?: string; mime?: string };
    const audioBase64 = body.audioBase64?.trim();

    if (!audioBase64) {
      return NextResponse.json({ error: "صدایی ارسال نشد" }, { status: 400 });
    }
    if (audioBase64.length > MAX_BASE64) {
      return NextResponse.json(
        { error: "حجم ضبط خیلی زیاد است — کوتاه‌تر صحبت کن" },
        { status: 413 },
      );
    }

    // ۲) سقف روزانه — فقط روی مسیر فراخوانی واقعی سرویس گفتار (این مسیر کش ندارد؛
    //    422 «متن خالی» پس از upstream است و سقف را قبلاً مصرف کرده — تصمیم مصوب U1:
    //    بدون بازپرداخت؛ 429 روزانه با Retry-After طبق U3؛
    //    R17: پیام شفاف با زمان بازنشانی نیمه‌شب تهران + فیلد ساختاری quota)
    if (!consumeDailyQuota(userKeyOf(req, "asr"), DAILY_LIMIT)) {
      const quota = quotaResetInfo();
      return NextResponse.json(
        {
          error: quotaExceededMessage("تبدیل گفتار", quota),
          quota,
        },
        { status: 429, headers: { "Retry-After": String(quota.secondsToReset) } },
      );
    }

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    // R17: retry با backoff فقط برای 5xx آپ‌استریم — بدون بازپرداخت سهمیه (U1 + ⛔ مالک)
    const response = (
      await withUpstreamRetry(() =>
        zai.audio.asr.create({ file_base64: audioBase64 }),
      )
    ).value;
    const text = (response?.text ?? "").trim();

    if (!text) {
      return NextResponse.json(
        { error: "صدای واضحی شنیده نشد — نزدیک‌تر به میکروفن و بلندتر تلاش کن" },
        { status: 422 },
      );
    }

    return NextResponse.json({ text });
  } catch (e) {
    console.error("POST /api/asr error:", e);
    return NextResponse.json(
      { error: "اتصال به سرویس گفتار برقرار نشد — کمی بعد دوباره تلاش کن" },
      { status: 502 },
    );
  }
}
