// قرارداد چندکتابی — کتابخانه جزوه‌های زبان انگلیسی (پایه ۷ تا ۱۲)
// هر جزوه یک پوشه در src/data/<book-id>/ دارد و یک شیء BookData می‌سازد.

import type {
  VocabEntry,
  QuizQuestionSeed,
  Reading,
  Conversation,
  DictEntry,
  IrregularVerb,
  WordFamilyRow,
  WordSenseRow,
  ChapterMeta,
  BookInfo,
  GrammarLesson,
} from "../types";
import type { Rw1WiredUnit } from "../reading-rw1/wired-types";
import type { IiuAdvWiredUnit } from "../iiu-adv/wired-types";
import type { FourEWWiredUnit } from "../4ew1/wired-types";

/** شناسه یکتای هر جزوه — افزودن جزوه جدید = افزودن عضو جدید به این union */
export type BookId =
  | "vision-one" // پایه دهم — ویژن وان
  | "grade-7"
  | "grade-8"
  | "grade-9"
  | "grade-11"
  | "grade-12"
  | "collocations" // ۱۰۰۰ کالوکیشن کاربردی — Espresso English
  | "hill-intro" // Introductory Steps to Understanding — L. A. Hill (PDF)
  | "hill-elem" // Elementary Steps to Understanding — L. A. Hill (PDF)
  | "hill-inter" // Intermediate Steps to Understanding — L. A. Hill (PDF)
  | "hill-adv" // Advanced Steps to Understanding — L. A. Hill (PDF)
  | "viu-elem" // English Vocabulary in Use — Elementary — McCarthy & O'Dell (فاز ۳ استخراج از اسکن PDF)
  | "viu-preint" // English Vocabulary in Use — Pre-intermediate & intermediate — Stuart Redman (فاز ۴ استخراج از اسکن PDF)
  | "viu-upper" // English Vocabulary in Use — Upper-intermediate — McCarthy & O'Dell (فاز ۵ استخراج از اسکن PDF)
  | "viu-advanced" // English Vocabulary in Use — Advanced (3rd ed) — McCarthy & O'Dell (فاز A5 استخراج مکانیکی از اسکن PDF — کتاب چهارم VIU)
  | "tyv-biz" // Test Your Business Vocabulary in Use — Bethell & Aspinall (فاز A5 سری TYV — کتاب تست)
  | "tyv-elem" // Test Your English Vocabulary in Use — Elementary (فاز A5 سری TYV — کتاب تست)
  | "tyv-pri" // Test Your English Vocabulary in Use — Pre-int & Int (فاز A5 سری TYV — کتاب تست)
  | "tyv-upp" // Test Your English Vocabulary in Use — Upper-int (فاز A5 سری TYV — کتاب تست)
  | "rw1" // Reading for the Real World 1 — Malarcher & Janzen & Worcester (فاز A5-rw1 — کتاب بیستم قفسه — خارج از سری TYV)
  | "iiu-adv" // English Idioms in Use Advanced — O'Dell & McCarthy (فاز A5-iiu-adv — کتاب بیست‌ویکم قفسه)
  | "4ew1"; // 4000 Essential English Words Book 1 — Paul Nation (فاز A5-4ew1 — کتاب بیست‌ودوم قفسه)

/** نام‌های مجاز برای بخش‌های scoped در localStorage (پیشرفت مخصوص هر کتاب) */
export const SCOPED_STORE_NAMES = [
  "learned",
  "srs",
  "starred",
  "qstars",
  "mistakes",
  "goal",
  "daily",
  "weekly",
  "rounds",
  "srs-settings",
  "srs-daily",
  "lesson-progress", // گزینهٔ ① آموزش درس‌محور — مصوب مالک ۲۰۲۶-۱۱-۱۴
] as const;

export type ScopedStoreName = (typeof SCOPED_STORE_NAMES)[number];

