// 4ew1 A2 — پارس ساختاری مکانیکی محض (صفر-AI) از کپچر VLM A1 → قرارداد دادهٔ UNWIRED
// ─────────────────────────────────────────────────────────────────────────────────────────
// مأموریت: عین §۴ نقشهٔ 4ew1 گام A2 — «پارس مکانیکی محض (صفر AI/شبکه) از کپچر A1 با اسکریپت
//          بازتولیدپذیر fail-closed ⇒ قرارداد دادهٔ UNWIRED src/data/4ew1/ [types.ts +
//          units/4ew1-u01..30.json (lazy-chunk عین LOADERS پسا-R19) + book-index.json +
//          book-meta.ts + book.ts] — IPA/POS/page-boundary واژه‌لیست دوصفحه‌ای» + بستهٔ G2 + رندر نمونه.
//
// رأی مالک G1 (گیت): «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی»
//   — trace 1a29a8da4f6e1579 — channel zai-web — ۱۴۰۵/۱/۱ (۲۰۲۶-۱۲-۲۲) — ثبت رأی:
//   docs/qa/4ew1-g1-decision-2026-12-22.md (نگاشت شش‌محوری صفر-ابهام — عین گرامر رأی G1-iiu-adv
//   trace 1a26a91c895bf041 و گشایش‌های A1 سری TYV/rw1/iiu-adv).
//   ادامهٔ اجرا با فرمان مالک trace 1a29d960763e7465 (همان الگوی دستوری — پسا-بازیابی ۹۵).
//
// پیشا-گام نشست: بازیابی ۹۵ (ریست پنهان #۵۵ باز-باتفاق — صفرتلفاتی) — اثبات دو-فاز
//   docs/qa/recovery95-proof-phase1/phase2-2026-12-22.json + اسکریپت NEW scripts/qa/recovery95-proof.mjs
//   — HEAD 193269b (لنگر O6) ⇒ FF به 89231da == ریموت — هش-به-هش فاز۱ ۶٬۰۸۶ فایل: ۶٬۰۸۴ SAME/۱ DIFF
//   (فقط db بازگشته به نسخهٔ کهنه — بیمه‌شده)/۱ NOTINREMOTE/۳ MISSING (آرتیافت‌های بازیابی-۹۴ که reset
//   بازگرداند) — فاز۲: ۶٬۰۹۰ فایل SAME ۶٬۰۸۸/۰ DIFF — db بازگشت به نسخهٔ دسامبر 1e5b8b6e/۶٬۳۰۳٬۷۴۴B.
//
// ورودی: docs/qa/4ew1-capture/a1/page-001..198.json (لایهٔ A1 — فقط‌خواندنی — صفر دست‌کاری کپچر)
//        docs/qa/4ew1-a1-census-2026-12-21.json (فکت‌های census — مبنای cross-check fail-closed)
// خروجی: src/data/4ew1/units/4ew1-u01..30.json + src/data/4ew1/book-index.json +
//        src/data/4ew1/index.ts (هر سه تولید مکانیکی) — types.ts/book-meta.ts/book.ts دستی (tracked)
//        docs/qa/4ew1-a2-parse-2026-12-22.json (گزارش پارس + cross-check + انحرافات صادقانه)
//
// اصول حاکم (عین اصول A2 سری TYV/RW1/IIU-ADV — scripts/iiu-adv-a2-parse.mjs):
//  1. متن verbatim بایت‌به‌بیت — صفر ادغام خاموش — صفر اصلاح خاموش — صفر ساختارِ ساخته‌شده.
//  2. قرارداد فوتر مکشوف census ملاک حاکم: footer = pdf + 0 (مود ۱۹۲/۱۹۴ — استثنای ثبت‌شده:
//     196/197 تکرار Index با delta −2 · null روی ۴ صفحهٔ ساختاری 1/2/3/198) — assert سراسری.
//  3. ‹[؟]›×۴ فقط برچسب بازبینی (رأی G1 محور ③ — حفظ verbatim) — صفر رفع ابهام — در دامنهٔ
//     یونیت‌ها فقط p122 (IPA واژهٔ destroy یونیت ۲۰) — صفر اثر ساختاری.
//  4. §C-۱ مواد G1: فیلد unit روی صفحات +2..+5 نویز استنتاج VLM است — پارس از فرمول مکانیکی
//     6(N−1)+8 استفاده می‌کند و unit را فقط روی صفحات واژه‌لیست (+0/+1) assert می‌کند.
//  5. §C-۷ مواد G1: کتاب عنوان چاپی یونیت نمی‌چاپد — title یونیت = null؛ عنوان رندر = «Unit N»
//     مکانیکی (کاندید رأی G2 — صفر عنوانِ ساخته‌شده).
//  6. §C-۲ مواد G1: idx کپچر per-page است (۲۸ یونیت 1..10 در هر دو صفحه · یونیت‌های ۱ و ۳ با
//     11..20 در صفحهٔ دوم) — اندیس نهایی مکانیکی: صفحهٔ اول 1..10 و صفحهٔ دوم 11..20 به ترتیب ظاهری؛
//     کلید یگانهٔ واژه = (unit, pagePart, perPageIdx) — idx کپچر verbatim حفظ می‌شود (perPageIdx).
//  7. هرگز برچسب‌های false-دقیق نمی‌سازد: variantHints = سرنخ مکانیکی اعلان‌شده (غیرمقتدر — رأی G2).
//  8. fail-closed: هر assert شکسته ⇒ throw — خروجی ناتمام نوشته نمی‌شود (نوشتن در پایان).
//
// قواعد مکانیکی اعلان‌شدهٔ این گام (بازتولیدپذیر):
//  R1. یونیت N = PDF 6(N−1)+8..6(N−1)+13 — توالی شش‌قسمتی ثابت [word-list · word-list · exercises ·
//      exercises · passage · reading-comprehension] — ۳۰/۳۰ یکدست (assert) — چاپی = pdf + 0.
//  R2. واژه: {word, ipa, pos, definition, example} verbatim؛ ipaNormalized = NFC + نگاشت هوموگلیف
//      اعلان‌شده (فقط а سیریلیک U+0430 → a لاتین — واژهٔ regard یونیت ۲۰) — صفر تفسیر آوایی.
//  R3. POS: مجموعهٔ بستهٔ هفت‌گانهٔ کانونیکال {n./v./adj./adv./prep./pron./conj.} — توزیع ثبت‌شده
//      (n.279 · v.177 · adj.101 · adv.28 · prep.10 · pron.2 · conj.3 = ۶۰۰) — assert — صفر نگاشت.
//  R4. تمرین: {label A..D, instruction, wordBank, items} verbatim + سرشماری مکانیکی
//      (itemsCount · printedNumberedItems با الگوی «^\d+\.\s» · unnumberedItems · variantHints) —
//      برچسب‌های A/B/C/D = 30/30/28/3 — assert.
//  R5. passage {title, lines} verbatim — ۳۰/۳۰ titleدار · ۲۲۲ خط کل — bold حفظ.
//  R6. RC: دقیقاً ۵ پرسش per یونیت — ۴ MCQ (options ۴گزینه‌ای · writtenResponse=false) + ۱ باز
//      (writtenResponse=true) — ۱۵۰ کل (۱۲۰+۳۰) — assert.
//  R7. تمرین‌های سرگردان RC (echo-کلاس): صفحات +5 با exercises[] غیرتهی = دقیقاً ۶ بلوک/۲۶ آیتم
//      روی PDF 31/55/79/115/175/187 (یونیت‌های 4/8/12/18/28/30) — verbatim در
//      rcPageStrayExercises حفظ (کلاس «rc-echo» — تکرار محتوای RC توسط VLM — صفر ادغام در
//      تمرین‌های A..D — کاندید رأی G2) — assert.
//  R8. pageBlocks = حفظ verbatim کروم صفحات یونیت (blocks kind/label/title/lines + unclassified
//      شامل TrackLabels/UNIT-N + picturesNotes — خط‌مشی O2: صفر بایت تصویر — فقط یادداشت متنی).
//  R9. book-index.json = نمایهٔ ناوبری مکانیکی ۳۰ یونیت (pdfRange/printedPages/headwords/
//      passageTitle/برچسب‌های تمرین/شمارش‌ها) + scopeNote (Appendix 188–191 و Index چاپی 192–197
//      خارج دامنهٔ نسخهٔ ۱ — نقطهٔ تصمیم D1) — Index چاپی پارس نمی‌شود.
// R10. cross-check با census: شمارش‌های قفل §۲ (۶۰۰/۳۰/۲۲۲/۱۵۰=۱۲۰+۳۰/۹۱/۱٬۴۳۲/۹۰) + نشانه‌گذاری
//      census-basis (۵٬۲۳۶/۱٬۶۵۹/۴/۰/۴) + perUnit census (wordCount/blocks/items/wb/title/lines/rc)
//      + توزیع pageKind + فرمول یونیت — همگی assert.
//
// بازتولید از Clone صرف (کپچرها tracked؛ نیازی به PDF نیست):
//   bun scripts/4ew1-a2-parse.mjs
// صفر فراخوان AI/VLM/API — صفر تغییر کد محصول/db/UI — صفر شبکه.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const DATE = "2026-12-22";
const OWNER_VOTE_TRACE = "1a29a8da4f6e1579";
const CONTINUATION_TRACE = "1a29d960763e7465";
const OWNER_COMMAND =
  "«گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام حیاتی پایداری ۱۰بندی» — trace 1a29a8da4f6e1579 — رأی G1 (پذیرش کلی مواد A1 با پیشنهادهای مجری — ثبت: docs/qa/4ew1-g1-decision-2026-12-22.md) · ادامه پسا-بازیابی ۹۵: trace 1a29d960763e7465";
