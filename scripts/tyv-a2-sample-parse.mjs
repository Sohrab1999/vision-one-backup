// TYV A2-S46 — نمونهٔ پارس ساختاری به قرارداد runtime — یک تست per book
// ─────────────────────────────────────────────────────────────────────────────
// مأموریت: عین دفتر گام‌های کوچک 02 §۳ ردیف A2-S46 — «طرح نگاشت کپچر⇒قرارداد runtime
//          (تست/تمرین/آیتم/باکس/تصویر/Summary Test/Banner Tests 1–3) + نمونهٔ پارس‌شدهٔ یک تست per book»
//          پذیرش: «نمونه کنار رندر PDF برای مالک» — رندرهای نمایشی: docs/qa/tyv-a2-sample-render/
// فرمان مالک: «گام بعدی مجاز A2-S46 خواهد بود (عین دفتر 02 §۳)» — trace 1a23278108f3ecb1 — channel zai-web — ۱۴۰۵/۹/۱۰ (۲۰۲۶-۱۲-۰۱)
//
// ورودی: docs/qa/tyv-capture-<book>/a1/page-NNN.json (لایهٔ A1 — فقط‌خواندنی — صفر دست‌کاری کپچر)
// خروجی: docs/qa/tyv-a2-sample-<book>-2026-12-01.json + docs/qa/tyv-a2-sample-parse-proof-2026-12-01.json
//
// اصول حاکم (عین گیت‌های پیشین سری):
//  1. متن و شماره‌های چاپی verbatim — صفر ادغام خاموش — صفر ساختارِ ساخته‌شده (عین اصل O3=S2 در سطح ساختار).
//  2. انحراف‌های فوتر PRI فقط ثبت می‌شوند (رأی ② مالک G1 در انتظار — اعمال تصحیح ممنوع).
//  3. [؟]×80 فقط برچسب بازبینی (رأی ④ در انتظار) — در نمونه‌ها صفر مورد.
//  4. اتصال باکس/تصویر به تمرین = جدول CURATED اعلان‌شده با مستند رندر PDF (نه حدس خاموش) —
//     جدا از استخراج مکانیکی؛ هر اتصال در JSON با note و پرچم curated:true ثبت است.
//  5. بازتولید از Clone صرف: bun scripts/tyv-a2-sample-parse.mjs (کپچرها و رندرها tracked هستند).

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const DATE = "2026-12-01";
const OWNER_COMMAND_TRACE = "1a23278108f3ecb1";
const OWNER_COMMAND =
  "«گام بعدی مجاز A2-S46 خواهد بود (عین دفتر 02 §۳). گام بعدی رو شروع کن و نقشه راه رو آپدیت کن» — trace 1a23278108f3ecb1";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const pad3 = (n) => String(n).padStart(3, "0");

// ── قرارداد فوتر مکشوف census (G1-S43 — ملاک حاکم) ──────────────────────────
const FOOTER_CONTRACT = {
  biz: { offset: +3, label: "pdf+3" },
  elem: { offset: -1, label: "pdf−1" },
  pri: { offset: -2, label: "pdf−2" },
  upp: { offset: -3, label: "pdf−3" },
};

