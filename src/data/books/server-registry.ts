// رجیستری سمت سرور — بارگذارهای تنبل دادهٔ کامل هر جزوه (R19).
//
// R19 «دادهٔ سنگین از client به لایهٔ سرویس»: LOADERS + loadBookData از
// `registry.ts` به این فایل منتقل شدند تا گراف باندل کلاینت دیگر هیچ ارجاعی به
// چانک‌های چند-MB داده نداشته باشد. مصرف‌کنندگان مجاز (هر دو سمت سرور):
//   - `/api/book-data/[bookId]`  — سرویس دادهٔ کامل کتاب برای client (book-data-store)
//   - `/api/search`              — ایندکس جست‌وجوی سراسری (با هیدریت ماندگار از db)
//
// این فایل هرگز توسط کامپوننت‌های client import نمی‌شود — قرارداد runner R19
// (گام سیم‌کشی ایستا) صفر مرجع client به این ماژول را ثابت می‌کند.

import type { BookData, BookId } from "./types";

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
  // کتاب بیستم قفسه — Reading for the Real World 1 (فاز A5-rw1 — خارج از سری TYV)
  rw1: () => import("../reading-rw1/book").then((m) => m.RW1_BOOK_DATA),
  // کتاب بیست‌ویکم قفسه — English Idioms in Use Advanced (فاز A5-iiu-adv)
  "iiu-adv": () => import("../iiu-adv/book").then((m) => m.IIU_ADV_BOOK_DATA),
  // کتاب بیست‌ودوم قفسه — 4000 Essential English Words Book 1 (فاز A5-4ew1)
  "4ew1": () => import("../4ew1/book").then((m) => m.FOUR_EW_BOOK_DATA),
};

/** دادهٔ کامل یک جزوه — فقط سمت سرور (لایهٔ سرویس) بارگذاری می‌شود */
export async function loadBookData(id: BookId): Promise<BookData | null> {
  try {
    return await LOADERS[id]();
  } catch (err) {
    console.error(`server-registry: خطا در بارگذاری جزوه ${id}`, err);
    return null;
  }
}
