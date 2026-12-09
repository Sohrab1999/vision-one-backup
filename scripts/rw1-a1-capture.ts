/**
 * RW1-A1 — استخراج مکانیکی محض «Reading for the Real World 1» (صفر فراخوان AI)
 * ① کپچر per-page با pdftotext → JSON خام در docs/qa/rw1-capture/pages/
 * ② پروب ۳ صفحهٔ لنگری آفست (American Superstitions/5 · Bigfoot/11 · Rating Companies/143) + فوترها
 * ③ سرشمارسش بلوک‌ها با نرمال‌سازی فاصله‌حرفی (R eading → Reading)
 * خروجی‌ها: pages/page-NNN.json · rw1-full.txt · capture-manifest.json · offset-probe.json · block-sweep.json
 */
import { execSync, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PDF = path.join(ROOT, "upload", "Reading for the Real World 1.pdf");
const OUT = path.join(ROOT, "docs", "qa", "rw1-capture");
const PAGES_DIR = path.join(OUT, "pages");
const TOTAL = 148;
const pad = (n: number) => String(n).padStart(3, "0");

if (!existsSync(PDF)) throw new Error(`PDF not found: ${PDF}`);
mkdirSync(PAGES_DIR, { recursive: true });

// ---------- ① per-page capture ----------
const pdfSha = createHash("sha256").update(readFileSync(PDF)).digest("hex");
const pdfBytes = readFileSync(PDF).length;
const pdftotextVersion = execSync("pdftotext -v 2>&1 | head -1 || true")
  .toString()
  .trim();

const perPage: Array<{
  page: number;
  charCount: number;
  lineCount: number;
  nonEmptyLines: number;
  tracks: number[];
  lineNumbers: number[];
  hasFooterNumber: number | null;
}> = [];

const deSpaced = (s: string) => s.replace(/\b([A-Z]) (?=[a-z])/g, "$1");

for (let p = 1; p <= TOTAL; p++) {
  const txt = execFileSync(
    "pdftotext",
    ["-f", String(p), "-l", String(p), "-enc", "UTF-8", PDF, "-"],
    { maxBuffer: 16 * 1024 * 1024 },
  )
    .toString()
    .replace(/\r/g, "");
  const lines = txt.split("\n").map((s) => s.replace(/\s+$/, ""));
  const nonEmpty = lines.filter((l) => l.trim().length > 0);

  const tracks: number[] = [];
  for (const m of txt.matchAll(/Track\s+(\d+)/g)) tracks.push(Number(m[1]));

  const lineNumbers: number[] = [];
  for (const l of nonEmpty) {
    const t = l.trim();
    if (/^[0-9]+$/.test(t)) lineNumbers.push(Number(t));
  }

  // فوتر شمارهٔ صفحهٔ چاپی — آخرین خط غیرخالی اگر فقط عدد باشد
  let footer: number | null = null;
  if (nonEmpty.length > 0) {
    const last = nonEmpty[nonEmpty.length - 1].trim();
    if (/^[0-9]{1,3}$/.test(last)) footer = Number(last);
  }

  const rec = {
    page: p,
    charCount: txt.length,
    lineCount: lines.length,
    nonEmptyLines: nonEmpty.length,
    tracks: [...new Set(tracks)],
    lineNumbers,
    hasFooterNumber: footer,
  };
  perPage.push(rec);
  writeFileSync(
    path.join(PAGES_DIR, `page-${pad(p)}.json`),
    JSON.stringify({ ...rec, lines }, null, 1),
  );
}

// متن کامل کتاب (مرجع grep)
const fullText = execFileSync("pdftotext", ["-enc", "UTF-8", PDF, "-"], {
  maxBuffer: 64 * 1024 * 1024,
}).toString();
writeFileSync(path.join(OUT, "rw1-full.txt"), fullText);

const totalChars = fullText.length;
const totalWords = fullText.split(/\s+/).filter(Boolean).length;

// ---------- ② offset probe — ۳ لنگر + TOC-detection ----------
const ANCHORS: Array<{ title: string; printPage: number; re: RegExp }> = [
  { title: "American Superstitions", printPage: 5, re: /American\s+Superstitions/i },
  { title: "Bigfoot", printPage: 11, re: /\bBigfoot\b/i },
  { title: "Rating Companies", printPage: 143, re: /Rating\s+Companies/i },
];

// صفحات TOC: صفحه‌ای که ≥۳ عنوان لنگر/یونیت در آن حاضر است
const tocMarkers = [
  /American\s+Superstitions/i,
  /\bBigfoot\b/i,
  /Rating\s+Companies/i,
  /Strange\s*&?\s*Unusual/i,
  /Computers\s*&?\s*Technology/i,
  /Space\s*&?\s*Exploration/i,
];

const pageTexts = perPage.map((r) => {
  const j = JSON.parse(
    readFileSync(path.join(PAGES_DIR, `page-${pad(r.page)}.json`), "utf8"),
  );
  return { page: r.page, text: (j.lines as string[]).join("\n") };
});

const tocPages = pageTexts
  .filter((pt) => tocMarkers.filter((re) => re.test(pt.text)).length >= 3)
  .map((pt) => pt.page);

const probe: Record<string, unknown> = {};
for (const a of ANCHORS) {
  const hits = pageTexts
    .filter((pt) => a.re.test(pt.text))
    .map((pt) => {
      const lines: string[] = JSON.parse(
        readFileSync(path.join(PAGES_DIR, `page-${pad(pt.page)}.json`), "utf8"),
      ).lines;
      const idx = lines.findIndex((l) => a.re.test(deSpaced(l)));
      return {
        page: pt.page,
        isTocPage: tocPages.includes(pt.page),
        lineIndex: idx,
        context: lines.slice(Math.max(0, idx - 1), idx + 3),
        footerNumber: perPage[pt.page - 1].hasFooterNumber,
      };
    });
  probe[a.title] = { printPage: a.printPage, pdfHits: hits };
}

// فوترهای ۸ و ۱۶ (لنگرهای A0)
const footerProbe = {
  pdf8: perPage[7].hasFooterNumber,
  pdf16: perPage[15].hasFooterNumber,
  pdf5: perPage[4].hasFooterNumber,
  pdf6: perPage[5].hasFooterNumber,
  pdf143: perPage[142].hasFooterNumber,
  pdf144: perPage[143].hasFooterNumber,
};

writeFileSync(
  path.join(OUT, "offset-probe.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      method: "pdftotext per-page grep — مکانیکی صفر AI",
      tocPagesDetected: tocPages,
      anchors: probe,
      footerProbe,
      a0Candidate: 0,
      note: "تثبیت نهایی آفست = تحلیل این خروجی در سند مواد A1",
    },
    null,
    2,
  ),
);

