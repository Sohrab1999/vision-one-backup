// TYV A2-S47..S50 — پارس کامل هر کتاب به قرارداد runtime tyv-a2-v1 — یک پرامپت per book
// ─────────────────────────────────────────────────────────────────────────────────────────
// مأموریت: عین دفتر گام‌های کوچک 02 §۳ ردیف A2-S47..S50 — «پارس کامل هر کتاب (biz/elem/pri/upp)»
//          پذیرش: خروجی docs/qa/tyv-a2-parse-<book>-<date>.json + آمار تقاطع با census
// فرمان مالک: «گام بعدی مجاز: A2-S47..S50 (پارس کامل هر کتاب — یک پرامپت per book) و پس از آن گیت G2
//          (نمونهٔ پارس‌شده + رندر مقایسه‌ای). رأی‌های ②③④⑤ گزارش G1 معلق ماندند (فقط ثبت — هیچ‌کدام
//          اعمال نشد).» — trace 1a23737c18bb3b65 — channel zai-web — ۱۴۰۵/۹/۱۱ (۲۰۲۶-۱۲-۰۲)
//
// ورودی: docs/qa/tyv-capture-<book>/a1/page-NNN.json (لایهٔ A1 — فقط‌خواندنی — صفر دست‌کاری کپچر)
// خروجی: docs/qa/tyv-a2-parse-<book>-2026-12-02.json + docs/qa/tyv-a2-parse-proof-2026-12-02.json
//
// اصول حاکم (عین سند طرح A2-S46 §A..§L — docs/qa/tyv-a2-s46-mapping-runtime-contract-2026-12-01.md):
//  1. متن و شماره‌های چاپی verbatim — صفر ادغام خاموش — صفر ساختارِ ساخته‌شده (عین اصل O3=S2 در سطح ساختار).
//  2. قرارداد فوتر مکشوف census ملاک حاکم: BIZ pdf+3 · ELEM pdf−1 · PRI pdf−2 · UPP pdf−3 — انحراف فقط ثبت
//     (رأی ② مالک در انتظار — اعمال تصحیح ممنوع).
//  3. [؟]×۸۰ فقط برچسب بازبینی (رأی ④ در انتظار) — حفظ برچسب، صفر ادغام.
//  4. اتصال باکس/تصویر به تمرین فقط از جدول CURATED اعلان‌شدهٔ S46 (§E) — بقیهٔ باکس/تصویرها با
//     curated:false / bindTo:null / pendingCuration:true ثبت می‌شوند (صفر حدس خاموش).
//  5. رأی‌های G1 ②③④⑤ و رأی‌های G2 ①..④ مالک در ownerVotesApplied هر خروجی منعکس می‌شود (ثبت‌شده با trace — اعمال‌شده طبق §G سند بستهٔ G2).
//
// قواعد قطعه‌بندی مکانیکی واحدها (اعلان‌شده — بازتولیدپذیر):
//  R1. پیش‌مقدمه = صفحات ۱..(اولین صفحهٔ دارای تمرین)−۱ — body = از اولین صفحهٔ دارای تمرین تا keyStart−۱.
//  R2. keyStart مکانیکی: نخستین صفحه با testTitle == "Answer key" (biz/elem/pri) یا نخستین توکن دقیق
//      "Key" در unclassified (upp) — keyEnd = صفحهٔ پیش از نخستین عنوان پس‌مقدمه ("Personal diary" /
//      "Phonetic symbols" / "Phonemic symbols")؛ اگر نبود تا آخر کتاب — بازه‌ها با ثابت‌های اعلان‌شده assert می‌شوند.
//  R3. هر صفحهٔ دارای هدر (testNumber یا testTitle غیرتهی) آغازگر یا ادامه‌دهندهٔ واحد است:
//      ادامه ⇐ (tn == rawTestNumber واحد جاری) یا (tt هم‌ارز یا زیررشتهٔ یکی از عناوین خام واحد جاری —
//      سرنویس اجرایی چندصفحه‌ای) — در غیر این‌صورت واحد جدید.
//  R4. صفحهٔ بی‌هدر با تمرین ⇒ ادامهٔ واحد جاری؛ صفحهٔ بی‌هدر بی‌تمرین در body ⇒ unattached (فهرست‌شده، صفر ادغام).
//  R5. قاعدهٔ ادامهٔ توالی Summary (مورد biz p23 — tn نویزی «10» با tt تهی): اگر واحد جاری summary-test باشد و
//      همهٔ شناسه‌های چاپی صفحه اعداد صحیح و ادامهٔ دقیق توالی شناسه‌های واحد باشند (آخرین+۱) ⇒ ادامه با
//      segmentationNote (شواهد: توکن "This is the end of Summary Test N" در همان صفحه) — صفر ادغام خاموش.
//  R6. نوع واحد مکانیکی: عنوان دارای "Summary Test N" ⇒ summary-test · rawTestNumber بازه‌ای (مثل "1-3")
//      ⇒ test-group · در غیر این‌صورت test — numberLabel: test/test-group = rawTestNumber عین خام (صفر
//      نرمال‌سازی نویسه — خط تیرهٔ کپچر «1-3» حفظ می‌شود) · summary-test = استخراج مکانیکی regex از عنوان خام.
//
// الحاقات مکانیکی اعلان‌شدهٔ این گام (عین سیاست «قاعدهٔ اعلان‌شده» — نه حدس خاموش — قابل رأی G2):
//  A1. scorePair: توکن دقیق «Your score» بلافاصله پیش از توکن «/N» در unclassified همان صفحه ⇒
//      score.scoredTotal=N (بازسازی خط دو-تکه‌ای ناشی از رونویسی VLM — هر دو توکن با classifiedTo ثبت‌اند).
//  A2. kind پیش‌فرض آیتم بدون کوریشن = "plain" (عین نمونهٔ مصوب S46 — تعهد کوریشن بعدی با مالک).
//
// بازتولید از Clone صرف (کپچرها tracked؛ نیازی به PDF نیست):
//   bun scripts/tyv-a2-parse.mjs          # هر ۴ کتاب + proof
//   bun scripts/tyv-a2-parse.mjs biz      # تک‌کتاب
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const DATE = "2026-12-02";
const OWNER_COMMAND_TRACE = "1a23737c18bb3b65";
const OWNER_COMMAND =
  "«گام بعدی مجاز: A2-S47..S50 (پارس کامل هر کتاب — یک پرامپت per book) و پس از آن گیت G2 (نمونهٔ پارس‌شده + رندر مقایسه‌ای). رأی‌های ②③④⑤ گزارش G1 معلق ماندند (فقط ثبت — هیچ‌کدام اعمال نشد)… گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری کامل]» — trace 1a23737c18bb3b65";