const CAPTURE_DIR = "docs/qa/4ew1-capture/a1";
const CENSUS_FILE = "docs/qa/4ew1-a1-census-2026-12-21.json";
const OUT_DIR = "src/data/4ew1";
const UNITS_DIR = `${OUT_DIR}/units`;
const REPORT_FILE = `docs/qa/4ew1-a2-parse-${DATE}.json`;
const PAGES = 198;
const FOOTER_OFFSET = 0;
const UNITS = 30;

// فکت‌های census (مبنای cross-check fail-closed — اعداد ثبت‌شدهٔ A1 — locked §۲ نقشه)
const CENSUS_EXPECT = {
  statusOk: 198,
  words: 600,
  passages: 30,
  passageLines: 222,
  rcQuestions: 150,
  rcMcq: 120,
  rcWritten: 30,
  exerciseBlocks: 91,
  exerciseItems: 1432,
  exerciseWordBank: 90,
  marking: { linesTotal: 5236, bold: 1659, italic: 4, underline: 0, unclear: 4 },
  pageKindDistribution: { cover: 3, "front-matter": 3, toc: 2, unit: 180, appendix: 2, other: 2, index: 6 },
  footerNullPages: [1, 2, 3, 198],
  footerReprintMismatchPages: [196, 197],
  exerciseLabels: { A: 30, B: 30, C: 28, D: 3 },
  itemsPrintedNumbered: 584,
  itemsUnnumbered: 848,
  posCounts: { "n.": 279, "v.": 177, "adj.": 101, "adv.": 28, "prep.": 10, "pron.": 2, "conj.": 3 },
  stray: { pdfPages: [31, 55, 79, 115, 175, 187], units: [4, 8, 12, 18, 28, 30], blocks: 6, items: 26 },
  ipa: { entries: 600, distinctChars: 76, bracketAnomalyPages: [38, 122], cyrillicEntries: 1, unclearInScope: 1 },
  unclearPages: [1, 1, 122, 197],
  footerChecked: 194,
};

// نگاشت هوموگلیف اعلان‌شده (مکانیکی — صفر تفسیر آوایی)
const IPA_HOMOGLYPHS = { "а": "a" }; // U+0430 سیریلیک a → U+0061 لاتین a (واژهٔ regard — PDF 123)

