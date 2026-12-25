// 4ew1 — قرارداد تایپ یونیت سیم‌کشی‌شده (A5 — فایل دستی — دادهٔ JSON با «as unknown as» پل می‌شود)
// قرارداد 4ew1-a5-wired-v1: FourEWWiredUnit = FourEWUnit (A2 verbatim) + لایهٔ fa (FA-NEW) + لایهٔ کلید مشتق A3 verbatim
// کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک) — OUT verbatim: wordBank/label/variantHints/
// rcPageStrayExercises/pageBlocks/کلید A3/شمارنده‌های چاپی (رأی G4-W3 ① — trace 1a2a9834ae154985).
import type {
  FourEWUnit,
  FourEWExerciseLabel,
} from "./types";

/** fa هر واژهٔ هدف — موازی با words[20] — تعریف null (photograph) verbatim حفظ می‌شود */
export interface FourEWFaWord {
  /** fa تعریف — null = تعریف چاپی null (یگانهٔ کتاب: u03 w11 photograph) */
  definitionFa: string | null;
  /** fa جملهٔ مثال — موج W2 */
  exampleFa: string | null;
}

/** fa دستور + آیتم‌های تمرین — موازی با exercises[] و items[] خام (شامل سطرهای سرنویس DOWN/ACROSS) */
export interface FourEWFaExercise {
  /** fa دستور تمرین — null = دستور چاپی null یا tolerance (ثبت‌شده در proof) */
  instructionFa: string | null;
  /** fa آیتم‌ها — هم‌اندیس با items[] A2 */
  itemFa: string[];
}

/** fa پرسش درک مطلب — موازی با readingComprehension[5] — گزینه‌ها فقط MCQ (پرسش باز optFa=[]) */
export interface FourEWFaRc {
  /** fa پرسش (موج W3 — شامل پرسش باز پنجم) */
  questionFa: string;
  /** fa گزینه‌ها — هم‌اندیس با options[] A2 (پیشوند حرف چاپی حفظ — مرز «الف./ب.» در رجیستری همیشه‌باز) */
  optFa: string[];
}

/** لایهٔ fa کامل — موج‌های W1/W2/W3 (کلاس FA-NEW — افشا در فوتر کتاب) */
export interface FourEWFaLayer {
  /** موازی words[20] */
  words: FourEWFaWord[];
  /** متن خواندنی — titleFa (W3) + lineFa هم‌اندیس passage.lines */
  passage: { titleFa: string; lineFa: string[] };
  /** موازی exercises[] */
  exercises: FourEWFaExercise[];
  /** موازی readingComprehension[5] */
  rc: FourEWFaRc[];
}

// ─── لایهٔ کلید مشتق A3 (برش verbatim بستهٔ docs/qa — صفر بازنویسی) ──────────

/** گزینهٔ ساختاریافتهٔ کلید (خانواده‌های انتخاب-گزینه) */
export interface FourEWKeyOption {
  letter: string;
  text: string;
}

/**
 * رکورد کلید هر اسلات — شکل فیلدها per خانواده (۱۷ خانوادهٔ A3):
 * انتخاب-گزینه: stem/options/key/keyText · word-key: stem/key · جفتی: group/key/keyWords ·
 * crossword: section/clue/keyWord · writeBestFit: pair/sentences/keys · matchPos: halves/pos/tailWord.
 * مبنا (قرارداد ⑧) و اطمینان (قرارداد ⑦ — پنج medium §E) در همهٔ رکوردها حاضرند.
 */
export interface FourEWKeyQuestion {
  n: number;
  stem?: string;
  options?: FourEWKeyOption[];
  /** حرف گزینه یا واژهٔ کلید یا «b+c» (جفتی) یا «d1» (جدول‌واژه) */
  key?: string;
  keyText?: string;
  keyWords?: string[];
  keyWord?: string;
  group?: Array<{ letter: string; word: string }>;
  clue?: string;
  section?: string;
  pair?: string[];
  sentences?: string[];
  keys?: string[];
  halves?: string[];
  pos?: string;
  tailWord?: string;
  tailPos?: string;
  defRankTop1?: boolean;
  /** مبنا — پروونانس قابل‌رس‌رسی (قرارداد ⑧ — شش نوع: cloze/def/form/mechanical-matching/passage-lines/sem) */
  basis: string;
  /** اطمینان — high ۷۱۴ / medium ۵ (پنج مورد §E — داوری مصداقی مالک پابرجا) */
  confidence: "high" | "medium";
}

/** بلوک کلید یک تمرین — {unit,label} ۱:۱ با exercises[] A2 — برش verbatim بستهٔ A3 */
export interface FourEWKeyBlock {
  unit: number;
  label: FourEWExerciseLabel;
  /** یکی از ۱۷ خانوادهٔ تاکسونومی A3 */
  family: string;
  instruction: string | null;
  sourcePdfPage: number;
  /** تعداد آیتم خام چاپی (== itemsCount A2) */
  items: number;
  /** تعداد اسلات کلیددار این بلوک (== questions.length) */
  keyedCount: number;
  questions: FourEWKeyQuestion[];
}

/** کلید MCQ درک مطلب — قرارداد ⑤ (تطبیق حرف + ارجاع خطوط پسا-پاسخ) — سِنسوس پروونانس ۱۱۸A/۱B/۱C */
export interface FourEWKeyRc {
  unit: number;
  n: number;
  question: string;
  options: string[];
  key: string;
  keyText: string;
  /** خطوط ۱-مبنا passage */
  lines: number[];
  /** لنگر verbatim از خطوط استنادشده */
  quote: string;
  basis: string;
  confidence: "high" | "medium";
}

/** لایهٔ کلید یک یونیت — برش verbatim بستهٔ A3 (پرسش‌های باز RC هیچ کلیدی ندارند — قرارداد ⑥ خودسنجی) */
export interface FourEWKeyLayer {
  blocks: FourEWKeyBlock[];
  rc: FourEWKeyRc[];
}

/** یونیت کامل سیم‌کشی‌شده — ورودی ریدر اختصاصی 4ew1-reader */
export type FourEWWiredUnit = FourEWUnit & { fa: FourEWFaLayer; key: FourEWKeyLayer };
