// 4ew1 — قرارداد دادهٔ ساختاری A2 (پارس مکانیکی صفر-AI از کپچر VLM A1) — UNWIRED (A5 ⛔)
// کتاب ۲۲م قفسه: 4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)
// منبع: docs/qa/4ew1-capture/a1/ (promptVersion 4ew1-a1-v1) · اسکریپت پارس: scripts/4ew1-a2-parse.mjs
// قواعد حاکم: متن verbatim بایت‌به‌بیت · نشانه‌گذاری **bold**/*italic* حفظ‌شده · ‹[؟]›×۴ verbatim
// (رأی G1 مالک محور ③ — trace 1a29a8da4f6e1579) · صفر اصلاح خاموش · فوتر چاپی: footer = pdf + 0
// (استثنای ثبت‌شدهٔ census: 196/197 تکرار Index با delta −2).
// کلید یگانهٔ واژه = (unit, pagePart, perPageIdx) — اندیس نهایی مکانیکی 1..20 (§C-۲ مواد G1).
// POS: مجموعهٔ بستهٔ کانونیکال هفت‌گانه — هر ۶۰۰ مقدار تطبیق (assert پارس — صفر نگاشت).
// IPA: ipa verbatim بایت‌به‌بیت؛ ipaNormalized = NFC + نگاشت هوموگلیف اعلان‌شده (а سیریلیک → a) —
// صفر تفسیر آوایی (ریسک ۲ نقشه — بازداوری G2).
// این بسته در هیچ رجیستری/db/UI وارد نشده است — ورود به قفسه فقط در A5 با فرمان صریح مالک.

/** POS کانونیکال هفت‌گانهٔ کتاب (توزیع پارس: n.279 · v.177 · adj.101 · adv.28 · prep.10 · pron.2 · conj.3 = ۶۰۰) */
export type FourEWPos = "n." | "v." | "adj." | "adv." | "prep." | "pron." | "conj.";

/** برچسب تمرین چاپی — A/B/C/D (توزیع پارس: A30 · B30 · C28 · D3 = ۹۱ بلوک) */
export type FourEWExerciseLabel = "A" | "B" | "C" | "D";

/** واژهٔ هدف — verbatim از کپچر + اندیس مکانیکی (قواعد R2/R3 اسکریپت پارس) */
export interface FourEWWord {
  /** اندیس نهایی مکانیکی 1..20 (صفحهٔ اول 1..10 · صفحهٔ دوم 11..20 به ترتیب ظاهری — §C-۲ مواد G1) */
  idx: number;
  /** بخش واژه‌لیست دولصفه‌ای: 1 = PDF +0 · 2 = PDF +1 */
  pagePart: 1 | 2;
  /** idx کپچر verbatim (per-page — ۲۸ یونیت 1..10 در هر دو صفحه · یونیت‌های ۱/۳ با 11..20 در صفحهٔ دوم) */
  perPageIdx: number;
  /** واژهٔ هدف — verbatim (نشانه‌گذاری حفظ) */
  word: string;
  /** IPA verbatim بایت‌به‌بیت — نویسه‌های خاص کتاب حفظ (۴ ناهنجاری ثبت‌شده — A2-H4) */
  ipa: string;
  /** NFC + نگاشت هوموگلیف اعلان‌شده (а U+0430 → a) — صفر تفسیر آوایی */
  ipaNormalized: string;
  /** POS verbatim — همیشه عضو FourEWPos (assert پارس) */
  pos: FourEWPos;
  /** تعریف جمله‌ای — verbatim */
  definition: string;
  /** جملهٔ مثال — verbatim (bold واژهٔ هدف در ۵۲/۶۰ صفحه حفظ — §C-۳) */
  example: string;
  /** صفحهٔ PDF منبع کپچر */
  sourcePdfPage: number;
  /** صفحهٔ چاپی = pdf + 0 (قرارداد فوتر census) */
  printedPage: number;
}

/** تمرین چاپی — verbatim از کپچر + سرشماری مکانیکی (قاعدهٔ R4) */
export interface FourEWExercise {
  /** برچسب چاپی A/B/C/D */
  label: FourEWExerciseLabel;
  /** دستور تمرین — verbatim (با نشانه‌گذاری کپچر) */
  instruction: string | null;
  /** بانک‌واژه چاپی — verbatim (۹۰ قلم کل کتاب) */
  wordBank: string[];
  /** آیتم‌ها — verbatim بایت‌به‌بیت (شمارهٔ چاپی «N.» درون متن حفظ — ۵۸۴ شماره‌دار/۸۴۸ بی‌شماره) */
  items: string[];
  itemsCount: number;
  /** آیتم‌های دارای شمارهٔ چاپی «^\d+\.\s» (مکانیکی) */
  printedNumberedItems: number;
  unnumberedItems: number;
  /** سرنخ‌های مکانیکی اعلان‌شدهٔ اسکریپت پارس (R4) — غیرمقتدر — کاندید رأی G2 */
  variantHints: string[];
  sourcePdfPage: number;
  printedPage: number;
}

/** متن خواندنی یونیت — verbatim با bold واژه‌های هدف (۵۸۵ رخداد کل — ریسک ۴ نقشه کنترل‌شده) */
export interface FourEWPassage {
  /** عنوان چاپی — ۳۰/۳۰ یونیت titleدار (assert پارس) */
  title: string;
  /** پاراگراف‌ها verbatim — ۲۲۲ خط کل کتاب */
  lines: string[];
  sourcePdfPage: number;
  printedPage: number;
}

