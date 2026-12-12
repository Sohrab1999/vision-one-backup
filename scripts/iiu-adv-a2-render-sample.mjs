// iiu-adv A2 — رندر نمونهٔ G2 (صفر-AI — بازتولیدپذیر) — HTML مستقل از دادهٔ پارس‌شده
// ─────────────────────────────────────────────────────────────────────────────────────────
// ورودی: src/data/iiu-adv/units/iiu-u01..60.json + book-index.json (فقط‌خواندنی)
// خروجی: docs/qa/iiu-adv-a2-g2-render/iiu-render-sample.html — فایل HTML مستقل (بدون وابستگی)
// هدف: مادهٔ رأی G2 — نمایش نمونهٔ یونیت ۱ (جدول+ERROR-WARNING+چهار واریانت تمرین)، یونیت ۴۱
//      (ERROR-WARNING دارای ‹[؟]›)، یونیت ۵۹ (example دارای ‹[؟]›) + نمونهٔ Index (با سرواژه،
//      entry ناهنجار و entry دارای ‹[؟]›) — عین قاعدهٔ «مستند نه پنهان» (‹[؟]› با mark زرد).
// صفر فراخوان AI/VLM/API — صفر تغییر اپ — صفر شبکه.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const DATE = "2026-12-12";
const SAMPLE_UNITS = [1, 41, 59];
const INDEX_SAMPLE = 40;
const OUT = "docs/qa/iiu-adv-a2-g2-render/iiu-render-sample.html";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// inline markers → HTML (ترتیب مهم: bold → underline → italic → [?])
const inline = (raw) =>
  esc(raw)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/__([^_]+)__/g, '<u class="u">$1</u>')
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>")
    .replace(/\[\?\]/g, '<mark class="unclear">[?]</mark>');

const renderLines = (lines) =>
  lines.map((l) => `<p class="line">${inline(l)}</p>`).join("\n");

const renderTable = (lines) => {
  const rows = lines
    .filter((l) => l.trim() !== "")
    .map((l) => l.split(/\s+\|\s*|\s\|\s/).map((c) => c.trim()));
  if (!rows.length) return "";
  const [head, ...body] = rows;
  const tr = (cells, tag) =>
    `<tr>${cells.map((c) => `<${tag}>${inline(c)}</${tag}>`).join("")}</tr>`;
  return `<table class="tbl">${tr(head, "th")}${body.map((r) => tr(r, "td")).join("")}</table>`;
};

const renderBlock = (b) => {
  const label = b.label ? `<span class="blab">${esc(b.label)}</span> ` : "";
  const title = b.title ? `<span class="btitle">${inline(b.title)}</span>` : "";
  if (b.kind === "table") return `<div class="blk tblwrap">${title ? `<div class="bhead">${title}</div>` : ""}${renderTable(b.lines)}</div>`;
  if (b.kind === "error-warning")
    return `<aside class="blk warn"><div class="whead">⚠ ERROR WARNING</div>${title && !/error warning/i.test(b.title) ? `<div class="bhead">${title}</div>` : ""}${renderLines(b.lines)}</aside>`;
  if (b.kind === "section-heading")
    return `<h3 class="sechead">${label}${inline(b.title || b.lines.join(" "))}</h3>`;
  if (b.kind === "exercises-heading")
    return `<h3 class="exhead">${inline(b.title || b.label || "Exercises")}</h3>`;
  if (b.kind === "example")
    return `<div class="blk example"><div class="bhead">${label}مثال</div>${renderLines(b.lines)}</div>`;
  if (b.kind === "note")
    return `<div class="blk note">${label}${renderLines(b.lines)}</div>`;
  if (b.kind === "phonemic-entry")
    return `<div class="blk phon">${label}${renderLines(b.lines)}</div>`;
  return `<div class="blk k-${esc(b.kind)}">${label}${title ? `<div class="bhead">${title}</div>` : ""}${renderLines(b.lines)}</div>`;
};

const hintChips = (hints) =>
  hints.length
    ? `<div class="hints">${hints.map((h) => `<span class="chip" title="سرنخ مکانیکی غیرمقتدر — رأی G2">${esc(h)}</span>`).join("")}</div>`
    : "";

const renderExercise = (e) =>
  `<div class="exercise" id="ex-${esc(e.label)}">
     <div class="exlabel">${esc(e.label)}</div>
     <div class="exbody">
       ${e.instruction ? `<div class="exinstr">${inline(e.instruction)}</div>` : ""}
       ${renderLines(e.lines)}
       ${hintChips(e.variantHints)}
     </div>
   </div>`;

