// 4ew1 A1 — شمارش مکانیکی کامل census (فقط-خواندنی روی کپچر خام) — کتاب ۲۲م قفسه
// ─────────────────────────────────────────────────────────────────────────────
// عین الگوی iiu-adv-a1-census.mjs / tyv-a1-census.mjs — روی docs/qa/4ew1-capture/a1/page-NNN.json اجرا می‌شود و
// صفر تغییر در کپچرها/کد/db می‌دهد. خروجی: docs/qa/4ew1-a1-census-<date>.json
//
// سنجه‌ها (نقشه §۲ — شمارش‌های انتظاری قفل G1: ۶۰۰ واژه · ۳۰ متن · ۱۵۰ پرسش RC):
//  ۱) وضعیت per-page (ok / parse-failed / vision-failed) + فهرست missing
//  ۲) قرارداد فوتر مکشوف: مود (footer − pdfPage) + فهرست footer=null (ساختاری) + انحرافات از مود
//  ۳) توزیع pageKind (cover/front-matter/toc/unit/appendix/index/ads/back-cover/other)
//  ۴) نقشهٔ فرمول یونیت: یونیت N = PDF 6(N−1)+8 .. 6(N−1)+13 — چهار بخش ثابت
//     (+0/+1 word-list دوصفحه‌ای ۱۰+۱۰ · +2/+3 exercises · +4 passage · +5 reading-comprehension)
//     — صحه‌گذاری unit==N و partsOnPage در هر یک از ۶ صفحه + فهرست انحرافات
//  ۵) شمارش‌های §۲: جمع wordList (هدف ۶۰۰ = ۳۰×۲۰) · continuity idx (۱..۲۰ per unit) ·
//     passages (هدف ۳۰ با title + خطوط bold) · RC (هدف ۱۵۰ = ۳۰×۵: ۴ MCQ + ۱ written) ·
//     تمرین‌ها per-unit (بلوک + آیتم) — چون الگوی A/B/C/D بین یونیت‌ها متغیر است (ریسک ۳)
//  ۶) نشانه‌گذاری معنایی: **bold** · *italic* · __underline__ در همهٔ خطوط (ریسک ۴ نقشه) + [؟] per book
//  ۷) Appendix (PDF 188..191) و Index (PDF 192..197) و back-cover (۱۹۸) — پوشش + تکرار Index
//     (PDF 194..197 در برابر 192..193 — رندر A0 نشان می‌داد تکرار؛ راستی‌آزمایی مکانیکی)
//  ۸) برچسب‌های صوتی چاپی Track N-1/N-2 (خارج از دامنه — صفر دانلود صوت؛ فقط شمارش متن چاپی)
//  ۹) یادداشت‌های تصویر (pictures) — خط‌مشی O2: صفر بایت تصویر؛ فقط یادداشت متنی
// ۱۰) فهرست انحرافات خام (deviations) برای سند مواد G1 — صفر اصلاح خاموش
//
// بازتولید: bun scripts/4ew1-a1-census.mjs [date-suffix=2026-12-21]

import { readFileSync, existsSync, writeFileSync } from "node:fs";

const PAGES = 198;
const DIR = "docs/qa/4ew1-capture/a1";
const pad3 = (n) => String(n).padStart(3, "0");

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

