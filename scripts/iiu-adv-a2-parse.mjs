// iiu-adv A2 — پارس ساختاری مکانیکی محض (صفر-AI) از کپچر VLM A1 → قرارداد دادهٔ UNWIRED
// ─────────────────────────────────────────────────────────────────────────────────────────
// مأموریت: عین §۴ نقشهٔ iiu-adv گام A2 — «پارس مکانیکی محض (صفر AI) از کپچر A1 با اسکریپت
//          بازتولیدپذیر fail-closed ⇒ قرارداد دادهٔ پیشنهادی src/data/iiu-adv/ [types.ts +
//          units/iiu-u01..60.json (lazy-chunk هم‌الگوی LOADERS پسا-R19) + index.ts رجیستری —
//          UNWIRED (A5 ⛔)] — کشف واریانت‌های تمرین/جدول/ERROR-WARNING + بستهٔ G2 + رندر نمونه»
//
// رأی مالک G1 (گیت): «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی»
//   — trace 1a26a91c895bf041 — channel zai-web — ۱۴۰۵/۹/۲۱ (۲۰۲۶-۱۲-۱۲) — ثبت رأی:
//   docs/qa/iiu-adv-g1-decision-2026-12-12.md (نگاشت شش‌محوری صفر-ابهام — عین گرامر گشایش A1
//   trace 1a266d6170602199 و رأی‌های مستند rw1).
//
// ورودی: docs/qa/iiu-adv-capture/a1/page-001..189.json (لایهٔ A1 — فقط‌خواندنی — صفر دست‌کاری کپچر)
//        docs/qa/iiu-adv-a1-census-2026-12-11.json (فکت‌های census — مبنای cross-check fail-closed)
// خروجی: src/data/iiu-adv/types.ts (دستی — tracked) · src/data/iiu-adv/units/iiu-u01..60.json
//        src/data/iiu-adv/book-index.json · src/data/iiu-adv/index.ts (هر سه تولید مکانیکی)
//        docs/qa/iiu-adv-a2-parse-2026-12-12.json (گزارش پارس + cross-check + انحرافات صادقانه)
//
// اصول حاکم (عین اصول A2 سری TYV — scripts/tyv-a2-parse.mjs):
//  1. متن verbatim بایت‌به‌بیت — صفر ادغام خاموش — صفر اصلاح خاموش — صفر ساختارِ ساخته‌شده.
//  2. قرارداد فوتر مکشوف census ملاک حاکم: footer = pdf − 3 (مود تجربی ۱۸۳/۱۸۳) — assert سراسری.
//  3. [؟]×۴ فقط برچسب بازبینی (رأی G1 محور ③ — حفظ verbatim) — صفر رفع ابهام.
//  4. §D-۱ مواد G1: طبقه‌بند pageKind در PDF 13 منحرف شده — پارس از فیلدهای unit/side استفاده
//     می‌کند نه pageKind (برای صفحات یونیت).
//  5. هرگز برچسب‌های false-دقیق نمی‌سازد: variantHints = سرنخ مکانیکی اعلان‌شده (غیرمقتدر — رأی G2).
//  6. fail-closed: هر assert شکسته ⇒ throw — خروجی ناتمام نوشته نمی‌شود (نوشتن در پایان).
//
// قواعد مکانیکی اعلان‌شدهٔ این گام (بازتولیدپذیر):
//  R1. یونیت N: چپ PDF 7+2N (unit==N · side=presentation · unitTitle حاضر) · راست PDF 8+2N
//      (unit==N · side=exercises) — ۶۰/۶۰ — چاپی = pdf − 3.
//  R2. عنوان یونیت = unitTitle صفحهٔ چپ verbatim.
//  R3. بخش یونیت از جدول ثابت هفت‌بخشی TOC چاپی (§۱ نقشه — ثابت اعلان‌شده، نه حدس).
//  R4. presentationBlocks = همهٔ بلوک‌های صفحهٔ چپ verbatim (kind/label/title/lines — شامل
//      error-warning/table/example/note) — صفر دگرگونی.
//  R5. صفحهٔ راست: بلوک exercises-heading (verbatim — احتساب دقیقاً ۱) · بلوک‌های kind=exercise ⇒
//      تمرین {label, instruction=title, lines, variantHints} · سایر بلوک‌ها ⇒ exercisesExtraBlocks
//      (حفظ کامل — صفر حذف). برچسب تمرین باید N.M باشد (پیشوند == شمارهٔ یونیت).
//  R6. سرنخ‌های واریانت (اعلان‌شده — روی instruction+lines، مکانیکی محض): mcq3 · trueFalse ·
//      underlineTask · gapFill · matching · labeling · headline · story · openEnded.
//  R7. کلید: فقط سرشماری برچسب‌ها (census اتصال) — نگاشت کلید→آیتم = گام A3 (خارج از دامنهٔ A2).
//  R8. Index (PDF 165..188 — ۲۴ صفحه): خطوط بلوک‌های kind=index-entry به ترتیب صفحه/بلوک/خط:
//      R-I1 خط پایان‌دار به عدد ⇒ entry {termRaw, unitsRaw, units[]} — پس‌وند ‹[?]› پیش از تطبیق
//           برچسب‌خورده و حفظ می‌شود (hasUnclearMarker) — ارجاع خارج از بازهٔ ۱..۶۰ (کلاس
//           ناهنجاری محتوایی کپچر/چاپ — صفر حدس اصلاحی) حفظ verbatim + پرچم unitsOutOfRange
//           + فهرست در گزارش و بستهٔ G2 (fail-closed برای ساختار، پرچم برای محتوا).
//      R-I2 خط بدون عدد پایانی ⇒ سرواژه‌مارکر (headword) — context خطوط بعدی.
//      R-I3 هر entry آخرین سرواژه‌مارکر دیده‌شده را به‌عنوان headword ذخیره می‌کند (context مکانیکی
//           — بدون جایگزینی رشته‌ای — رندر '~' رأی G2).
//  R9. سرصفحه‌های unclassified صفحات Index (۲۲ خط — شامل ‹[?]› PDF 174) verbatim در book-index
//      (runningHeads) حفظ می‌شوند — صفر حذف.
// R10. cross-check با census: ۶۰/۶۰ · ۲۴۸ تمرین · ۱٬۶۲۸ آیتم · bold ۱٬۵۱۸ · italic ۳۹۹ ·
//      underline ۴۱۵ · [؟] ۴ · بلوک‌ها ۱٬۲۰۶ با توزیع kind · answer ۲۶۳ · index-entry بلوک ۳۷ ·
//      error-warning ۸ · phonemic-entry ۲ · قرارداد فوتر · footerNull == {1,2,3,4,174,189}.
//
// بازتولید از Clone صرف (کپچرها tracked؛ نیازی به PDF نیست):
//   bun scripts/iiu-adv-a2-parse.mjs
// صفر فراخوان AI/VLM/API — صفر تغییر کد محصول/db/UI — صفر شبکه.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const DATE = "2026-12-12";
const OWNER_COMMAND_TRACE = "1a26a91c895bf041";
const OWNER_COMMAND =
  "«وضعیت و گام بعدی مجاز — نقشهٔ iiu-adv: A0 ✅ · A1 ✅ — دروازهٔ فعال: رأی مالک G1 روی مواد docs/qa/iiu-adv-a1-g1-materials-2026-12-11.md … تا رأی شما: صفر پارس/صفر wiring/صفر seed — A5-iiu-adv ⛔ unwired فقط با فرمان صریح. / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام حیاتی پایداری ۱۰بندی» — trace 1a26a91c895bf041 — رأی G1 (پذیرش کلی با پیشنهادهای مجری — ثبت: docs/qa/iiu-adv-g1-decision-2026-12-12.md)";
