// ─────────────────────────────────────────────────────────────────────────────────────
// route-view — نگاشت URL ↔ حالت نما (R16 — URL routing مرحلهٔ ۱ — نقشه لانش پایدار §۱۰)
//
// قرارداد نگاشت (منبع واحد — هم سمت سرور در pageها و هم سمت کلاینت در app-root):
//   /                              → قفسه یا ادامهٔ کتاب فعال (رفتار پیشین پابرجا)
//   /?view=compare                 → مقایسه پایه‌ها (تنها view معتبر روی «/»)
//   /b/<bookId>                    → جلد کتاب (home) — کوئری ندارند
//   /b/<bookId>?view=<v>           → نمای v از کتاب (v عضو فهرست مجاز، غیر از shelf/home)
//   /b/<bookId>?view=chapter&ch=<n>→ فصل n (شامل ۰ = فصل مرور)
//
// «نگاشت view→query» یعنی هر تغییر نما URL معتبری می‌گیرد و هر URL معتبر به
// همان نما باز می‌گردد (deep-link واقعی + رفرش‌پذیری) — بدون رفرش صفحه، با
// history.pushState سمت کلاینت (حفظ SPA-feel).
//
// این ماژول «use client» ندارد — عمداً خالص است تا در سرور (pageهای App Router)،
// کلاینت (app-root) و runner تست واحد یکسان مصرف شود. اعتبارسنجی سخت:
// هر پارامتر نامعتبر بی‌صدا null می‌شود — URL خراب هرگز کرش نمی‌کند.
// ─────────────────────────────────────────────────────────────────────────────────────

import type { BookId } from "@/data/books/types";
import { BOOKS } from "@/data/books/registry";
import type { ViewId } from "@/components/book/app-header";

/**
 * نمای‌های معتبر در query روی مسیر /b/[bookId] — همهٔ ViewId به‌جز «shelf»
 * (قفسه مسیر خودش را دارد: «/») و «home» (جلد = خود مسیر بدون کوئری).
 * «compare» هم مجاز است (مقایسه با کتاب فعال در URL حفظ می‌شود).
 */
const BOOK_ROUTE_VIEWS: readonly ViewId[] = [
  "home",
  "contents",
  "chapter",
  "vocab",
  "grammar",
  "quiz",
  "games",
  "rewards",
  "texts",
  "dict",
  "verbs",
  "flashcards",
  "review",
  "stats",
  "tutor",
  "compare",
  "speaking",
  "class",
  "notebook",
];

/** فقط این نما روی مسیر «/» با کوئری معتبر است (مقایسه پایه‌ها از قفسه) */
const SHELF_ROUTE_VIEWS: readonly ViewId[] = ["compare"];

/**
 * سقف امن فصل در URL — عین سقف لینک اشتراک (MAX_LESSON = ۳۰ در deep-link.ts).
 * ۰ هم مجاز است: فصل مرور (کارت «مرور» در فهرست) با ch=0 نگاشت می‌شود.
 */
export const ROUTE_MAX_CHAPTER = 30;

/** پیشوند مسیر کتاب — منبع واحد الگوی /b/<bookId> */
export const BOOK_ROUTE_PREFIX = "/b/";

export interface BookRouteState {
  bookId: BookId | null;
  view: ViewId | null;
  chapter: number | null;
}

/** عضویت و دردسترس‌بودن کتاب در رجیستری — گارد سراسری مسیر /b/ */
export function isValidAvailableBook(id: string): boolean {
  return BOOKS.some((b) => b.id === id && b.available);
}

/** تجزیه مسیر /b/<bookId> — دقیق و سخت؛ غیر از الگو null */
export function parseBookPathname(pathname: string): BookId | null {
  if (typeof pathname !== "string") return null;
  if (!pathname.startsWith(BOOK_ROUTE_PREFIX)) return null;
  const rest = pathname.slice(BOOK_ROUTE_PREFIX.length);
  // فقط یک سگمنت مجاز است (بدون اسلش دوم، بدون رشتهٔ تهی)
  if (!rest || rest.includes("/")) return null;
  return isValidAvailableBook(rest) ? (rest as BookId) : null;
}

/** تجزیه و اعتبارسنجی ?view= — عضو فهرست مجازِ «onShelf»؛ نامعتبر → null */
export function parseRouteView(
  raw: string | string[] | null | undefined,
  onShelf: boolean,
): ViewId | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || value.length === 0 || value.length > 24) return null;
  const list = onShelf ? SHELF_ROUTE_VIEWS : BOOK_ROUTE_VIEWS;
  return (list as readonly string[]).includes(value) ? (value as ViewId) : null;
}

