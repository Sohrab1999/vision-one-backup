// 4ew1 A2 — رندر نمونهٔ G2 (صفر-AI — بازتولیدپذیر) — HTML مستقل از دادهٔ پارس‌شده
// ─────────────────────────────────────────────────────────────────────────────────────────
// ورودی: src/data/4ew1/units/4ew1-u01..30.json + book-index.json (فقط‌خواندنی)
// خروجی: docs/qa/4ew1-a2-g2-render/4ew1-render-sample.html — فایل HTML مستقل (بدون وابستگی)
// هدف: مادهٔ رأی G2 — نمایش یونیت ۱ (پایه: word-bank fill + circle + puzzle-word)، یونیت ۸
//      (دارای echo-سرگردان RC)، یونیت ۲۰ (دارای ‹[؟]› IPA واژهٔ destroy + هوموگلیف regard) +
//      نمایهٔ ناوبری — عین قاعدهٔ «مستند نه پنهان» (‹[؟]› و echo و هوموگلیف با mark زرد/برچسب).
// صفر فراخوان AI/VLM/API — صفر تغییر اپ — صفر شبکه.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const DATE = "2026-12-22";
const SAMPLE_UNITS = [1, 8, 20];
const OUT = "docs/qa/4ew1-a2-g2-render/4ew1-render-sample.html";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// inline markers → HTML (ترتیب مهم: bold → underline → italic → [?])
const inline = (raw) =>
  esc(raw)
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/__([^_]+)__/g, '<u class="u">$1</u>')
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>")
    .replace(/\[\?\]/g, '<mark class="unclear">[?]</mark>');

const en = (s) => `<span class="en">${s}</span>`;

const renderWord = (w, unit) => `
  <div class="word${w.ipa !== w.ipaNormalized ? " anom" : ""}">
    <div class="whead">${en(`<b>${inline(w.word)}</b>`)}
      <span class="ipa">${en(inline(w.ipa))}</span>
      <span class="pos">${en(esc(w.pos))}</span>
      <span class="idx">واژهٔ ${w.idx.toLocaleString("fa-IR")} — کلید (u${unit}·p${w.pagePart}·i${w.perPageIdx}) · ص ${w.printedPage.toLocaleString("fa-IR")} چاپی</span>
    </div>
    <p class="def">${en(inline(w.definition))}</p>
    <p class="ex">${en(inline(w.example))}</p>
    ${w.ipa !== w.ipaNormalized ? `<p class="note">نرمال‌سازی اعلان‌شده (NFC + هوموگلیف): ${en(`<code>${esc(w.ipaNormalized)}</code>`)}</p>` : ""}
    ${w.ipa.includes("[?]") ? `<p class="note warn">‹[؟]› verbatim حفظ — بازداوری مالک (A2-H4)</p>` : ""}
  </div>`;

const renderExercise = (e) => `
  <div class="exercise">
    <div class="exlab">${en(esc(e.label))}</div>
    <div class="exbody">
      <p class="exinst">${en(inline(e.instruction || ""))}</p>
      ${e.wordBank.length ? `<div class="wbank">${e.wordBank.map((w) => `<span class="chip">${en(esc(w))}</span>`).join("")}</div>` : ""}
      <div class="items">${e.items.map((it) => `<p class="line">${en(inline(it))}</p>`).join("")}</div>
      <p class="meta">${e.itemsCount.toLocaleString("fa-IR")} آیتم (${e.printedNumberedItems.toLocaleString("fa-IR")} شماره‌دار · ${e.unnumberedItems.toLocaleString("fa-IR")} بی‌شمارهٔ چاپی) · سرنخ: ${e.variantHints.length ? e.variantHints.map((h) => `<code>${esc(h)}</code>`).join(" · ") : "—"}</p>
    </div>
  </div>`;