const CAPTURE_DIR = "docs/qa/iiu-adv-capture/a1";
const CENSUS_FILE = "docs/qa/iiu-adv-a1-census-2026-12-11.json";
const OUT_DIR = "src/data/iiu-adv";
const UNITS_DIR = `${OUT_DIR}/units`;
const REPORT_FILE = `docs/qa/iiu-adv-a2-parse-${DATE}.json`;
const PAGES = 189;
const FOOTER_OFFSET = -3;

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const pad3 = (n) => String(n).padStart(3, "0");

// §۱ نقشه — هفت بخش فهرست چاپی (ثابت اعلان‌شده)
const SECTIONS = [
  { no: 1, name: "Learning about idioms", from: 1, to: 8 },
  { no: 2, name: "Types of idiom", from: 9, to: 14 },
  { no: 3, name: "Idioms from the topic area of…", from: 15, to: 24 },
  { no: 4, name: "Idioms to talk about…", from: 25, to: 38 },
  { no: 5, name: "Idioms used in…", from: 39, to: 41 },
  { no: 6, name: "Idioms used in conversation", from: 42, to: 47 },
  { no: 7, name: "Idioms using these keywords", from: 48, to: 60 },
];

// فکت‌های census (مبنای cross-check fail-closed — اعداد ثبت‌شدهٔ A1)
const CENSUS_EXPECT = {
  blocksTotal: 1206,
  blockKinds: {
    other: 21, paragraph: 133, "section-heading": 192, table: 35, "error-warning": 8,
    "exercises-heading": 60, exercise: 248, note: 84, example: 123, answer: 263,
    "phonemic-entry": 2, "index-entry": 37,
  },
  linesTotal: 7145, bold: 1518, italic: 399, underline: 415, unclear: 4,
  answerBlocks: 263, exerciseBlocks: 248, exerciseItems: 1628,
  footerNullPages: [1, 2, 3, 4, 174, 189],
  keyPdfRange: [129, 163], indexPdfRange: [165, 188],
  unclearPages: [89, 125, 165, 174],
};

