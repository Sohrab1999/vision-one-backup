/**
 * مسیر «/b/[bookId]» — deep-link واقعی به یک جزوه (R16 — URL routing مرحلهٔ ۱)
 *
 * عین متن آیتم R16 (نقشهٔ لانش پایدار §۱۰): «مسیر /b/[bookId] (App Router) با
 * نگاشت view→query، حفظ SPA-feel؛ deep-link واقعی + رفرش‌پذیری».
 *
 * این page سرور نازک:
 *   ① bookId را با رجیستری اعتبارسنجی می‌کند — کتاب ناموجود/غیرفعال با
 *      redirect به «/» پاس داده می‌شود (قفسه/ادامه؛ URL خراب هرگز کرش نمی‌کند).
 *   ② ?view= و ?ch= را با route-view اعتبارسنجی می‌کند و به‌عنوان state اولیهٔ
 *      پوستهٔ کلاینت پاس می‌دهد — رفرش همان نما را بازمی‌گرداند.
 *   ③ metadata اختصاصی کتاب (عنوان/تگ‌لاین) برای deep-link و اشتراک‌گذاری.
 *
 * همان پوستهٔ کلاینت (app-root) عهده‌دار رندر و همگام‌سازی زندهٔ URL است:
 * هر تغییر نما با history.pushState بدون رفرش ثبت می‌شود (SPA-feel) و
 * Back/Forward دقیق بازیابی می‌شود.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppRoot } from "@/components/book/app-root";
import type { BookId } from "@/data/books/types";
import { getBookMeta } from "@/data/books/registry";
import {
  bookChapterFromSearchParams,
  bookViewFromSearchParams,
  isValidAvailableBook,
} from "@/lib/route-view";

type RouteContext = { params: Promise<{ bookId: string }> };

export async function generateMetadata({ params }: RouteContext): Promise<Metadata> {
  const { bookId } = await params;
  // پس از گارد isValidAvailableBook، cast به BookId امن است (رجیستری عضو معتبر)
  const meta = isValidAvailableBook(bookId) ? getBookMeta(bookId as BookId) : undefined;
  if (!meta) return { title: "کتابخانه ویژن" };
  return {
    title: `${meta.title} — کتابخانه ویژن`,
    description: meta.tagline,
  };
}

export default async function BookPage({
  params,
  searchParams,
}: RouteContext & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { bookId } = await params;
  // کتاب ناموجود یا غیرفعال (به‌زودی) — پاس به قفسه، نه خطا
  if (!isValidAvailableBook(bookId)) redirect("/");

  const sp = await searchParams;
  const initialView = bookViewFromSearchParams(sp);
  const initialChapter = bookChapterFromSearchParams(sp);
  return <AppRoot routeBookId={bookId} initialView={initialView} initialChapter={initialChapter} />;
}