/** تجزیه و اعتبارسنجی ?ch= — عدد صحیح ۰..ROUTE_MAX_CHAPTER؛ نامعتبر → null */
export function parseRouteChapter(raw: string | string[] | null | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string" || !/^[0-9]{1,2}$/.test(value)) return null;
  const n = Number(value);
  if (n < 0 || n > ROUTE_MAX_CHAPTER) return null;
  return n;
}

/** یک‌دست‌سازی مقدار query از searchParams صفحهٔ سرور (رشته یا آرایه تک‌عضوی) */
function firstQueryValue(v: string | string[] | undefined): string | null {
  const value = Array.isArray(v) ? v[0] : v;
  return typeof value === "string" && value.length > 0 ? value : null;
}

/**
 * URL متعارف (canonical) برای یک حالت نما — منبع واحد ساخت URL در کلاینت.
 *   shelf   → «/»                       · home → «/b/<id>» (بدون کوئری)
 *   chapter → «/b/<id>?view=chapter&ch=<n>» · بقیه → «/b/<id>?view=<v>»
 *   compare با کتاب فعال → «/b/<id>?view=compare» · بدون کتاب → «/?view=compare»
 * حالت بی‌کتاب برای نمای کتاب‌محور → null (همگام‌سازی URL رد می‌شود — گارد دفاعی)
 */
export function canonicalBookUrl(
  bookId: BookId | null,
  view: ViewId,
  chapter: number,
): string | null {
  if (view === "shelf") return "/";
  if (view === "compare") {
    return bookId ? `/b/${bookId}?view=compare` : "/?view=compare";
  }
  if (!bookId) return null;
  if (view === "home") return `/b/${bookId}`;
  if (view === "chapter") return `/b/${bookId}?view=chapter&ch=${chapter}`;
  if (!(BOOK_ROUTE_VIEWS as readonly string[]).includes(view)) return null;
  return `/b/${bookId}?view=${view}`;
}

/**
 * تجزیه کامل URL به حالت نما — مصرف‌کننده: popstate در app-root (بازیابی دقیق
 * از history state؛ این تابع فالبک ورودی‌های بیرونی است) و سازگاری با قالب
 * قدیمی لینک اشتراک «/?book=<id>&view=<v>&lesson=<n>» (deep-link فاز ۱۲).
 * روی «/» فقط compare یا جفت legacy «book+view» معتبر است.
 */
export function parseBookRouteUrl(pathname: string, search: string): BookRouteState {
  const out: BookRouteState = { bookId: null, view: null, chapter: null };
  try {
    const pathBook = parseBookPathname(pathname);
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);

    if (pathBook) {
      out.bookId = pathBook;
      out.view = parseRouteView(params.get("view"), false);
      out.chapter = parseRouteChapter(params.get("ch"));
      return out;
    }

    // مسیر «/» — قالب legacy لینک اشتراک یا مقایسهٔ قفسه
    const legacyBook = params.get("book");
    const legacyView = params.get("view");
    const legacyLesson = params.get("lesson");
    if (legacyBook && isValidAvailableBook(legacyBook)) out.bookId = legacyBook as BookId;
    if (out.bookId && legacyView) {
      // قالب legacy: view همراه book معتبر است (هر نمای مجاز کتاب)
      out.view = parseRouteView(legacyView, false);
      const lesson = parseRouteChapter(legacyLesson);
      out.chapter = lesson !== null && lesson >= 1 ? lesson : null;
    } else if (!legacyBook) {
      out.view = parseRouteView(legacyView, true);
    }
    return out;
  } catch {
    return out;
  }
}

/** از searchParams صفحهٔ سرور: view معتبر برای مسیر /b/[bookId] (فالبک home با null) */
export function bookViewFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): ViewId | null {
  return parseRouteView(firstQueryValue(sp.view), false);
}

/** از searchParams صفحهٔ سرور: فصل معتبر برای مسیر /b/[bookId] */
export function bookChapterFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): number | null {
  return parseRouteChapter(firstQueryValue(sp.ch));
}

/** از searchParams صفحهٔ سرور: view معتبر برای مسیر «/» (فقط compare) */
export function shelfViewFromSearchParams(
  sp: Record<string, string | string[] | undefined>,
): ViewId | null {
  return parseRouteView(firstQueryValue(sp.view), true);
}