const normLine = (s) =>
  String(s ?? "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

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

function main() {
  const suffix = process.argv[2] || "2026-12-21";
  const recs = [];
  const missing = [];
  for (let p = 1; p <= PAGES; p++) {
    const f = `${DIR}/page-${pad3(p)}.json`;
    if (!existsSync(f)) {
      missing.push(p);
      continue;
    }
    recs.push({ pdfPage: p, ...(JSON.parse(readFileSync(f, "utf8"))) });
  }

  const byStatus = { ok: 0, "parse-failed": 0, "vision-failed": 0 };
  for (const r of recs) byStatus[r.status] = (byStatus[r.status] || 0) + 1;

  // ۲) قرارداد فوتر
  const deltas = {};
  const footerNull = [];
  let footerChecked = 0;
  for (const r of recs) {
    const t = r.transcription;
    const f = t && typeof t.footer === "number" ? t.footer : null;
    if (f == null) {
      footerNull.push({ pdfPage: r.pdfPage, kind: t?.pageKind ?? null });
      continue;
    }
    footerChecked++;
    const d = f - r.pdfPage;
    deltas[d] = (deltas[d] || 0) + 1;
  }
  const modeDelta = Number(Object.entries(deltas).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0);
  const footerMismatch = [];
  for (const r of recs) {
    const t = r.transcription;
    const f = t && typeof t.footer === "number" ? t.footer : null;
    if (f != null && f - r.pdfPage !== modeDelta) {
      footerMismatch.push({
        pdfPage: r.pdfPage,
        footer: f,
        delta: f - r.pdfPage,
        kind: t?.pageKind ?? null,
        unit: t?.unit ?? null,
      });
    }
  }

  // ۳) توزیع pageKind
  const kinds = {};
  for (const r of recs) {
    const k = r.transcription?.pageKind ?? "no-transcription";
    kinds[k] = (kinds[k] || 0) + 1;
  }

  // ۴+۵) نقشهٔ یونیت‌ها با فرمول ۶صفحه‌ای — unit N = PDF 6(N−1)+8 .. +13
  const units = [];
  for (let n = 1; n <= 30; n++) {
    const base = 6 * (n - 1) + 8;
    const pages = [base, base + 1, base + 2, base + 3, base + 4, base + 5];
    const rows = pages.map((pg) => recs.find((r) => r.pdfPage === pg));
    const tr = rows.map((r) => r?.transcription ?? null);
    const wl1 = tr[0]?.partsOnPage?.includes("word-list") ? tr[0] : null;
    const wl2 = tr[1]?.partsOnPage?.includes("word-list") ? tr[1] : null;
    const words = [...(wl1?.wordList || []), ...(wl2?.wordList || [])];
    const passagePage = tr[4]?.partsOnPage?.includes("passage") ? tr[4] : null;
    const rcPage = tr[5]?.partsOnPage?.includes("reading-comprehension") ? tr[5] : null;
    const exPages = [tr[2], tr[3]].filter(
      (x) => x && x.partsOnPage?.includes("exercises"),
    );
    const exBlocks = exPages.reduce((s, x) => s + (x.exercises || []).length, 0);
    const exItems = exPages.reduce(
      (s, x) => s + (x.exercises || []).reduce((s2, e) => s2 + (e.items || []).length, 0),
      0,
    );
    const exWordBank = exPages.reduce(
      (s, x) => s + (x.exercises || []).reduce((s2, e) => s2 + (e.wordBank || []).length, 0),
      0,
    );
    const row = {
      unit: n,
      pdfRange: [pages[0], pages[5]],
      captured: rows.map((r) => !!r),
      unitFieldMatches: tr.map((x) => (x?.unit ?? null) === n),
      unitFieldPrinted: tr.map((x) => (x?.unit ?? null)),
      unitTitle: tr[0]?.unitTitle ?? null,
      footers: tr.map((x) => x?.footer ?? null),
      partsOnPage: tr.map((x) => x?.partsOnPage ?? null),
      wordCount: words.length,
      wordIdxSpan: words.length ? [words[0].idx, words[words.length - 1].idx] : null,
      // idx قرارداد رونویسی = ترتیب صفحه‌ای per-page — نه شمارهٔ چاپی کتاب (ادجودیشن ۲۰۲۶-۱۲-۲۱:
      // کتاب روی صفحهٔ دوم واژه‌لیست شمارهٔ چاپی ۱۱..۲۰ ندارد؛ VLM اکثراً ۱..۱۰ می‌شمارد،
      // یونیت ۱ استثناً ۱۱..۲۰) — سنجهٔ درست: پیوستگی per-page + طول کل ۲۰
      wordIdxPerPage: [wl1?.wordList || [], wl2?.wordList || []].map((arr) => arr.map((w) => w.idx)),
      wordIdxPerPageContinuous: [wl1?.wordList || [], wl2?.wordList || []].map(
        (arr) => arr.every((w, i) => w.idx === i + 1),
      ),
      wordIdxNumberingVariant: [wl1?.wordList || [], wl2?.wordList || []].map(
        (arr) => (arr.length && arr[0].idx === 1 ? "1..N (per-page ordinal)" : arr.length ? `${arr[0].idx}..${arr[arr.length - 1].idx} (continued)` : "none"),
      ),
      exerciseBlocks: exBlocks,
      exerciseItems: exItems,
      exerciseWordBank: exWordBank,
      passageTitle: passagePage?.passage?.title ?? null,
      passageLines: passagePage?.passage?.lines?.length ?? 0,
      rcQuestions: (rcPage?.readingComprehension || []).length,
      rcMcq: (rcPage?.readingComprehension || []).filter((q) => !q.writtenResponse).length,
      rcWritten: (rcPage?.readingComprehension || []).filter((q) => q.writtenResponse).length,
      deviations: [],
    };
    // انحرافات فرمولی — ثبت صادقانه، صفر اصلاح خاموش
    if (row.wordCount !== 20) row.deviations.push(`wordCount=${row.wordCount} (expect 20)`);
    if (row.wordIdxPerPageContinuous.some((c) => c === false))
      row.deviations.push("per-page word idx not contiguous");
    if (!passagePage) row.deviations.push("no passage page at +4");
    if (row.rcQuestions !== 5) row.deviations.push(`rcQuestions=${row.rcQuestions} (expect 5)`);
    if (row.rcMcq !== 4) row.deviations.push(`rcMcq=${row.rcMcq} (expect 4)`);
    if (row.rcWritten !== 1) row.deviations.push(`rcWritten=${row.rcWritten} (expect 1)`);
    // فیلد unit فقط روی صفحات واژه‌لیست (+0/+1) معیار است — «Unit N» فقط آنجا چاپ می‌شود؛
    // روی +2..+5 هیچ شمارهٔ یونیت چاپی نیست (ادجودیشن بصری صفحهٔ ۱۶ — رندر محلی) ⇒ مقدارِ
    // غیر-null آنجا نویز استنتاج VLM است — ثبت می‌شود ولی FLAG نمی‌شود
    for (let i = 0; i < 2; i++) {
      if (tr[i] && tr[i].unit != null && tr[i].unit !== n)
        row.deviations.push(`wl page +${i} unitField=${tr[i].unit} (printed-unit mismatch)`);
    }
    units.push(row);
  }
  const unitsClean = units.filter((u) => u.deviations.length === 0).length;
  const totals = {
    words: units.reduce((s, u) => s + u.wordCount, 0),
    passages: units.filter((u) => u.passageTitle).length,
    passageLines: units.reduce((s, u) => s + u.passageLines, 0),
    rcQuestions: units.reduce((s, u) => s + u.rcQuestions, 0),
    rcMcq: units.reduce((s, u) => s + u.rcMcq, 0),
    rcWritten: units.reduce((s, u) => s + u.rcWritten, 0),
    exerciseBlocks: units.reduce((s, u) => s + u.exerciseBlocks, 0),
    exerciseItems: units.reduce((s, u) => s + u.exerciseItems, 0),
    exerciseWordBank: units.reduce((s, u) => s + u.exerciseWordBank, 0),
  };

  // ۷) Appendix / Index / back-cover + تکرار Index
  const appendixPages = recs.filter((r) => r.pdfPage >= 188 && r.pdfPage <= 191);
  const idxPages = recs.filter((r) => r.pdfPage >= 192 && r.pdfPage <= 197);
  const backCover = recs.find((r) => r.pdfPage === 198);
  const idxLines = (from, to) => {
    const out = [];
    for (const r of recs.filter((x) => x.pdfPage >= from && x.pdfPage <= to))
      for (const b of r.transcription?.blocks || [])
        for (const l of b.lines || []) out.push(normLine(l));
    return out.filter((l) => l.length > 0);
  };
  // نرمال‌سازی نقطه‌راهنما: تعداد نقطه‌ها بین دو رونویسی مستقل متغیر است — فروپاشی به « … »
  const dotNorm = (s) => s.replace(/\s*\.{2,}\s*/g, " … ").replace(/\s+/g, " ").trim();
  const idxSet = (from, to) => new Set(idxLines(from, to).map(dotNorm));
  const jac = (A, B) => {
    let inter = 0;
    for (const w of B) if (A.has(w)) inter++;
    const u = A.size + B.size - inter;
    return u ? inter / u : 1;
  };
  // راستی‌آزمایی ریسک ۵ نقشه (حدس A0: ۱۹۴–۱۹۷ تکرار ۱۹۲–۱۹۳) — مقایسهٔ جفتی هر سه بلوک:
  // کشف A1 (ادجودیشن مکانیکی + بصری): تکرار واقعی = ۱۹۶–۱۹۷ ≈ ۱۹۴–۱۹۵ (فوترها هم تکراری‌اند
  // ۱۹۴/۱۹۵ روی ۱۹۶/۱۹۷)؛ ۱۹۲–۱۹۳ نیمهٔ نخست Index (A–M) — رابطهٔ تکراری با ۱۹۴–۱۹۷ ندارد
  const idxA = idxSet(192, 193);
  const idxB = idxSet(194, 195);
  const idxC = idxSet(196, 197);
  const indexDuplication = {
    headPages: [192, 193],
    midPages: [194, 195],
    tailPages: [196, 197],
    lines: { head: idxLines(192, 193).length, mid: idxLines(194, 195).length, tail: idxLines(196, 197).length },
    unique: { head: idxA.size, mid: idxB.size, tail: idxC.size },
    jaccard: {
      headVsMid: +jac(idxA, idxB).toFixed(4),
      midVsTail: +jac(idxB, idxC).toFixed(4),
      headVsTail: +jac(idxA, idxC).toFixed(4),
    },
    verdict:
      jac(idxB, idxC) >= 0.9
        ? "tail (196-197) duplicates mid (194-195) — head (192-193) distinct"
        : jac(idxA, idxB) >= 0.9
          ? "mid duplicates head"
          : "distinct",
  };

  // ۶+۸+۹) نشانه‌گذاری + [؟] + Track labels + pictures
  let linesTotal = 0;
  let marks = { bold: 0, italic: 0, underline: 0, unclear: 0 };
  let trackLabels = 0;
  let pictures = 0;
  for (const r of recs) {
    const lines = collectLines(r.transcription);
    linesTotal += lines.length;
    const m = countMarks(lines);
    marks.bold += m.bold; marks.italic += m.italic; marks.underline += m.underline; marks.unclear += m.unclear;
    trackLabels += (lines.join("\n").match(/Track\s+\d+-\d+/g) || []).length;
    pictures += (r.transcription?.pictures || []).length;
  }

  const result = {
    generatedAt: new Date().toISOString(),
    book: "4ew1",
    title: BOOK_TITLE,
    captureDir: DIR,
    censusScope: { pagesTotal: PAGES, filesPresent: recs.length, missing },
    statusCounts: byStatus,
    footerContract: {
      modeDelta,
      contract: `footer = pdf ${modeDelta >= 0 ? "+" : ""}${modeDelta}`,
      footerChecked,
      footerNull,
      footerNullCount: footerNull.length,
      footerMismatch,
      footerMismatchCount: footerMismatch.length,
      deltaHistogram: deltas,
    },
    pageKindDistribution: kinds,
    unitFormula: "unit N = PDF 6(N−1)+8 .. 6(N−1)+13 — ۶ صفحه: +0/+1 word-list (۱۰+۱۰) · +2/+3 exercises · +4 passage · +5 RC",
    unitCoverage: {
      unitsTotal: 30,
      unitsClean,
      unitsWithDeviations: units.filter((u) => u.deviations.length > 0).map((u) => ({ unit: u.unit, deviations: u.deviations })),
      perUnit: units,
    },
    lockedCounts: {
      expected: { words: 600, passages: 30, rcQuestions: 150, rcPerUnit: 5 },
      actual: totals,
      verdict: {
        words: totals.words === 600 ? "MATCH" : "DEVIATION",
        passages: totals.passages === 30 ? "MATCH" : "DEVIATION",
        rcQuestions: totals.rcQuestions === 150 ? "MATCH" : "DEVIATION",
      },
    },
    appendixCoverage: {
      pdfRange: [188, 191],
      captured: appendixPages.length,
      kinds: appendixPages.map((r) => ({ pdfPage: r.pdfPage, kind: r.transcription?.pageKind ?? null, footer: r.transcription?.footer ?? null })),
    },
    indexCoverage: {
      pdfRange: [192, 197],
      captured: idxPages.length,
      kinds: idxPages.map((r) => ({ pdfPage: r.pdfPage, kind: r.transcription?.pageKind ?? null, footer: r.transcription?.footer ?? null })),
      indexDuplication,
    },
    backCover: { pdfPage: 198, kind: backCover?.transcription?.pageKind ?? null, footer: backCover?.transcription?.footer ?? null },
    marking: { linesTotal, ...marks, unclearRate: linesTotal ? +((marks.unclear / linesTotal) * 100).toFixed(3) + "%" : "0%" },
    audioTrackLabelsPrinted: { count: trackLabels, policy: "OUT-OF-SCOPE — صفر دانلود صوت؛ فقط متن چاپی رونویسی شد" },
    pictures: { notes: pictures, policy: "O2 — صفر بایت تصویر؛ فقط یادداشت متنی per-page" },
  };
  const out = `docs/qa/4ew1-a1-census-${suffix}.json`;
  writeFileSync(out, JSON.stringify(result, null, 2), "utf8");
  const s = (o) => JSON.stringify(o);
  console.log(`census → ${out}`);
  console.log(`files ${recs.length}/${PAGES} · status ${s(byStatus)} · missing ${s(missing)}`);
  console.log(`footer mode ${modeDelta} (footer=pdf${modeDelta >= 0 ? "+" : ""}${modeDelta}) · checked=${footerChecked} · null=${footerNull.length} · mismatch=${footerMismatch.length}`);
  console.log(`kinds ${s(kinds)}`);
  console.log(`units clean ${unitsClean}/30 · words=${totals.words}/600 · passages=${totals.passages}/30 · rc=${totals.rcQuestions}/150 (mcq=${totals.rcMcq} written=${totals.rcWritten}) · exerciseBlocks=${totals.exerciseBlocks} · exerciseItems=${totals.exerciseItems} · wordBank=${totals.exerciseWordBank}`);
  if (units.filter((u) => u.deviations.length > 0).length)
    console.log(`unitDeviations ${s(units.filter((u) => u.deviations.length > 0).map((u) => ({ unit: u.unit, deviations: u.deviations })))}`);
  console.log(`appendix ${appendixPages.length}/4 · index ${idxPages.length}/6 (duplication: ${indexDuplication.verdict} jaccard=${indexDuplication.jaccard}) · backCover kind=${result.backCover.kind}`);
  console.log(`lines=${linesTotal} · **bold**=${marks.bold} · *italic*=${marks.italic} · __underline__=${marks.underline} · [?]=${marks.unclear} (${result.marking.unclearRate}) · TrackLabels=${trackLabels} · pictures=${pictures}`);
  if (footerMismatch.length) console.log(`footerMismatch ${s(footerMismatch)}`);
}

const BOOK_TITLE =
  "4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)";

main();
