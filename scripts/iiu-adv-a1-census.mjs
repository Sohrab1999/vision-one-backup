// iiu-adv A1 — شمارسش مکانیکی کامل block-sweep (فقط-خواندنی روی کپچر خام) — کتاب ۲۱م قفسه
// ─────────────────────────────────────────────────────────────────────────────
// عین الگوی tyv-a1-census.mjs (G1-S43) — روی docs/qa/iiu-adv-capture/a1/page-NNN.json اجرا می‌شود و
// صفر تغییر در کپچرها/کد/db می‌دهد. خروجی: docs/qa/iiu-adv-a1-census-2026-12-11.json
//
// سنجه‌ها:
//  ۱) وضعیت per-page (ok / parse-failed / vision-failed) + فهرست ناموفق‌ها
//  ۲) قرارداد فوتر مکشوف: مود (footer − pdfPage) برای صفحات دارای فوتر + فهرست صفحات footer=null (ساختاری)
//     + فهرست انحراف از قرارداد مود — تثبیت نهایی آفست A1 (نقشه §۳: کاندید +۳ ⇒ footer = pdf−3)
//  ۳) توزیع pageKind (cover/front-matter/toc/using-this-book/unit/key/phonemic/index/ads/back-cover/other)
//  ۴) پوشش ۶۰ یونیت: برای N=1..60 چپ=PDF 7+2N (unit==N · side=presentation · unitTitle) و
//     راست=PDF 8+2N (unit==N · side=exercises) — فهرست هر گپ/ناهم‌خوانی
//  ۵) پوشش Key (PDF 129..163 · kind=key) و phonemic (164) و Index (165..189) — نقشه §۱
//  ۶) بلوک‌ها: جمع per-kind (table/paragraph/error-warning/exercise/answer/index-entry/…) +
//     تمرین‌ها (kind=exercise روی صفحات side=exercises) و آیتم‌های تمرین (lines) per-unit
//  ۷) نشانه‌گذاری معنایی: شمارش **bold** · *italic* · __underline__ در همهٔ خطوط (ریسک ۲ نقشه §۵)
//     + شمارش [؟] ("[?]") per book (نرخ ابهام رونویسی — عین سنجهٔ TYV)
//  ۸) فهرست انحرافات خام (deviations) برای سند مواد G1 — صفر اصلاح خاموش (عین قاعدهٔ TYV)
//
// بازتولید: bun scripts/iiu-adv-a1-census.mjs [date-suffix=2026-12-11]

import { readFileSync, existsSync, writeFileSync } from "node:fs";

const PAGES = 189;
const DIR = "docs/qa/iiu-adv-capture/a1";
const pad3 = (n) => String(n).padStart(3, "0");

const collectLines = (t) => {
  const out = [];
  if (!t) return out;
  for (const b of t.blocks || []) for (const l of b.lines || []) out.push(l);
  for (const l of t.unclassified || []) out.push(l);
  return out;
};