// R4 — سرنخ‌های واریانت (مکانیکی محض — غیرمقتدر — کاندید رأی G2)
const variantHints = (instruction, wordBankLen, items) => {
  const hay = `${instruction || ""}\n${(items || []).join("\n")}`;
  const h = [];
  if (wordBankLen > 0) h.push("wordBankFill");
  if (/Circle/i.test(hay)) h.push("circleTask");
  if (/Check\s*\(\s*[✓✔]\s*\)/i.test(hay)) h.push("checkTask");
  if (/^Write /i.test(instruction || "")) h.push("writeTask");
  if (/Match to complete/i.test(hay)) h.push("matching");
  if (/similar in meaning/i.test(hay)) h.push("similarMeaning");
  if (/opposite/i.test(hay)) h.push("opposites");
  if (/best fits the blank/i.test(hay)) h.push("bestFitBlank");
  if (/better response/i.test(hay)) h.push("bestResponse");
  if (/Complete the puzzle/i.test(hay)) h.push("puzzleFill");
  if (/part of speech/i.test(hay)) h.push("posWrite");
  if (/closely related/i.test(hay)) h.push("relatedWords");
  return h;
};

const fail = (msg) => { throw new Error(`FAIL-CLOSED: ${msg}`); };
const canon = (v) => (v !== null && typeof v === "object"
  ? JSON.stringify(v, Object.keys(v).sort())
  : String(v));
const assertEq = (name, expected, actual) => {
  if (canon(expected) !== canon(actual)) fail(`${name} — expected ${canon(expected)} · actual ${canon(actual)}`);
};

// عین census: خطوط = blocks.lines + unclassified + فیلدهای واژه‌لیست/passage/RC (مبنای نشانه‌گذاری)
const collectLines = (t) => {
  const out = [];
  if (!t) return out;
  for (const b of t.blocks || []) for (const l of b.lines || []) out.push(l);
  for (const l of t.unclassified || []) out.push(l);
  for (const wl of t.wordList || [])
    for (const k of ["word", "ipa", "pos", "definition", "example"])
      if (wl[k]) out.push(String(wl[k]));
  if (t.passage) {
    if (t.passage.title) out.push(String(t.passage.title));
    for (const l of t.passage.lines || []) out.push(l);
  }
  for (const q of t.readingComprehension || []) {
    if (q.question) out.push(String(q.question));
    for (const o of q.options || []) out.push(String(o));
  }
  return out;
};

const countMarks = (lines) => {
  let bold = 0, italic = 0, underline = 0, unclear = 0;
  for (const l of lines) {
    bold += (l.match(/\*\*[^*]+\*\*/g) || []).length;
    underline += (l.match(/__[^_]+__/g) || []).length;
    italic += (l.replace(/\*\*[^*]+\*\*/g, "").match(/(^|[^*])\*([^*\n]+)\*(?!\*)/g) || []).length;
    unclear += (l.match(/\[\?\]/g) || []).length;
  }
  return { bold, italic, underline, unclear };
};

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const pad3 = (n) => String(n).padStart(3, "0");
const pad2 = (n) => String(n).padStart(2, "0");
const deep = (x) => JSON.parse(JSON.stringify(x));

