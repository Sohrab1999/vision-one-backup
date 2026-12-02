#!/usr/bin/env bun
// ─────────────────────────────────────────────────────────────────────────────
// TYV A3-S51 — رونویسی مکانیکی Answer key هر ۴ کتاب از کپچرهای A1
// قرارداد: tyv-a3-key-v1 — عین دفتر گام‌های کوچک 02 §۴ سطر A3-S51
// فرمان مالک: trace 1a23825d54d76df5 (رأی ④ G2 گزینهٔ (الف) + «گام بعدی رو شروع کن …» trace ۱a23825d54d76df5)
// پسا-G2: رأی‌های ①..④ مالک همه ثبت/اعمال‌شده (سند تصمیم G2) — بازهٔ کلید تثبیت‌شده §D سند بستهٔ G2
//
// قواعد ثابت (اعلان‌شده — صفر داوری خاموش):
//  R1  ورودی فقط کپچرهای A1 (pass-1 کانونی — رأی G2-③-⑤ مالک) — صفر خواندن PDF، صفر VLM، صفر ادغام pass-2.
//  R2  verbatim مطلق — ids/متن‌ها/نشان‌ها عین کپچر حفظ می‌شوند (خط تیرهٔ خام، [؟]، پرانتزها) — صفر نرمال‌سازی.
//  R3  [؟] برچسب بازبینی می‌ماند — رأی G2-③-④ مالک (حفظ به‌صورت برچسب، بدون گذر سوم) — ورودی پرچم uncertainty.
//  R4  upp p125: طبقه‌بندی «footer-absent-on-scan» + نگاشت استنتاجی ۱۲۲ با برچسب مشتق — رأی G2-③-③ مالک — فوتر خام null حفظ.
//  R5  انحراف فوترها فقط ثبت — تصحیح فوترهای افتتاحیه PRI مربوط به صفحات خارج بازهٔ کلید است (p3..p13) — رأی G2-③-②.
//  R6  تمرین‌های ساختارمند exercises[] → ورودی verbatim؛ ids با نقطه ⇒ تستِ پیشوند؛ ids بی‌نقطه در بلوک Summary Test باز ⇒ STN؛ بی‌نقطه بدون بلوک ⇒ orphan (ثبت + پرچم).
//  R7  headings خام (Test N / Summary Test N) ⇒ مارکر بلوک — مارکر با آیتم خالی ورودی کلید نیست.
//  R8  خطوط unclassified با ماشین‌حالت خطی: الگوهای اعلان‌شدهٔ زیر، مابقی = note صفحه (verbatim + پرچم unattributed در صورت مجاورت ورودی باز).
//      U1  ^Test (\d+)\s*(\(.*\))?$            → مارکر تست N
//      U2  ^Summary Test (\d+)\s*\(?.*$        → مارکر STN (بلوک باز)
//      U3  ^(\d+)\.(\d+) \((\d+ marks.*)\)$    → ورودی id + marks (بدون پاسخ — پرچم noAnswerCaptured)
//      U4  ^(\d+)\.(\d+) (.+)$                 → ورودی درون‌خطی (پاسخ verbatim — marks در صورت حضور داخل متن حفظ)
//      U5  ^(\d+) \((\d+ marks[^)]*)\)$        → ورودی بی‌نقطهٔ بلوک ST (biz p95)
//      U6  مابقی → اگر ورودی باز: item verbatim؛ وگرنه note صفحه
//  R9  خروجی per book: docs/qa/tyv-a3-key-{book}-{DATE}.json + proof سراسری — بازتولیدپذیر با Clone صرف.
//  R10 شمار کلید per تست در perTestKeyCount + پاریتهٔ بلوک‌ها با واحدهای A2 (biz ۷۰=۶۶+۴ST · elem ۶۰ · pri ۹۸=۹۷+۱مرکب · upp ۹۰).
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync, writeFileSync } from "node:fs";

const DATE = "2026-12-02";
const JALALI = "۱۴۰۵/۹/۱۱";

