// قرارداد چندکتابی — کمکی‌های سمت سرور برای اعتبارسنجی شناسه کتاب و پرامپت هوش مصنوعی
// این پوشه با پیشوند _ از روتینگ App Router مستثنی است.

import type { BookId } from "@/data/books/types";
import { BOOKS } from "@/data/books/registry";

/**
 * همه شناسه‌های مجاز جزوه — منبع واحد: رجیستری مرکزی کتابخانه (BOOKS).
 * (R3 — اصلاح عیب allowlist سرور: فهرست سابق یک کپی دستی ۱۹-موردی بود که از
 * رجیستری جدا می‌افتاد؛ اکنون مستقیماً از رجیستری مشتق می‌شود تا هر جزوهٔ تازه
 * خودکار مجاز شود — صفر نگهداشت دستی.)
 */
const BOOK_IDS: readonly string[] = BOOKS.map((b) => b.id);

/** آیا شناسهٔ داده‌شده یکی از جزوه‌های شناخته‌شدهٔ رجیستری است؟ (گارد نوع — باریک‌سازی به BookId) */
export function isKnownBookId(id: unknown): id is BookId {
  return typeof id === "string" && BOOK_IDS.includes(id);
}

/** شناسه پیش‌فرض — کتاب فعلی که محتوا دارد */
export const DEFAULT_BOOK_ID = "vision-one" as const;

/**
 * اعتبارسنجی ورودی `book` از query/body.
 * ورودی نامعتبر (نوع اشتباه، رشتهٔ ناشناس، خالی) → "vision-one" تا رفتار قدیمی حفظ شود.
 */
export function normalizeBookId(input: unknown): BookId {
  if (typeof input === "string") {
    const value = input.trim();
    if (BOOK_IDS.includes(value)) return value as BookId;
  }
  return DEFAULT_BOOK_ID;
}

/** برچسب فارسی پایه برای شناسه‌های جزوه‌های مقطعی */
const GRADE_LABELS: Record<Exclude<BookId, "vision-one">, string> = {
  "grade-7": "پایه هفتم",
  "grade-8": "پایه هشتم",
  "grade-9": "پایه نهم",
  "grade-11": "پایه یازدهم",
  "grade-12": "پایه دوازدهم",
  collocations: "۱۰۰۰ کالوکیشن کاربردی (مکالمه طبیعی)",
  "hill-intro": "Introductory Steps to Understanding (L. A. Hill — سطح مقدماتی)",
  "hill-elem": "Elementary Steps to Understanding (L. A. Hill — سطح متوسط)",
  "hill-inter": "Intermediate Steps to Understanding (L. A. Hill — سطح نیمه‌پیشرفته)",
  "hill-adv": "Advanced Steps to Understanding (L. A. Hill — سطح پیشرفته)",
  "viu-elem": "English Vocabulary in Use — Elementary (McCarthy & O'Dell — Cambridge — سطح مقدماتی)",
  "viu-preint": "English Vocabulary in Use — Pre-intermediate & intermediate (Stuart Redman — Cambridge — سطح نیمه‌متوسط و متوسط)",
  "viu-upper": "English Vocabulary in Use — Upper-intermediate (McCarthy & O'Dell — Cambridge — سطح فوق‌متوسط)",
  "viu-advanced": "English Vocabulary in Use — Advanced 3rd ed (McCarthy & O'Dell — Cambridge — سطح پیشرفته)",
  "tyv-biz": "Test Your Business Vocabulary in Use (George Bethell & Tricia Aspinall — Cambridge — کتاب تست سری TYV)",
  "tyv-elem": "Test Your English Vocabulary in Use — Elementary (McCarthy & O'Dell — Cambridge — کتاب تست مقدماتی سری TYV)",
  "tyv-pri": "Test Your English Vocabulary in Use — pre-intermediate & intermediate (Stuart Redman & Ruth Gairns — Cambridge — کتاب تست نیمه‌متوسط و متوسط سری TYV)",
  "tyv-upp": "Test Your English Vocabulary in Use — upper-intermediate (McCarthy & O'Dell — Cambridge — کتاب تست فوق‌متوسط سری TYV)",
  rw1: "Reading for the Real World 1 — Second Edition (Malarcher & Janzen & Worcester — Compass Publishing — ریدینگ آکادمیک — کتاب بیستم قفسه)",
  "iiu-adv": "English Idioms in Use Advanced (O'Dell & McCarthy — Cambridge University Press — اصطلاحات پیشرفته — کتاب بیست‌ویکم قفسه)",
  "4ew1": "4000 Essential English Words — Book 1, Second Edition (Paul Nation — Compass Publishing — واژگان هسته‌ای A2 — کتاب بیست‌ودوم قفسه)",
};

/**
 * خط فارسی «کتاب فعلی کاربر» برای تزریق به پرامپت سیستمِ مسیرهای هوش مصنوعی (tutor / explain).
 * - vision-one → «کتاب فعلی کاربر: جزوه جامع زبان انگلیسی پایه دهم — ویژن وان»
 * - سایر شناسه‌های شناخته‌شده → «کتاب فعلی کاربر: جزوه زبان انگلیسی پایه …»
 * - شناسه ناشناس ولی title/grade ارسال‌شده → ترکیب از همان مقادیر
 * - خالی/نامعلوم → خط عمومی «کتاب فعلی کاربر: جزوه زبان انگلیسی متوسطه»
 */
export function bookPromptLine(
  book?: { id?: string; title?: string; grade?: string },
): string {
  const id = typeof book?.id === "string" ? book.id.trim() : "";
  const title = typeof book?.title === "string" ? book.title.trim() : "";
  const grade = typeof book?.grade === "string" ? book.grade.trim() : "";

  if (BOOK_IDS.includes(id)) {
    if (id === "vision-one") {
      return "کتاب فعلی کاربر: جزوه جامع زبان انگلیسی پایه دهم — ویژن وان";
    }
    if (id === "collocations") {
      return "کتاب فعلی کاربر: کتاب ۱۰۰۰ کالوکیشن کاربردی زبان انگلیسی (Espresso English) — تمرکز بر ترکیب طبیعی واژگان";
    }
    return `کتاب فعلی کاربر: جزوه زبان انگلیسی ${GRADE_LABELS[id as Exclude<BookId, "vision-one">]}`;
  }

  if (title || grade) {
    return `کتاب فعلی کاربر: ${title || "جزوه زبان انگلیسی"}${grade ? ` (${grade})` : ""}`;
  }

  return "کتاب فعلی کاربر: جزوه زبان انگلیسی متوسطه";
}