// ---------- ③ block sweep با نرمال‌سازی فاصله‌حرفی ----------
const BLOCKS: Array<{ name: string; lineRe: RegExp; anyRe: RegExp }> = [
  { name: "Pre-Reading Questions", lineRe: /^Pre-Reading Questions\s*$/i, anyRe: /Pre-Reading\s+Questions/i },
  { name: "Vocabulary Preview", lineRe: /^Vocabulary Preview\s*$/i, anyRe: /Vocabulary\s+Preview/i },
  { name: "Reading Comprehension", lineRe: /^Reading Comprehension\s*$/i, anyRe: /Reading\s+Comprehension/i },
  { name: "Summary", lineRe: /^Summary\s*$/i, anyRe: /\bSummary\b/i },
  { name: "Vocabulary Extension", lineRe: /^Vocabulary Extension\s*$/i, anyRe: /Vocabulary\s+Extension/i },
  { name: "Supplemental Reading", lineRe: /^Supplemental Reading\s*$/i, anyRe: /Supplemental\s+Reading/i },
  { name: "Discussion", lineRe: /^Discussion\s*$/i, anyRe: /\bDiscussion\b/i },
];

const sweep: Array<{
  block: string;
  standaloneCount: number;
  anyCount: number;
  pages: number[];
}> = [];
for (const b of BLOCKS) {
  let standalone = 0;
  let any = 0;
  const pages: number[] = [];
  for (const pt of pageTexts) {
    const normLines = (JSON.parse(
      readFileSync(path.join(PAGES_DIR, `page-${pad(pt.page)}.json`), "utf8"),
    ).lines as string[]).map(deSpaced);
    const st = normLines.filter((l) => b.lineRe.test(l)).length;
    const an = normLines.filter((l) => b.anyRe.test(l)).length;
    standalone += st;
    any += an;
    if (st > 0) pages.push(pt.page);
  }
  sweep.push({ block: b.name, standaloneCount: standalone, anyCount: any, pages });
}

