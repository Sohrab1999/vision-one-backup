/**
 * مونتاژ دادهٔ کتاب «4000 Essential English Words — Book 1» (Paul Nation — Compass 2018 Second Edition)
 * به شکل BookData — گام A2-4ew1 — عین الگوی iiu-adv/book.ts اما UNWIRED.
 *
 * مجوز: رأی G1 مالک trace 1a29a8da4f6e1579 (پذیرش مواد A1 + گشایش A2 — ثبت:
 * docs/qa/4ew1-g1-decision-2026-12-22.md) — فقط لایهٔ A2 (پارس مکانیکی صفر-AI).
 *
 * ⛔ UNWIRED — این فایل در هیچ نقطهٔ اپ import نشده است؛ ورود به قفسه (رجیستری/db/UI/LOADERS)
 * فقط در A5 با فرمان صریح مستقل مالک.
 *
 * لایه‌های عمداً خالی (fail-closed — صفر جعل محتوا):
 *   vocab = []          ← واژه‌نامهٔ اپ از واژه‌های این کتاب ساخته نمی‌شود (D3 + ریسک ۷/۸ نقشه —
 *                          صفر ادغام خودکار با Word Atlas — فقط گزارش در A5)
 *   quiz.seed = []      ← کلید مشتق = گام A3 ⛔ (الگوی rw1-a3-derived-key)
 *   readings = []       ← لایهٔ fa ترجمه = گام A4 ⛔ (FA-NEW ماشینی موج‌ها + داوری انسانی FA-REVIEWED)
 *   grammar/conversations/dictionary/verbs = []  ← خارج از دامنهٔ این کتاب (صفر ساخت)
 *
 * دادهٔ واقعی A2 در فیلد اختصاصی fourEWUnits (۳۰ یونیت verbatim شش‌صفحه‌ای) می‌نشیند.
 * صفر دانلود صوت/تصویر (O2) — صفر پاسخ‌دهی به تمرین‌ها — کلید هرگز قبل از پاسخ دانش‌آموز (A3).
 */
import type { BookData } from "../books/types";
import type { FourEWUnit } from "./types";
import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { FOUR_EW_UNITS } from "./index";

export const FOUR_EW_BOOK_INFO = BOOK_INFO;

/** BookData + فیلد اختصاصی یونیت‌های 4ew1 — بدون تغییر فایل مشترک books/types.ts (صفر دست‌کاری محصول) */
export type FourEWBookData = BookData & { fourEWUnits: FourEWUnit[] };

const STATS = {
  words: 0, // vocab اپ = صفر تا تصمیم D3 (A5) — ۶۰۰ واژهٔ کتاب در fourEWUnits است
  questions: 0, // quiz seed = گام A3 ⛔ — ۱۵۰ پرسش RC کتاب دادهٔ خام unwired است
  readings: 0, // readings/fa = گام A4 ⛔
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const FOUR_EW_BOOK_DATA: FourEWBookData = {
  info: FOUR_EW_BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: { lessons: [], all: [], countByLesson: {}, ofLesson: () => [] },
  quiz: { seed: [], counts: {} },
  grammar: { lessons: [], ofLesson: () => [] },
  readings: [],
  conversations: [],
  dictionary: [],
  verbs: [],
  /** یونیت‌های کامل پارس‌شدهٔ A2 (واژه‌لیست دولصفه‌ای verbatim + تمرین‌ها + متن + RC + کروم) — UNWIRED */
  fourEWUnits: FOUR_EW_UNITS,
};
