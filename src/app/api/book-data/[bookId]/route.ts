import { NextRequest, NextResponse } from "next/server";
import { getBookMeta, BOOKS_DATA_VERSION } from "@/data/books/registry";
import { loadBookData } from "@/data/books/server-registry";
import type { BookId } from "@/data/books/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ bookId: string }> };

/**
 * R19 «دادهٔ سنگین از client به لایهٔ سرویس» — سرویس JSON دادهٔ کامل هر جزوه.
 *
 * پیشا-R19: client با dynamic import در مرورگر، چانک چند-MB JS هر جزوه را
 * دانلود می‌کرد (بارگذاری داده در client). اکنون book-data-store همان داده را
 * با GET از این مسیر می‌گیرد — داده در server بارگذاری و به‌صورت JSON سرو می‌شود.
 *
 * کش نسخه‌دار:
 *  - `?v=<BOOKS_DATA_VERSION>` درست → `Cache-Control: public, max-age=31536000, immutable`
 *    (دادهٔ بین نسخه‌ها تغییرناپذیر است — تغییر داده = bump نسخه در registry.ts)
 *  - بدون v یا v نادرست → `no-store` (هیچ‌گاه نسخهٔ کهنه سرو/کش نمی‌شود)
 *
 * هدر `X-Books-Data-Version` همیشه نسخهٔ جاری را اعلام می‌کند.
 * بدون rate-limit عمدی: GET محتوای ایستا معادل همان باندل ایستای پیشا-R19 —
 * هیچ آستانهٔ جدیدی برای مصرف‌کنندهٔ قانونی ایجاد نمی‌کنیم (ثبت در SNAPSHOT §۷).
 */
export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    const { bookId } = await ctx.params;
    const meta = getBookMeta(bookId as BookId);
    if (!meta) {
      return NextResponse.json(
        { error: "جزوه‌ای با این شناسه ثبت نشده است" },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    const data = await loadBookData(meta.id);
    if (!data) {
      return NextResponse.json(
        { error: "دادهٔ این جزوه بارگذاری نشد" },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const current = String(BOOKS_DATA_VERSION);
    const requestedVersion = new URL(_req.url).searchParams.get("v");
    const headers = new Headers({
      "Content-Type": "application/json; charset=utf-8",
      "X-Books-Data-Version": current,
      "Cache-Control":
        requestedVersion === current
          ? "public, max-age=31536000, immutable"
          : "no-store",
    });

    return new NextResponse(JSON.stringify(data), { status: 200, headers });
  } catch (e) {
    console.error("GET /api/book-data error:", e);
    return NextResponse.json(
      { error: "خطا در سرو دادهٔ جزوه" },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