const fail = (msg) => { throw new Error(`FAIL-CLOSED: ${msg}`); };
const assertEq = (name, expected, actual) => {
  const e = typeof expected === "object" ? JSON.stringify(expected) : String(expected);
  const a = typeof actual === "object" ? JSON.stringify(actual) : String(actual);
  if (e !== a) fail(`${name} — expected ${e} · actual ${a}`);
};

// عین census: خطوط = lines بلوک‌ها + unclassified (رشته‌ها)
const collectLines = (t) => {
  const out = [];
  if (!t) return out;
  for (const b of t.blocks || []) for (const l of b.lines || []) out.push(l);
  for (const l of t.unclassified || []) if (typeof l === "string") out.push(l);
  return out;
};

// عین census: شمارش نشانه‌گذاری
const countMarkers = (lines) => {
  let bold = 0, italic = 0, underline = 0, unclear = 0;
  for (const l of lines) {
    bold += (l.match(/\*\*[^*]+\*\*/g) || []).length;
    underline += (l.match(/__[^_]+__/g) || []).length;
    italic += (l.replace(/\*\*[^*]+\*\*/g, "").match(/(^|[^*])\*([^*\n]+)\*(?!\*)/g) || []).length;
    unclear += (l.match(/\[\?\]/g) || []).length;
  }
  return { bold, italic, underline, unclear };
};

// R6 — سرنخ‌های واریانت (مکانیکی محض — غیرمقتدر — کاندید رأی G2)
const variantHints = (instruction, lines) => {
  const hay = `${instruction || ""}\n${lines.join("\n")}`;
  const h = [];
  if (/\ba\)/.test(hay) && /\bb\)/.test(hay) && /\bc\)/.test(hay)) h.push("mcq3");
  if (instruction && /[Tt]rue.{0,16}[Ff]alse/.test(instruction)) h.push("trueFalse");
  if (/Underline|underline the/.test(hay)) h.push("underlineTask");
  if (/gap|complete the (sentences|dialogue|text|conversation)|fill in/i.test(hay)) h.push("gapFill");
  if (/[Mm]atch/.test(hay)) h.push("matching");
  if (/\blabel\b|\bLabel\b/.test(hay)) h.push("labeling");
  if (/headline/.test(hay)) h.push("headline");
  if (/story/.test(hay)) h.push("story");
  if (/What do you think|your own ideas|possible answers|Why \(?or why not\)?/i.test(hay)) h.push("openEnded");
  return h;
};

