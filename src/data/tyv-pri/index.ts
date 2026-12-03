// مونتاژ داده‌های کتاب «Test Your English Vocabulary in Use — Pre-int & Int» به‌شکل قرارداد BookData — فاز A5 سری TYV
// این فایل تنها نقطهٔ ورود کتاب در رجیستری است: src/data/books/registry.ts
// TYV کتاب تست است: واژگان/دیکشنری/افعال/درسنامهٔ گرامر/مکالمه چاپی ندارد ⇒ صفر (صفر ساختگی — اصل O3=S2)
import type { BookData } from "../books/types";

import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { READING_LIST } from "./readings";
import { QUIZ_SEED, QUESTION_COUNTS } from "./quiz-seed";

const STATS = {
  words: 0,
  questions: QUIZ_SEED.length,
  readings: READING_LIST.length,
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const TYV_PRI_BOOK = {
  info: BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: {
    lessons: [],
    all: [],
    countByLesson: {},
    ofLesson: () => [],
  },
  quiz: {
    seed: QUIZ_SEED,
    counts: QUESTION_COUNTS,
  },
  grammar: {
    lessons: [],
    ofLesson: () => [],
  },
  readings: READING_LIST,
  conversations: [],
  dictionary: [],
  verbs: [],
} satisfies BookData;
