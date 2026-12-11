/**
 * مونتاژ دادهٔ کتاب «Reading for the Real World 1» (Second Edition — Compass) به قرارداد BookData
 * — گام A5-rw1 (ورود کتاب بیستم به قفسه) — عین الگوی پوشه‌های tyv (index.ts هر کتاب تست).
 *
 * مجوز: رأی مالک «پذیرش — موافقم — ادامه بده» trace 1a265b0b6d13d02d — سند تصمیم
 * docs/qa/rw1-a5-decision-2026-12-11.md — عین سطر A5 §۴ نقشهٔ راه rw1 (رجیستری + جلد + فعال‌سازی + seed).
 *
 * منابع (همگی tracked):
 *   - wired/rw1-r01..24.json — یونیت A2 verbatim + لایهٔ fa (قرارداد rw1-a5-wired-v1 — مولد rw1-a5-build.mjs)
 *   - quiz-seed.ts          — بانک سؤال ۱۶۸ آیتمی (ادغام A2 + کلید مشتق A3 — تأیید کلی مالک)
 *
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک) — فوتر کتاب افشا می‌شود.
 * صفر واژه‌نامه/گرامر/مکالمه/فعل ساخته‌شده (O3=S2 — صفر جعل محتوا).
 */
import type { BookData } from "../books/types";
import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { RW1_READING_LIST, RW1_WIRED_UNITS } from "./readings-fa";
import { QUIZ_SEED, QUESTION_COUNTS } from "./quiz-seed";

export const RW1_BOOK_INFO = BOOK_INFO;

const STATS = {
  words: 0,
  questions: QUIZ_SEED.length,
  readings: RW1_READING_LIST.length,
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const RW1_BOOK_DATA: BookData = {
  info: RW1_BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: { lessons: [], all: [], countByLesson: {}, ofLesson: () => [] },
  quiz: { seed: QUIZ_SEED, counts: QUESTION_COUNTS },
  grammar: { lessons: [], ofLesson: () => [] },
  readings: RW1_READING_LIST,
  /** یونیت‌های کامل سیم‌کشی‌شده (بلوک‌های چاپی + لایهٔ fa) — رندر اختصاصی rw1-reader عین رأی‌های G2 */
  rw1Units: RW1_WIRED_UNITS,
  conversations: [],
  dictionary: [],
  verbs: [],
} satisfies BookData;