const CENSUS_FILE = "docs/qa/tyv-a1-census-2026-12-01.json";
const DESIGN_DOC = "docs/qa/tyv-a2-s46-mapping-runtime-contract-2026-12-01.md";

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const pad3 = (n) => String(n).padStart(3, "0");

const BOOKS = [
  {
    key: "biz", id: "tyv-biz", dir: "docs/qa/tyv-capture-biz/a1", pages: 98, footerOffset: +3, footerLabel: "pdf+3",
    keyStart: 86, keyRange: [86, 98], firstUnit: 4, expectedUnits: 70, expectedUnitTests: 66, expectedSummary: 4, expectedGroups: 0,
  },
  {
    key: "elem", id: "tyv-elem", dir: "docs/qa/tyv-capture-elem/a1", pages: 96, footerOffset: -1, footerLabel: "pdf−1",
    keyStart: 68, keyRange: [68, 93], firstUnit: 8, expectedUnits: 60, expectedUnitTests: 60, expectedSummary: 0, expectedGroups: 0,
  },
  {
    key: "pri", id: "tyv-pri", dir: "docs/qa/tyv-capture-pri/a1", pages: 142, footerOffset: -2, footerLabel: "pdf−2",
    keyStart: 106, keyRange: [106, 139], firstUnit: 7, expectedUnits: 98, expectedUnitTests: 97, expectedSummary: 0, expectedGroups: 1,
  },
  {
    key: "upp", id: "tyv-upp", dir: "docs/qa/tyv-capture-upp/a1", pages: 153, footerOffset: -3, footerLabel: "pdf−3",
    keyStart: 103, keyRange: [103, 151], firstUnit: 9, expectedUnits: 90, expectedUnitTests: 90, expectedSummary: 0, expectedGroups: 0,
  },
];

const BACK_TITLES = ["Personal diary", "Phonetic symbols", "Phonemic symbols"];

// ── جدول CURATED اتصال باکس/تصویر و نوع آیتم — عین سند طرح S46 §E (بدون تغییر) ──
const CURATED = {
  biz: { page: 4, exIds: ["1.1", "1.2", "1.3", "1.4"], boxes: [{ pageIndex: 4, index: 0, kind: "word-bank", bindTo: ["1.1"], note: "باکس سمت‌راست تمرین 1.1 (deal/responsible/work/job/manage/under/of/responsibility) — عین رندر PDF pdf4 (S46 §E)" }, { pageIndex: 4, index: 1, kind: "word-bank", bindTo: ["1.3"], note: "باکس درون‌خطی زیر دستور تمرین 1.3 (at for in of off on get to) — عین رندر PDF pdf4 (S46 §E)" }], pictures: [{ pageIndex: 4, index: 0, role: "table", bindTo: ["1.2"], note: "جدول تیک FT/PT/P/T تمرین 1.2 — عین رندر PDF pdf4 (S46 §E)" }], itemKinds: { "1.1": "gap-fill", "1.2": "tick-table", "1.3": "gap-fill", "1.4": "gap-fill" }, itemOptions: { "1.2": ["FT", "PT", "P", "T"] }, matchStructure: {} },
  elem: { page: 8, exIds: ["1.1", "1.2", "1.3"], boxes: [], pictures: [{ pageIndex: 8, index: 0, role: "crossword-grid", bindTo: ["1.2"], note: "شبکهٔ صلیب‌واژه تمرین 1.2 با خانه‌های شماره‌دار 1..10 — عین رندر PDF pdf8 — سرنوشت رندر گرافیک در وب‌اپ = رأی G3 (S46 §E)" }], itemKinds: { "1.1": "gap-fill", "1.2": "crossword-clues", "1.3": "yes-no" }, itemOptions: { "1.3": ["YES", "NO"] }, matchStructure: {} },
  pri: { page: 7, exIds: ["1-3.1", "1-3.2", "1-3.3", "1-3.4", "1-3.5", "1-3.6"], boxes: [], pictures: [{ pageIndex: 7, index: 0, role: "table", bindTo: ["1-3.5"], note: "جدول Verb|Noun تمرین 1-3.5 — عین رندر PDF pdf7 (S46 §E)" }], itemKinds: { "1-3.1": "word-list", "1-3.2": "dialogue-gap-fill", "1-3.3": "match", "1-3.4": "slash-choice", "1-3.5": "table", "1-3.6": "slash-choice" }, itemOptions: { "1-3.6": null }, matchStructure: { "1-3.3": { leftCount: 4, note: "ستون چپ: فعل‌های شماره‌دار 1..4 — ستون راست: ۸ اسم بی‌شماره — عین رندر PDF pdf7 (S46 §E)" } } },
  upp: { page: 9, exIds: ["1.1", "1.2", "1.3", "1.4"], boxes: [{ pageIndex: 9, index: 0, kind: "note", bindTo: ["1.1"], note: "باکس یادداشت بین 1.1 و 1.2 («The aim of this book...») — بانک واژه نیست — عین رندر PDF pdf9 (S46 §E)" }, { pageIndex: 9, index: 1, kind: "note", bindTo: ["1.4"], note: "باکس یادداشت درون آیتم‌های تمرین 1.4 (میان آیتم 6 و 7) («English has a very large vocabulary...») — عین رندر PDF pdf9 (S46 §E)" }], pictures: [], itemKinds: { "1.1": "find-in-text", "1.2": "word-list", "1.3": "word-list", "1.4": "open-question" }, itemOptions: {}, matchStructure: {} },
};