// Track refs کل کتاب + تعداد تطبیق‌های ۶آیتمی Vocabulary Preview
const trackRefs = [...fullText.matchAll(/Track\s+(\d+)/g)].map((m) => Number(m[1]));
const uniqueTracks = [...new Set(trackRefs)].sort((x, y) => x - y);

writeFileSync(
  path.join(OUT, "block-sweep.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      normalization: "de-space: \\b([A-Z]) (?=[a-z]) → $1 (R eading → Reading)",
      blocks: sweep,
      trackRefs: { total: trackRefs.length, unique: uniqueTracks, min: Math.min(...uniqueTracks), max: Math.max(...uniqueTracks) },
      lineNumbersTotal: perPage.reduce((s, r) => s + r.lineNumbers.length, 0),
    },
    null,
    2,
  ),
);

// ---------- manifest ----------
const manifest = {
  step: "rw1-A1",
  generatedAt: new Date().toISOString(),
  source: {
    file: "upload/Reading for the Real World 1.pdf",
    sha256: pdfSha,
    bytes: pdfBytes,
    pages: TOTAL,
    matchesRoadmapA0: pdfSha === "44c5a3fbe255a0351fc5d8873d7ceae1374d012e8d4974d71c197bd91e05a2fe",
  },
  method: "pdftotext per-page (-enc UTF-8، ترتیب خواندن پیش‌فرض بدون -layout) — مکانیکی محض، صفر AI",
  tool: pdftotextVersion,
  totals: {
    chars: totalChars,
    words: totalWords,
    emptyPages: perPage.filter((r) => r.charCount === 0).map((r) => r.page),
    zeroCharPages: perPage.filter((r) => r.charCount === 0).length,
  },
  outputs: {
    perPageDir: "docs/qa/rw1-capture/pages/page-001..148.json",
    fullText: "docs/qa/rw1-capture/rw1-full.txt",
    offsetProbe: "docs/qa/rw1-capture/offset-probe.json",
    blockSweep: "docs/qa/rw1-capture/block-sweep.json",
  },
};
writeFileSync(path.join(OUT, "capture-manifest.json"), JSON.stringify(manifest, null, 2));

console.log("RW1-A1 CAPTURE-OK");
console.log(`sha256=${pdfSha.slice(0, 8)} pages=${TOTAL} chars=${totalChars} words=${totalWords}`);
console.log(`emptyPages=[${manifest.totals.emptyPages.join(",")}]`);
console.log(`tocPages=[${tocPages.join(",")}]`);
for (const s of sweep) console.log(`${s.block}: standalone=${s.standaloneCount} any=${s.anyCount}`);
console.log(`tracks: total=${trackRefs.length} unique=[${uniqueTracks[0]}..${uniqueTracks[uniqueTracks.length - 1]}] n=${uniqueTracks.length}`);
console.log(`footers: pdf5=${footerProbe.pdf5} pdf6=${footerProbe.pdf6} pdf8=${footerProbe.pdf8} pdf16=${footerProbe.pdf16} pdf143=${footerProbe.pdf143} pdf144=${footerProbe.pdf144}`);
