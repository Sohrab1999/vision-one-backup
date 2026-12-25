/**
 * مونتاژ دادهٔ کتاب «4000 Essential English Words — Book 1» (Paul Nation — Compass 2018 Second Edition)
 * به شکل BookData — گام A5-4ew1 (ورود کتاب بیست‌ودوم به قفسه) — عین الگوی iiu-adv/book.ts.
 *
 * مجوز: فرمان مستقل مالک trace 1a2ad354841b23f5 («منظورم اینه ادامه بده») بلافاصله زیر سربرگ گام-بعدی-مجازِ
 * تأیید-قفلی که تنها گام ممکن را صریحاً «A5-4ew1 (سیم‌کشی/seed/رجیستری قفسه) فقط با فرمان مستقل شما» نام‌برده بود
 * — عین گرامر فرمان‌های W1/W2/W3 و رأی‌های G4-W1/G4-W2/G4-W3 (ثبت سند: docs/qa/4ew1-a5-decision-2026-12-25.md).
 *
 * منابع (همگی tracked): wired/4ew1-u01..30.json (یونیت A2 verbatim + لایهٔ fa FA-NEW موج‌های W1/W2/W3 +
 * لایهٔ کلید مشتق A3 verbatim — مولد scripts/4ew1-a5-build.mjs — قرارداد 4ew1-a5-wired-v1)
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک؛ افشا در فوتر کتاب) — کلید = کلید مشتق مجری
 * (کتاب کلید چاپی ندارد) per قراردادهای نمره‌دهی مالک trace 1a29fb65e7d5d049 §C ①..⑧.
 * صفر واژه‌نامهٔ اپ/گرامر/مکالمه/فعل ساخته‌شده (O3 + D3 — واژه‌نامهٔ اپ از واژه‌های این کتاب ساخته نمی‌شود؛
 * صفر ادغام خودکار با Word Atlas — هم‌پوشانی صرفاً گزارش‌شده در سند رأی A5) — صفر دانلود صوت/تصویر (O2).
 */
import type { BookData } from "../books/types";
import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { FOUR_EW_READING_LIST, FOUR_EW_WIRED_UNITS } from "./readings-fa";
import { QUIZ_SEED, QUESTION_COUNTS } from "./quiz-seed";

export const FOUR_EW_BOOK_INFO = BOOK_INFO;

const STATS = {
  words: 0, // vocab اپ = صفر تا تصمیم D3 (پابرجا — ۶۰۰ واژهٔ هدف در fourEWUnits است)
  questions: QUIZ_SEED.length, // ۳۹۸ MC-سازگار — کلید مشتق (قراردادهای ①⑤)؛ بقیه در ریدر (②③④⑥⑦)
  readings: FOUR_EW_READING_LIST.length, // ۳۰ متن خواندنی دو-زبانه (موج W3)
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const FOUR_EW_BOOK_DATA: BookData = {
  info: FOUR_EW_BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: { lessons: [], all: [], countByLesson: {}, ofLesson: () => [] },
  quiz: { seed: QUIZ_SEED, counts: QUESTION_COUNTS },
  grammar: { lessons: [], ofLesson: () => [] },
  readings: FOUR_EW_READING_LIST,
  /** یونیت‌های کامل سیم‌کشی‌شده (شش‌صفحه‌ای: واژه‌لیست دولصفه‌ای دو-زبانه + تمرین‌ها + متن + RC + کلید مشتق) — رندر اختصاصی 4ew1-reader */
  fourEWUnits: FOUR_EW_WIRED_UNITS,
  conversations: [],
  dictionary: [],
  verbs: [],
} satisfies BookData;