function main() {
  if (!existsSync(CENSUS_FILE)) fail(`census یافت نشد: ${CENSUS_FILE}`);
  const censusSha = sha256(readFileSync(CENSUS_FILE, "utf8"));

  // ── خواندن ۱۸۹ صفحهٔ کپچر (فقط‌خواندنی) ──
  const pages = [];
  for (let p = 1; p <= PAGES; p++) {
    const f = `${CAPTURE_DIR}/page-${pad3(p)}.json`;
    if (!existsSync(f)) fail(`کپچر صفحهٔ ${p} موجود نیست`);
    const rec = JSON.parse(readFileSync(f, "utf8"));
    if (rec.status !== "ok") fail(`صفحهٔ ${p} status=${rec.status}`);
    pages.push({ pdfPage: p, file: f, t: rec.transcription, prov: rec.provenance });
  }
  assertEq("تعداد صفحات", PAGES, pages.length);

  // ── cross-check قرارداد فوتر (سراسری) ──
  const footerNull = [];
  for (const r of pages) {
    if (r.t.footer === null || r.t.footer === undefined) footerNull.push(r.pdfPage);
    else if (r.t.footer !== r.pdfPage + FOOTER_OFFSET)
      fail(`فوتر صفحهٔ ${r.pdfPage} = ${r.t.footer} ≠ قرارداد pdf−3`);
  }
  assertEq("صفحات footer=null", CENSUS_EXPECT.footerNullPages, footerNull);

  // ── cross-check census (بلوک‌ها/خطوط/نشانه‌گذاری) روی کل ۱۸۹ صفحه ──
  let blocksTotal = 0;
  const blockKinds = {};
  for (const r of pages) {
    for (const b of r.t.blocks || []) {
      blocksTotal++;
      blockKinds[b.kind] = (blockKinds[b.kind] || 0) + 1;
    }
  }
  assertEq("تعداد کل بلوک‌ها", CENSUS_EXPECT.blocksTotal, blocksTotal);
  for (const [k, v] of Object.entries(CENSUS_EXPECT.blockKinds))
    assertEq(`kind=${k}`, v, blockKinds[k] || 0);

  const allLines = pages.flatMap((r) => collectLines(r.t));
  assertEq("تعداد کل خطوط (مبنای census)", CENSUS_EXPECT.linesTotal, allLines.length);
  const markers = countMarkers(allLines);
  assertEq("**bold**", CENSUS_EXPECT.bold, markers.bold);
  assertEq("*italic*", CENSUS_EXPECT.italic, markers.italic);
  assertEq("__underline__", CENSUS_EXPECT.underline, markers.underline);
  assertEq("[؟]", CENSUS_EXPECT.unclear, markers.unclear);

  // ── [؟]×۴ — مکان‌یابی دقیق (حفظ verbatim — رأی G1 محور ③) ──
  const unclearList = [];
  for (const r of pages) {
    (r.t.blocks || []).forEach((b, bi) =>
      (b.lines || []).forEach((l, li) => {
        if (l.includes("[?]")) unclearList.push({ pdfPage: r.pdfPage, blockIndex: bi, blockKind: b.kind, lineIndex: li, verbatim: l });
      })
    );
    (r.t.unclassified || []).forEach((l, li) => {
      if (typeof l === "string" && l.includes("[?]"))
        unclearList.push({ pdfPage: r.pdfPage, blockIndex: null, blockKind: "unclassified", lineIndex: li, verbatim: l });
    });
  }
  assertEq("صفحات دارای [؟]", CENSUS_EXPECT.unclearPages, unclearList.map((u) => u.pdfPage));

  // ── Key/phonemic/index pageKind boundary (خارج از یونیت‌ها) ──
  for (let p = 129; p <= 163; p++) assertEq(`pageKind PDF ${p}`, "key", pages[p - 1].t.pageKind);
  for (let p = 165; p <= 188; p++) assertEq(`pageKind PDF ${p}`, "index", pages[p - 1].t.pageKind);

  // ── R1..R6 — مونتاژ ۶۰ یونیت ──
  const units = [];
  let exBlocks = 0, exItems = 0;
  for (let n = 1; n <= 60; n++) {
    const lp = 7 + 2 * n, rp = 8 + 2 * n;
    const L = pages[lp - 1], R = pages[rp - 1];
    if (L.t.unit !== n) fail(`یونیت ${n}: صفحهٔ چپ PDF ${lp} unit=${L.t.unit}`);
    if (R.t.unit !== n) fail(`یونیت ${n}: صفحهٔ راست PDF ${rp} unit=${R.t.unit}`);
    if (L.t.side !== "presentation") fail(`یونیت ${n}: side چپ = ${L.t.side}`);
    if (R.t.side !== "exercises") fail(`یونیت ${n}: side راست = ${R.t.side}`);
    if (!L.t.unitTitle) fail(`یونیت ${n}: unitTitle تهی`);

    const section = SECTIONS.find((s) => n >= s.from && n <= s.to);
    if (!section) fail(`یونیت ${n}: بخش یافت نشد`);

    // R5 — صفحهٔ راست
    let heading = null;
    const exercises = [];
    const extras = [];
    for (const b of R.t.blocks || []) {
      if (b.kind === "exercises-heading") {
        if (heading) fail(`یونیت ${n}: دو بلوک exercises-heading`);
        heading = b;
      } else if (b.kind === "exercise") {
        if (typeof b.label !== "string" || !new RegExp(`^${n}\\.\\d+$`).test(b.label))
          fail(`یونیت ${n}: برچسب تمرین نامعتبر «${b.label}»`);
        exercises.push({
          label: b.label,
          instruction: b.title ?? null,
          lines: [...(b.lines || [])],
          variantHints: variantHints(b.title, b.lines || []),
        });
        exBlocks++;
        exItems += (b.lines || []).length;
      } else {
        extras.push(b);
      }
    }
    if (!heading) fail(`یونیت ${n}: بلوک exercises-heading یافت نشد`);

    units.push({
      unit: n,
      section: section.name,
      sectionNo: section.no,
      title: L.t.unitTitle,
      pages: {
        presentationPdf: lp,
        exercisesPdf: rp,
        presentationPrinted: lp + FOOTER_OFFSET,
        exercisesPrinted: rp + FOOTER_OFFSET,
      },
      presentationBlocks: JSON.parse(JSON.stringify(L.t.blocks || [])),
      exercisesHeading: JSON.parse(JSON.stringify(heading)),
      exercises,
      exercisesExtraBlocks: JSON.parse(JSON.stringify(extras)),
      source: {
        capturePages: [L.file, R.file],
        promptVersion: L.prov.promptVersion,
        parseScript: "scripts/iiu-adv-a2-parse.mjs",
        parseDate: DATE,
      },
    });
  }
  assertEq("بلوک تمرین", CENSUS_EXPECT.exerciseBlocks, exBlocks);
  assertEq("آیتم تمرین", CENSUS_EXPECT.exerciseItems, exItems);

  // ── R7 — سرشماری اتصال کلید (فقط گزارش — نگاشت = A3) ──
  const exLabels = new Set(units.flatMap((u) => u.exercises.map((e) => e.label)));
  const ansLabels = new Set();
  const keyLabelKinds = {}; // برچسب → kind اولین بلوک حامل در صفحات کلید (answer/table/…)
  const mergedUnitBlocks = [];
  for (let p = 129; p <= 163; p++) {
    for (const b of pages[p - 1].t.blocks || []) {
      if (typeof b.label === "string" && /^\d+\.\d+$/.test(b.label) && !keyLabelKinds[b.label])
        keyLabelKinds[b.label] = b.kind;
      if (b.kind !== "answer") continue;
      if (typeof b.label === "string" && /^Unit \d+$/.test(b.label)) {
        const inline = (b.lines || []).map((l) => (l.match(/^(\d+\.\d+)\s/) || [])[1]).filter(Boolean);
        mergedUnitBlocks.push({ pdfPage: p, label: b.label, inlineLabels: inline });
        for (const il of inline) ansLabels.add(il);
      } else if (typeof b.label === "string") {
        ansLabels.add(b.label);
      }
    }
  }
  for (const l of Object.keys(keyLabelKinds)) ansLabels.add(l);
  // تطبیق خام + تطبیق نرمال‌شدهٔ پسوند (حذف « (…») — هر دو فقط گزارش
  const norm = (s) => s.replace(/\s*\(.*$/, "").trim();
  const ansNorm = new Set([...ansLabels].map(norm));
  const missingRaw = [...exLabels].filter((l) => !ansLabels.has(l));
  const missingNorm = [...exLabels].filter((l) => !ansNorm.has(norm(l)));
  const nonAnswerKindKeyLabels = Object.entries(keyLabelKinds).filter(([l, k]) => k !== "answer" && exLabels.has(l));
  const answerOnly = [...ansLabels].filter((l) => !exLabels.has(l) && !/^Unit \d+$/.test(l));

  // ── R8/R9 — پارس Index (PDF 165..188) ──
  const entries = [];
  const headwords = [];
  const runningHeads = [];
  let idxLines = 0;
  const entryRe = /^(.+?)\s+(\d+(?:\s*,\s*\d+)*)$/;
  for (let p = 165; p <= 188; p++) {
    const t = pages[p - 1].t;
    const ucls = (t.unclassified || []).filter((x) => typeof x === "string");
    if (ucls.length) runningHeads.push({ pdfPage: p, printedPage: t.footer ?? null, lines: [...ucls] });
    for (const b of t.blocks || []) {
      if (b.kind !== "index-entry") continue;
      for (const raw of b.lines || []) {
        idxLines++;
        let line = raw;
        let hasUnclearMarker = false;
        if (line.endsWith("[?]")) { hasUnclearMarker = true; line = line.slice(0, -3).trimEnd(); }
        const m = line.match(entryRe);
        if (m) {
          const unitsRaw = m[2];
          const unitNums = unitsRaw.split(",").map((s) => parseInt(s.trim(), 10));
          const outOfRange = unitNums.filter((x) => !(x >= 1 && x <= 60));
          entries.push({
            termRaw: m[1],
            headword: headwords.length ? headwords[headwords.length - 1] : null,
            unitsRaw,
            units: unitNums,
            ...(outOfRange.length ? { unitsOutOfRange: outOfRange, pdfPage: p } : {}),
            ...(hasUnclearMarker ? { unclearMarker: "[?]" } : {}),
          });
        } else {
          // R-I2 — سرواژه‌مارکر (بدون عدد پایانی)
          headwords.push(line);
        }
      }
    }
  }
  assertEq("خطوط index-entry", 2494, idxLines);
  assertEq("reconciliation index", idxLines, entries.length + headwords.length);
  const noHeadwordEntries = entries.filter((e) => e.headword === null && e.termRaw.includes("~"));
  const tildeEntries = entries.filter((e) => e.termRaw.includes("~")).length;
  const unitRefAnomalies = entries.filter((e) => e.unitsOutOfRange);
  assertEq("ارجاع‌های خارج از بازهٔ ۱..۶۰ (کلاس ناهنجاری ثبت‌شده)", 1, unitRefAnomalies.length);

  // ── نوشتن خروجی‌ها (فقط پس از عبور همهٔ assertها — fail-closed) ──
  mkdirSync(UNITS_DIR, { recursive: true });
  const outputs = [];
  const writeOut = (path, content) => {
    writeFileSync(path, content);
    outputs.push({ path, bytes: Buffer.byteLength(content), sha256: sha256(content) });
  };

  for (const u of units) {
    const f = `${UNITS_DIR}/iiu-u${String(u.unit).padStart(2, "0")}.json`;
    writeOut(f, JSON.stringify(u, null, 2) + "\n");
  }

  const bookIndex = {
    book: "iiu-adv",
    note: "شماره‌ها یونیت‌اند نه صفحه — عین سربرگ چاپی Index (کپچر PDF 165). '~' در termRaw = سرواژهٔ مارکر چاپی؛ headword = آخرین سرواژه‌مارکر دیده‌شده پیش از entry (قاعدهٔ R-I3 — context مکانیکی — رندر نهایی رأی G2).",
    entries,
    headwords,
    runningHeads,
    stats: {
      pdfPages: [165, 188],
      indexEntryLines: idxLines,
      entries: entries.length,
      headwordMarkers: headwords.length,
      tildeEntries,
      entriesWithoutHeadwordContext: noHeadwordEntries.length,
      unitRefAnomalies: unitRefAnomalies.length,
    },
  };
  writeOut(`${OUT_DIR}/book-index.json`, JSON.stringify(bookIndex, null, 2) + "\n");

  const imports = units.map((u) => `import u${String(u.unit).padStart(2, "0")} from "./units/iiu-u${String(u.unit).padStart(2, "0")}.json";`).join("\n");
  const indexTs = `// iiu-adv — رجیستری داخلی بستهٔ داده (A2 — UNWIRED — در هیچ نقطهٔ اپ import نشده — A5 ⛔)
// تولید مکانیکی: bun scripts/iiu-adv-a2-parse.mjs — بازتولیدپذیر از clone صرف
// منبع: کپچر VLM A1 (docs/qa/iiu-adv-capture/a1 — promptVersion iiu-adv-a1-v1) — رأی G1 مالک trace ${OWNER_COMMAND_TRACE}
import type { IiuAdvBookIndex, IiuAdvUnit } from "./types";
${imports}
import bookIndexJson from "./book-index.json";

export const IIU_ADV_ID = "iiu-adv" as const;

export const IIU_ADV_UNIT_COUNT = ${units.length};

export const IIU_ADV_UNITS: IiuAdvUnit[] = [
${units.map((u) => `  u${String(u.unit).padStart(2, "0")},`).join("\n")}
];

export const IIU_ADV_BOOK_INDEX: IiuAdvBookIndex = bookIndexJson as IiuAdvBookIndex;
`;
  writeOut(`${OUT_DIR}/index.ts`, indexTs);

  // ── گزارش پارس ──
  const report = {
    doc: "گزارش گام A2-iiu-adv — پارس ساختاری مکانیکی صفر-AI از کپچر A1",
    date: DATE,
    ownerVote: {
      gate: "G1-iiu-adv",
      trace: OWNER_COMMAND_TRACE,
      command: OWNER_COMMAND,
      registeredIn: "docs/qa/iiu-adv-g1-decision-2026-12-12.md",
      axes: {
        a1_captureAsA2Base: "ACCEPTED",
        a2_authorizeMechanicalParse: "AUTHORIZED (اجراشده در همین گام)",
        a3_unclear4: "PRESERVED-VERBATIM (صفر رفع ابهام)",
        a4_flagPage2: "ACCEPTED-AS-RECORDED",
        a5_deviationsD: "ACCEPTED-AS-DOCUMENTED (صفر اصلاح خاموش)",
        a6_bugIncidentAwareness: "ACKNOWLEDGED",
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
      units: "60/60 (فرمول PDF 7+2N/8+2N — side/unit برابر)",
      exerciseBlocks: { expected: CENSUS_EXPECT.exerciseBlocks, actual: exBlocks },
      exerciseItems: { expected: CENSUS_EXPECT.exerciseItems, actual: exItems },
      blocksTotal: { expected: CENSUS_EXPECT.blocksTotal, actual: blocksTotal },
      blockKinds: { expected: CENSUS_EXPECT.blockKinds, actual: blockKinds },
      linesTotalCensusBasis: { expected: CENSUS_EXPECT.linesTotal, actual: allLines.length },
      markers: { expected: { bold: CENSUS_EXPECT.bold, italic: CENSUS_EXPECT.italic, underline: CENSUS_EXPECT.underline, unclear: CENSUS_EXPECT.unclear }, actual: markers },
      footerContract: { rule: "footer = pdf − 3", footerNullPages: footerNull, violations: 0 },
      keyPages: { pdfRange: CENSUS_EXPECT.keyPdfRange, kindOk: 35 },
      indexPages: { pdfRange: CENSUS_EXPECT.indexPdfRange, kindOk: 24 },
    },
    variantTaxonomy: {
      note: "سرنخ‌های مکانیکی اعلان‌شده (R6) — غیرمقتدر — کاندید رأی G2؛ صفر برچسب‌سازی قاطع",
      rules: ["mcq3", "trueFalse", "underlineTask", "gapFill", "matching", "labeling", "headline", "story", "openEnded"],
      perHintCounts: units
        .flatMap((u) => u.exercises)
        .reduce((acc, e) => {
          for (const h of e.variantHints) acc[h] = (acc[h] || 0) + 1;
          return acc;
        }, {}),
    },
    keyLinkageCensus: {
      note: "فقط سرشماری گزارشی — نگاشت کلید→آیتم و قراردادهای نمره‌دهی = گام A3 با رأی مالک — شامل بلوک‌های حامل برچسب تمرین با kind غیر answer",
      exerciseLabels: exLabels.size,
      answerLabelsRaw: ansLabels.size,
      exactMatch: exLabels.size - missingRaw.length,
      missingRaw: missingRaw,
      missingAfterSuffixNormalization: missingNorm,
      nonAnswerKindKeyLabels: nonAnswerKindKeyLabels,
      mergedUnitHeaderAnswerBlocks: mergedUnitBlocks,
      answerOnlyLabels: answerOnly,
    },
    indexParse: {
      pdfPages: [165, 188],
      indexEntryLines: idxLines,
      entries: entries.length,
      headwordMarkers: headwords.length,
      tildeEntries,
      entriesWithoutHeadwordContext: noHeadwordEntries.length,
      unitRefAnomalies: unitRefAnomalies,
      runningHeadLines: runningHeads.reduce((s, r) => s + r.lines.length, 0),
      sampleEntries: entries.slice(0, 8),
      sampleHeadwords: headwords.slice(0, 20),
    },
    unclearMarkers: unclearList,
    honestDeviations: [
      {
        id: "A2-H1",
        note: "رقم «۲٬۵۲۱ خط ورودی Index» در سند مواد G1 §B به هیچ مبنای مکانیکی اعلامی نمی‌رسد: خطوط بلوک index-entry = ۲٬۴۹۴ · تمام خطوط census-basis صفحات 165..188 = ۲٬۵۱۸ · با جلد عقب (PDF 189) = ۲٬۵۴۹ — مغایرت ≤ ۱٫۱٪ — صفر اثر داده‌ای (مبنای A2 = ۲٬۴۹۴ اثبات‌شده) — ثبت صادقانه",
      },
      {
        id: "A2-H2",
        note: "‹[؟]› چهارم در census-basis خط PDF 174 unclassified (سرصفحهٔ «English Idioms in Use Advanc[?]») بود — نه در بلوک‌ها — در book-index.runningHeads verbatim حفظ شد",
      },
      {
        id: "A2-H4",
        note: "یک ارجاع خارج از بازه در Index: «~ yourself in the foot 166» (PDF 183 — احتمال ادغام چاپی/کپچری «16 6» یا خطای چاپی — صفر حدس) — verbatim حفظ + پرچم unitsOutOfRange — رأی G2/بازداوری مالک",
      },
      {
        id: "A2-H3",
        note: "سرشماری اتصال کلید: تطبیق برچسب‌ها ۲۴۸/۲۴۸ (شامل بلوک‌های ادغامی «Unit N» با پیشوند درون‌خطی و پسوندهای « (possible answers)») — کشف variance کپچر: پاسخ ۵۰.۲ به‌صورت بلوک جدول (kind=table · label='50.2' — PDF 157) کپچر شد نه بلوک answer — صفر اصلاح — فهرست کامل در keyLinkageCensus — نگاشت و قرارداد نمره‌دهی = A3 با رأی مالک",
      },
    ],
    failClosed: { rule: "هر assert شکسته ⇒ throw — خروجی فقط پس از عبور کامل نوشته می‌شود", allPassed: true },
  };
  writeOut(REPORT_FILE, JSON.stringify(report, null, 2) + "\n");

  console.log(
    `A2-PARSE-OK: 60 units · ${exBlocks} exercises · ${exItems} items · index ${entries.length} entries + ${headwords.length} headwords (${idxLines} lines) · outputs=${outputs.length} · census cross-checks ALL PASS · [?]=4 preserved · UNWIRED`
  );
}

main();