/** API واژگان هر کتاب — هم‌شکل exportهای قدیمی src/data/vocab.ts */
export interface BookVocabApi {
  /** فهرست درس‌ها با برچسب فارسی */
  lessons: { lesson: number; label: string }[];
  /** همه واژه‌ها با lessonLabel */
  all: VocabEntry[];
  /** تعداد واژه هر درس */
  countByLesson: Record<number, number>;
  ofLesson(lesson: number): VocabEntry[];
}

/** API گرامر هر کتاب — هم‌شکل exportهای قدیمی src/data/grammar.ts */
export interface BookGrammarApi {
  lessons: GrammarLesson[];
  ofLesson(lesson: number): GrammarLesson[];
}

/** بسته کامل داده یک جزوه — چیزی که هر پوشه جزوه باید بسازد */
export interface BookData {
  info: BookInfo;
  chapters: ChapterMeta[];
  stats: {
    words: number;
    questions: number;
    readings: number;
    conversations: number;
    dictionary: number;
    verbs: number;
    grammarLessons: number;
  };
  vocab: BookVocabApi;
  quiz: { seed: QuizQuestionSeed[]; counts: Record<string, number> };
  grammar: BookGrammarApi;
  readings: Reading[];
  conversations: Conversation[];
  dictionary: DictEntry[];
  verbs: IrregularVerb[];
  /** R3-d: خانوادهٔ واژگانی چاپی درس‌های word formation (فقط کتاب‌هایی که census آن را دارند —
   *  فعلاً viu-upper واحدهای ۸/۹/۱۰) — اختیاری؛ مکانیزم پاپ‌آپ فقط‌خواندنی */
  wordFamilies?: WordFamilyRow[];
  /** R3-e (گیت STEP 6): حس‌های چاپی شماره‌دار (فقط کتاب‌هایی که مدخل نمونهٔ دیکشنری چاپی دارند —
   *  فعلاً viu-upper p.12 و viu-preint p.8) — اختیاری؛ بلوک فقط‌خواندنی پاپ‌آپ واژه */
  senses?: WordSenseRow[];
  /** A5-rw1 — یونیت‌های کامل سیم‌کشی‌شده کتاب بیستم (بلوک‌های چاپی + لایهٔ fa — قرارداد rw1-a5-wired-v1)
   *  — رندر اختصاصی rw1-reader عین رأی‌های G2؛ سایر کتاب‌ها این فیلد را ندارند */
  rw1Units?: Rw1WiredUnit[];
  /** A5-iiu-adv — یونیت‌های کامل سیم‌کشی‌شده کتاب بیست‌ویکم (بلوک‌های چاپی + لایهٔ fa + کلید چاپی verbatim — قرارداد iiu-adv-a5-wired-v1)
   *  — رندر اختصاصی iiu-adv-reader؛ سایر کتاب‌ها این فیلد را ندارند */
  iiuUnits?: IiuAdvWiredUnit[];
  /** A5-4ew1 — یونیت‌های شش‌صفحه‌ای کامل سیم‌کشی‌شده کتاب بیست‌ودوم (واژه‌لیست دولصفه‌ای دو-زبانه + تمرین‌ها + متن + RC +
   *  لایهٔ کلید مشتق A3 verbatim — قرارداد 4ew1-a5-wired-v1) — رندر اختصاصی 4ew1-reader؛ سایر کتاب‌ها این فیلد را ندارند */
  fourEWUnits?: FourEWWiredUnit[];
}

/** رنگ‌های مجاز کارت جلد — بدون آبی/ایندیگو */
export type BookColor = "emerald" | "amber" | "teal" | "violet" | "orange" | "rose";

/** متادیتای قفسه — مستقل از داده محتوایی */
export interface BookMeta {
  id: BookId;
  /** نام جلد، مثل «ویژن وان» */
  title: string;
  /** مثل «پایه دهم» */
  gradeLabel: string;
  /** مؤلف/گردآورنده */
  author: string;
  /** توضیح یک‌خطی روی کارت */
  tagline: string;
  color: BookColor;
  /** ایموجی جلد موقت (جلد گرافیکی در فاز هر جزوه تولید می‌شود) */
  emoji: string;
  /** آیا محتوای کتاب بارگذاری شده و قابل ورود است؟ */
  available: boolean;
}
