// TYV A1 — G1-S43 census سراسری مکانیکی (فقط خواندنی — census بدون دست‌کاری کپچرها)
// ─────────────────────────────────────────────────────────────────────────────
// مأموریت: تجمیع مکانیکی ۴۸۹ JSON کپچر A1 (biz ۹۸ · elem ۹۶ · pri ۱۴۲ · upp ۱۵۳) ⇒ census سراسری:
//   شمار تمرین/آیتم/فوتر/[؟]/[N/A]/تصویر/باکس/unc per book + فهرست صفحات فوتر-null یا پرچم‌دار ([؟] و [N/A])
//   + نرخ [؟] per book + وضعیت پوشش (فایل‌های یکتا page-NNN.json) + اتصال زنجیرهٔ فوتر per book.
// قرارداد: صفر نوشتن در docs/qa/tyv-capture-<book>/a1/ — خروجی فقط docs/qa/tyv-a1-census-<date>.json.
// منبع گام: دفتر گام‌های کوچک 02 §۲ (G1-S43) — فرمان مالک trace 1a22ff4ca48f3625 (مأموریت چندگامی S06..S13 ⇒ G1).
//
// بازتولید از Clone صرف (PDFها نزد مالک — نیازی به PDF نیست؛ فقط کپچرهای داخل ریپو):
//   bun scripts/tyv-a1-census.mjs 2026-12-01
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";

const DATE = process.argv[2] ?? "2026-12-01";
const BOOKS = [
  { id: "tyv-biz", key: "biz", dir: "docs/qa/tyv-capture-biz/a1", pages: 98, footerOffset: 3 },
  { id: "tyv-elem", key: "elem", dir: "docs/qa/tyv-capture-elem/a1", pages: 96, footerOffset: -1 },
  { id: "tyv-pri", key: "tyv-pri", dir: "docs/qa/tyv-capture-pri/a1", pages: 142, footerOffset: -2 },
  { id: "tyv-upp", key: "tyv-upp", dir: "docs/qa/tyv-capture-upp/a1", pages: 153, footerOffset: -3 },
];

const walk = (obj, fn) => {
  if (obj === null || typeof obj !== "object") return;
  if (Array.isArray(obj)) { for (const v of obj) walk(v, fn); return; }
  for (const [k, v] of Object.entries(obj)) { fn(k, v); walk(v, fn); }
};

function analyzeBook(cfg) {
  const files = readdirSync(cfg.dir).filter((f) => /^page-\d+\.json$/.test(f)).sort();
  const capturedPages = files.map((f) => parseInt(f.match(/^page-(\d+)\.json$/)[1], 10));
  const missing = [];
  for (let p = 1; p <= cfg.pages; p++) {
    if (!existsSync(`${cfg.dir}/page-${String(p).padStart(3, "0")}.json`)) missing.push(p);
  }
  let ex = 0, items = 0, boxes = 0, pics = 0, unc = 0, qm = 0, na = 0;
  let footerOk = 0, footerNull = 0, footerMismatch = 0;
  const footerNullPages = [], footerMismatchPages = [], flaggedPages = [], statusCounts = {}, attemptsCounts = {};
  const statuses = [];
  for (const f of files) {
    const j = JSON.parse(readFileSync(`${cfg.dir}/${f}`, "utf8"));
    const page = parseInt(f.match(/^page-(\d+)\.json$/)[1], 10);
    const t = j.transcription ?? {};
    ex += t.exercises?.length ?? 0;
    items += (t.exercises ?? []).reduce((a, e) => a + (e.items?.length ?? 0), 0);
    boxes += t.boxesAndLists?.length ?? 0;
    pics += t.pictures?.length ?? 0;
    unc += t.unclassified?.length ?? 0;
    const raw = JSON.stringify(t);
    const q = (raw.match(/\[\?\]/g) ?? []).length;
    const n = (raw.match(/\[N\/A\]/g) ?? []).length;
    qm += q; na += n;
    if (q > 0 || n > 0) flaggedPages.push({ page, flags: { "؟": q, "N/A": n } });
    statusCounts[j.status] = (statusCounts[j.status] ?? 0) + 1;
    const att = String(j.provenance?.attempts ?? "?");
    attemptsCounts[att] = (attemptsCounts[att] ?? 0) + 1;
    statuses.push(j.status);
    const expF = page + cfg.footerOffset;
    if (t.footer === null || t.footer === undefined) { footerNull++; footerNullPages.push(page); }
    else if (t.footer === expF) footerOk++;
    else { footerMismatch++; footerMismatchPages.push({ page, footer: t.footer, expected: expF }); }
  }
  return {
    book: cfg.key, bookId: cfg.id, pagesTotal: cfg.pages,
    filesUnique: files.length, missingPages: missing,
    coverageComplete: missing.length === 0,
    exercises: ex, items: items, boxesAndLists: boxes, pictures: pics, unclassified: unc,
    uncertainty: { "؟": qm, "N/A": na, ratePercent: +((qm / Math.max(1, items)) * 100).toFixed(3) },
    footer: { footerOffset: cfg.footerOffset, okAgainstContract: footerOk, nullCount: footerNull, mismatchCount: footerMismatch, nullPages: footerNullPages, mismatchPages: footerMismatchPages },
    flaggedPages,
    statusCounts, attemptsCounts,
    allStatusOk: statuses.every((x) => x === "ok"),
  };
}