function main() {
  const suffix = process.argv[2] || "2026-12-11";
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
  const footerMismatch = [];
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
  const modeDelta = Object.entries(deltas).sort((a, b) => b[1] - a[1])[0]?.[0];
  const modeDeltaN = Number(modeDelta);
  for (const r of recs) {
    const t = r.transcription;
    const f = t && typeof t.footer === "number" ? t.footer : null;
    if (f != null && f - r.pdfPage !== modeDeltaN) {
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

  // ۴) پوشش ۶۰ یونیت
  const units = [];
  for (let n = 1; n <= 60; n++) {
    const lp = 7 + 2 * n;
    const rp = 8 + 2 * n;
    const L = recs.find((r) => r.pdfPage === lp);
    const R = recs.find((r) => r.pdfPage === rp);
    const Lt = L?.transcription;
    const Rt = R?.transcription;
    const row = {
      unit: n,
      leftPdf: lp,
      rightPdf: rp,
      leftCaptured: !!Lt,
      rightCaptured: !!Rt,
      leftUnitMatch: Lt?.unit === n,
      rightUnitMatch: Rt?.unit === n,
      leftSide: Lt?.side ?? null,
      rightSide: Rt?.side ?? null,
      leftTitle: Lt?.unitTitle ?? null,
      leftFooter: Lt?.footer ?? null,
      rightFooter: Rt?.footer ?? null,
      exerciseBlocks: 0,
      exerciseItems: 0,
      sectionLetters: (Lt?.blocks || []).filter((b) => b.kind === "section-heading" && b.label).map((b) => b.label),
      tables: (Lt?.blocks || []).filter((b) => b.kind === "table").length,
      errorWarnings: (Lt?.blocks || []).filter((b) => b.kind === "error-warning").length,
    };
    if (Rt) {
      row.exerciseBlocks = (Rt.blocks || []).filter((b) => b.kind === "exercise").length;
      row.exerciseItems = (Rt.blocks || [])
        .filter((b) => b.kind === "exercise")
        .reduce((s, b) => s + (b.lines || []).length, 0);
    }
    units.push(row);
  }
  const unitsComplete = units.filter(
    (u) => u.leftCaptured && u.rightCaptured && u.leftUnitMatch && u.rightUnitMatch &&
      u.leftSide === "presentation" && u.rightSide === "exercises",
  ).length;
  const unitIssues = units.filter(
    (u) => !(u.leftCaptured && u.rightCaptured && u.leftUnitMatch && u.rightUnitMatch &&
      u.leftSide === "presentation" && u.rightSide === "exercises"),
  ).map((u) => ({
    unit: u.unit,
    leftPdf: u.leftPdf,
    rightPdf: u.rightPdf,
    leftCaptured: u.leftCaptured,
    rightCaptured: u.rightCaptured,
    leftUnitMatch: u.leftUnitMatch,
    rightUnitMatch: u.rightUnitMatch,
    leftSide: u.leftSide,
    rightSide: u.rightSide,
  }));

  // ۵) پوشش Key/phonemic/Index
  const keyPages = recs.filter((r) => r.pdfPage >= 129 && r.pdfPage <= 163);
  const keyOk = keyPages.filter((r) => r.transcription?.pageKind === "key").map((r) => r.pdfPage);
  const keyOdd = keyPages.filter((r) => r.transcription && r.transcription.pageKind !== "key")
    .map((r) => ({ pdfPage: r.pdfPage, kind: r.transcription.pageKind, footer: r.transcription.footer }));
  const phon = recs.find((r) => r.pdfPage === 164);
  const idxPages = recs.filter((r) => r.pdfPage >= 165 && r.pdfPage <= 189);
  const idxOk = idxPages.filter((r) => r.transcription?.pageKind === "index").map((r) => r.pdfPage);
  const idxOdd = idxPages.filter((r) => r.transcription && r.transcription.pageKind !== "index")
    .map((r) => ({ pdfPage: r.pdfPage, kind: r.transcription.pageKind, footer: r.transcription.footer }));

  // ۶) بلوک‌ها
  const blockKinds = {};
  let blocksTotal = 0;
  for (const r of recs) {
    for (const b of r.transcription?.blocks || []) {
      blocksTotal++;
      blockKinds[b.kind] = (blockKinds[b.kind] || 0) + 1;
    }
  }
  const exerciseBlocksTotal = units.reduce((s, u) => s + u.exerciseBlocks, 0);
  const exerciseItemsTotal = units.reduce((s, u) => s + u.exerciseItems, 0);

  // ۷) نشانه‌گذاری + [؟]
  let bold = 0, italic = 0, underline = 0, unclear = 0, linesTotal = 0;
  let idxEntryTotal = 0, answerTotal = 0;
  for (const r of recs) {
    const lines = collectLines(r.transcription);
    linesTotal += lines.length;
    for (const l of lines) {
      bold += (l.match(/\*\*[^*]+\*\*/g) || []).length;
      underline += (l.match(/__[^_]+__/g) || []).length;
      // *italic*: تک‌ستاره‌های مجزا (نه بخشی از **)
      italic += (l.replace(/\*\*[^*]+\*\*/g, "").match(/(^|[^*])\*([^*\n]+)\*(?!\*)/g) || []).length;
      unclear += (l.match(/\[\?\]/g) || []).length;
    }
    idxEntryTotal += (r.transcription?.blocks || []).filter((b) => b.kind === "index-entry").length;
    answerTotal += (r.transcription?.blocks || []).filter((b) => b.kind === "answer").length;
  }

  const result = {
    generatedAt: new Date().toISOString(),
    book: "iiu-adv",
    captureDir: DIR,
    censusScope: { pagesTotal: PAGES, filesPresent: recs.length, missing },
    statusCounts: byStatus,
    footerContract: {
      modeDelta: modeDeltaN,
      contract: `footer = pdf ${modeDeltaN > 0 ? "+" : ""}${modeDeltaN}`,
      footerChecked,
      footerNull,
      footerNullCount: footerNull.length,
      footerMismatch,
      footerMismatchCount: footerMismatch.length,
      deltaHistogram: deltas,
    },
    pageKindDistribution: kinds,
    unitCoverage: {
      unitsTotal: 60,
      unitsComplete,
      unitIssues,
      exerciseBlocksTotal,
      exerciseItemsTotal,
      perUnit: units,
    },
    keyCoverage: {
      expectedPdfRange: [129, 163],
      captured: keyPages.length,
      kindOk: keyOk.length,
      odd: keyOdd,
    },
    phonemicPage: { pdfPage: 164, kind: phon?.transcription?.pageKind ?? null, footer: phon?.transcription?.footer ?? null },
    indexCoverage: {
      expectedPdfRange: [165, 189],
      captured: idxPages.length,
      kindOk: idxOk.length,
      odd: idxOdd,
      indexEntries: idxEntryTotal,
    },
    blocks: { total: blocksTotal, byKind: blockKinds },
    lines: { total: linesTotal, bold, italic, underline, unclear, unclearRate: linesTotal ? +(unclear / linesTotal * 100).toFixed(3) + "%" : "0%" },
    answers: { total: answerTotal },
  };
  const out = `docs/qa/iiu-adv-a1-census-${suffix}.json`;
  writeFileSync(out, JSON.stringify(result, null, 2), "utf8");
  const s = (o) => JSON.stringify(o);
  console.log(`census → ${out}`);
  console.log(`files ${recs.length}/${PAGES} · status ${s(byStatus)} · missing ${s(missing)}`);
  console.log(`footer mode ${modeDeltaN} (footer=pdf${modeDeltaN >= 0 ? "+" : ""}${modeDeltaN}) · checked=${footerChecked} · null=${footerNull.length} · mismatch=${footerMismatch.length}`);
  console.log(`kinds ${s(kinds)}`);
  console.log(`units complete ${unitsComplete}/60 · exerciseBlocks=${exerciseBlocksTotal} · exerciseItems=${exerciseItemsTotal}`);
  if (unitIssues.length) console.log(`unitIssues ${s(unitIssues)}`);
  console.log(`key ${keyOk.length}/${keyPages.length} (odd ${s(keyOdd)}) · phonemic ${result.phonemicPage.kind} · index ${idxOk.length}/${idxPages.length} (entries ${idxEntryTotal})`);
  console.log(`blocks=${blocksTotal} · lines=${linesTotal} · **bold**=${bold} · *italic*=${italic} · __underline__=${underline} · [?]=${unclear}`);
  if (footerMismatch.length) console.log(`footerMismatch ${s(footerMismatch)}`);
}

main();
