// رجیستری مرکزی کتابخانه — فهرست همه جزوه‌ها + بارگذاری تنبل داده کتاب فعال.
// افزودن جزوه جدید (مثلاً فاز جدید): (۱) عضو جدید در BookId، (۲) ورودی در BOOKS،
// (۳) پوشه src/data/grade-X/ با BookData، (۴) یک loader در LOADERS.
//
// فاز ۷: داده جزوه‌ها دیگر import استاتیک نمی‌شوند — هر جزوه یک chunk جداگانه
// است که فقط هنگام ورود به آن جزوه بارگذاری می‌شود (lazy-load با dynamic import).
// متادیتای قفسه (BOOKS) استاتیک و سبک می‌ماند.

import type { BookId, BookData, BookMeta } from "./types";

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
];

// ─── بارگذارهای تنبل هر جزوه — هر جزوه یک chunk مستقل ───

const LOADERS: Record<BookId, () => Promise<BookData | null>> = {
  "vision-one": () => import("../vision-one").then((m) => m.VISION_ONE_BOOK),
  "grade-7": () => import("../grade-7").then((m) => m.GRADE_SEVEN_BOOK),
  "grade-8": () => import("../grade-8").then((m) => m.GRADE_EIGHT_BOOK),
  "grade-9": () => import("../grade-9").then((m) => m.GRADE_NINE_BOOK),
  "grade-11": () => import("../grade-11").then((m) => m.GRADE_ELEVEN_BOOK),
  "grade-12": () => import("../grade-12").then((m) => m.GRADE_TWELVE_BOOK),
  collocations: () => import("../collocations").then((m) => m.COLLOCATIONS_BOOK),
  // کتاب‌های داستانی Steps to Understanding — نسخهٔ متنی استخراج‌شده از اسکن PDF
  "hill-intro": () => import("../hill-intro").then((m) => m.HILL_INTRO_BOOK),
  "hill-elem": () => import("../hill-elem").then((m) => m.HILL_ELEMENTARY_BOOK),
  "hill-inter": () => import("../hill-inter").then((m) => m.HILL_INTERMEDIATE_BOOK),
  "hill-adv": () => import("../hill-adv").then((m) => m.HILL_ADVANCED_BOOK),
  "viu-elem": () => import("../viu-elem").then((m) => m.VIU_ELEMENTARY_BOOK),
  "viu-preint": () => import("../viu-preint").then((m) => m.VIU_PREINT_BOOK),
  "viu-upper": () => import("../viu-upper").then((m) => m.VIU_UPPER_BOOK),
  "viu-advanced": () => import("../viu-advanced").then((m) => m.VIU_ADVANCED_BOOK),
  "tyv-biz": () => import("../tyv-biz").then((m) => m.TYV_BIZ_BOOK),
  "tyv-elem": () => import("../tyv-elem").then((m) => m.TYV_ELEM_BOOK),
  "tyv-pri": () => import("../tyv-pri").then((m) => m.TYV_PRI_BOOK),
  "tyv-upp": () => import("../tyv-upp").then((m) => m.TYV_UPP_BOOK),
};

export function getBookMeta(id: BookId): BookMeta | undefined {
  return BOOKS.find((b) => b.id === id);
}

/** همه واژه‌های همه جزوه‌ها — فقط سمت سرور (API جست‌وجوی سراسری) استفاده می‌شود */
export async function loadBookData(id: BookId): Promise<BookData | null> {
  try {
    return await LOADERS[id]();
  } catch (err) {
    console.error(`registry: خطا در بارگذاری جزوه ${id}`, err);
    return null;
  }
}

export const DEFAULT_BOOK_ID: BookId = "vision-one";
