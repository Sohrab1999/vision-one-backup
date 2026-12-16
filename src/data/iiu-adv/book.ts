/**
 * مونتاژ دادهٔ کتاب «English Idioms in Use Advanced» (O'Dell & McCarthy — Cambridge 2010) به قرارداد BookData
 * — گام A5-iiu-adv (ورود کتاب بیست‌ویکم به قفسه) — عین الگوی reading-rw1/book.ts (A5-rw1).
 *
 * مجوز: فرمان مالک trace 1a28055f8107ae05 («خودت همه تصمیم ها رو بگیر و ادامه بده…») زیر سربرگ تأیید-قفلِ
 * «فرمان صریح مالک [A5-iiu-adv ⛔ تا فرمان (سیم‌کشی/seed)…]» = رأی مجری-تفویضی فعال‌سازی A5 (عین گرامر رأی قراردادهای A3).
 *
 * منابع (همگی tracked): wired/iiu-u01..60.json (یونیت A2 verbatim + لایهٔ fa FA-NEW + کلید A3 verbatim — مولد iiu-adv-a5-build.mjs)
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک) — فوتر کتاب افشا می‌شود.
 * صفر واژه‌نامه/گرامر/مکالمه/فعل ساخته‌شده (O3=S2 — صفر جعل محتوا) — صفر دانلود صوت/تصویر (O2).
 */
import type { BookData } from "../books/types";
import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { IIU_ADV_READING_LIST, IIU_ADV_WIRED_UNITS } from "./readings-fa";
import { QUIZ_SEED, QUESTION_COUNTS } from "./quiz-seed";

export const IIU_ADV_BOOK_INFO = BOOK_INFO;

const STATS = {
  words: 0,
  questions: QUIZ_SEED.length,
  readings: IIU_ADV_READING_LIST.length,
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const IIU_ADV_BOOK_DATA: BookData = {
  info: IIU_ADV_BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: { lessons: [], all: [], countByLesson: {}, ofLesson: () => [] },
  quiz: { seed: QUIZ_SEED, counts: QUESTION_COUNTS },
  grammar: { lessons: [], ofLesson: () => [] },
  readings: IIU_ADV_READING_LIST,
  /** یونیت‌های کامل سیم‌کشی‌شده (بلوک‌های چاپی + لایهٔ fa + کلید چاپی verbatim) — رندر اختصاصی iiu-adv-reader */
  iiuUnits: IIU_ADV_WIRED_UNITS,
  conversations: [],
  dictionary: [],
  verbs: [],
} satisfies BookData;
