// iiu-adv — قرارداد دادهٔ ساختاری A2 (پارس مکانیکی صفر-AI از کپچر VLM A1) — UNWIRED (A5 ⛔)
// کتاب ۲۱م قفسه: English Idioms in Use — Advanced (O'Dell & McCarthy — Cambridge University Press 2010)
// منبع: docs/qa/iiu-adv-capture/a1/ (promptVersion iiu-adv-a1-v1) · اسکریپت پارس: scripts/iiu-adv-a2-parse.mjs
// قواعد حاکم: متن verbatim بایت‌به‌بیت · نشانه‌گذاری **bold**/*italic*/__underline__ حفظ‌شده ·
// [؟]×۴ verbatim (رأی G1 مالک محور ③ — trace 1a26a91c895bf041) · صفر اصلاح خاموش.
// این بسته در هیچ رجیستری/db/UI وارد نشده است — ورود به قفسه فقط در A5 با فرمان صریح مالک.

/** بلوک verbatim کپچر — عین اسکیمای A1 (kind/label/title/lines) — صفر دگرگونی */
export interface IiuAdvBlock {
  kind: string;
  label: string | null;
  title: string | null;
  lines: string[];
}

/** تمرین — برچسب «N.M» عین کپچر · دستور (title کپچر) verbatim · خطوط verbatim با نشانه‌گذاری */
export interface IiuAdvExercise {
  label: string;
  instruction: string | null;
  lines: string[];
  /** سرنخ‌های مکانیکی اعلان‌شدهٔ اسکریپت پارس (R6) — غیرمقتدر — کاندید رأی G2 */
  variantHints: string[];
}

/** دو صفحهٔ هر یونیت — چاپی = pdf − 3 (قرارداد فوتر census: footer = pdf − 3) */
export interface IiuAdvUnitPages {
  presentationPdf: number;
  exercisesPdf: number;
  presentationPrinted: number;
  exercisesPrinted: number;
}

/** پروونانس هر یونیت — مسیر کپچرها tracked هستند (بازتولید از clone صرف) */
export interface IiuAdvUnitSource {
  capturePages: string[];
  promptVersion: string;
  parseScript: string;
  parseDate: string;
}

/** یونیت دولصفه‌ای کامل — ارائهٔ چپ + تمرین‌های راست */
export interface IiuAdvUnit {
  unit: number;
  /** نام بخش از TOC چاپی (هفت بخش §۱ نقشه — ثابت اعلان‌شده) */
  section: string;
  sectionNo: number;
  /** عنوان verbatim از کپچر صفحهٔ چپ */
  title: string;
  pages: IiuAdvUnitPages;
  /** همهٔ بلوک‌های صفحهٔ چپ verbatim (شامل error-warning/table/example/note) */
  presentationBlocks: IiuAdvBlock[];
  /** بلوک سرتیتر Exercises — verbatim (دقیقاً یکی در هر صفحهٔ راست) */
  exercisesHeading: IiuAdvBlock;
  exercises: IiuAdvExercise[];
  /** بلوک‌های غیرتمرین صفحهٔ راست — حفظ کامل (صفر حذف) */
  exercisesExtraBlocks: IiuAdvBlock[];
  source: IiuAdvUnitSource;
}

/** ورودی Index — «شماره‌ها یونیت‌اند نه صفحه» (سربرگ چاپی Index) */
export interface IiuAdvIndexEntry {
  /** متن verbatim (شامل '~' سرواژه‌مارکر چاپی در صورت وجود) */
  termRaw: string;
  /** آخرین سرواژه‌مارکر دیده‌شده پیش از این entry (قاعدهٔ R-I3 — context مکانیکی — رندر رأی G2) */
  headword: string | null;
  /** بخش عددی verbatim (مثال «2, 41») */
  unitsRaw: string;
  /** ارجاع یونیت (تجزیهٔ مکانیکی unitsRaw) */
  units: number[];
  /** حاضر فقط وقتی خط اصلی کپچر پسوند ‹[?]› داشته است — حفظ verbatim */
  unclearMarker?: string;
  /** حاضر فقط وقتی ارجاع خارج از بازهٔ ۱..۶۰ است (کلاس ناهنجاری ثبت‌شده A2-H4 — صفر اصلاح) */
  unitsOutOfRange?: number[];
  /** صفحهٔ PDF حاوی entry ناهنجار — فقط با unitsOutOfRange */
  pdfPage?: number;
}

/** خطوط unclassified صفحات Index (سرصفحه‌ها) — حفظ verbatim (شامل ‹[؟]› صفحهٔ ۱۷۴) */
export interface IiuAdvIndexRunningHead {
  pdfPage: number;
  printedPage: number | null;
  lines: string[];
}

/** Index کامل کتاب — تجزیهٔ مکانیکی ۲٬۴۹۴ خط (PDF 165..188) */
export interface IiuAdvBookIndex {
  book: "iiu-adv";
  note: string;
  entries: IiuAdvIndexEntry[];
  /** سرواژه‌مارکرها به ترتیب encountering (قاعدهٔ R-I2) */
  headwords: string[];
  runningHeads: IiuAdvIndexRunningHead[];
  stats: {
    /** بازهٔ صفحات PDF — tuple مفهومی؛ JSON import به‌صورت number[] می‌آید */
    pdfPages: number[];
    indexEntryLines: number;
    entries: number;
    headwordMarkers: number;
    tildeEntries: number;
    entriesWithoutHeadwordContext: number;
  };
}