const BOOKS = [
  { key: "biz", captureDir: "docs/qa/tyv-capture-biz/a1", keyFrom: 86, keyTo: 98, expect: { tests: 66, summaryTests: 4 } },
  { key: "elem", captureDir: "docs/qa/tyv-capture-elem/a1", keyFrom: 68, keyTo: 93, expect: { tests: 60, summaryTests: 0 } },
  { key: "pri", captureDir: "docs/qa/tyv-capture-pri/a1", keyFrom: 106, keyTo: 139, expect: { testGroups: 1, tests: 97, summaryTests: 0 } },
  { key: "upp", captureDir: "docs/qa/tyv-capture-upp/a1", keyFrom: 103, keyTo: 151, expect: { tests: 90, summaryTests: 0 } },
];

const FOOTER_RULES = {
  biz: "census: footer = pdf+3 (۹۵ ok) — فقط ثبت، صفر تصحیح",
  elem: "census: footer = pdf−1 (۹۲ ok) — فقط ثبت، صفر تصحیح",
  pri: "census: footer = pdf−2 (۱۲۵ ok) — فقط ثبت؛ تصحیح‌های مصوب G2-③-② مربوط به صفحات افتتاحیه (خارج بازهٔ کلید)",
  upp: "census: footer = pdf−3 (۱۴۸ ok) — p125 مصوب footer-absent-on-scan با نگاشت استنتاجی ۱۲۲ (رأی G2-③-③)",
};

// ── ابزار ──
const idTestPrefix = (id) => {
  const s = String(id);
  const m = s.match(/^(\d+[–-]\d+)\./); // واحد مرکب pri «1–3.1»
  if (m) return { testId: m[1], kind: "test-group" };
  const d = s.match(/^(\d+)\./);
  if (d) return { testId: d[1], kind: "test" };
  return { testId: null, kind: null };
};

const isHeadingExercise = (e) => {
  const id = String(e?.id ?? "");
  const items = e?.items ?? [];
  return items.length === 0 && /^Test \d+$/.test(id);
};

const parseUnclassified = (lines, stOpenAtStart, skipHeadings = false) => {
  // ماشین‌حالت خطی — قواعد U1..U6 — بازگشت: {events, stOpen, notes}
  // skipHeadings=true ⇒ خطوط مارکر U1/U2 قبلاً در پیش‌گذر ثبت شده‌اند و اینجا نادیده گرفته می‌شوند (شمارش یک‌بار).
  const events = [];
  const notes = [];
  let stOpen = stOpenAtStart;
  let cur = null; // ورودی باز
  for (const raw of lines) {
    const line = String(raw ?? "");
    let m;
    if ((m = line.match(/^Test (\d+)\s*(\(.*\))?\s*$/))) {
      if (cur) { events.push(cur); cur = null; }
      if (!skipHeadings) events.push({ type: "heading", testId: m[1], kind: "test", headingLine: line });
      continue;
    }
    if ((m = line.match(/^Summary Test (\d+)\s*\(?.*$/))) {
      if (cur) { events.push(cur); cur = null; }
      stOpen = Number(m[1]);
      if (!skipHeadings) events.push({ type: "heading", testId: `ST${m[1]}`, kind: "summary-test", headingLine: line });
      continue;
    }
    if ((m = line.match(/^(\d+)\.(\d+)\s*\((\d+ marks[^)]*)\)\s*$/))) {
      if (cur) { events.push(cur); cur = null; }
      cur = { type: "entry", id: `${m[1]}.${m[2]}`, marks: m[3], items: [], source: "unclassified", flags: ["noAnswerCaptured"] };
      continue;
    }
    if ((m = line.match(/^(\d+)\.(\d+)\s+(\d+ marks)\s*$/))) {
      // U3b — marks بدون پرانتز و بدون متن پاسخ (upp p107) — پرچم صادقانه
      if (cur) { events.push(cur); cur = null; }
      cur = { type: "entry", id: `${m[1]}.${m[2]}`, marks: m[3], items: [], source: "unclassified", flags: ["noAnswerCaptured"] };
      continue;
    }
    if ((m = line.match(/^(\d+)\.(\d+)\s+(.+)$/))) {
      if (cur) { events.push(cur); cur = null; }
      cur = { type: "entry", id: `${m[1]}.${m[2]}`, marks: null, items: [m[3]], source: "unclassified", flags: [] };
      continue;
    }
    if ((m = line.match(/^(\d+)\s*\((\d+ marks[^)]*)\)\s*$/)) && stOpen) {
      if (cur) { events.push(cur); cur = null; }
      cur = { type: "entry", id: m[1], marks: m[2], items: [], source: "unclassified", flags: [], stBlock: stOpen };
      continue;
    }
    if ((m = line.match(/^(\d+)\s+(.+)$/)) && stOpen) {
      // U6 — خط شماره‌دار در بلوک ST:
      //  • اگر ورودی‌ای باز است ⇒ آیتم verbatim همان ورودی (پاسخ‌های شماره‌دار تمرین جاری — صفر شکستن)
      //  • اگر ورودی بازی نیست ⇒ ورودی جدیدِ تمرین N
      if (cur) { cur.items.push(line); continue; }
      cur = { type: "entry", id: m[1], marks: null, items: [m[2]], source: "unclassified", flags: [], stBlock: stOpen };
      continue;
    }
    if (cur) cur.items.push(line);
    else notes.push(line);
  }
  if (cur) events.push(cur);
  // R-fix: اگر آیتم‌ها بعدها پر شدند، پرچم noAnswerCaptured صادقانه برداشته می‌شود
  for (const ev of events) {
    if (ev.type === "entry" && (ev.items ?? []).length > 0) {
      ev.flags = (ev.flags ?? []).filter((f) => f !== "noAnswerCaptured");
    }
  }
  return { events, stOpen, notes };
};