// ── دسته‌بندی مکانیکی unclassified (قوانین §D سند طرح + الحاق A1 scorePair) ──
function classifyUnclassified(raw, ctx) {
  const t = String(raw).trim();
  let m;
  if ((m = t.match(/^Total (\d+)$/i))) { ctx.score.total = Number(m[1]); ctx.score.totalSources.push({ page: ctx.page, raw }); return "score.total"; }
  if ((m = t.match(/^Target (.+)$/i))) { if (ctx.score.target == null) ctx.score.target = m[1]; return "score.target"; }
  if ((m = t.match(/^Your score\s*\/\s*(\d+)$/i))) { ctx.score.scoredTotal = Number(m[1]); ctx.score.scoredTotalSources.push({ page: ctx.page, raw }); return "score.scoredTotal"; }
  if (t === "TEST" || t === "TESTS") { if (ctx.banner == null) ctx.banner = t; return "banner"; }
  if ((m = t.match(/^➔\s*Unit (\d+)$/))) { if (ctx.unitCrossref == null) ctx.unitCrossref = Number(m[1]); return "unit-crossref"; }
  if ((m = t.match(/^This first page tests vocabulary from Units (\d+)[–-](\d+)/i))) {
    if (ctx.unitsRef == null) ctx.unitsRef = `${m[1]}–${m[2]}`; return "units-ref";
  }
  if (/^Test (Your|your) English Vocabulary in Use/.test(t)) { return "footer-band"; }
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
  const opt = curated?.itemOptions?.[exId];
  if (opt) item.options = opt;
  return item;
}

function parseMarks(marks) {
  const m = String(marks || "").match(/(\d+)\s*marks?/);
  return m ? Number(m[1]) : null;
}

const isSummaryTitle = (tt) => /Summary Test \d+/.test(String(tt || ""));
const isRangeTn = (tn) => /^\d+\s*[–-]\s*\d+$/.test(String(tn || ""));

function summarizeNumberLabel(titles) {
  for (const t of titles) {
    const m = String(t).match(/(Summary Test \d+)(?!.*Summary Test \d+)/);
    if (m) return m[1];
  }
  return null;
}

function loadBook(cfg) {
  const files = readdirSync(cfg.dir).filter((f) => /^page-\d+\.json$/.test(f)).sort();
  const pages = new Map();
  for (const f of files) {
    const p = parseInt(f.match(/^page-(\d+)\.json$/)[1], 10);
    const j = JSON.parse(readFileSync(`${cfg.dir}/${f}`, "utf8"));
    pages.set(p, j);
  }
  const missing = [];
  for (let p = 1; p <= cfg.pages; p++) if (!pages.has(p)) missing.push(p);
  if (missing.length) throw new Error(`${cfg.key}: missing pages ${missing.join(",")}`);
  return pages;
}

function pageFooterRec(cfg, p, t) {
  const footer = t.footer ?? null;
  const expected = p + cfg.footerOffset;
  let deviation = null;
  if (footer !== null && footer !== expected) {
    deviation = {
      expectedByContract: expected,
      actualCaptured: footer,
      policy: "فقط ثبت — صفر تصحیح — اعمال منوط به رأی ② مالک (گزارش G1 §D-۲ — در انتظار)",
      source: "census G1-S43 — قرارداد مکشوف ملاک حاکم",
    };
  }
  return { footer, footerContract: cfg.footerLabel, footerExpected: expected, footerDeviation: deviation };
}

function pageCounts(t) {
  return {
    exercises: (t.exercises ?? []).length,
    items: (t.exercises ?? []).reduce((a, e) => a + (e.items?.length ?? 0), 0),
    boxesAndLists: (t.boxesAndLists ?? []).length,
    pictures: (t.pictures ?? []).length,
    unclassified: (t.unclassified ?? []).length,
  };
}

function pageFlags(t) {
  const raw = JSON.stringify(t);
  return { "؟": (raw.match(/\[\?\]/g) ?? []).length, "N/A": (raw.match(/\[N\/A\]/g) ?? []).length };
}

