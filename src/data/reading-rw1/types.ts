/**
 * قرارداد دادهٔ rw1 — Reading for the Real World 1 (Second Edition — Compass)
 * تولیدشده توسط scripts/rw1-a2-parse.ts (گام A2 — پارس ساختاری) — برای ویرایش دستی ممنوع.
 * این قرارداد «پیشنهادی» است و تا گیت G2 (تصویب رندر و قرارداد نمایش) و سپس A5 (ورود به قفسه ⛔ —
 * فقط با فرمان صریح مالک) به هیچ نقطه‌ای از اپ سیم‌خورده نیست.
 * منبع: docs/qa/rw1-capture/ (کپچر مکانیکی A1 — pdftotext صفر AI) + ۹ انحراف اعلان‌شدهٔ سند A1 §۴.
 * کلید پاسخ: صفر (کلید چاپی در کتاب وجود ندارد — گرهٔ A3 ⛔ سه گزینهٔ رأی مالک).
 */

export interface Rw1QItem {
  /** شمارهٔ آیتم چاپی */
  n: number;
  /** متن verbatim پس از نرمال‌سازی مکانیکی ۹ انحراف (بدون کلید — A3 ⛔) */
  text: string;
}

export interface Rw1WordPair { n: number; word: string; }
export interface Rw1LetterDef { letter: string; text: string; }
export interface Rw1Option { letter: string; text: string; }
export interface Rw1Gloss { term: string; definition: string; }

export interface Rw1Passage {
  /** Track صوتی چاپی (نarration با TTS اپ جایگزین می‌شود — O2: صفر دانلود صوت) */
  track: number;
  /** خطوط verbatim پسا-حذف آرتیفکت‌های حاشیه (شمارهٔ خط چاپی هر ۵ خط حذف شد — رأی نمایش در G2) */
  lines: string[];
  /** متن پیوسته (اتصال خطوط با قرارداد خط-تیره) */
  text: string;
  /** واژه‌نامهٔ حاشیه‌ای passage (term --- definition) */
  glosses: Rw1Gloss[];
  /** سطر چاپی «Reading Time ___ minutes ___ seconds» verbatim */
  readingTime: string;
  /** شمار واژهٔ چاپی passage */
  wordCount: number;
}

export interface Rw1RcPartTF { instruction: string; items: { n: number; blank: string; text: string }[]; }
export interface Rw1RcPartMCQ { instruction: string; items: { n: number; text: string; options: Rw1Option[] }[]; }
export interface Rw1RcPartOpen { instruction: string; items: { n: number; text: string; blankLines: number }[]; }

export interface Rw1SummaryFill {
  kind: "fill-in";
  instruction: string;
  /** فهرست عبارت‌های باکس (۶ قلم) */
  choices: string[];
  /** پاراگراف verbatim با جاهای خالی «N ____» */
  text: string;
}
export interface Rw1SummarySelectThree {
  kind: "select-three";
  instruction: string;
  /** جملهٔ آغازین verbatim (متن پس از «First Sentence:») */
  firstSentence: string;
  /** ۵ جملهٔ شماره‌دار برای انتخاب ۳ قلم (واریانت کشف‌شده در A2 — ثبت صادقانه) */
  sentences: Rw1QItem[];
}

export interface Rw1SummaryTable {
  kind: "table";
  instruction: string;
  /** سرستون‌های جدول (واریانت U12-R2 — سه‌ستونه) */
  headers: string[];
  /** جمله‌های شماره‌دار برای جای‌گذاری در ستون‌ها */
  sentences: Rw1QItem[];
}

export interface Rw1Supplemental {
  title: string;
  track: number;
  lines: string[];
  text: string;
}

export interface Rw1ReadingUnit {
  id: string;
  bookId: "rw1";
  unit: number;
  unitTitle: string;
  indexInUnit: 1 | 2;
  /** عنوان از TOC چاپی (تطبیق فضازدایی‌شده با صفحهٔ آغاز) */
  title: string;
  /** صفحهٔ چاپی آغاز (آفست PDF==چاپی تثبیت‌شدهٔ A1 = ۰) */
  printedPage: number;
  pdfPageRange: [number, number];
  trackMain: number;
  trackSupplemental: number;
  preReadingQuestions: { instruction: string; questions: Rw1QItem[] };
  vocabularyPreview: { instruction: string; words: Rw1WordPair[]; definitions: Rw1LetterDef[] };
  passage: Rw1Passage;
  readingComprehension: {
    a?: Rw1RcPartTF;
    b?: Rw1RcPartMCQ;
    c?: Rw1RcPartOpen;
  };
  summary: Rw1SummaryFill | Rw1SummarySelectThree | Rw1SummaryTable;
  vocabularyExtension: { instruction: string; wordBank: string[]; sentences: Rw1QItem[] };
  supplementalReading: Rw1Supplemental;
  discussion: { instruction: string; questions: Rw1QItem[] };
}
