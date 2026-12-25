// رجیستری مرکزی کتابخانه — فهرست همه جزوه‌ها + متادیتای سبک قفسه.
// افزودن جزوه جدید (مثلاً فاز جدید): (۱) عضو جدید در BookId، (۲) ورودی در BOOKS،
// (۳) پوشه src/data/grade-X/ با BookData، (۴) یک loader در LOADERSِ `server-registry.ts`.
//
// فاز ۷: داده جزوه‌ها دیگر import استاتیک نمی‌شوند — هر جزوه یک chunk جداگانه است.
// R19 (دادهٔ سنگین از client به لایهٔ سرویس): LOADERS + loadBookData به
// `server-registry.ts` منتقل شدند — این فایل دیگر هیچ ارجاعی به چانک‌های سنگین
// ندارد و سبک می‌ماند؛ client دادهٔ کتاب را با fetch از /api/book-data/[bookId]
// می‌گیرد (book-data-store)، نه با دانلود چانک چند-MB JS.
// متادیتای قفسه (BOOKS) استاتیک و سبک می‌ماند — کلاینت-امن.

import type { BookId, BookMeta } from "./types";

export const BOOKS: BookMeta[] = [
  {
    id: "vision-one",
    title: "ویژن وان",
    gradeLabel: "پایه دهم",
    author: "جمال احمدی و همکاران",
    tagline: "جزوه جامع — واژگان، گرامر، ۵۳۰ تست، ریدینگ و مکالمه",
    color: "emerald",
    emoji: "📗",
    available: true,
  },
  {
    id: "grade-7",
    title: "زبان انگلیسی هفتم",
    gradeLabel: "پایه هفتم",
    author: "دکتر حسن لطفی",
    tagline: "جزوه کامل Prospect 1 — ۸ درس، واژگان، درسنامه، مکالمه و تست امتحانی",
    color: "amber",
    emoji: "📙",
    available: true,
  },
  {
    id: "grade-8",
    title: "زبان انگلیسی هشتم",
    gradeLabel: "پایه هشتم",
    author: "دکتر حسن لطفی",
    tagline: "جزوه کامل Prospect 2 — ۷ درس، واژگان، درسنامه، مکالمه و تست امتحانی",
    color: "teal",
    emoji: "📘",
    available: true,
  },
  {
    id: "grade-9",
    title: "زبان انگلیسی نهم",
    gradeLabel: "پایه نهم",
    author: "دکتر حسن لطفی",
    tagline: "جزوه کامل — ۶ درس، واژگان، درسنامه، تست امتحانی و مرور جامع",
    color: "violet",
    emoji: "📕",
    available: true,
  },
  {
    id: "grade-11",
    title: "زبان انگلیسی یازدهم",
    gradeLabel: "پایه یازدهم",
    author: "جمال احمدی و همکاران",
    tagline: "جزوه جامع Vision Two — ۳ درس، واژگان، درسنامه، مکالمه و بانک تست",
    color: "orange",
    emoji: "📒",
    available: true,
  },
  {
    id: "grade-12",
    title: "زبان انگلیسی دوازدهم",
    gradeLabel: "پایه دوازدهم",
    author: "جمال احمدی و همکاران",
    tagline: "جزوه جامع Vision Three — ۳ درس، واژگان، درسنامه، تست امتحان نهایی و ضمیمه",
    color: "rose",
    emoji: "📓",
    available: true,
  },
  {
    id: "collocations",
    title: "۱۰۰۰ کالوکیشن کاربردی",
    gradeLabel: "Collocations — مکالمه طبیعی",
    author: "Shayna Oliveira — Espresso English",
    tagline: "۵۰ درس کالوکیشن با متن دو زبانه، روخوانی و ۳۳۶ تست چهارگزینه‌ای از خود کتاب",
    color: "teal",
    emoji: "💬",
    available: true,
  },
  {
    id: "hill-intro",
    title: "Introductory Steps",
    gradeLabel: "مقدماتی — ۷۵۰ واژه",
    author: "L. A. Hill — انتشارات آکسفورد",
    tagline: "۲۷ داستان کوتاه طنز با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "amber",
    emoji: "🐣",
    available: true,
  },
  {
    id: "hill-elem",
    title: "Elementary Steps",
    gradeLabel: "مبتدی — ۱۰۰۰ واژه",
    author: "L. A. Hill — انتشارات آکسفورد",
    tagline: "۲۷ داستان کوتاه با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "teal",
    emoji: "🐥",
    available: true,
  },
  {
    id: "hill-inter",
    title: "Intermediate Steps",
    gradeLabel: "متوسط — ۱۵۰۰ واژه",
    author: "L. A. Hill — انتشارات آکسفورد",
    tagline: "۳۰ داستان بلندتر با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "violet",
    emoji: "🐦",
    available: true,
  },
  {
    id: "hill-adv",
    title: "Advanced Steps",
    gradeLabel: "پیشرفته — ۲۰۷۵ واژه",
    author: "L. A. Hill — انتشارات آکسفورد",
    tagline: "۳۰ داستان سطح بالا با متن دو زبانه، واژگان هر داستان و آزمون درست/غلط از خود کتاب",
    color: "rose",
    emoji: "🦅",
    available: true,
  },
  {
    id: "viu-elem",
    title: "Vocabulary in Use — Elementary",
    gradeLabel: "مقدماتی — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    tagline: "۶۰ درس واژگان پایه — متن دو زبانه، واژگان هر درس و آزمون چهارگزینه‌ای از خود کتاب",
    color: "amber",
    emoji: "🌱",
    available: true,
  },
  {
    id: "viu-preint",
    title: "Vocabulary in Use — Pre-int & Int",
    gradeLabel: "نیمه‌متوسط و متوسط — Cambridge",
    author: "Stuart Redman",
    tagline: "۱۰۰ درس واژگان متوسط — متن دو زبانه، واژگان هر درس و آزمون چهارگزینه‌ای از خود کتاب",
    color: "teal",
    emoji: "🌿",
    available: true,
  },
  {
    id: "viu-upper",
    title: "Vocabulary in Use — Upper-int",
    gradeLabel: "فوق‌متوسط — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    tagline: "۱۰۰ درس واژگان فوق‌متوسط — متن دو زبانه، واژگان هر درس و آزمون چهارگزینه‌ای از خود کتاب",
    color: "violet",
    emoji: "🌳",
    available: true,
  },
  {
    id: "viu-advanced",
    title: "Vocabulary in Use — Advanced",
    gradeLabel: "پیشرفته — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    tagline: "۱۰۱ درس واژگان پیشرفته — متن دو زبانه، واژگان هر درس و آزمون عین خود کتاب (ورود فاز A5)",
    color: "orange",
    emoji: "🌲",
    available: true,
  },
  {
    id: "tyv-biz",
    title: "Test Your Business Vocabulary in Use",
    gradeLabel: "تست واژگان تجاری — Cambridge",
    author: "George Bethell & Tricia Aspinall",
    tagline: "۶۶ تست + ۴ Summary Test چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW (ورود فاز A5 سری TYV)",
    color: "emerald",
    emoji: "💼",
    available: true,
  },
  {
    id: "tyv-elem",
    title: "Test Your Vocabulary in Use — Elementary",
    gradeLabel: "تست واژگان مقدماتی — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    tagline: "۶۰ تست چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW (ورود فاز A5 سری TYV)",
    color: "amber",
    emoji: "🔤",
    available: true,
  },
  {
    id: "tyv-pri",
    title: "Test Your Vocabulary in Use — Pre-int & Int",
    gradeLabel: "تست واژگان نیمه‌متوسط و متوسط — Cambridge",
    author: "Stuart Redman & Ruth Gairns",
    tagline: "۹۸ تست چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW (ورود فاز A5 سری TYV)",
    color: "teal",
    emoji: "🧩",
    available: true,
  },
  {
    id: "tyv-upp",
    title: "Test Your Vocabulary in Use — Upper-int",
    gradeLabel: "تست واژگان فوق‌متوسط — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    tagline: "۹۰ تست چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW (ورود فاز A5 سری TYV)",
    color: "violet",
    emoji: "🗂️",
    available: true,
  },
  {
    id: "rw1",
    title: "Reading for the Real World 1",
    gradeLabel: "ریدینگ آکادمیک — Compass",
    author: "Casey Malarcher & Andrea Janzen & Adam Worcester",
    tagline: "۱۲ یونیت · ۲۴ ریدینگ با ترجمهٔ ماشینی FA-NEW و آزمون درک مطلب با کلید مشتق (ورود فاز A5 — کتاب بیستم)",
    color: "rose",
    emoji: "🌍",
    available: true,
  },
  {
    id: "iiu-adv",
    title: "English Idioms in Use Advanced",
    gradeLabel: "اصطلاحات — Cambridge",
    author: "Felicity O'Dell & Michael McCarthy",
    tagline: "۶۰ یونیت · ~۱٬۰۰۰ اصطلاح با ترجمهٔ ماشینی FA-NEW، کلید چاپی خودسنجی و آزمون واژگان (ورود فاز A5 — کتاب بیست‌ویکم)",
    color: "violet",
    emoji: "💡",
    available: true,
  },
  {
    id: "4ew1",
    title: "4000 Essential English Words — Book 1",
    gradeLabel: "واژگان هسته‌ای — Compass",
    author: "Paul Nation",
    tagline: "۳۰ یونیت · ۶۰۰ واژهٔ هدف دو-زبانه با ترجمهٔ ماشینی FA-NEW، خودآزمایی با کلید مشتق و آزمون درک مطلب (ورود فاز A5 — کتاب بیست‌ودوم)",
    color: "amber",
    emoji: "📖",
    available: true,
  },
];

/**
 * R19 — نسخهٔ دادهٔ کتاب‌ها: کلید کش HTTP نسخه‌دارِ /api/book-data و کلید نسخهٔ
 * ایندکس ماندگار جست‌وجو (SearchIndexCache).
 * ⚠️ با هر تغییر محتوایی در src/data/<book>/ باید یک واحد افزایش یابد تا کش‌ها
 * (HTTP immutable + ردیف‌های ایندکس db) باطل شوند.
 */
export const BOOKS_DATA_VERSION = 4;

// ─── بارگذارهای تنبل هر جزوه — به server-registry.ts منتقل شد (R19) ───
// (مرجع تاریخی برای جست‌وجو: git log — LOADERS در R19 از این فایل بیرون رفت)

export function getBookMeta(id: BookId): BookMeta | undefined {
  return BOOKS.find((b) => b.id === id);
}

export const DEFAULT_BOOK_ID: BookId = "vision-one";