// ── جدول CURATED اتصال باکس/تصویر و نوع آیتم (اعلان‌شده — نه حدس خاموش) ──────
const CURATED = {
  biz: {
    page: 4,
    kind: "test",
    numberLabel: "1",
    boxes: [
      { index: 0, kind: "word-bank", bindTo: ["1.1"], note: "باکس سمت‌راست تمرین 1.1 (deal/responsible/work/job/manage/under/of/responsibility) — عین رندر PDF pdf4" },
      { index: 1, kind: "word-bank", bindTo: ["1.3"], note: "باکس درون‌خطی زیر دستور تمرین 1.3 (at for in of off on get to) — عین رندر PDF pdf4" },
    ],
    pictures: [
      { index: 0, role: "table", bindTo: ["1.2"], note: "جدول تیک FT/PT/P/T تمرین 1.2 — عین رندر PDF pdf4" },
    ],
    itemKinds: { "1.1": "gap-fill", "1.2": "tick-table", "1.3": "gap-fill", "1.4": "gap-fill" },
    itemOptions: { "1.2": ["FT", "PT", "P", "T"] },
  },
  elem: {
    page: 8,
    kind: "test",
    numberLabel: "1",
    boxes: [],
    pictures: [
      { index: 0, role: "crossword-grid", bindTo: ["1.2"], note: "شبکهٔ صلیب‌واژه تمرین 1.2 با خانه‌های شماره‌دار 1..10 — عین رندر PDF pdf8 — سرنوشت رندر گرافیک در وب‌اپ = رأی G3 (عین دفتر 02 §۴ A3-S52)" },
    ],
    itemKinds: { "1.1": "gap-fill", "1.2": "crossword-clues", "1.3": "yes-no" },
    itemOptions: { "1.3": ["YES", "NO"] },
  },
  pri: {
    page: 7,
    kind: "test-group",
    numberLabel: "1–3",
    boxes: [],
    pictures: [
      { index: 0, role: "table", bindTo: ["1-3.5"], note: "جدول Verb|Noun تمرین 1-3.5 — عین رندر PDF pdf7" },
    ],
    itemKinds: {
      "1-3.1": "word-list",
      "1-3.2": "dialogue-gap-fill",
      "1-3.3": "match",
      "1-3.4": "slash-choice",
      "1-3.5": "table",
      "1-3.6": "slash-choice",
    },
    itemOptions: { "1-3.6": null },
    matchStructure: { "1-3.3": { leftCount: 4, note: "ستون چپ: فعل‌های شماره‌دار 1..4 — ستون راست: ۸ اسم بی‌شماره — عین رندر PDF pdf7" } },
  },
  upp: {
    page: 9,
    kind: "test",
    numberLabel: "1",
    boxes: [
      { index: 0, kind: "note", bindTo: ["1.1"], note: "باکس یادداشت بین 1.1 و 1.2 («The aim of this book...») — بانک واژه نیست — عین رندر PDF pdf9" },
      { index: 1, kind: "note", bindTo: ["1.4"], note: "باکس یادداشت درون آیتم‌های تمرین 1.4 (میان آیتم 6 و 7) («English has a very large vocabulary...») — عین رندر PDF pdf9 — کپچر A1 آیتم‌ها را یکسره فهرست کرده و این باکس در boxesAndLists ثبت است" },
    ],
    pictures: [],
    itemKinds: { "1.1": "find-in-text", "1.2": "word-list", "1.3": "word-list", "1.4": "open-question" },
  },
};

// ── دسته‌بندی مکانیکی unclassified (قوانین regex اعلان‌شده) ───────────────────
function classifyUnclassified(raw, ctx) {
  const t = raw.trim();
  let m;
  if ((m = t.match(/^Total (\d+)$/i))) { ctx.score.total = Number(m[1]); return "score.total"; }
  if ((m = t.match(/^Target (.+)$/i))) { ctx.score.target = m[1]; return "score.target"; }
  if ((m = t.match(/^Your score\s*\/\s*(\d+)$/i))) { ctx.score.scoredTotal = Number(m[1]); return "score.scoredTotal"; }
  if (t === "TEST" || t === "TESTS") { ctx.banner = t; return "banner"; }
  if ((m = t.match(/^➔\s*Unit (\d+)$/))) { ctx.unitCrossref = Number(m[1]); return "unit-crossref"; }
  if ((m = t.match(/^This first page tests vocabulary from Units (\d+)[–-](\d+)/i))) {
    ctx.unitsRef = `${m[1]}–${m[2]}`; return "units-ref";
  }
  if (/^Test (Your|your) English Vocabulary in Use/.test(t)) { ctx.footerBand = t; return "footer-band"; }
  return null;
}

function parseItem(raw, exId, curated) {
  let text = String(raw);
  let n = null;
  let kindOverride = null;
  const m = text.match(/^(Example|example):\s*(.+)$/s);
  if (m) { n = "E"; text = m[2]; kindOverride = "example"; }
  else {
    const mn = text.match(/^(\d+)\s+(.+)$/s);
    if (mn) { n = mn[1]; text = mn[2]; }
  }
  const gaps = (text.match(/\.{3,}/g) || []).length;
  const item = { n, text: String(raw), kind: kindOverride || curated?.itemKinds?.[exId] || "plain", gaps };
  if (curated?.itemOptions?.[exId]) item.options = curated.itemOptions[exId];
  return item;
}