// ── قطعه‌بندی واحدهای body (قواعد R3..R5) ──
function segmentUnits(cfg, pages, cap) {
  const units = [];
  const unattached = [];
  const segmentationNotes = [];
  let cur = null;

  const lastIntegerId = (u) => {
    let mx = null;
    for (const e of u._exercisesRaw) {
      const id = String(e.id ?? "");
      if (/^\d+$/.test(id)) { const v = Number(id); if (mx == null || v > mx) mx = v; }
    }
    return mx;
  };

  for (let p = cfg.firstUnit; p <= cfg.keyStart - 1; p++) {
    const capP = pages.get(p);
    const t = capP.transcription ?? {};
    const tn = t.testNumber ?? null;
    const tt = t.testTitle ?? null;
    const ex = t.exercises ?? [];
    const hasHeader = tn != null || tt != null;

    if (!hasHeader) {
      if (ex.length > 0 && cur) { cur.pages.push(p); cur.headerVariants.push({ pdfPage: p, testNumber: null, testTitle: null }); cur._exercisesRaw.push(...ex); }
      else unattached.push(p);
      continue;
    }

    let action = "new";
    if (cur) {
      const tnMatch = tn != null && String(tn) === String(cur.rawTestNumber);
      const ttMatch = tt != null && cur.titles.some((x) => String(x) === String(tt) || String(x).includes(String(tt)) || String(tt).includes(String(x)));
      if (tnMatch || ttMatch) action = "cont";
      else if (cur.kind === "summary-test" && tn != null && tt == null) {
        const ids = ex.map((e) => String(e.id ?? ""));
        const li = lastIntegerId(cur);
        if (ids.length > 0 && ids.every((x) => /^\d+$/.test(x)) && li != null && Number(ids[0]) === li + 1) {
          action = "cont";
          segmentationNotes.push({
            rule: "R5 — summary-sequence-continuation",
            pdfPage: p,
            rawTestNumberCaptured: tn,
            evidence: {
              capturedExerciseIds: ids,
              expectedNextAfter: li,
              endMarkerTokens: (t.unclassified ?? []).filter((u) => /This is the end of Summary Test/i.test(String(u))),
            },
            policy: "ادامهٔ واحد جاری — مقدار خام tn نویزی حفظ شده و به‌عنوان هدر واحد ثبت نمی‌شود — صفر ادغام خاموش",
          });
        }
      }
    }

    if (action === "cont") {
      cur.pages.push(p);
      if (tn != null || tt != null) cur.headerVariants.push({ pdfPage: p, testNumber: tn, testTitle: tt });
      cur._exercisesRaw.push(...ex);
    } else {
      const kind = isSummaryTitle(tt) ? "summary-test" : isRangeTn(tn) ? "test-group" : "test";
      cur = {
        _order: units.length + 1,
        kind,
        rawTestNumber: tn,
        titles: tt != null ? [tt] : [],
        pages: [p],
        headerVariants: [{ pdfPage: p, testNumber: tn, testTitle: tt }],
        _exercisesRaw: [...ex],
      };
      units.push(cur);
    }
  }
  return { units, unattached, segmentationNotes };
}

function buildUnit(cfg, u, cap, pages) {
  const curated = cap;
  const ctx = {
    score: { total: null, target: null, scoredTotal: null, totalSources: [], scoredTotalSources: [] },
    banner: null, unitCrossref: null, unitsRef: null,
  };
  const reclassifications = [];
  const pageRecs = [];

  for (const p of u.pages) {
    const capP = pages.get(p);
    const t = capP.transcription ?? {};
    ctx.page = p;
    const uncList = (t.unclassified ?? []).map((raw, i) => {
      let classifiedTo = classifyUnclassified(raw, ctx);
      // A1 — scorePair: توکن «Your score» + توکن «/N» مجاور در همان صفحه
      if (classifiedTo == null) {
        const nxt = String((t.unclassified ?? [])[i + 1] ?? "").trim();
        if (/^Your score$/i.test(String(raw).trim()) && /^\/\s*(\d+)$/.test(nxt)) {
          ctx.score.scoredTotal = Number(nxt.match(/^\/\s*(\d+)$/)[1]);
          ctx.score.scoredTotalSources.push({ page: p, raw: `${raw} + ${nxt}` });
          classifiedTo = "score.scoredTotal (scorePair)";
        }
      }
      return { raw, classifiedTo };
    });

    // نوار امتیاز کپچرشده در boxesAndLists — قاعدهٔ §D ردیف ۱۱ (جابه‌جایی مکانیکی به score)
    (t.boxesAndLists ?? []).forEach((text, i) => {
      if (/Your score/i.test(String(text))) {
        const m = String(text).match(/(\d+)/);
        if (m) { ctx.score.scoredTotal = Number(m[1]); ctx.score.scoredTotalSources.push({ page: p, raw: String(text), from: "boxesAndLists" }); }
        reclassifications.push({ from: "boxesAndLists", pageIndex: p, index: i, text, to: "score.scoredTotal", rule: "regex «Your score /N» در باکس — مکانیکی (§D ردیف ۱۱)" });
      }
    });

    const fr = pageFooterRec(cfg, p, t);
    pageRecs.push({
      pdfPage: p,
      ...fr,
      captureFile: `${cfg.dir}/page-${pad3(p)}.json`,
      status: capP.status,
      renderSha256_DPI300_A1: capP.provenance?.renderSha256 ?? null,
      flags: pageFlags(t),
      unclassified: uncList,
    });
  }

  // ── باکس‌ها و تصویرها — همهٔ موارد کپچرشده + کوریشن فقط از جدول S46 ──
  const reclassifiedBoxKeys = new Set(reclassifications.filter((r) => r.from === "boxesAndLists").map((r) => `${r.pageIndex}:${r.index}`));
  const boxes = [];
  const pictures = [];
  for (const p of u.pages) {
    const t = pages.get(p).transcription ?? {};
    (t.boxesAndLists ?? []).forEach((text, i) => {
      const c = (curated.boxes ?? []).find((b) => b.pageIndex === p && b.index === i);
      const isScoreBar = reclassifiedBoxKeys.has(`${p}:${i}`);
      if (c) {
        boxes.push({ id: `${cfg.key}-p${p}-b${i + 1}`, pageIndex: p, index: i, text, kind: c.kind, bindTo: c.bindTo, curated: true, pendingCuration: false, scoreBarReclassified: isScoreBar || undefined, note: c.note });
      } else {
        boxes.push({ id: `${cfg.key}-p${p}-b${i + 1}`, pageIndex: p, index: i, text, kind: null, bindTo: null, curated: false, pendingCuration: true, scoreBarReclassified: isScoreBar || undefined, note: isScoreBar ? "نوار امتیاز — مکانیکی به score.scoredTotal جابه‌جا شد (§D ردیف ۱۱) — ثبت هم‌زمان برای پاریتهٔ صفرتلفاتی" : "بدون اتصال اعلان‌شده — سیاست صفر حدس خاموش (کوریشن بعدی با مالک)" });
      }
    });
    (t.pictures ?? []).forEach((desc, i) => {
      const c = (curated.pictures ?? []).find((x) => x.pageIndex === p && x.index === i);
      if (c) {
        pictures.push({ id: `${cfg.key}-p${p}-pic${i + 1}`, pageIndex: p, index: i, description: desc, role: c.role, bindTo: c.bindTo, curated: true, pendingCuration: false, note: c.note });
      } else {
        pictures.push({ id: `${cfg.key}-p${p}-pic${i + 1}`, pageIndex: p, index: i, description: desc, role: null, bindTo: null, curated: false, pendingCuration: true, note: "بدون اتصال اعلان‌شده — سیاست صفر حدس خاموش (کوریشن بعدی با مالک)" });
      }
    });
  }

  // ── تمرین‌ها و آیتم‌ها — verbatim + مشتقات مکانیکی ──
  const exercises = u._exercisesRaw.map((e) => {
    const exId = String(e.id ?? "");
    const items = (e.items ?? []).map((it) => parseItem(it, exId, curated));
    const boxRefs = boxes.filter((b) => (b.bindTo ?? []).includes(exId)).map((b) => b.id);
    const picRefs = pictures.filter((x) => (x.bindTo ?? []).includes(exId)).map((x) => x.id);
    const out = {
      printedId: e.id,
      marks: e.marks ?? null,
      marksValue: parseMarks(e.marks),
      instruction: e.instruction ?? null,
      items,
      boxes: boxRefs,
      pictures: picRefs,
    };
    const ms = curated.matchStructure?.[exId];
    if (ms) out.match = ms;
    return out;
  });

  const marksSum = exercises.reduce((a, e) => a + (e.marksValue ?? 0), 0);
  const baseline = ctx.score.total ?? ctx.score.scoredTotal ?? null;
  const baselineSource =
    ctx.score.total != null ? "printed «Total N»"
    : ctx.score.scoredTotal != null ? "printed «Your score /N»"
    : null;

  const numberLabel =
    u.kind === "summary-test" ? summarizeNumberLabel(u.titles)
    : u.rawTestNumber != null ? String(u.rawTestNumber)
    : null;

  return {
    unitId: `${cfg.key}-u${pad3(u._order)}`,
    identity: {
      kind: u.kind,
      numberLabel,
      rawTestNumber: u.rawTestNumber,
      titles: u.titles,
      headerVariants: u.headerVariants,
      banner: ctx.banner,
      unitsRef: ctx.unitsRef,
      unitCrossref: ctx.unitCrossref,
    },
    pages: pageRecs,
    score: {
      total: ctx.score.total,
      target: ctx.score.target,
      scoredTotal: ctx.score.scoredTotal,
      totalSources: ctx.score.totalSources,
      scoredTotalSources: ctx.score.scoredTotalSources,
      marksArithmetic: {
        sumOfExerciseMarks: marksSum,
        baseline,
        baselineSource,
        pass: baseline != null ? marksSum === baseline : null,
      },
    },
    exercises,
    boxes,
    pictures,
    reclassifications,
    uncertainty: {
      policy: "برچسب [؟] خام A1 حفظ می‌شود — رأی ④ مالک در انتظار — صفر ادغام خاموش — شمارش عین census روی کل transcription صفحه",
      found: u.pages.reduce((a, pr) => a + (pr.flags?.["؟"] ?? 0), 0),
    },
  };
}