const renderUnit = (u) => `
  <section class="unit">
    <h2>${en(`Unit ${u.unit}`)} <span class="sub">— یونیت ${u.unit.toLocaleString("fa-IR")} · PDF ${u.pages.wordListPdf1.toLocaleString("fa-IR")}–${u.pages.rcPdf.toLocaleString("fa-IR")} (چاپی ${u.pages.printedPageStart.toLocaleString("fa-IR")}–${u.pages.printedPageEnd.toLocaleString("fa-IR")})</span></h2>
    <div class="chips">
      <span class="chip unwired">UNWIRED — A5 ⛔</span>
      <span class="chip">${u.words.length.toLocaleString("fa-IR")} واژه</span>
      <span class="chip">${u.exercises.length.toLocaleString("fa-IR")} تمرین A..D</span>
      <span class="chip">${u.readingComprehension.length.toLocaleString("fa-IR")} پرسش RC (${u.readingComprehension.filter((q) => !q.writtenResponse).length.toLocaleString("fa-IR")} MCQ + ${u.readingComprehension.filter((q) => q.writtenResponse).length.toLocaleString("fa-IR")} باز)</span>
      ${u.rcPageStrayExercises.length ? `<span class="chip warn">${u.rcPageStrayExercises.length.toLocaleString("fa-IR")} echo-سرگردان RC</span>` : ""}
      <span class="chip">title = null (عنوان چاپی ندارد — رندر مکانیکی Unit N)</span>
    </div>

    <h3 class="sechead">WORD LIST — واژه‌لیست دولصفه‌ای (PDF ${u.pages.wordListPdf1}–${u.pages.wordListPdf2})</h3>
    ${u.words.map((w) => renderWord(w, u.unit)).join("")}

    <h3 class="sechead">EXERCISES — تمرین‌ها (PDF ${u.pages.exercisesPdf1}–${u.pages.exercisesPdf2})</h3>
    ${u.exercises.map(renderExercise).join("")}

    <h3 class="sechead">READING — متن خواندنی (PDF ${u.pages.passagePdf})</h3>
    <div class="passage">
      <h4 class="ptitle">${en(inline(u.passage.title))}</h4>
      ${u.passage.lines.map((l) => `<p class="line">${en(inline(l))}</p>`).join("")}
    </div>

    <h3 class="sechead">READING COMPREHENSION — درک مطلب (PDF ${u.pages.rcPdf})</h3>
    ${u.readingComprehension
      .map(
        (q) => `
      <div class="rcq">
        <p class="q">${en(`<b>${q.n}.</b> ${inline(q.question)}`)}</p>
        ${q.options.length ? `<div class="opts">${q.options.map((o) => `<p class="line opt">${en(inline(o))}</p>`).join("")}</div>` : `<p class="meta">پاسخ باز — خط‌های نوشتن (کلید = A3 ⛔)</p>`}
      </div>`
      )
      .join("")}

    ${
      u.rcPageStrayExercises.length
        ? `<div class="straybox"><div class="boxhead">echo-سرگردان RC (کلاس rc-echo — verbatim — کاندید رأی G2)</div>${u.rcPageStrayExercises
            .map(
              (s) => `
          <p class="meta">PDF ${s.pdfPage} · label=${esc(String(s.label))} · ${s.items.length.toLocaleString("fa-IR")} آیتم</p>
          <p class="line">${en(inline(s.instruction || ""))}</p>
          ${s.items.map((it) => `<p class="line">${en(inline(it))}</p>`).join("")}`
            )
            .join("")}</div>`
        : ""
    }

    <h3 class="sechead">کروم صفحات (verbatim — O2: صفر بایت تصویر)</h3>
    ${u.pageBlocks
      .map(
        (p) => `
      <div class="pagebox">
        <div class="pagelab">PDF ${p.pdfPage} (چاپی ${p.printedPage}) — ${p.blocks.length.toLocaleString("fa-IR")} بلوک · ${p.unclassified.length.toLocaleString("fa-IR")} unclassified · ${p.picturesNotes.length.toLocaleString("fa-IR")} یادداشت تصویر</div>
        ${p.blocks
          .map(
            (b) => `
          <div class="blk"><span class="blab">${esc(b.kind)}${b.label ? ` · ${esc(b.label)}` : ""}</span>${b.title ? ` ${en(inline(b.title))}` : ""}${b.lines.map((l) => `<p class="line">${en(inline(l))}</p>`).join("")}</div>`
          )
          .join("")}
        ${p.unclassified.map((l) => `<p class="line ucls">⊕ ${en(inline(l))}</p>`).join("")}
        ${p.picturesNotes.map((l) => `<p class="line pics">🖼 ${en(inline(l))}</p>`).join("")}
      </div>`
      )
      .join("")}
  </section>`;