const renderUnit = (u) => `
  <section class="unit" id="unit-${u.unit}">
    <h2 class="unittitle">Unit ${u.unit} — ${esc(u.title)}</h2>
    <div class="meta">
      <span class="chip sec">بخش ${u.sectionNo}: ${esc(u.section)}</span>
      <span class="chip">چاپی ${u.pages.presentationPrinted}–${u.pages.exercisesPrinted}</span>
      <span class="chip">PDF ${u.pages.presentationPdf}–${u.pages.exercisesPdf}</span>
      <span class="chip unwired">UNWIRED — رندر نمونهٔ G2 نه رندر محصول</span>
    </div>
    <div class="pagebox">
      <div class="pagelab">صفحهٔ ارائه (چپ) — بلوک‌ها verbatim</div>
      ${u.presentationBlocks.map(renderBlock).join("\n")}
    </div>
    <div class="pagebox">
      <div class="pagelab">صفحهٔ تمرین (راست) — ${u.exercises.length} تمرین</div>
      ${renderBlock(u.exercisesHeading)}
      ${u.exercises.map(renderExercise).join("\n")}
      ${u.exercisesExtraBlocks.length ? `<div class="pagelab sub">بلوک‌های اضافی صفحهٔ راست (حفظ کامل)</div>${u.exercisesExtraBlocks.map(renderBlock).join("\n")}` : ""}
    </div>
  </section>`;