function parseBook(cfg, census) {
  const pages = loadBook(cfg);
  const cap = CURATED[cfg.key];

  // ── مکانیکی: keyStart / backStart / بازه‌ها (با assert ثابت‌های اعلان‌شده) ──
  let keyStartDetected = null;
  for (let p = 1; p <= cfg.pages; p++) {
    const t = pages.get(p).transcription ?? {};
    const tt = String(t.testTitle ?? "");
    const unc = (t.unclassified ?? []).map((x) => String(x).trim());
    if (cfg.key === "upp") {
      if (unc.includes("Key")) { keyStartDetected = p; break; }
    } else if (/^answer key$/i.test(tt)) { keyStartDetected = p; break; }
  }
  if (keyStartDetected !== cfg.keyStart) throw new Error(`${cfg.key}: keyStart detected ${keyStartDetected} != expected ${cfg.keyStart}`);

  let backStart = cfg.pages + 1;
  for (let p = cfg.keyStart + 1; p <= cfg.pages; p++) {
    const tt = String((pages.get(p).transcription ?? {}).testTitle ?? "");
    if (BACK_TITLES.includes(tt)) { backStart = p; break; }
  }
  const keyEndDetected = backStart - 1;
  if (keyEndDetected !== cfg.keyRange[1]) throw new Error(`${cfg.key}: keyEnd detected ${keyEndDetected} != expected ${cfg.keyRange[1]}`);

  // ── قطعه‌بندی واحدها ──
  const seg = segmentUnits(cfg, pages, cap);
  const units = seg.units.map((u) => buildUnit(cfg, u, cap, pages));

  // ── assert نوع واحدها ──
  const kinds = { test: 0, "test-group": 0, "summary-test": 0 };
  for (const u of units) kinds[u.identity.kind]++;
  if (units.length !== cfg.expectedUnits) throw new Error(`${cfg.key}: units ${units.length} != expected ${cfg.expectedUnits}`);
  if (kinds.test !== cfg.expectedUnitTests || kinds["summary-test"] !== cfg.expectedSummary || kinds["test-group"] !== cfg.expectedGroups)
    throw new Error(`${cfg.key}: kinds ${JSON.stringify(kinds)} != expected`);

  // ── برخورد شناسهٔ خام tn میان آغازگرهای واحد (مکانیکی — صفر تصحیح) ──
  const tnCount = {};
  for (const u of units) {
    const tn = u.identity.rawTestNumber;
    if (tn == null) continue;
    tnCount[String(tn)] = (tnCount[String(tn)] ?? []).concat([u.unitId]);
  }
  const idCollisions = Object.entries(tnCount)
    .filter(([, v]) => v.length > 1)
    .map(([tn, us]) => ({
      rawTestNumber: tn,
      units: us,
      policy: "مقدار خام هر واحد حفظ شده — صفر تصحیح — برای رأی/اطلاع G2 (مثال شناخته‌شده: pri p89 tn نویزی «34» درحالی‌که عنوان چاپی «War and peace» متعلق به Test 84 چاپی است)",
    }));

  // ── نواحی غیر-واحد ──
  const frontPages = [], keyPages = [], backPages = [];
  for (let p = 1; p <= cfg.pages; p++) {
    const capP = pages.get(p);
    const t = capP.transcription ?? {};
    const base = {
      pdfPage: p,
      ...pageFooterRec(cfg, p, t),
      captureFile: `${cfg.dir}/page-${pad3(p)}.json`,
      status: capP.status,
      renderSha256_DPI300_A1: capP.provenance?.renderSha256 ?? null,
      counts: pageCounts(t),
      flags: pageFlags(t),
    };
    if (p < cfg.firstUnit) { base.region = "front-matter"; base.printedHeaders = { testNumber: t.testNumber ?? null, testTitle: t.testTitle ?? null }; frontPages.push(base); }
    else if (p >= cfg.keyStart && p <= keyEndDetected) {
      base.region = "answer-key";
      base.capturedExerciseIds = (t.exercises ?? []).map((e) => e.id);
      base.printedTargets = (t.unclassified ?? []).map(String).filter((x) => /^Test \d+ \(Target = \d+\+\)$/.test(x));
      keyPages.push(base);
    }
    else if (p >= backStart) { base.region = "back-matter"; base.printedHeaders = { testNumber: t.testNumber ?? null, testTitle: t.testTitle ?? null }; backPages.push(base); }
  }

  // ── آمار تقاطع با census ──
  const sumUnits = (sel) => units.reduce((a, u) => a + sel(u), 0);
  const parse = {
    exercises: sumUnits((u) => u.exercises.length) + keyPages.reduce((a, x) => a + x.counts.exercises, 0) + frontPages.reduce((a, x) => a + x.counts.exercises, 0) + backPages.reduce((a, x) => a + x.counts.exercises, 0),
    items: sumUnits((u) => u.exercises.reduce((b, e) => b + e.items.length, 0)) + keyPages.reduce((a, x) => a + x.counts.items, 0) + frontPages.reduce((a, x) => a + x.counts.items, 0) + backPages.reduce((a, x) => a + x.counts.items, 0),
    boxesAndLists: sumUnits((u) => u.boxes.length) + keyPages.reduce((a, x) => a + x.counts.boxesAndLists, 0) + frontPages.reduce((a, x) => a + x.counts.boxesAndLists, 0) + backPages.reduce((a, x) => a + x.counts.boxesAndLists, 0),
    pictures: sumUnits((u) => u.pictures.length) + keyPages.reduce((a, x) => a + x.counts.pictures, 0) + frontPages.reduce((a, x) => a + x.counts.pictures, 0) + backPages.reduce((a, x) => a + x.counts.pictures, 0),
    unclassified: units.reduce((a, u) => a + u.pages.reduce((b, pr) => b + (pr.unclassified?.length ?? 0), 0), 0) + keyPages.reduce((a, x) => a + x.counts.unclassified, 0) + frontPages.reduce((a, x) => a + x.counts.unclassified, 0) + backPages.reduce((a, x) => a + x.counts.unclassified, 0),
    uncertainty: units.reduce((a, u) => a + u.pages.reduce((b, pr) => b + (pr.flags?.["؟"] ?? 0), 0), 0) + [...keyPages, ...frontPages, ...backPages].reduce((a, x) => a + x.flags["؟"], 0),
  };
  const cb = census.books.find((b) => b.bookId === cfg.id);
  if (!cb) throw new Error(`${cfg.key}: census book not found (${cfg.id})`);
  const censusParity = {
    exercises: { parse: parse.exercises, census: cb.exercises, equal: parse.exercises === cb.exercises },
    items: { parse: parse.items, census: cb.items, equal: parse.items === cb.items },
    boxesAndLists: { parse: parse.boxesAndLists, census: cb.boxesAndLists, equal: parse.boxesAndLists === cb.boxesAndLists },
    pictures: { parse: parse.pictures, census: cb.pictures, equal: parse.pictures === cb.pictures },
    unclassified: { parse: parse.unclassified, census: cb.unclassified, equal: parse.unclassified === cb.unclassified },
    uncertainty: { parse: parse.uncertainty, census: cb.uncertainty["؟"], equal: parse.uncertainty === cb.uncertainty["؟"] },
    footer: {
      ok: { parse: units.reduce((a, u) => a + u.pages.filter((x) => !x.footerDeviation && x.footer !== null).length, 0) + [...keyPages, ...frontPages, ...backPages].filter((x) => !x.footerDeviation && x.footer !== null).length, census: cb.footer.okAgainstContract, equal: false },
      nullFooter: { parse: [...keyPages, ...frontPages, ...backPages].filter((x) => x.footer === null).length + units.reduce((a, u) => a + u.pages.filter((x) => x.footer === null).length, 0), census: cb.footer.nullCount, equal: false },
      mismatch: { parse: units.reduce((a, u) => a + u.pages.filter((x) => x.footerDeviation).length, 0) + [...keyPages, ...frontPages, ...backPages].filter((x) => x.footerDeviation).length, census: cb.footer.mismatchCount, equal: false },
    },
  };
  censusParity.footer.ok.equal = censusParity.footer.ok.parse === censusParity.footer.ok.census;
  censusParity.footer.nullFooter.equal = censusParity.footer.nullFooter.parse === censusParity.footer.nullFooter.census;
  censusParity.footer.mismatch.equal = censusParity.footer.mismatch.parse === censusParity.footer.mismatch.census;

  const pendingCuration = {
    boxes: units.reduce((a, u) => a + u.boxes.filter((b) => b.pendingCuration).length, 0),
    pictures: units.reduce((a, u) => a + u.pictures.filter((x) => x.pendingCuration).length, 0),
    policy: "صفر حدس خاموش — فقط اتصال‌های CURATED سند S46 §E اعمال شده؛ بقیه در انتظار کوریشن/رأی مالک",
  };

  const allParityEqual = Object.entries(censusParity).every(([k, v]) =>
    k === "footer" ? v.ok.equal && v.nullFooter.equal && v.mismatch.equal : v.equal
  );
  if (!allParityEqual) throw new Error(`${cfg.key}: census parity FAILED — ${JSON.stringify(censusParity)}`);

  const out = {
    meta: {
      contractVersion: "tyv-a2-v1",
      phase: "A2-S47..S50 — پارس کامل هر کتاب به قرارداد runtime (عین دفتر گام‌های کوچک 02 §۳)",
      book: cfg.id,
      ownerCommand: OWNER_COMMAND,
      ownerCommandTrace: OWNER_COMMAND_TRACE,
      date: DATE,
      jalali: "۱۴۰۵/۹/۱۱",
      script: "scripts/tyv-a2-parse.mjs (tracked)",
      reproduce: `bun scripts/tyv-a2-parse.mjs ${cfg.key}`,
      designDoc: DESIGN_DOC,
      captureSource: {
        dir: cfg.dir,
        pages: cfg.pages,
        pdfSha256_300DPI_A1: pages.get(1).provenance?.pdfSha256 ?? null,
        perPageProvenance: "renderSha256_DPI300_A1 داخل هر صفحه در units[].pages و regions — عین کپچر A1",
      },
      mechanicalAddenda: [
        "A1-scorePair: توکن «Your score» + توکن «/N» مجاور ⇒ score.scoredTotal (اعلان‌شده در سربرگ اسکریپت)",
        "kind پیش‌فرض آیتم بدون کوریشن = «plain» (عین نمونهٔ مصوب S46)",
        "numberLabel verbatim از کپچر (خط تیرهٔ خام «1-3» نرمال‌سازی نمی‌شود — صفر دست‌کاری نویسه)",
      ],
      preStep: "بازیابی صفرتلفاتی ۵۸ — اثبات docs/qa/recovery58-proof-2026-12-02.json",
    },
    summary: {
      units: units.length,
      kinds,
      bodyPages: cfg.keyStart - cfg.firstUnit,
      keyPages: keyPages.length,
      keyRange: [cfg.keyStart, keyEndDetected],
      frontPages: frontPages.length,
      backPages: backPages.length,
      unattachedBodyPages: seg.unattached,
      segmentationNotes: seg.segmentationNotes,
    },
    units,
    regions: {
      frontMatter: { kind: "front-matter", pages: frontPages },
      answerKey: {
        kind: "answer-key",
        detectionRule: cfg.key === "upp" ? "نخستین توکن دقیق «Key» در unclassified" : "نخستین testTitle == «Answer key»",
        startPage: cfg.keyStart,
        endPage: keyEndDetected,
        note: "تحلیل عمیق کلید در A3-S51 (رونویسی Answer key) — در A2 فقط تثبیت بازه + شمارش مکانیکی per page",
        printedTargets: keyPages.flatMap((x) => x.printedTargets.map((tg) => ({ page: x.pdfPage, target: tg }))),
        pages: keyPages,
      },
      backMatter: { kind: "back-matter", pages: backPages },
      unattachedBodyPages: seg.unattached,
    },
    crossStats: { censusParity, pendingCuration, idCollisions },
    roadmapDeviations: cfg.key === "pri" ? [{
      ref: "مادر 01 §۵ بند ۸ — «صفحات Tests 1–3 تک‌صفحه‌ای TYV-PRI — banner «Tests 1–3» در A2 باید به سه تست تجزیه شود» (عین ثبت S46 §G)",
      printedReality: "صفحهٔ pdf7 یک واحد مرکب است: بنر «TESTS 1–3» + عنوان بخش + تمرین‌ها با شناسهٔ چاپی 1–3.1..1–3.6 — کلید چاپی نیز همین قالب ترکیبی را دارد (pri p106) — هیچ هدر چاپی «Test 1/2/3» وجود ندارد",
      action: "پارس canonical = واحد مرکب (kind: test-group) — تجزیهٔ سه‌تایی بدون شواهد چاپی = القای ساختار — مصوب: رأی G2-② مالک گزینهٔ (الف) مرکب (trace 1a23815ac0b466f5) — بازپارس لازم نیست",
      evidence: ["docs/qa/tyv-a2-sample-render/pri-tests1-3-007.png", "docs/qa/tyv-capture-pri/a1/page-106.json", "docs/qa/tyv-capture-pri/a1/page-007.json"],
    }] : [],
    uncertainty: {
      policy: "برچسب [؟] خام A1 حفظ می‌شود به‌صورت برچسب بازبینی — مصوب رأی G2-③-④ مالک (trace 1a238234777b0451) — بدون گذر سوم؛ گذر هدفمند per-case فقط در جریان کوریشن — صفر ادغام خاموش",
      totalFound: parse.uncertainty,
    },
    ownerVotesApplied: {
      registeredAt: "2026-12-02 (۱۴۰۵/۹/۱۱) — دروازهٔ G2 — اعمال در گام مجاز بعدی (A3-S51) طبق §G سند بستهٔ G2",
      g1Votes: {
        "① کلی": "اعطا شده — trace 1a23278108f3ecb1",
        "② تصحیح فوتر PRI §D-۲": "مصوب G2-③-② مالک (trace 1a238234777b0451) — جدول ۸ مورد عین گزارش G1 §D-۲ برای اعمال در لایهٔ نگاشت با ثبت منبع؛ مقادیر خام داخل این خروجی دست‌نخورده (انحراف‌ها فقط ثبت)",
        "③ upp p125 footer-absent-on-scan": "مصوب G2-③-③ مالک — طبقه‌بندی + نگاشت استنتاجی ۱۲۲ با برچسب مشتق؛ فوتر خام null حفظ شد",
        "④ سرنوشت [؟]": "مصوب G2-③-④ مالک — حفظ به‌صورت برچسب بازبینی؛ بدون گذر سوم",
        "⑤ دوگذر pass-1 کانونی": "مصوب G2-③-⑤ مالک — pass-1 کانونی ۵۵/۵۵، صفر ادغام",
      },
      g2Votes: {
        "① قرارداد tyv-a2-v1": "تأیید مالک — trace 1a2380a7bfa5c9a5 — قواعد §D/§E و الحاقات S47..S50 (A1-scorePair · kind plain · numberLabel verbatim)",
        "② PRI «Tests 1–3»": "گزینهٔ (الف) مرکب kind:test-group — trace 1a23815ac0b466f5 — بازپارس لازم نیست",
        "③ رأی‌های معلق G1": "هر چهار تأیید — trace 1a238234777b0451",
        "④ رندر گرافیک": "موکول به G3 — trace 1a23825d54d76df5",
      },
    },
  };

  const file = `docs/qa/tyv-a2-parse-${cfg.key}-${DATE}.json`;
  writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  return { file, out, stats: { units: units.length, kinds, exercises: parse.exercises, items: parse.items, boxes: parse.boxesAndLists, pictures: parse.pictures, unclassified: parse.unclassified, uncertainty: parse.uncertainty, censusParity, pendingCuration, idCollisions: idCollisions.length, segmentationNotes: seg.segmentationNotes.length, marksArithmetic: { unitsTotal: units.length, checked: units.filter((u) => u.score.marksArithmetic.pass != null).length, pass: units.filter((u) => u.score.marksArithmetic.pass === true).length, fail: units.filter((u) => u.score.marksArithmetic.pass === false).length, nullBaseline: units.filter((u) => u.score.marksArithmetic.pass == null).length } } };
}

