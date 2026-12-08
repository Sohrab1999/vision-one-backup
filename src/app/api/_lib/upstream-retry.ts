/**
 * R17 — retry با backoff برای خطاهای 5xx آپ‌استریم
 * (نقشهٔ لانچ پایدار §۱۰ آیتم R17 — «تجربهٔ AI در سقف/خطا»).
 *
 * مرزهای مصوب و سخت:
 *   ⛔ بند «refund سهمیه در شکست» اجرا نمی‌شود — تصمیم مالک ⛔ ایستاده
 *      (هماهنگ با تصمیم مصوب U1 مسیرهای AI: خطای upstream بازپرداخت ندارد؛
 *      سهمیهٔ مصرف‌شده در شکست نهایی برنمی‌گردد).
 *   ✅ فقط کلاس «5xx» دوباره تلاش می‌شود؛ 4xx / network / unknown بلافاصله
 *      بالا می‌روند — تفسیر سخت‌گیرانه و عین متن آیتم: «retry با backoff برای 5xx آپ‌استریم».
 *   ✅ سقف روزانه یک‌بار به‌ازای هر درخواستِ مسیر مصرف می‌شود — تلاش‌های داخلیِ
 *      همین پوش نه مصرف مجدد دارند و نه بازپرداخت (صرفاً مقاوم‌سازی upstream).
 *   ✅ خالص و تزریق‌پذیر (sleep اختیاری) — قابل آزمون بدون فراخوانی واقعی AI.
 */

/** طبقهٔ خطای آپ‌استریم برای تصمیم retry */
export type UpstreamErrorClass = "5xx" | "4xx" | "network" | "unknown";

/**
 * طبقه‌بندی محافظه‌کارانهٔ خطا: اول `status` عددی (SDK/HTTP)، بعد الگوی متن.
 * فقط 5xx retry-پذیر است؛ بقیه طبقه‌بندی می‌شوند اما دوباره تلاش نمی‌شوند.
 */
export function classifyUpstreamError(e: unknown): UpstreamErrorClass {
  const status = (e as { status?: unknown } | null)?.status;
  if (typeof status === "number" && Number.isFinite(status)) {
    if (status >= 500 && status < 600) return "5xx";
    if (status >= 400 && status < 500) return "4xx";
    return "unknown";
  }
  const text = `${e instanceof Error ? `${e.name}: ` : ""}${
    e instanceof Error ? e.message : String(e)
  }`;
  if (/\b5\d{2}\b/.test(text)) return "5xx";
  if (/\b4\d{2}\b/.test(text)) return "4xx";
  if (
    /fetch failed|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up|network/i.test(
      text,
    )
  ) {
    return "network";
  }
  return "unknown";
}

/**
 * تأخیر نمایی ×۳ از پایهٔ داده‌شده با سقف ۳ ثانیه —
 * attempt = شمارهٔ تلاش‌های ناموفقِ انجام‌شده (۰ مبنا): ۰→پایه، ۱→۳×پایه، ۲→۹×پایه (سقف).
 */
export function upstreamBackoffDelayMs(attempt: number, baseDelayMs = 400): number {
  const safe = Math.max(0, Math.floor(attempt));
  return Math.min(3_000, Math.round(baseDelayMs * Math.pow(3, safe)));
}

export interface RetryOptions {
  /** تعداد کل تلاش‌ها (شامل تلاش نخست) — پیش‌فرض ۳ */
  attempts?: number;
  /** پایهٔ تأخیر به میلی‌ثانیه — پیش‌فرض ۴۰۰ (توالی ۴۰۰→۱۲۰۰→سقف ۳۰۰۰) */
  baseDelayMs?: number;
  /** خواب تزریق‌پذیر برای آزمون — پیش‌فرض setTimeout واقعی */
  sleep?: (ms: number) => Promise<void>;
}

export interface RetryOutcome<T> {
  value: T;
  /** تعداد تلاش‌های واقعاً انجام‌شده (≥ ۱) */
  attempts: number;
  /** کلاس خطاهایی که به آن‌ها خورد و رویشان دوباره تلاش شد (فقط 5xx) */
  retriedOn: UpstreamErrorClass[];
  /** تأخیرهای اعمال‌شدهٔ بین تلاش‌ها (ms) — طول = attempts − ۱ */
  delays: number[];
}

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * اجرای فراخوانی آپ‌استریم با retry فقط روی 5xx —
 * در شکست نهایی همان خطای آخر بالا می‌رود (رفتار مسیرهای caller دست‌نخورده).
 */
export async function withUpstreamRetry<T>(
  fn: () => Promise<T>,
  opts: RetryOptions = {},
): Promise<RetryOutcome<T>> {
  const attempts = Math.max(1, Math.floor(opts.attempts ?? 3));
  const baseDelayMs = Math.max(0, opts.baseDelayMs ?? 400);
  const sleep = opts.sleep ?? defaultSleep;
  const retriedOn: UpstreamErrorClass[] = [];
  const delays: number[] = [];

  for (let i = 0; i < attempts; i++) {
    try {
      const value = await fn();
      return { value, attempts: i + 1, retriedOn, delays };
    } catch (e) {
      const cls = classifyUpstreamError(e);
      const canRetry = i < attempts - 1;
      if (cls === "5xx" && canRetry) {
        retriedOn.push(cls);
        const delay = upstreamBackoffDelayMs(i, baseDelayMs);
        delays.push(delay);
        await sleep(delay);
        continue;
      }
      throw e; // 4xx / network / unknown — یا 5xx روی آخرین تلاش مجاز
    }
  }
  // غیرقابل‌دستیابی (حلقه یا برگشتِ موفق یا throw) — برای رضایت تایپ‌چکر
  throw new Error("unreachable: withUpstreamRetry loop ended unexpectedly");
}