function parseMarks(marks) {
  const m = String(marks || "").match(/(\d+)\s*marks?/);
  return m ? Number(m[1]) : null;
}

function parseSample(book) {
  const c = CURATED[book];
  const page = c.page;
  const capFile = `docs/qa/tyv-capture-${book}/a1/page-${pad3(page)}.json`;
  const cap = JSON.parse(readFileSync(capFile, "utf8"));
  const t = cap.transcription;
  const prov = cap.provenance;

  const ctx = { score: {}, banner: null, unitCrossref: null, unitsRef: null, footerBand: null, reclassifications: [] };

  // ── مکانیکی: دسته‌بندی unclassified ──
  const unclassified = (t.unclassified || []).map((raw) => {
    const classifiedTo = classifyUnclassified(raw, ctx);
    return { raw, classifiedTo };
  });

  // ── مکانیکی: جابه‌جایی نوار امتیازِ کپچرشده در boxesAndLists (عین مورد pri p7) ──
  let boxes = (t.boxesAndLists || []).map((text, i) => ({ text, i }));
  const keptBoxes = [];
  for (const b of boxes) {
    if (/Your score/i.test(b.text)) {
      const m = b.text.match(/(\d+)/);
      if (m) { ctx.score.scoredTotal = Number(m[1]); }
      ctx.reclassifications.push({ from: "boxesAndLists", index: b.i, text: b.text, to: "score.scoredTotal", rule: "regex «Your score /N» — مکانیکی" });
    } else {
      keptBoxes.push(b);
    }
  }

  // ── باکس/تصویر: استخراج مکانیکی + اتصال CURATED اعلان‌شده ──
  const curatedBoxes = c.boxes
    .map((cb) => {
      const src = keptBoxes.find((b) => b.i === cb.index);
      if (!src) return { ...cb, missing: true, text: null };
      return {
        id: `${book}-p${page}-b${cb.index + 1}`,
        kind: cb.kind,
        text: src.text,
        bindTo: cb.bindTo,
        curated: true,
        note: cb.note,
      };
    })
    .filter((b) => !b.missing);
  const curatedPictures = (c.pictures || []).map((cp) => {
    const src = (t.pictures || [])[cp.index];
    return {
      id: `${book}-p${page}-pic${cp.index + 1}`,
      role: cp.role,
      description: src,
      bindTo: cp.bindTo,
      curated: true,
      note: cp.note,
    };
  });

  // ── تمرین‌ها و آیتم‌ها — متن verbatim + مشتقات مکانیکی ──
  const exercises = (t.exercises || []).map((e) => {
    const items = (e.items || []).map((it) => parseItem(it, e.id, c));
    let match = null;
    if (c.matchStructure?.[e.id]) match = c.matchStructure[e.id];
    const boxesRefs = curatedBoxes.filter((b) => b.bindTo.includes(e.id)).map((b) => b.id);
    const picRefs = curatedPictures.filter((p) => p.bindTo.includes(e.id)).map((p) => p.id);
    return {
      printedId: e.id,
      marks: e.marks,
      marksValue: parseMarks(e.marks),
      instruction: e.instruction,
      items,
      boxes: boxesRefs,
      pictures: picRefs,
      ...(match ? { match } : {}),
    };
  });

  // ── قرارداد فوتر + انحراف (فقط ثبت — رأی ② مالک در انتظار — اعمال ممنوع) ──
  const fc = FOOTER_CONTRACT[book];
  const footer = t.footer ?? null;
  const footerExpected = page + fc.offset;
  let footerDeviation = null;
  if (footer !== null && footer !== footerExpected) {
    footerDeviation = {
      expectedByContract: footerExpected,
      actualCaptured: footer,
      policy: "فقط ثبت — صفر تصحیح — تصحیح صفحات افتتاحیهٔ PRI منوط به رأی ② مالک (گزارش G1 §D-۲ — در انتظار)",
      source: "census G1-S43 — قرارداد مکشوف ملاک حاکم",
    };
  }

  // ── ناممکن‌سازی [؟] — سیاست رأی ④ ──
  const rawJson = JSON.stringify(t);
  const uncertaintyCount = (rawJson.match(/؟/g) || []).length;

  // ── رندر نمایشی ──
  const RENDER_FILES = {
    biz: "docs/qa/tyv-a2-sample-render/biz-test1-04.png",
    elem: "docs/qa/tyv-a2-sample-render/elem-test1-08.png",
    pri: "docs/qa/tyv-a2-sample-render/pri-tests1-3-007.png",
    upp: "docs/qa/tyv-a2-sample-render/upp-test1-009.png",
  };
  const renderFile = RENDER_FILES[book];
  const renderBuf = readFileSync(renderFile);
  const renderSha = sha256(renderBuf);

  const marksSum = exercises.reduce((a, e) => a + (e.marksValue || 0), 0);
  // بازرسی حسابی: «Total چاپی» یا «Your score /N» چاپی — هرکدام که موجود است ملاک تطابق جمع نمرات
  const marksBaseline = ctx.score.total ?? ctx.score.scoredTotal ?? null;
  const marksBaselineSource = ctx.score.total != null ? "printed «Total N»" : ctx.score.scoredTotal != null ? "printed «Your score /N»" : null;

  const sample = {
    meta: {
      contractVersion: "tyv-a2-v1",
      phase: "A2-S46 — نمونهٔ پارس ساختاری یک تست per book (عین دفتر گام‌های کوچک 02 §۳)",
      book: `tyv-${book}`,
      ownerCommand: OWNER_COMMAND,
      ownerCommandTrace: OWNER_COMMAND_TRACE,
      date: DATE,
      script: "scripts/tyv-a2-sample-parse.mjs (tracked)",
      reproduce: `bun scripts/tyv-a2-sample-parse.mjs ${book}`,
      captureSource: {
        file: capFile,
        pdfPage: page,
        renderSha256_DPI300_A1: prov.renderSha256,
        dpi: prov.dpi,
        model: prov.model,
        promptVersion: prov.promptVersion,
      },
      viewRender: {
        file: renderFile,
        dpi: 110,
        sha256: renderSha,
        purpose: "نمایش کنارِ نمونهٔ پارس برای مالک (پذیرش A2-S46) — رندر نمایشی جدید است و جایگزین پروونانس A1 نیست",
      },
      designDoc: "docs/qa/tyv-a2-s46-mapping-runtime-contract-2026-12-01.md",
    },
    identity: {
      kind: c.kind,
      numberLabel: c.numberLabel,
      title: t.testTitle || null,
      banner: ctx.banner,
      unitsRef: ctx.unitsRef,
      unitCrossref: ctx.unitCrossref,
      footerBand: ctx.footerBand,
    },
    pages: [
      {
        pdfPage: page,
        footer,
        footerContract: fc.label,
        footerExpected,
        footerDeviation,
        captureFile: capFile,
        status: cap.status,
      },
    ],
    score: {
      total: ctx.score.total ?? null,
      target: ctx.score.target ?? null,
      scoredTotal: ctx.score.scoredTotal ?? null,
      marksArithmetic: {
        sumOfExerciseMarks: marksSum,
        baseline: marksBaseline,
        baselineSource: marksBaselineSource,
        pass: marksBaseline != null ? marksSum === marksBaseline : null,
      },
    },
    exercises,
    boxes: curatedBoxes,
    pictures: curatedPictures,
    unclassified,
    reclassifications: ctx.reclassifications,
    roadmapDeviations: [],
    uncertainty: {
      policy: "برچسب بازبینی حفظ می‌شود — رأی ④ مالک (NBA پسا-۱۶۰مین) در انتظار — صفر ادغام خاموش",
      foundInSample: uncertaintyCount,
    },
    pendingVotes: {
      "① G1 کلی": "پذیرش A1 + مجوز آغاز A2 — با فرمان مالک trace 1a23278108f3ecb1 اعطا شد",
      "② تصحیح فوتر PRI §D-۲": "در انتظار — در این نمونه اعمال نشد (فقط ثبت انحراف)",
      "③ upp p125 footer-absent-on-scan": "در انتظار — خارج از این نمونه",
      "④ سرنوشت [؟]×۸۰": "در انتظار — سیاست فعلی: حفظ برچسب",
      "⑤ دوگذر pass-1 کانونی": "در انتظار",
    },
  };

  if (book === "pri") {
    sample.roadmapDeviations.push({
      ref: "مادر 01 §۵ بند ۸ — «صفحات Tests 1–3 تک‌صفحه‌ای TYV-PRI — banner «Tests 1–3» در A2 باید به سه تست تجزیه شود»",
      printedReality:
        "صفحهٔ چاپی یک واحد مرکب است: بنر «TESTS 1–3» + عنوان بخش + تمرین‌ها با شناسهٔ چاپی 1–3.1..1–3.6 (یک فضای شماره‌گذاری واحد، جمعاً ۳۰ نمره با یک نوار امتیاز «Your score /30») — کلید چاپی نیز همین قالب ترکیبی را دارد (pri p106: ids «1–3.1»..«1–3.6» در یک بلوک واحد پیش از Test 4) — هیچ هدر چاپی «Test 1/2/3» یا مرز چاپی برای تفکیک سه تست وجود ندارد",
      action:
        "پارس canonical = واحد مرکب (kind: test-group) — تجزیهٔ سه‌تایی بدون شواهد چاپی = القای ساختار (خلاف اصل صفر ساختارِ ساخته‌شده) — این انحراف برآورد نقشه‌راه از واقعیت چاپی است و برای رأی مالک در G2 ثبت می‌شود؛ مالک می‌تواند در G2 تجزیهٔ سه‌تایی با قاعدهٔ تعیین مرز را فرمان دهد",
      evidence: [
        "docs/qa/tyv-a2-sample-render/pri-tests1-3-007.png (رندر pdf7)",
        "docs/qa/tyv-capture-pri/a1/page-106.json (ids کلید «1–3.1»..«1–3.6»)",
        "docs/qa/tyv-capture-pri/a1/page-007.json (ids تمرین «1-3.1»..«1-3.6»)",
      ],
    });
  }

  writeFileSync(`docs/qa/tyv-a2-sample-${book}-${DATE}.json`, JSON.stringify(sample, null, 1) + "\n");
  return {
    book: `tyv-${book}`,
    page,
    identity: sample.identity,
    exercises: exercises.length,
    items: exercises.reduce((a, e) => a + e.items.length, 0),
    boxes: curatedBoxes.length,
    pictures: curatedPictures.length,
    unclassified: unclassified.length,
    score: sample.score,
    footerDeviation: footerDeviation ? { expected: footerExpected, actual: footer } : null,
    uncertaintyFound: uncertaintyCount,
    renderSha256_110: renderSha,
    reclassifications: ctx.reclassifications.length,
  };
}

// ── اجرای هر ۴ نمونه + proof ──
const results = {};
for (const book of ["biz", "elem", "pri", "upp"]) results[book] = parseSample(book);

const proof = {
  meta: {
    phase: "A2-S46",
    date: DATE,
    ownerCommandTrace: OWNER_COMMAND_TRACE,
    script: "scripts/tyv-a2-sample-parse.mjs",
    acceptence: "نمونه کنار رندر PDF برای مالک — رندرها: docs/qa/tyv-a2-sample-render/",
    captureReadonly: "صفر نوشتن در docs/qa/tyv-capture-* (فقط‌خواندنی عین census)",
  },
  samples: results,
  checks: {
    marksArithmeticAllPass: Object.values(results).every((r) => r.score.marksArithmetic.pass === true),
    uncertaintyAllZero: Object.values(results).every((r) => r.uncertaintyFound === 0),
    footerDeviationsRegisteredNotCorrected: Object.values(results).filter((r) => r.footerDeviation).map((r) => r.book),
  },
};
writeFileSync(`docs/qa/tyv-a2-sample-parse-proof-${DATE}.json`, JSON.stringify(proof, null, 1) + "\n");
console.log("DONE A2-S46 samples:", JSON.stringify(proof.checks));