/** پرسش درک مطلب — verbatim (۴ MCQ + ۱ پاسخ باز per یونیت — ۱۵۰ کل) */
export interface FourEWRcQuestion {
  n: number;
  question: string;
  /** MCQ: چهار گزینهٔ «a. …» verbatim · پاسخ باز: آرایهٔ خالی */
  options: string[];
  /** false برای MCQ · true برای پرسش باز (خط‌های نوشتن) */
  writtenResponse: boolean;
}

/** مرز صفحات شش‌گانهٔ یونیت — فرمول مکانیکی 6(N−1)+8..13 — چاپی = pdf + 0 */
export interface FourEWUnitPages {
  wordListPdf1: number;
  wordListPdf2: number;
  exercisesPdf1: number;
  exercisesPdf2: number;
  passagePdf: number;
  rcPdf: number;
  printedPageStart: number;
  printedPageEnd: number;
}

/** پروونانس هر یونیت — مسیر کپچرها tracked هستند (بازتولید از clone صرف) */
export interface FourEWUnitSource {
  capturePages: string[];
  promptVersion: string;
  parseScript: string;
  parseDate: string;
}

/** تمرین سرگردان صفحهٔ RC (کلاس rc-echo — echo-تکرار محتوای RC توسط VLM — قاعدهٔ R7 پارس) —
 *  verbatim حفظ — صفر ادغام در تمرین‌های A..D — کاندید رأی G2 */
export interface FourEWStrayExercise {
  pdfPage: number;
  class: "rc-echo";
  label: string | null;
  instruction: string | null;
  wordBank: string[];
  items: string[];
}

/** بلوک کروم verbatim یک صفحهٔ یونیت (قاعدهٔ R8 — حفظ کامل — صفر حذف) */
export interface FourEWPageChrome {
  pdfPage: number;
  printedPage: number;
  /** بلوک‌های ساختاری کپچر (kind/label/title/lines — section-heading/note/table/box/… ) */
  blocks: Array<{ kind: string; label?: string | null; title?: string | null; lines: string[] }>;
  /** خطوط unclassified (TrackLabels «Track N-N» · یادداشت QR · سرصفحهٔ UNIT N — صفر صوت — O2) */
  unclassified: string[];
  /** یادداشت‌های متنی تصاویر (خط‌مشی O2: صفر بایت تصویر — فقط یادداشت) */
  picturesNotes: string[];
}

/** یونیت شش‌صفحه‌ای کامل — واژه‌لیست دولصفه‌ای + تمرین‌ها + متن + درک مطلب */
export interface FourEWUnit {
  unit: number;
  /** کتاب عنوان چاپی یونیت نمی‌چاپد (§C-۷ مواد G1) — عنوان رندر «Unit N» مکانیکی (کاندید رأی G2) */
  title: null;
  pages: FourEWUnitPages;
  /** دقیقاً ۲۰ واژهٔ هدف (۱۰+۱۰ دولصفه‌ای) */
  words: FourEWWord[];
  /** تمرین‌های A..D — verbatim (توزیع کتاب: A30·B30·C28·D3) */
  exercises: FourEWExercise[];
  passage: FourEWPassage;
  /** دقیقاً ۵ پرسش (۴ MCQ + ۱ باز) */
  readingComprehension: FourEWRcQuestion[];
  /** echo-سرگردان‌های صفحهٔ RC — فقط یونیت‌های 4/8/12/18/28/30 (۶ بلوک/۲۶ آیتم) */
  rcPageStrayExercises: FourEWStrayExercise[];
  /** کروم صفحات verbatim (فقط صفحات دارای محتوا) — حفظ کامل TrackLabels/یادداشت‌ها/سرصفحه‌ها */
  pageBlocks: FourEWPageChrome[];
  source: FourEWUnitSource;
}

/** ردیف نمایهٔ ناوبری مکانیکی */
export interface FourEWBookIndexUnit {
  unit: number;
  pdfRange: [number, number];
  printedPages: [number, number];
  wordCount: number;
  /** ۲۰ واژهٔ هدف به ترتیب چاپی (نمایهٔ واژگانی ناوبری) */
  headwords: string[];
  passageTitle: string;
  passageLines: number;
  exerciseLabels: string[];
  exerciseBlocks: number;
  exerciseItems: number;
  exerciseWordBank: number;
  rcQuestions: number;
  rcMcq: number;
  rcWritten: number;
  hasRcStrayEcho: boolean;
}

/** نمایهٔ ناوبری — تولید مکانیکی اسکریپت پارس (Appendix/Index چاپی خارج دامنه — D1) */
export interface FourEWBookIndex {
  book: "4ew1";
  title: string;
  note: string;
  scopeNote: string;
  footerContract: string;
  units: FourEWBookIndexUnit[];
  stats: {
    units: number;
    words: number;
    exerciseBlocks: number;
    exerciseItems: number;
    exerciseWordBank: number;
    passageLines: number;
    rcQuestions: number;
    rcMcq: number;
    rcWritten: number;
    itemsPrintedNumbered: number;
    itemsUnnumbered: number;
    rcStrayEchoBlocks: number;
    rcStrayEchoItems: number;
  };
}
