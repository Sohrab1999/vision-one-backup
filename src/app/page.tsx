/**
 * مسیر «/» — قفسه و ادامهٔ مطالعه (R16 — URL routing مرحلهٔ ۱)
 *
 * پیشا-R16 کل اپ کلاینت همین‌جا بود؛ اکنون این فایل یک server component نازک است
 * و پوستهٔ کلاینت مشترک از app-root مونت می‌شود (همین پوسته روی /b/[bookId] هم هست).
 *
 * تنها کوئری معتبر روی این مسیر: ?view=compare (مقایسه پایه‌ها از قفسه) — با
 * parseRouteView سمت سرور اعتبارسنجی می‌شود تا رفرشِ URL متعارف «/?view=compare»
 * همان نما را بازگرداند (رفرش‌پذیری عین آیتم R16). قالب legacy لینک اشتراک
 * «/?book=…&view=…&lesson=…» مثل پیشین سمت کلاینت با DeepLinkGate مصرف می‌شود.
 */
import { AppRoot } from "@/components/book/app-root";
import { shelfViewFromSearchParams } from "@/lib/route-view";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialView = shelfViewFromSearchParams(sp);
  return <AppRoot initialView={initialView} />;
}