// ── اجرا ──
const only = process.argv[2] ?? null;
const census = JSON.parse(readFileSync(CENSUS_FILE, "utf8"));
const cfgs = only ? BOOKS.filter((b) => b.key === only) : BOOKS;
if (!cfgs.length) throw new Error(`unknown book: ${only}`);

const results = [];
for (const cfg of cfgs) results.push(parseBook(cfg, census));

if (!only || only === "all") {
  const checks = {
    censusParityAllBooks: results.every((r) => Object.entries(r.stats.censusParity).every(([k, v]) => (k === "footer" ? v.ok.equal && v.nullFooter.equal && v.mismatch.equal : v.equal))),
    unitsCountExpected: results.every((r, i) => r.stats.units === cfgs[i].expectedUnits),
    captureReadonly: "صفر نوشتن در docs/qa/tyv-capture-* (فقط‌خواندنی عین census و S46)",
  };
  const proof = {
    meta: {
      phase: "A2-S47..S50",
      date: DATE,
      jalali: "۱۴۰۵/۹/۱۱",
      ownerCommandTrace: OWNER_COMMAND_TRACE,
      script: "scripts/tyv-a2-parse.mjs",
      acceptance: "خروجی docs/qa/tyv-a2-parse-<book>-<date>.json + آمار تقاطع با census (دفتر گام‌های کوچک 02 §۳)",
      preStep: "بازیابی صفرتلفاتی ۵۸ — docs/qa/recovery58-proof-2026-12-02.json",
      reproduce: "bun scripts/tyv-a2-parse.mjs",
    },
    marksArithmeticFailures: results.flatMap((r) =>
      r.out.units
        .filter((u) => u.score.marksArithmetic.pass === false)
        .map((u) => ({
          book: r.out.meta.book,
          unitId: u.unitId,
          kind: u.identity.kind,
          numberLabel: u.identity.numberLabel,
          pages: u.pages.map((p) => p.pdfPage),
          sumOfExerciseMarks: u.score.marksArithmetic.sumOfExerciseMarks,
          baseline: u.score.marksArithmetic.baseline,
          baselineSource: u.score.marksArithmetic.baselineSource,
          exerciseMarks: u.exercises.map((e) => e.marksValue),
          policy: "ثبت بدون تصحیح — واریانس کپچر A1 (نمونهٔ شناخته‌شده: pri p12/p13 double-feed — گزارش G1-S44) — برای اطلاع مالک در G2/A3",
        }))
    ),
    books: results.map((r) => ({ book: r.out.meta.book, file: r.file, stats: r.stats })),
    checks,
  };
  writeFileSync(`docs/qa/tyv-a2-parse-proof-${DATE}.json`, JSON.stringify(proof, null, 1) + "\n");
  for (const r of results) {
    const s = r.stats;
    console.log(`${r.out.meta.book}: units=${s.units} (${Object.entries(s.kinds).map(([k, v]) => `${k}=${v}`).join(" ")}) ex=${s.exercises} items=${s.items} boxes=${s.boxes} pics=${s.pictures} unc=${s.unclassified} [؟]=${s.uncertainty} pendingCur={b:${s.pendingCuration.boxes},p:${s.pendingCuration.pictures}} idColl=${s.idCollisions} segNotes=${s.segmentationNotes} marksAr={checked:${s.marksArithmetic.checked} pass:${s.marksArithmetic.pass} fail:${s.marksArithmetic.fail} null:${s.marksArithmetic.nullBaseline}} parity=OK → ${r.file}`);
  }
  console.log("DONE A2-S47..S50:", JSON.stringify(checks));
}
