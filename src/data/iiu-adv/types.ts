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

// ─── لایهٔ کلید A3 — پارس مکانیکی کلید چاپی درون‌کتابی 126..160 (scripts/iiu-adv-a3-key-parse.mjs) ───
// UNWIRED (A5 ⛔) — قراردادهای نمره‌دهی = رأی مالک روی بستهٔ A3 — تا رأی هیچ seed نمره‌دهی.

/** یک آیتم کلید — ردهٔ مکانیکی + متن عین کپچر (فیلدهای enum-مانند عمداً string — هم‌الگوی IiuAdvBlock.kind برای سازگاری import JSON) */
export interface IiuAdvKeyItem {
  /** شمارهٔ آیتم (1..T) */
  no: number;
  /** ردهٔ مکانیکی — دامنه: letter | trueFalse | short | marked | crossword */
  kind: string;
  /** فقط ردهٔ letter — حرف گزینهٔ چاپی */
  letter?: string;
  /** فقط ردهٔ trueFalse — دامنه: True | False */
  verdict?: string;
  /** فقط ردهٔ trueFalse — جملهٔ توضیح verbatim (در صورت وجود) */
  explanation?: string | null;
  /** ردهٔ letter: متن پس از «x)» · short: متن پاسخ · marked: متن کامل قطعه · crossword: واژهٔ جدول */
  answer?: string | null;
  /** فقط ردهٔ marked — spanهای نشانه‌گذاری bold (دو ستاره) و underline (دو زیرخط) همان قطعه */
  spans?: { mark: string; text: string }[]; // دامنهٔ mark: bold | underline
  /** فقط ردهٔ crossword — دامنه: across | down | null */
  direction?: string | null;
  /** قطعهٔ خام verbatim */
  raw: string;
}

/** استخراج مشتق یک entry — صفر ساختارِ ساختگی؛ هر شکست اعتبارسنجی ⇒ verbatimOnly */
export interface IiuAdvKeyDerived {
  /** دامنه: letterChoice | trueFalse | shortAnswer | markedAnswer | inlineMarked | crossword | mixed | plain | verbatimOnly */
  scheme: string;
  items: IiuAdvKeyItem[] | null;
  /** فقط inlineMarked — spanهای پاسخ در متن روان */
  spans: { mark: string; text: string }[] | null; // دامنهٔ mark: bold | underline
  /** یادداشت‌های مکانیکی صادقانه (فاز استخراج · خطوط بدون شماره · شکست‌ها) */
  notes: string[];
}

/** یک entry کلید (هر برچسب تمرین می‌تواند entry اصلی + افزودنی possible-answers داشته باشد) */
export interface IiuAdvKeyEntry {
  /** برچسب پایه «N.M» */
  exercise: string;
  /** برچسب عین کپچر (ممکن است پسوند داشته باشد) */
  labelRaw: string;
  /** پسوند برچسب مانند «(possible answers)» — حفظ verbatim */
  labelSuffix: string | null;
  /** answer | table (کلاس A2-H3 — ۵۰.۲) */
  captureKind: string;
  /** فقط برای بلوک‌های ادغامی Unit N — مبدأ ادغام */
  mergedOrigin: { pdfPage: number; blockLabel: string } | null;
  sourcePdfPages: number[];
  /** یادداشت‌های note قبل از entry (مانند «*Possible answers:*») — verbatim */
  precedingNotes: string[];
  /** title کپچر در صورت وجود (مانند «Possible answers:» در 42.4 یا سرصفحهٔ title-carried 17.1) */
  titleRaw: string | null;
  /** خطوط verbatim — شامل continuationهای پیوسته */
  lines: string[];
  derived: IiuAdvKeyDerived | null;
}

/** بخش Follow-up کلید هر یونیت — جنس possible-answers/مرجع — کاندید رأی قرارداد */
export interface IiuAdvKeyFollowUp {
  unit: number;
  labelRaw: string;
  /** answer | note */
  captureKind: string;
  titleRaw: string | null;
  sourcePdfPages: number[];
  lines: string[];
}

/** لایهٔ کلید یک یونیت — lazy-chunk هم‌الگوی units */
export interface IiuAdvKeyUnit {
  /** دامنه: "iiu-adv" */
  book: string;
  note: string;
  unit: number;
  entries: IiuAdvKeyEntry[];
  followUps: IiuAdvKeyFollowUp[];
  stats: {
    entries: number;
    followUps: number;
    itemsTotal: number;
    schemes: Record<string, number>;
  };
}