function main() {
  const units = SAMPLE_UNITS.map(
    (n) => JSON.parse(readFileSync(`src/data/iiu-adv/units/iiu-u${String(n).padStart(2, "0")}.json`, "utf8"))
  );
  const idx = JSON.parse(readFileSync("src/data/iiu-adv/book-index.json", "utf8"));

  const anomaly = idx.entries.filter((e) => e.unitsOutOfRange);
  const unclearEntries = idx.entries.filter((e) => e.unclearMarker);
  const sampleEntries = idx.entries.slice(0, INDEX_SAMPLE);
  const entryRow = (e) => `
    <tr${e.unitsOutOfRange ? ' class="anom"' : e.unclearMarker ? ' class="unc"' : ""}>
      <td>${inline(e.termRaw)}</td>
      <td>${e.headword ? inline(e.headword) : "—"}</td>
      <td>${esc(e.unitsRaw)}</td>
      <td>${e.units.map((n) => `<a class="uref" href="#unit-${n}">${n}</a>`).join(" · ")}</td>
    </tr>`;

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>iiu-adv — رندر نمونهٔ G2 (A2 — UNWIRED)</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { font-family: Vazirmatn, "Segoe UI", Tahoma, sans-serif; margin: 0; background: #f6f7f4; color: #1c231c; }
  .wrap { max-width: 880px; margin: 0 auto; padding: 24px 16px 64px; }
  header.doc { background: #ffffff; border: 1px solid #d9ddcf; border-radius: 12px; padding: 20px 22px; margin-bottom: 22px; }
  h1 { font-size: 20px; margin: 0 0 6px; }
  .sub { color: #5a6357; font-size: 13.5px; line-height: 1.9; margin: 0; }
  .en { direction: ltr; unicode-bidi: isolate; font-family: Georgia, serif; }
  .unit { background: #ffffff; border: 1px solid #d9ddcf; border-radius: 12px; padding: 18px 20px; margin: 18px 0; }
  .unittitle { font-size: 17px; margin: 0 0 10px; color: #274e36; }
  .meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .chip { background: #eef1e8; border: 1px solid #dfe4d4; border-radius: 999px; padding: 2px 10px; font-size: 11.5px; color: #44513f; }
  .chip.sec { background: #e7efe4; }
  .chip.unwired { background: #fdf3d7; border-color: #ecd9a0; color: #7a631f; }
  .pagebox { border: 1px dashed #cfd6c2; border-radius: 10px; padding: 12px 14px; margin: 10px 0; }
  .pagelab { font-size: 11.5px; color: #6a7365; margin-bottom: 8px; }
  .pagelab.sub { margin-top: 12px; }
  .blk { margin: 8px 0; line-height: 1.85; font-size: 14px; }
  .bhead { font-size: 12px; color: #6a7365; margin-bottom: 4px; }
  .line { margin: 4px 0; direction: ltr; text-align: left; }
  .sechead { font-size: 15px; color: #274e36; margin: 14px 0 6px; direction: ltr; text-align: left; }
  .exhead { font-size: 14px; letter-spacing: 1px; color: #3e6e4e; margin: 12px 0 8px; direction: ltr; text-align: left; }
  .exercise { display: flex; gap: 10px; border-top: 1px solid #ecefdf; padding: 10px 0; }
  .exlabel { min-width: 38px; font-weight: 700; color: #3e6e4e; }
  .exbody { flex: 1; font-size: 14px; line-height: 1.85; }
  .exinstr { color: #2c332b; font-weight: 600; margin-bottom: 4px; direction: ltr; text-align: left; }
  .hints { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px; }
  .hints .chip { font-family: monospace; font-size: 10.5px; }
  .tblwrap { overflow-x: auto; }
  table.tbl { border-collapse: collapse; width: 100%; direction: ltr; font-size: 13.5px; }
  .tbl th, .tbl td { border: 1px solid #d9ddcf; padding: 5px 9px; text-align: left; vertical-align: top; }
  .tbl th { background: #eef1e8; }
  aside.warn { background: #fdf6ec; border: 1px solid #e4c99a; border-radius: 8px; padding: 10px 12px; direction: ltr; }
  .whead { font-weight: 700; color: #8a5a1f; font-size: 12px; letter-spacing: 1px; margin-bottom: 4px; }
  .blk.example { background: #f4f7f0; border-radius: 8px; padding: 8px 12px; }
  .blk.note { color: #55604f; font-size: 13px; direction: ltr; text-align: left; }
  mark.unclear { background: #ffe08a; padding: 0 3px; border-radius: 3px; }
  u.u { text-decoration: underline; text-underline-offset: 3px; }
  .idxbox { background: #ffffff; border: 1px solid #d9ddcf; border-radius: 12px; padding: 18px 20px; margin: 18px 0; }
  table.idx { border-collapse: collapse; width: 100%; font-size: 13px; direction: ltr; }
  .idx th, .idx td { border: 1px solid #d9ddcf; padding: 4px 8px; text-align: left; }
  .idx th { background: #eef1e8; font-size: 11.5px; }
  tr.anom td { background: #fdecec; }
  tr.unc td { background: #fdf4dc; }
  .uref { color: #3e6e4e; text-decoration: none; border-bottom: 1px dotted #3e6e4e; }
  footer.doc { margin-top: 26px; font-size: 12px; color: #5a6357; line-height: 2; background:#fff; border:1px solid #d9ddcf; border-radius:12px; padding:14px 18px; }
  code { background: #eef1e8; padding: 1px 5px; border-radius: 4px; font-size: 11.5px; direction: ltr; unicode-bidi: isolate; }
</style>
</head>
<body>
<div class="wrap">
  <header class="doc">
    <h1>iiu-adv — رندر نمونهٔ G2 <span class="chip unwired" style="margin-inline-start:8px">A2 — UNWIRED — در هیچ نقطهٔ اپ وارد نشده</span></h1>
    <p class="sub">کتاب ۲۱م قفسه: <b class="en">English Idioms in Use — Advanced</b> (O'Dell &amp; McCarthy — Cambridge 2010) — مادهٔ رأی G2 (قرارداد نمایش) — تولید مکانیکی صفر-AI از قرارداد دادهٔ A2 (<code>src/data/iiu-adv/</code>) با <code>scripts/iiu-adv-a2-render-sample.mjs</code> — تاریخ ${DATE}.
    نشانه‌گذاری کپچر حفظ شده: <b>bold</b> / <i>italic</i> / <u>underline</u> — ‹[؟]› با <mark class="unclear">[?]</mark> زرد «مستند نه پنهان».</p>
  </header>

  ${units.map(renderUnit).join("\n")}

  <div class="idxbox" id="index-sample">
    <h2 class="unittitle">نمونهٔ Index (‹شماره‌ها یونیت‌اند نه صفحه› — عین سربرگ چاپی)</h2>
    <p class="sub">${idx.stats.entries} entry (از ${idx.stats.indexEntryLines} خط verbatim — ${idx.stats.headwordMarkers} سرواژه‌مارکر) · ${idx.stats.tildeEntries} entry دارای '~' (رندر '~' با headword context = رأی G2) · خطوط سرصفحهٔ unclassified = ${idx.stats.runningHeadLines} (verbatim در runningHeads)</p>
    <table class="idx">
      <thead><tr><th>termRaw (verbatim)</th><th>headword (context R-I3)</th><th>unitsRaw</th><th>units</th></tr></thead>
      <tbody>
        ${sampleEntries.map(entryRow).join("\n")}
        ${anomaly.map(entryRow).join("\n")}
        ${unclearEntries.map(entryRow).join("\n")}
      </tbody>
    </table>
    <p class="sub" style="margin-top:8px">ردیف قرمز = entry ناهنجار (ارجاع خارج از بازهٔ ۱..۶۰ — حفظ verbatim — رأی G2) · ردیف زرد = entry دارای ‹[?]›</p>
  </div>

  <footer class="doc">
    <b>مادهٔ رأی G2</b> — بستهٔ کامل: <code>docs/qa/iiu-adv-a2-g2-gate-package-${DATE}.md</code> · گزارش پارس: <code>docs/qa/iiu-adv-a2-parse-${DATE}.json</code> · سند رأی G1: <code>docs/qa/iiu-adv-g1-decision-${DATE}.md</code><br>
    این صفحه فقط-نمونه است: هیچ import/سیم‌کشی/seed انجام نشده — A5-iiu-adv ⛔ فقط با فرمان صریح مالک · رجیستری قفسهٔ ۲۰کتابه دست‌نخورده.
  </footer>
</div>
</body>
</html>
`;

  mkdirSync("docs/qa/iiu-adv-a2-g2-render", { recursive: true });
  writeFileSync(OUT, html);
  console.log(`G2-RENDER-OK: ${OUT} · units=[${SAMPLE_UNITS.join(", ")}] · indexSample=${INDEX_SAMPLE} · anomaly=${anomaly.length} · unclearEntries=${unclearEntries.length} · bytes=${Buffer.byteLength(html)}`);
}

main();