function main() {
  const index = JSON.parse(readFileSync("src/data/4ew1/book-index.json", "utf8"));
  const units = SAMPLE_UNITS.map((n) =>
    JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(n).padStart(2, "0")}.json`, "utf8"))
  );

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>4ew1 — رندر نمونهٔ G2 (A2 — UNWIRED)</title>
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
  h2 { font-size: 17px; margin: 0 0 10px; color: #274e36; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .chip { background: #eef1e8; border: 1px solid #dfe4d4; border-radius: 999px; padding: 2px 10px; font-size: 11.5px; color: #44513f; }
  .chip.unwired { background: #fdf3d7; border-color: #ecd9a0; color: #7a631f; }
  .chip.warn { background: #fbeaea; border-color: #ecc8c8; color: #7a2f2f; }
  .sechead { font-size: 14.5px; color: #274e36; margin: 18px 0 8px; direction: ltr; text-align: left; border-top: 1px solid #e7ebe0; padding-top: 12px; }
  .word { border-top: 1px dashed #e3e8db; padding: 8px 0; }
  .whead { font-size: 14px; }
  .ipa { color: #55624f; margin-left: 8px; }
  .pos { color: #7a631f; margin-left: 6px; }
  .idx { float: left; font-size: 11px; color: #8a9284; }
  .def, .ex { margin: 3px 0; font-size: 13.5px; line-height: 1.8; }
  .ex { color: #35513c; }
  .note { font-size: 11.5px; color: #7a631f; margin: 2px 0; }
  .note.warn { color: #7a2f2f; }
  mark.unclear { background: #fff3ad; }
  .exercise { display: flex; gap: 10px; border-top: 1px solid #ecefdf; padding: 10px 0; }
  .exlab { min-width: 26px; height: 26px; border-radius: 8px; background: #e7efe4; color: #274e36; display: flex; align-items: center; justify-content: center; font-size: 13px; }
  .exbody { flex: 1; }
  .exinst { margin: 0 0 6px; font-size: 13.5px; direction: ltr; text-align: left; }
  .wbank { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 8px; }
  .wbank .chip { font-size: 11px; }
  .line { margin: 3px 0; direction: ltr; text-align: left; font-size: 13.5px; line-height: 1.8; }
  .opt { margin-right: 14px; color: #46523f; }
  .meta { font-size: 11.5px; color: #6a7365; margin: 4px 0; }
  .passage { background: #fbfcf8; border: 1px solid #e7ebe0; border-radius: 10px; padding: 12px 14px; }
  .ptitle { font-size: 15px; margin: 0 0 8px; color: #274e36; direction: ltr; text-align: left; }
  .rcq { border-top: 1px solid #ecefdf; padding: 8px 0; }
  .q { margin: 0 0 4px; font-size: 13.5px; }
  .straybox { background: #fbeaea; border: 1px solid #ecc8c8; border-radius: 10px; padding: 10px 14px; margin: 10px 0; }
  .boxhead { font-size: 12.5px; color: #7a2f2f; margin-bottom: 6px; }
  .pagebox { border: 1px dashed #cfd6c2; border-radius: 10px; padding: 10px 14px; margin: 8px 0; }
  .pagelab { font-size: 11.5px; color: #6a7365; margin-bottom: 6px; }
  .blk { margin: 6px 0; }
  .blab { font-size: 11px; background: #eef1e8; border-radius: 4px; padding: 1px 6px; color: #44513f; }
  .ucls { color: #55624f; }
  .pics { color: #8a9284; font-size: 12.5px; }
  .idx-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .idx-table th, .idx-table td { border: 1px solid #e3e8db; padding: 5px 8px; text-align: right; }
  footer.doc { text-align: center; color: #6a7365; font-size: 12px; margin-top: 30px; line-height: 2; }
</style>
</head>
<body>
<div class="wrap">
  <header class="doc">
    <h1>4ew1 — رندر نمونهٔ G2 (پس از A2 — پارس ساختاری مکانیکی صفر-AI)</h1>
    <p class="sub">کتاب ۲۲م قفسه — 4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2) — یونیت‌های نمونه: ۱ (پایه) · ۸ (echo-سرگردان RC) · ۲۰ (‹[؟]› IPA + هوموگلیف) — دادهٔ UNWIRED — ‹[؟]›/echo/هوموگلیف با mark/برچسب «مستند نه پنهان» — صفر تصویر کتاب (O2 — یادداشت‌ها فقط متن) — صفر کلید/پاسخ (A3 ⛔) — صفر ترجمه (A4 ⛔) — تولید: scripts/4ew1-a2-render-sample.mjs — ${DATE}</p>
  </header>
  ${units.map(renderUnit).join("")}
  <section class="unit">
    <h2>نمایهٔ ناوبری مکانیکی (book-index.json — ۳۰ یونیت)</h2>
    <table class="idx-table">
      <tr><th>یونیت</th><th>PDF</th><th>واژه</th><th>عنوان متن</th><th>تمرین‌ها</th><th>آیتم</th><th>RC</th><th>echo</th></tr>
      ${index.units
        .map(
          (u) =>
            `<tr><td>${u.unit.toLocaleString("fa-IR")}</td><td class="en">${u.pdfRange[0]}–${u.pdfRange[1]}</td><td>${u.wordCount.toLocaleString("fa-IR")}</td><td class="en">${esc(u.passageTitle)}</td><td class="en">${u.exerciseLabels.join("·")}</td><td>${u.exerciseItems.toLocaleString("fa-IR")}</td><td>${u.rcQuestions.toLocaleString("fa-IR")}</td><td>${u.hasRcStrayEcho ? "—" : "—"}</td></tr>`
        )
        .join("")}
    </table>
    <p class="meta">۶۰۰ واژه · ۹۱ تمرین/۱٬۴۳۲ آیتم · ۳۰ متن/۲۲۲ خط · ۱۵۰ پرسش RC (۱۲۰ MCQ + ۳۰ باز) — همگی assert-cross-check با census A1</p>
  </section>
  <footer class="doc">4ew1-A2 — UNWIRED — بازتولید: bun scripts/4ew1-a2-render-sample.mjs — رأی G1 مالک trace 1a29a8da4f6e1579 · گیت بعدی: رأی مالک G2 روی بستهٔ docs/qa/4ew1-a2-g2-gate-package-2026-12-22.md</footer>
</div>
</body>
</html>`;

  mkdirSync("docs/qa/4ew1-a2-g2-render", { recursive: true });
  writeFileSync(OUT, html);
  console.log(`RENDER-OK: ${OUT} (${Buffer.byteLength(html)} bytes)`);
}

main();