// ── پردازش یک کتاب ──
function transcribeBook(cfg) {
  const blocks = new Map(); // testId → {testId, kind, entries:[]}
  const pages = [];
  const review = [];
  const unassigned = []; // مدخل‌های بدون بلوک — verbatim کامل (صفر اتلاف داده)
  let stOpen = null;
  let entriesFromExercises = 0;
  let entriesFromUnclassified = 0;
  let headingsCount = 0;
  let notesCount = 0;
  let uncertaintyEntries = 0;

  const blockOf = (testId, kind) => {
    if (!blocks.has(testId)) blocks.set(testId, { testId, kind, entries: [] });
    return blocks.get(testId);
  };

  for (let p = cfg.keyFrom; p <= cfg.keyTo; p++) {
    const file = `${cfg.captureDir}/page-${String(p).padStart(3, "0")}.json`;
    const cap = JSON.parse(readFileSync(file, "utf8"));
    const t = cap.transcription ?? {};
    const prov = cap.provenance ?? {};
    const footerRaw = t.footer ?? null;
    const pageMeta = {
      page: p,
      capture: file,
      renderSha256: prov.renderSha256 ?? null,
      footerRaw,
      testNumberHeader: t.testNumber ?? null,
      testTitleHeader: t.testTitle ?? null,
    };
    if (cfg.key === "upp" && p === 125 && footerRaw == null) {
      pageMeta.footerClassification = {
        ruling: "رأی G2-③-③ مالک — trace 1a238234777b0451",
        label: "footer-absent-on-scan",
        inferredFooter: 122,
        inferenceLabel: "derived-mapping (نگاشت استنتاجی با ثبت منبع — فوتر خام null حفظ شد)",
      };
    }

    // پیش‌گذر: مارکرهای بلوک U1/U2 از مجموعه‌های رشته‌ای کپچر (unclassified + boxesAndLists)
    // — مارکرها ممکن است VLM در هرکدام از این دو فیلد بگذارد (biz p88/p91: boxesAndLists) — الگوی مکانیکی یکسان
    const unclLines = (t.unclassified ?? []).map((x) => String(x));
    const boxLines = (t.boxesAndLists ?? []).filter((x) => typeof x === "string").map((x) => String(x));
    const blockHeadings = [];
    for (const line of [...unclLines, ...boxLines]) {
      const h1 = line.match(/^Summary Test (\d+)\s*\(?.*$/);
      if (h1) stOpen = Number(h1[1]);
      if (h1 || /^Test (\d+)\s*(\(.*\))?\s*$/.test(line)) blockHeadings.push(line);
    }
    headingsCount += blockHeadings.length;

    // ① تمرین‌های ساختارمند (verbatim)
    const pageEvents = [];
    for (const e of t.exercises ?? []) {
      if (isHeadingExercise(e)) {
        pageEvents.push({ type: "heading", testId: String(e.id).replace(/^Test /, ""), kind: "test", headingLine: `Test ${e.id}` });
        continue;
      }
      const id = String(e.id ?? "");
      const items = (e.items ?? []).map((x) => String(x));
      const hasUnc = items.some((x) => x.includes("[?]")) || id.includes("[?]");
      let testId = null, kind = null;
      const pref = idTestPrefix(id);
      testId = pref.testId; kind = pref.kind;
      const dotless = !id.includes(".") && !/\d\s*[–-]\s*\d/.test(id);
      if (testId == null && dotless) {
        if (stOpen != null) { testId = `ST${stOpen}`; kind = "summary-test"; }
      }
      if (testId == null) { testId = null; kind = "orphan"; }
      pageEvents.push({
        type: "entry", id, marks: e.marks ?? null, instruction: e.instruction ?? null, items,
        source: "exercises", flags: hasUnc ? ["uncertainty"] : [],
        testId, kind, stBlock: dotless && stOpen != null ? stOpen : null,
      });
    }

    // ② خطوط unclassified (ماشین‌حالت U1..U6 — مارکرها در پیش‌گذر مصرف شدند)
    const uncl = unclLines;
    const u = parseUnclassified(uncl, stOpen, true);
    stOpen = u.stOpen;

    // ③ ترکیب: ورودی‌های ساختارمند + ورودی‌های ماشین‌حالت — به ترتیب آرایهٔ هر منبع
    const pageEntries = [];
    for (const ev of pageEvents) {
      if (ev.type === "heading") { headingsCount++; continue; }
      if (ev.kind === "orphan") {
        review.push({ book: cfg.key, page: p, id: ev.id, flag: "orphanDotlessId", detail: "id بدون پیشوند تست قابل‌گروه‌بندی — عین کپچر حفظ شد — صفر داوری (الگوی رأی G2-③-④)" });
      }
      if (ev.id && new Set((blocks.get(ev.testId ?? "§")?.entries ?? []).map((x) => x.id)).has(ev.id) && ev.testId != null) {
        review.push({ book: cfg.key, page: p, id: ev.id, flag: "duplicateId", detail: "id تکراری در بلوک — عین کپچر حفظ (واریانس کپچر ثبت‌شده)" });
      }
      if (ev.flags.includes("uncertainty")) uncertaintyEntries++;
      const blk = ev.testId != null ? blockOf(ev.testId, ev.kind ?? "test") : null;
      const entry = {
        id: ev.id, testId: ev.testId, kind: ev.kind,
        marks: ev.marks, instruction: ev.instruction ?? null,
        items: ev.items, flags: ev.flags,
        sourceField: "exercises", page: p, capture: file,
        ...(ev.stBlock != null ? { stBlock: ev.stBlock } : {}),
      };
      if (entry.items.length === 0 && !entry.flags.includes("noAnswerCaptured")) {
        entry.flags.push("noAnswerCaptured");
        review.push({ book: cfg.key, page: p, id: ev.id, flag: "noAnswerCaptured", detail: "مدخل ساختارمند با آیتم خالی در کپچر — عین کپچر حفظ — صفر حدس" });
      }
      if (blk) blk.entries.push(entry);
      else { unassigned.push(entry); review.push({ book: cfg.key, page: p, id: ev.id, flag: "unassignedEntry", detail: "مدخل بدون بلوک قابل‌گروه‌بندی — verbatim کامل در unassignedEntries حفظ شد (صفر اتلاف)" }); }
      pageEntries.push(entry);
      entriesFromExercises++;
    }
    for (const ev of u.events) {
      if (ev.type === "heading") { headingsCount++; continue; }
      const pref = idTestPrefix(ev.id);
      let testId = pref.testId, kind = pref.kind;
      if (testId == null && ev.stBlock != null) { testId = `ST${ev.stBlock}`; kind = "summary-test"; }
      if (testId == null) { testId = null; kind = "orphan"; }
      if (ev.flags.includes("noAnswerCaptured")) review.push({ book: cfg.key, page: p, id: ev.id, flag: "noAnswerCaptured", detail: "ورودی با marks ولی بدون متن پاسخ در کپچر — عین کپچر حفظ — صفر حدس" });
      const blk = testId != null ? blockOf(testId, kind ?? "test") : null;
      const entry = {
        id: ev.id, testId, kind, marks: ev.marks ?? null, instruction: null,
        items: ev.items, flags: ev.flags, sourceField: "unclassified",
        page: p, capture: file,
      };
      if (entry.items.length === 0 && !entry.flags.includes("noAnswerCaptured")) {
        entry.flags.push("noAnswerCaptured");
        review.push({ book: cfg.key, page: p, id: ev.id, flag: "noAnswerCaptured", detail: "ورودی unclassified با آیتم خالی — عین کپچر حفظ — صفر حدس" });
      }
      if (blk) blk.entries.push(entry);
      else { unassigned.push(entry); review.push({ book: cfg.key, page: p, id: ev.id, flag: "unassignedEntry", detail: "ورودی بدون بلوک — verbatim کامل در unassignedEntries حفظ شد (صفر اتلاف)" }); }
      pageEntries.push(entry);
      entriesFromUnclassified++;
    }
    if (u.notes.length) { notesCount += u.notes.length; pageMeta.unclassifiedNotes = u.notes; }
    pageMeta.entriesOnPage = pageEntries.length;
    pages.push(pageMeta);
  }

  const blockList = [...blocks.values()].map((b) => ({
    testId: b.testId, kind: b.kind, keyCount: b.entries.length, entries: b.entries,
  }));

  // چک مکانیکی زیرشمارهٔ تکراری per بلوک (واریانس کپچر — ثبت صادقانه، صفر حذف)
  const seenSub = new Map();
  for (const b of blockList) {
    for (const e of b.entries) {
      const m = String(e.id).match(/^\d+[–-]?\d*\.(\d+)/);
      if (!m) continue;
      const keyk = `${b.testId}.${m[1]}`;
      if (seenSub.has(keyk)) {
        review.push({ book: cfg.key, page: e.page, id: e.id, flag: "duplicateSubId", detail: `زیرشمارهٔ تکراری ${keyk} (نمونهٔ نخست: صفحهٔ ${seenSub.get(keyk)}) — عین کپچر حفظ (واریانس کپچر / پسوند متفاوت مثل [؟] یا (matching))` });
      } else seenSub.set(keyk, e.page);
    }
  }

  const perTestKeyCount = Object.fromEntries(blockList.map((b) => [b.testId, b.keyCount]));
  const foundTests = blockList.filter((b) => b.kind === "test").length;
  const foundGroups = blockList.filter((b) => b.kind === "test-group").length;
  const foundST = blockList.filter((b) => b.kind === "summary-test").length;
  const orphan = blockList.filter((b) => b.kind === "orphan");

  // پاریتهٔ بلوک با انتظار (عین آمار پارس A2)
  const expect = cfg.expect;
  const parity = {
    tests: { found: foundTests, expected: expect.tests, equal: foundTests === expect.tests },
    testGroups: { found: foundGroups, expected: expect.testGroups ?? 0, equal: foundGroups === (expect.testGroups ?? 0) },
    summaryTests: { found: foundST, expected: expect.summaryTests ?? 0, equal: foundST === (expect.summaryTests ?? 0) },
    orphanBlocks: orphan.map((b) => b.testId),
  };

  return {
    book: `tyv-${cfg.key}`,
    contract: "tyv-a3-key-v1",
    phase: "A3-S51",
    generated: { date: DATE, jalali: JALALI },
    ownerCommand: { trace: "1a23825d54d76df5", text: "«موافقم باهات پیشنهادت قبوله. گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]» + رأی‌های G2 ①..④ (traces: 1a2380a7bfa5c9a5 · 1a23815ac0b466f5 · 1a238234777b0451 · 1a23825d54d76df5)" },
    sourcePolicy: {
      input: "فقط کپچرهای A1 pass-1 کانونی (رأی G2-③-⑤) — صفر VLM، صفر PDF، صفر ادغام",
      verbatim: "R2 — ids/متن‌ها عین کپچر — صفر نرمال‌سازی",
      uncertainty: "R3 — [؟] برچسب بازبینی می‌ماند (رأی G2-③-④)",
      footer: FOOTER_RULES[cfg.key],
      unclassifiedRules: "R8 — ماشین‌حالت خطی با قواعد اعلان‌شدهٔ U1..U6 — صفر داوری خاموش",
      grouping: "R6 — پیشوند id؛ بی‌نقطه در بلوک ST باز ⇒ STN؛ وگرنه orphan ثبت‌شده",
    },
    keyRange: { pdfFrom: cfg.keyFrom, pdfTo: cfg.keyTo, pages: cfg.keyTo - cfg.keyFrom + 1 },
    stats: {
      pagesScanned: pages.length,
      blocksFound: blockList.length,
      entriesTotal: entriesFromExercises + entriesFromUnclassified,
      entriesFromExercises, entriesFromUnclassified,
      headings: headingsCount, notes: notesCount,
      uncertaintyEntries,
    },
    blockParityVsA2: parity,
    perTestKeyCount,
    blocks: blockList,
    unassignedEntries: unassigned,
    pages,
    pendingReview: review,
  };
}

// ── اجرا ──
const only = process.argv[2] ?? null;
const cfgs = only ? BOOKS.filter((b) => b.key === only) : BOOKS;
if (!cfgs.length) throw new Error(`unknown book: ${only}`);

const results = cfgs.map(transcribeBook);
const proof = {
  proof: "tyv-a3-key-proof",
  date: DATE, jalali: JALALI,
  contract: "tyv-a3-key-v1",
  step: "A3-S51",
  books: results.map((r) => ({
    book: r.book,
    file: `docs/qa/tyv-a3-key-${r.book.replace("tyv-", "")}-${DATE}.json`,
    pagesScanned: r.stats.pagesScanned,
    keyRange: r.keyRange,
    blocksFound: r.stats.blocksFound,
    entriesTotal: r.stats.entriesTotal,
    entriesFromExercises: r.stats.entriesFromExercises,
    entriesFromUnclassified: r.stats.entriesFromUnclassified,
    uncertaintyEntries: r.stats.uncertaintyEntries,
    blockParityVsA2: r.blockParityVsA2,
    unassignedCount: r.unassignedEntries.length,
    reviewCount: r.pendingReview.length,
    reviewFlags: [...new Set(r.pendingReview.map((x) => x.flag))],
  })),
  allParityPass: results.every((r) => r.blockParityVsA2.tests.equal && r.blockParityVsA2.testGroups.equal && r.blockParityVsA2.summaryTests.equal),
  reproduce: "bun scripts/tyv-a3-key-transcribe.mjs  (فقط کپچرهای tracked — نیازی به PDF نیست)",
};

for (const r of results) {
  const file = `docs/qa/tyv-a3-key-${r.book.replace("tyv-", "")}-${DATE}.json`;
  writeFileSync(file, JSON.stringify(r, null, 1) + "\n");
}
writeFileSync("docs/qa/tyv-a3-key-proof-2026-12-02.json", JSON.stringify(proof, null, 1) + "\n");

// خلاصهٔ کنسول
for (const p of proof.books) {
  console.log(`${p.book}: pages=${p.pagesScanned}/${p.keyRange.pages} blocks=${p.blocksFound} entries=${p.entriesTotal} (ex=${p.entriesFromExercises} uncl=${p.entriesFromUnclassified}) unc=${p.uncertaintyEntries} review=${p.reviewCount} flags=${(p.reviewFlags ?? []).join(",")}`);
  const par = p.blockParityVsA2;
  console.log(`   parity: tests ${par.tests.found}/${par.tests.expected}${par.tests.equal ? "✅" : "❌"} · groups ${par.testGroups.found}/${par.testGroups.expected}${par.testGroups.equal ? "✅" : "❌"} · ST ${par.summaryTests.found}/${par.summaryTests.expected}${par.summaryTests.equal ? "✅" : "❌"} · orphan=[${par.orphanBlocks.join(",")}]`);
}
console.log(`allParityPass: ${proof.allParityPass ? "✅" : "❌"}`);