const out = {
  meta: {
    gate: "G1-S43 — census سراسری مکانیکی فاز A1 (فقط خواندنی — صفر دست‌کاری کپچرها)",
    sourceProtocol: "دفتر گام‌های کوچک 02 §۲ G1-S43",
    ownerCommandTrace: "1a22ff4ca48f3625",
    date: DATE,
    jalali: "۱۴۰۵/۹/۱۰",
    script: "scripts/tyv-a1-census.mjs (tracked)",
    reproduce: "bun scripts/tyv-a1-census.mjs 2026-12-01",
    captureDirs: BOOKS.map((b) => b.dir),
    note: "صفر نوشتن در پوشه‌های کپچر — صفر ادغام خاموش — پرچم‌دارها فقط فهرست می‌شوند؛ رأی دوگذر و رأی مالک در G1-S44/S45",
  },
  totalA1: null,
  books: BOOKS.map(analyzeBook),
};
out.totalA1 = {
  pagesTotal: 489,
  filesUnique: out.books.reduce((a, b) => a + b.filesUnique, 0),
  coverageComplete: out.books.every((b) => b.coverageComplete),
  exercises: out.books.reduce((a, b) => a + b.exercises, 0),
  items: out.books.reduce((a, b) => a + b.items, 0),
  boxesAndLists: out.books.reduce((a, b) => a + b.boxesAndLists, 0),
  pictures: out.books.reduce((a, b) => a + b.pictures, 0),
  unclassified: out.books.reduce((a, b) => a + b.unclassified, 0),
  uncertainty: {
    "؟": out.books.reduce((a, b) => a + b.uncertainty["؟"], 0),
    "N/A": out.books.reduce((a, b) => a + b.uncertainty["N/A"], 0),
  },
  allStatusOk: out.books.every((b) => b.allStatusOk),
};

const path = `docs/qa/tyv-a1-census-${DATE}.json`;
writeFileSync(path, JSON.stringify(out, null, 2), "utf8");
for (const b of out.books) {
  console.log(`${b.book}: files=${b.filesUnique}/${b.pagesTotal} ex=${b.exercises} items=${b.items} box=${b.boxesAndLists} pic=${b.pictures} unc=${b.unclassified} [؟]=${b.uncertainty["؟"]} [NA]=${b.uncertainty["N/A"]} rate=${b.uncertainty.ratePercent}% footer contract-ok/null/mismatch=${b.footer.okAgainstContract}/${b.footer.nullCount}/${b.footer.mismatchCount} flagged=${JSON.stringify(b.flaggedPages)} allOk=${b.allStatusOk}`);
}
console.log(`TOTAL A1: files=${out.totalA1.filesUnique}/489 ex=${out.totalA1.exercises} items=${out.totalA1.items} [؟]=${out.totalA1.uncertainty["؟"]} [NA]=${out.totalA1.uncertainty["N/A"]} coverageComplete=${out.totalA1.coverageComplete} → ${path}`);