function main() {
  if (!existsSync(CENSUS_FILE)) fail(`census یافت نشد: ${CENSUS_FILE}`);
  const censusSha = sha256(readFileSync(CENSUS_FILE, "utf8"));
  const census = JSON.parse(readFileSync(CENSUS_FILE, "utf8"));

  // ── خواندن ۱۹۸ صفحهٔ کپچر (فقط‌خواندنی) ──
  const pages = [];
  for (let p = 1; p <= PAGES; p++) {
    const f = `${CAPTURE_DIR}/page-${pad3(p)}.json`;
    if (!existsSync(f)) fail(`کپچر صفحهٔ ${p} موجود نیست`);
    const rec = JSON.parse(readFileSync(f, "utf8"));
    if (rec.status !== "ok") fail(`صفحهٔ ${p} status=${rec.status}`);
    pages.push({ pdfPage: p, file: f, t: rec.transcription, prov: rec.provenance });
  }
  assertEq("تعداد صفحات", PAGES, pages.length);
  assertEq("status همهٔ صفحات ok", CENSUS_EXPECT.statusOk, pages.filter((r) => r.prov && r.t).length);

  // ── cross-check قرارداد فوتر (سراسری — footer = pdf + 0) ──
  const footerNull = [];
  const footerMismatch = [];
  for (const r of pages) {
    if (r.t.footer === null || r.t.footer === undefined) footerNull.push(r.pdfPage);
    else if (r.t.footer !== r.pdfPage + FOOTER_OFFSET)
      footerMismatch.push({ pdfPage: r.pdfPage, footer: r.t.footer, delta: r.t.footer - r.pdfPage });
  }
  assertEq("صفحات footer=null", CENSUS_EXPECT.footerNullPages, footerNull);
  assertEq("صفحات mismatch فوتر (تکرار Index — استثنای ثبت‌شده)", CENSUS_EXPECT.footerReprintMismatchPages, footerMismatch.map((m) => m.pdfPage));
  assertEq("دلتای mismatch −2", [-2, -2], footerMismatch.map((m) => m.delta));
  assertEq("صفحات دارای فوتر", CENSUS_EXPECT.footerChecked, PAGES - footerNull.length);

  // ── cross-check توزیع pageKind ──
  const kindDist = {};
  for (const r of pages) kindDist[r.t.pageKind] = (kindDist[r.t.pageKind] || 0) + 1;
  assertEq("توزیع pageKind", CENSUS_EXPECT.pageKindDistribution, kindDist);
  for (let p = 8; p <= 187; p++) assertEq(`pageKind PDF ${p}`, "unit", pages[p - 1].t.pageKind);

  // ── cross-check census (بلوک‌ها/خطوط/نشانه‌گذاری) روی مبنای census ──
  const allLines = pages.flatMap((r) => collectLines(r.t));
  assertEq("تعداد کل خطوط (مبنای census)", CENSUS_EXPECT.marking.linesTotal, allLines.length);
  const markers = countMarks(allLines);
  assertEq("**bold**", CENSUS_EXPECT.marking.bold, markers.bold);
  assertEq("*italic*", CENSUS_EXPECT.marking.italic, markers.italic);
  assertEq("__underline__", CENSUS_EXPECT.marking.underline, markers.underline);
  assertEq("[؟]", CENSUS_EXPECT.marking.unclear, markers.unclear);

  // ── ‹[؟]›×۴ — مکان‌یابی دقیق (حفظ verbatim — رأی G1 محور ③) ──
  const unclearList = [];
  for (const r of pages) {
    (r.t.blocks || []).forEach((b, bi) =>
      (b.lines || []).forEach((l, li) => {
        if (l.includes("[?]")) unclearList.push({ pdfPage: r.pdfPage, where: "blocks", blockKind: b.kind, lineIndex: li, verbatim: l });
      })
    );
    (r.t.unclassified || []).forEach((l, li) => {
      if (typeof l === "string" && l.includes("[?]"))
        unclearList.push({ pdfPage: r.pdfPage, where: "unclassified", lineIndex: li, verbatim: l });
    });
    (r.t.wordList || []).forEach((w, wi) => {
      if (String(w.ipa).includes("[?]") || String(w.word).includes("[?]"))
        unclearList.push({ pdfPage: r.pdfPage, where: "wordList.ipa", wordIndex: wi, word: w.word, verbatim: String(w.ipa) });
    });
  }
  assertEq("صفحات دارای ‹[؟]›", CENSUS_EXPECT.unclearPages, unclearList.map((u) => u.pdfPage));

  // ── R1..R10 — مونتاژ ۳۰ یونیت ──
  const units = [];
  let exBlocks = 0, exItems = 0, exWordBank = 0, printedNumbered = 0, unnumbered = 0;
  const strayRecords = [];
  const posCounts = {};
  const ipaCharSet = new Map();
  const bracketAnomalies = [];
  const cyrillicEntries = [];
  let passageTitles = 0, passageLinesTotal = 0, rcTotal = 0, rcMcq = 0, rcWritten = 0;
  const wordTotal = { count: 0 };

  for (let n = 1; n <= UNITS; n++) {
    const base = 6 * (n - 1) + 8;
    const P = [];
    for (let d = 0; d < 6; d++) P.push(pages[base + d - 1]);
    // R1 — توالی شش‌قسمتی ثابت
    assertEq(`یونیت ${n} pdfRange`, [base, base + 5], [P[0].pdfPage, P[5].pdfPage]);
    const wantParts = ["word-list", "word-list", "exercises", "exercises", "passage", "reading-comprehension"];
    assertEq(`یونیت ${n} توالی partsOnPage`, wantParts, P.map((r) => r.t.partsOnPage[0]));
    assertEq(`یونیت ${n} pageKind صفحات`, ["unit", "unit", "unit", "unit", "unit", "unit"], P.map((r) => r.t.pageKind));
    // فیلد unit فقط روی صفحات واژه‌لیست معتبر است (§C-۱ — چاپی)
    assertEq(`یونیت ${n} unit چاپی +0`, n, P[0].t.unit);
    assertEq(`یونیت ${n} unit چاپی +1`, n, P[1].t.unit);
    const unitFieldCaptured = P.map((r) => r.t.unit);
    const footers = P.map((r) => r.t.footer);
    assertEq(`یونیت ${n} فوترها (pdf+0)`, [base, base + 1, base + 2, base + 3, base + 4, base + 5], footers);

    // واژه‌لیست دوصفحه‌ای — اندیس مکانیکی (R3/§C-۲)
    const words = [];
    const wordIdxPerPage = [];
    P.slice(0, 2).forEach((r, partIdx) => {
      const wl = r.t.wordList || [];
      assertEq(`یونیت ${n} صفحهٔ واژه‌لیست ${partIdx + 1} تعداد`, 10, wl.length);
      const perPage = [];
      wl.forEach((w, i) => {
        const mechIdx = partIdx * 10 + i + 1;
        perPage.push(w.idx);
        posCounts[w.pos] = (posCounts[w.pos] || 0) + 1;
        for (const ch of String(w.ipa)) ipaCharSet.set(ch, (ipaCharSet.get(ch) || 0) + 1);
        // ناهنجاری‌های پرانتز/براکت IPA (ثبت صادقانه — verbatim حفظ)
        if (!String(w.ipa).startsWith("[") || !String(w.ipa).endsWith("]") || /[()]/.test(String(w.ipa).slice(1, -1)))
          bracketAnomalies.push({ pdfPage: r.pdfPage, unit: n, word: w.word, ipa: w.ipa });
        for (const [k, v] of Object.entries(IPA_HOMOGLYPHS))
          if (String(w.ipa).includes(k)) cyrillicEntries.push({ pdfPage: r.pdfPage, unit: n, word: w.word, ipa: w.ipa });
        words.push({
          idx: mechIdx,
          pagePart: partIdx + 1,
          perPageIdx: w.idx,
          word: w.word,
          ipa: w.ipa,
          ipaNormalized: (() => {
            let s = String(w.ipa).normalize("NFC");
            for (const [k, v] of Object.entries(IPA_HOMOGLYPHS)) s = s.split(k).join(v);
            return s;
          })(),
          pos: w.pos,
          definition: w.definition,
          example: w.example,
          sourcePdfPage: r.pdfPage,
          printedPage: r.pdfPage + FOOTER_OFFSET,
        });
        wordTotal.count++;
      });
      wordIdxPerPage.push(perPage);
    });

    // تمرین‌ها (R4) — فقط صفحات +2/+3
    const exercises = [];
    P.slice(2, 4).forEach((r) => {
      for (const e of r.t.exercises || []) {
        const items = [...(e.items || [])];
        const numbered = items.filter((it) => /^\d+\.\s/.test(it)).length;
        printedNumbered += numbered;
        unnumbered += items.length - numbered;
        exBlocks++;
        exItems += items.length;
        exWordBank += (e.wordBank || []).length;
        exercises.push({
          label: e.label,
          instruction: e.instruction ?? null,
          wordBank: [...(e.wordBank || [])],
          items,
          itemsCount: items.length,
          printedNumberedItems: numbered,
          unnumberedItems: items.length - numbered,
          variantHints: variantHints(e.instruction, (e.wordBank || []).length, items),
          sourcePdfPage: r.pdfPage,
          printedPage: r.pdfPage + FOOTER_OFFSET,
        });
      }
    });

    // passage (R5)
    const passage = P[4].t.passage || {};
    if (passage.title) passageTitles++;
    passageLinesTotal += (passage.lines || []).length;

    // RC (R6)
    const rc = deep(P[5].t.readingComprehension || []);
    assertEq(`یونیت ${n} تعداد پرسش RC`, 5, rc.length);
    assertEq(`یونیت ${n} شماره‌های RC`, [1, 2, 3, 4, 5], rc.map((q) => q.n));
    const mcq = rc.filter((q) => (q.options || []).length >= 4 && q.writtenResponse === false);
    const written = rc.filter((q) => q.writtenResponse === true);
    assertEq(`یونیت ${n} MCQ`, 4, mcq.length);
    assertEq(`یونیت ${n} پاسخ باز`, 1, written.length);
    rcTotal += rc.length; rcMcq += mcq.length; rcWritten += written.length;

    // تمرین‌های سرگردان RC (R7 — echo-کلاس)
    const strays = [];
    for (const e of P[5].t.exercises || []) {
      strays.push({
        pdfPage: P[5].pdfPage,
        class: "rc-echo",
        label: e.label ?? null,
        instruction: e.instruction ?? null,
        wordBank: [...(e.wordBank || [])],
        items: [...(e.items || [])],
      });
      strayRecords.push({ pdfPage: P[5].pdfPage, unit: n, items: (e.items || []).length });
    }

    // کروم صفحات (R8 — blocks/unclassified/picturesNotes verbatim — O2)
    const pageBlocks = [];
    P.forEach((r) => {
      const ucls = (r.t.unclassified || []).filter((x) => typeof x === "string");
      const pics = (r.t.pictures || []).filter((x) => typeof x === "string");
      if ((r.t.blocks || []).length || ucls.length || pics.length)
        pageBlocks.push({
          pdfPage: r.pdfPage,
          printedPage: r.pdfPage + FOOTER_OFFSET,
          blocks: deep(r.t.blocks || []),
          unclassified: [...ucls],
          picturesNotes: [...pics],
        });
    });

    units.push({
      unit: n,
      title: null,
      pages: {
        wordListPdf1: base,
        wordListPdf2: base + 1,
        exercisesPdf1: base + 2,
        exercisesPdf2: base + 3,
        passagePdf: base + 4,
        rcPdf: base + 5,
        printedPageStart: base + FOOTER_OFFSET,
        printedPageEnd: base + 5 + FOOTER_OFFSET,
      },
      words,
      exercises,
      passage: {
        title: passage.title ?? null,
        lines: [...(passage.lines || [])],
        sourcePdfPage: P[4].pdfPage,
        printedPage: P[4].pdfPage + FOOTER_OFFSET,
      },
      readingComprehension: rc,
      rcPageStrayExercises: strays,
      pageBlocks,
      source: {
        capturePages: P.map((r) => r.file),
        promptVersion: P[0].prov.promptVersion,
        parseScript: "scripts/4ew1-a2-parse.mjs",
        parseDate: DATE,
      },
      _debug: { unitFieldCaptured, footers, wordIdxPerPage },
    });
  }

  // ── cross-checkهای قفل سراسری ──
  assertEq("واژه‌های هدف", CENSUS_EXPECT.words, wordTotal.count);
  assertEq("passage title", CENSUS_EXPECT.passages, passageTitles);
  assertEq("خطوط passage", CENSUS_EXPECT.passageLines, passageLinesTotal);
  assertEq("پرسش‌های RC", CENSUS_EXPECT.rcQuestions, rcTotal);
  assertEq("RC MCQ", CENSUS_EXPECT.rcMcq, rcMcq);
  assertEq("RC پاسخ باز", CENSUS_EXPECT.rcWritten, rcWritten);
  assertEq("بلوک تمرین", CENSUS_EXPECT.exerciseBlocks, exBlocks);
  assertEq("آیتم تمرین", CENSUS_EXPECT.exerciseItems, exItems);
  assertEq("بانک‌واژه", CENSUS_EXPECT.exerciseWordBank, exWordBank);
  assertEq("POS توزیع", CENSUS_EXPECT.posCounts, posCounts);
  assertEq("آیتم شماره‌دار چاپی", CENSUS_EXPECT.itemsPrintedNumbered, printedNumbered);
  assertEq("آیتم بدون شمارهٔ چاپی", CENSUS_EXPECT.itemsUnnumbered, unnumbered);
  const labelCounts = {};
  for (const u of units) for (const e of u.exercises) labelCounts[e.label] = (labelCounts[e.label] || 0) + 1;
  assertEq("برچسب‌های تمرین", CENSUS_EXPECT.exerciseLabels, labelCounts);
  // سرگردان‌های RC
  assertEq("صفحات سرگردان RC", CENSUS_EXPECT.stray.pdfPages, strayRecords.map((s) => s.pdfPage));
  assertEq("یونیت‌های سرگردان RC", CENSUS_EXPECT.stray.units, strayRecords.map((s) => s.unit));
  assertEq("بلوک‌های سرگردان", CENSUS_EXPECT.stray.blocks, strayRecords.length);
  assertEq("آیتم‌های سرگردان", CENSUS_EXPECT.stray.items, strayRecords.reduce((s, r) => s + r.items, 0));
  // صفر تمرین روی صفحات غیر-تمرینی (به‌جز ۶ سرگردان RC ثبت‌شده)
  const otherStray = [];
  for (const r of pages) {
    const parts = r.t.partsOnPage || [];
    if (parts.includes("exercises")) continue;
    if ((r.t.exercises || []).length) otherStray.push(r.pdfPage);
  }
  assertEq("صفحات غیر-تمرینی دارای exercises[]", CENSUS_EXPECT.stray.pdfPages, otherStray);
  // IPA
  assertEq("ورودی‌های IPA", CENSUS_EXPECT.ipa.entries, wordTotal.count);
  assertEq("نویسه‌های متمایز IPA", CENSUS_EXPECT.ipa.distinctChars, ipaCharSet.size);
  assertEq("ناهنجاری پرانتز/براکت IPA", CENSUS_EXPECT.ipa.bracketAnomalyPages, bracketAnomalies.map((b) => b.pdfPage));
  assertEq("هوموگلیف سیریلیک", CENSUS_EXPECT.ipa.cyrillicEntries, cyrillicEntries.length);
  assertEq("‹[؟]› درون دامنهٔ یونیت‌ها", CENSUS_EXPECT.ipa.unclearInScope, unclearList.filter((u) => u.pdfPage >= 8 && u.pdfPage <= 187).length);
  // cross-check perUnit با census JSON
  const perUnit = census.unitCoverage.perUnit || [];
  assertEq("census perUnit طول", UNITS, perUnit.length);
  for (let i = 0; i < UNITS; i++) {
    const c = perUnit[i];
    const u = units[i];
    assertEq(`perUnit ${c.unit} pdfRange`, c.pdfRange, [u.pages.wordListPdf1, u.pages.rcPdf]);
    assertEq(`perUnit ${c.unit} wordCount`, c.wordCount, u.words.length);
    assertEq(`perUnit ${c.unit} exerciseBlocks`, c.exerciseBlocks, u.exercises.length);
    assertEq(`perUnit ${c.unit} exerciseItems`, c.exerciseItems, u.exercises.reduce((s, e) => s + e.itemsCount, 0));
    assertEq(`perUnit ${c.unit} exerciseWordBank`, c.exerciseWordBank, u.exercises.reduce((s, e) => s + e.wordBank.length, 0));
    assertEq(`perUnit ${c.unit} passageTitle`, c.passageTitle, u.passage.title);
    assertEq(`perUnit ${c.unit} passageLines`, c.passageLines, u.passage.lines.length);
    assertEq(`perUnit ${c.unit} rcQuestions`, c.rcQuestions, u.readingComprehension.length);
    assertEq(`perUnit ${c.unit} rcMcq`, c.rcMcq, u.readingComprehension.filter((q) => (q.options || []).length >= 4 && q.writtenResponse === false).length);
    assertEq(`perUnit ${c.unit} rcWritten`, c.rcWritten, u.readingComprehension.filter((q) => q.writtenResponse === true).length);
    assertEq(`perUnit ${c.unit} footers`, c.footers, [u.pages.wordListPdf1, u.pages.wordListPdf2, u.pages.exercisesPdf1, u.pages.exercisesPdf2, u.pages.passagePdf, u.pages.rcPdf]);
    assertEq(`perUnit ${c.unit} partsOnPage`, c.partsOnPage.map((x) => x[0]), ["word-list", "word-list", "exercises", "exercises", "passage", "reading-comprehension"]);
    assertEq(`perUnit ${c.unit} wordIdxPerPage`, c.wordIdxPerPage, u._debug.wordIdxPerPage);
  }

  // ── آمار variantHints (سرنخ‌های مکانیکی اعلان‌شده — غیرمقتدر) ──
  const perHintCounts = units
    .flatMap((u) => u.exercises)
    .reduce((acc, e) => {
      for (const h of e.variantHints) acc[h] = (acc[h] || 0) + 1;
      return acc;
    }, {});

  // ── نرمال‌سازی IPA — آمار تغییرات ──
  let ipaChanged = 0;
  for (const u of units) for (const w of u.words) if (w.ipa !== w.ipaNormalized) ipaChanged++;

  // ── نمایهٔ ناوبری (R9) ──
  const indexUnits = units.map((u) => ({
    unit: u.unit,
    pdfRange: [u.pages.wordListPdf1, u.pages.rcPdf],
    printedPages: [u.pages.printedPageStart, u.pages.printedPageEnd],
    wordCount: u.words.length,
    headwords: u.words.map((w) => w.word),
    passageTitle: u.passage.title,
    passageLines: u.passage.lines.length,
    exerciseLabels: u.exercises.map((e) => e.label),
    exerciseBlocks: u.exercises.length,
    exerciseItems: u.exercises.reduce((s, e) => s + e.itemsCount, 0),
    exerciseWordBank: u.exercises.reduce((s, e) => s + e.wordBank.length, 0),
    rcQuestions: u.readingComprehension.length,
    rcMcq: u.readingComprehension.filter((q) => (q.options || []).length >= 4 && q.writtenResponse === false).length,
    rcWritten: u.readingComprehension.filter((q) => q.writtenResponse === true).length,
    hasRcStrayEcho: u.rcPageStrayExercises.length > 0,
  }));

  const bookIndex = {
    book: "4ew1",
    title: "4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)",
    note: "نمایهٔ ناوبری مکانیکی ۳۰ یونیت — تولید scripts/4ew1-a2-parse.mjs از کپچر VLM A1 (promptVersion 4ew1-a1-v1) — UNWIRED (A5 ⛔).",
    scopeNote:
      "Appendix چاپی (PDF 188–191) و Index چاپی واژه‌ها (PDF 192–197) خارج از دامنهٔ نسخهٔ ۱ (§۳ نقشهٔ 4ew1 — نقطهٔ تصمیم D1 — پیش‌فرض: خارج). این فایل نمایهٔ ناوبری یونیت‌هاست نه Index چاپی کتاب. صفحات ۱۹۶–۱۹۷ تکرار دقیق ۱۹۴–۱۹۵ (کشف A1 §B-۱) — صفر اثر.",
    footerContract: "footer = pdf + 0 (سراسری — به‌جز 196/197 تکرار Index با delta −2 · null روی صفحات ساختاری 1/2/3/198)",
    units: indexUnits,
    stats: {
      units: units.length,
      words: wordTotal.count,
      exerciseBlocks: exBlocks,
      exerciseItems: exItems,
      exerciseWordBank: exWordBank,
      passageLines: passageLinesTotal,
      rcQuestions: rcTotal,
      rcMcq,
      rcWritten,
      itemsPrintedNumbered: printedNumbered,
      itemsUnnumbered: unnumbered,
      rcStrayEchoBlocks: strayRecords.length,
      rcStrayEchoItems: strayRecords.reduce((s, r) => s + r.items, 0),
    },
  };

  // ── نوشتن خروجی‌ها (فقط پس از عبور همهٔ assertها — fail-closed) ──
  mkdirSync(UNITS_DIR, { recursive: true });
  const outputs = [];
  const writeOut = (path, content) => {
    writeFileSync(path, content);
    outputs.push({ path, bytes: Buffer.byteLength(content), sha256: sha256(content) });
  };

  for (const u of units) {
    const clean = { ...u };
    delete clean._debug;
    const f = `${UNITS_DIR}/4ew1-u${pad2(u.unit)}.json`;
    writeOut(f, JSON.stringify(clean, null, 2) + "\n");
  }
  writeOut(`${OUT_DIR}/book-index.json`, JSON.stringify(bookIndex, null, 2) + "\n");

  const imports = units.map((u) => `import u${pad2(u.unit)} from "./units/4ew1-u${pad2(u.unit)}.json";`).join("\n");
  const unitRefs = units.map((u) => `  u${pad2(u.unit)} as unknown as FourEWUnit,`).join("\n");
  const indexTs = `// 4ew1 — رجیستری داخلی بستهٔ داده (A2 — UNWIRED — در هیچ نقطهٔ اپ import نشده — A5 ⛔)
// کتاب ۲۲م قفسه: 4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)
// تولید مکانیکی: bun scripts/4ew1-a2-parse.mjs — بازتولیدپذیر از clone صرف
// منبع: کپچر VLM A1 (docs/qa/4ew1-capture/a1 — promptVersion 4ew1-a1-v1) — رأی G1 مالک trace ${OWNER_VOTE_TRACE}
// نکتهٔ نوع: JSON import انواع لفظی (literal union) حمل نمی‌کند؛ cast با «as unknown as» —
// ضمانت‌های Runtime (pos ∈ مجموعهٔ بستهٔ هفت‌گانه · pagePart ∈ {1,2} · ۲۰ واژه · ۵ پرسش RC · …)
// از assertهای fail-closed اسکریپت پارس می‌آیند (سخت‌گیرتر از check زمان-کامپایل).
import type { FourEWBookIndex, FourEWUnit } from "./types";
${imports}
import bookIndexJson from "./book-index.json";

export const FOUR_EW_ID = "4ew1" as const;

export const FOUR_EW_UNIT_COUNT = ${units.length};

export const FOUR_EW_UNITS: FourEWUnit[] = [
${unitRefs}
];

export const FOUR_EW_BOOK_INDEX: FourEWBookIndex = bookIndexJson as unknown as FourEWBookIndex;
`;
  writeOut(`${OUT_DIR}/index.ts`, indexTs);

  // ── گزارش پارس ──
  const report = {
    doc: "گزارش گام A2-4ew1 — پارس ساختاری مکانیکی صفر-AI از کپچر A1 (کتاب ۲۲م قفسه)",
    date: DATE,
    preStep: {
      recovery: "بازیابی ۹۵ — ریست پنهان #۵۵ باز-باتفاق — صفرتلفاتی — ANCESTOR-YES (۱۹۳۲۶۹ب → 89231da = ۳۷۶ ریموت-یگانه/۰ محلی-یگانه)",
      proof: ["docs/qa/recovery95-proof-phase1-2026-12-22.json", "docs/qa/recovery95-proof-phase2-2026-12-22.json"],
      script: "scripts/qa/recovery95-proof.mjs",
      hashToHash: { phase1: { files: 6086, SAME: 6084, DIFF: 1, note: "تنها DIFF = db بازگشته به نسخهٔ کهنه (بیمه‌شده)" }, phase2: { files: 6090, SAME: 6088, DIFF: 0 } },
      db: { before: "068c2b6c/1,253,376B", after: "1e5b8b6e/6,303,744B == blob ریموت 078ec6ec", insurance: "db/backups/pre-recovery95-db-2026-12-22.db" },
    },
    ownerVote: {
      gate: "G1-4ew1",
      trace: OWNER_VOTE_TRACE,
      continuationTrace: CONTINUATION_TRACE,
      command: OWNER_COMMAND,
      registeredIn: "docs/qa/4ew1-g1-decision-2026-12-22.md",
      axes: {
        a1_captureAsA2Base: "ACCEPTED",
        a2_authorizeMechanicalParse: "AUTHORIZED (اجراشده در همین گام)",
        a3_unclear4: "PRESERVED-VERBATIM (صفر رفع ابهام — در دامنهٔ یونیت‌ها فقط p122 IPA «destroy»)",
        a4_indexReprint: "ACCEPTED-AS-RECORDED (196/197 تکرار 194/195 — خارج دامنهٔ نسخهٔ ۱ — D1)",
        a5_deviationsC: "ACCEPTED-AS-DOCUMENTED (۱۰ انحراف §C — صفر اصلاح خاموش — پارس از فرمول مکانیکی)",
        a6_apiIncidentAwareness: "ACKNOWLEDGED",
      },
    },
    unwired: true,
    aiCalls: 0,
    inputs: {
      captureDir: CAPTURE_DIR,
      pagesTotal: PAGES,
      censusFile: CENSUS_FILE,
      censusSha256: censusSha,
    },
    outputs,
    crossChecks: {
      units: "30/30 (فرمول PDF 6(N−1)+8..13 — توالی شش‌قسمتی یکدست ۳۰/۳۰)",
      words: { expected: CENSUS_EXPECT.words, actual: wordTotal.count },
      passages: { expected: CENSUS_EXPECT.passages, actual: passageTitles, lines: { expected: CENSUS_EXPECT.passageLines, actual: passageLinesTotal } },
      rc: { expected: CENSUS_EXPECT.rcQuestions, actual: rcTotal, mcq: rcMcq, written: rcWritten },
      exercises: { blocks: { expected: CENSUS_EXPECT.exerciseBlocks, actual: exBlocks }, items: { expected: CENSUS_EXPECT.exerciseItems, actual: exItems }, wordBank: { expected: CENSUS_EXPECT.exerciseWordBank, actual: exWordBank }, labels: labelCounts, printedNumbered: printedNumbered, unnumbered: unnumbered },
      marking: { expected: CENSUS_EXPECT.marking, actual: markers, basis: "عین collectLines سنجه‌های census (blocks+unclassified+wordList+passage+RC)" },
      footerContract: { rule: "footer = pdf + 0", footerNullPages: footerNull, reprintMismatch: footerMismatch, checked: PAGES - footerNull.length },
      pageKindDistribution: { expected: CENSUS_EXPECT.pageKindDistribution, actual: kindDist },
      posCanonical: { set: Object.keys(CENSUS_EXPECT.posCounts), counts: posCounts, note: "هر ۶۰۰ مقدار POS در مجموعهٔ بستهٔ کانونیکال هفت‌گانه — صفر نگاشت لازم" },
      ipa: { entries: wordTotal.count, distinctCharsVerbatim: ipaCharSet.size, nfcPlusHomoglyphChanges: ipaChanged, bracketAnomalies: bracketAnomalies, cyrillicHomoglyph: cyrillicEntries, normalization: "ipaNormalized = NFC + نگاشت هوموگلیف اعلان‌شده (а U+0430 → a) — verbatim در ipa حفظ — صفر تفسیر آوایی" },
      perUnitCensus: "۳۰/۳۰ یونیت — wordCount/blocks/items/wordBank/passageTitle/lines/rcQuestions/rcMcq/rcWritten/footers/partsOnPage/wordIdxPerPage همگی MATCH با census.unitCoverage.perUnit",
      unclearMarkers: { expected: CENSUS_EXPECT.unclearPages, actual: unclearList.map((u) => u.pdfPage), inScope: unclearList.filter((u) => u.pdfPage >= 8 && u.pdfPage <= 187) },
    },
    strayExercises: {
      note: "تمرین‌های سرگردان روی صفحات RC — echo-تکرار محتوای RC توسط VLM (کپچر — صفر اصلاح) — verbatim در rcPageStrayExercises هر یونیت حفظ — صفر ادغام در تمرین‌های A..D — کاندید رأی G2",
      pdfPages: CENSUS_EXPECT.stray.pdfPages,
      units: CENSUS_EXPECT.stray.units,
      blocks: strayRecords.length,
      items: strayRecords.reduce((s, r) => s + r.items, 0),
      detail: strayRecords,
    },
    variantTaxonomy: {
      note: "سرنخ‌های مکانیکی اعلان‌شده (R4) — غیرمقتدر — کاندید رأی G2؛ صفر برچسب‌سازی قاطع — چهار الگوی متغیر بین یونیت‌ها (ریسک ۳ نقشه)",
      rules: ["wordBankFill", "circleTask", "checkTask", "writeTask", "matching", "similarMeaning", "opposites", "bestFitBlank", "bestResponse", "puzzleFill", "posWrite", "relatedWords"],
      perHintCounts,
    },
    honestDeviations: [
      { id: "A2-H1", note: "idx کپچر واژه‌لیست per-page است (§C-۲ مواد G1): ۲۸ یونیت در هر دو صفحه 1..10 · یونیت‌های ۱ و ۳ در صفحهٔ دوم 11..20 — اندیس نهایی مکانیکی (1..20 به ترتیب ظاهری) ساخته شد؛ perPageIdx verbatim حفظ — کلید یگانه (unit, pagePart, perPageIdx) — صفر اثر داده‌ای" },
      { id: "A2-H2", note: "فیلد unit روی صفحات +2..+5 نویز استنتاج VLM است (§C-۱) — پارس آن را assert نمی‌کند؛ فقط روی صفحات واژه‌لیست (چاپی) assert شد — ۳۰/۳۰ MATCH" },
      { id: "A2-H3", note: "۶ تمرین سرگردان RC (echo-کلاس — ۲۶ آیتم) verbatim در rcPageStrayExercises حفظ شد — صفر ادغام در تمرین‌های A..D (شمارش‌های قفل ۹۱/۱٬۴۳۲ فقط صفحات +2/+3 را می‌شمارند — عین census)" },
      { id: "A2-H4", note: "IPA: ‹[؟]› واژهٔ destroy یونیت ۲۰ (PDF 122 — «[dist)ròi][?]») verbatim حفظ — بازداوری مالک؛ ناهنجاری‌های ثبت‌شده: mirror یونیت ۶ بدون براکت آغازین (PDF 38) · regard یونیت ۲۰ با هوموگلیف سیریلیک а (PDF 123) — ipaNormalized = NFC + نگاشت هوموگلیف اعلان‌شده — صفر تفسیر آوایی" },
      { id: "A2-H5", note: "۸۴۸ آیتم تمرین بدون شمارهٔ چاپی (۵۸۴ شماره‌دار) — شماره‌گذاری مکانیکی آیتم = ترتیب آرایه (رأی قرارداد نمره‌دهی = A3) — items verbatim بایت‌به‌بیت" },
      { id: "A2-H6", note: "unitTitle کپچر ارزش استخراجی ندارد (§C-۷ — ۹/۳۰ مقدار = سرصفحهٔ WORD LIST) — title یونیت = null؛ عنوان رندر «Unit N» مکانیکی — کاندید رأی G2" },
    ],
    failClosed: { rule: "هر assert شکسته ⇒ throw — خروجی فقط پس از عبور کامل نوشته می‌شود", allPassed: true },
  };
  writeOut(REPORT_FILE, JSON.stringify(report, null, 2) + "\n");

  console.log(
    `A2-PARSE-OK: 30 units · 600 words · ${exBlocks} exercises/${exItems} items · passage ${passageTitles}/${passageLinesTotal} lines · RC ${rcTotal} (${rcMcq}+${rcWritten}) · strays ${strayRecords.length}b/${strayRecords.reduce((s, r) => s + r.items, 0)}i · IPA ${ipaCharSet.size} chars/${ipaChanged} normalized · outputs=${outputs.length} · census cross-checks ALL PASS · [?]=4 preserved · UNWIRED`
  );
}

main();
