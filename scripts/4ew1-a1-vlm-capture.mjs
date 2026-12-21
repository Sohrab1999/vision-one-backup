// 4ew1 A1 — لایهٔ کپچر خام صفحه‌محور (رونویسی VLM) — 4000 Essential English Words Book 1 Second Edition (کتاب ۲۲م قفسه)
// ─────────────────────────────────────────────────────────────────────────────
// مأموریت: کپچر کامل ۱۹۸ صفحهٔ PDF اسکن تصویری (صفر لایهٔ متنی — اثبات A0 با pdfjs-dist) به JSON خام
//          per-page با پروونانس کامل — عین الگوی خانوادهٔ iiu-adv/TYV (scripts/iiu-adv-a1-vlm-capture.mjs — ۱۸۹/۱۸۹).
// نقشه راه: «نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md» §۴ گام A1.
// فرمان مالک (گیت صریح A1): «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی»
//          — trace 1a29a091e2345179 — channel zai-web — ۱۴۰۵/۹/۳۰ (۲۰۲۶-۱۲-۲۱)
//          — پیام مالک با نقل‌قول خط گیت «گام بعدی مجاز: فقط با فرمان صریح شما — پیشنهاد نخست: A1
//          (کپچر VLM ۱۹۸ صفحه + آمارگیری). بدون فرمان: توقف پایدار صفرتغییر.» ارسال شد — عین گرامر
//          گشایش A1 سری TYV (trace 1a22ff4ca48f3625) و A1-rw1 (trace 1a25afba7c33ec4d) و A1-iiu-adv (trace 1a266d6170602199).
//
// روش: pdftoppm 300DPI grayscale → z-ai vision (رونویسی verbatim ساختارمند با نشانه‌گذاری inline) →
//      JSON با پروونانس کامل (SHA صفحهٔ رندر / DPI / مدل / نسخهٔ پرامپت / زمان) →
//      docs/qa/4ew1-capture/a1/page-NNN.json
// checkpoint/resume: صفحات دارای JSON موجود رد می‌شوند — ادامهٔ مأموریت = اجرای مجدد با همان بازه.
// mode=all: index سراسری بازنویسی می‌شود؛ mode=range (پیش‌فرض برای کارگرهای موازی): فقط فایل صفحات —
//           index نهایی توسط اجرای پایانی all یا census مکانیکی ساخته می‌شود (ضد clobber — عین iiu-adv).
//
// قرارداد نشانه‌گذاری inline (نسخهٔ پرامپت 4ew1-a1-v1 — ریسک ۴ نقشه §۵: bold های passage = مرز واژه‌های هدف):
//   **bold** · *italic* · __underline__ — فقط جایی که چاپی واضح است؛ جدول‌ها = سطر به سطر با «|».
//   IPA داخل [ ] عین چاپ (ریسک ۲ نقشه §۵) — POS عین چاپ (n./v./adj./adv./prep./pron./conj.).
//
// بازتولید از Clone صرف (PDF tracked در upload/ — تطبیق SHA الزامی):
//   bun scripts/4ew1-a1-vlm-capture.mjs 8,12          ← پروب/صفحات مشخص
//   bun scripts/4ew1-a1-vlm-capture.mjs 8-13          ← بازهٔ با خط‌تیره
//   bun scripts/4ew1-a1-vlm-capture.mjs all           ← پوشش کامل (resumable — index را بازنویسی می‌کند)
//
// صفر تغییر دادهٔ runtime در این اسکریپت — صفر wired به src/ — فقط کپچر خام (A2 پارس جداگانهٔ گیت‌دار).

import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, "0");

const OWNER_COMMAND =
  "«گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی» — trace 1a29a091e2345179 — گیت صریح A1 نقشهٔ 4ew1 (پیشنهاد نخست NBA §۵ سربرگ ۲۰۸مین: A1 کپچر VLM ۱۹۸ صفحه + آمارگیری)";

const BOOK = {
  id: "4ew1",
  title:
    "4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)",
  pdf: "upload/4000_Essential_English_Words,_Book_1,_z_library_sk,_1lib_sk,.pdf",
  sha256: "83cbd5d8234a32686f205c735d5a0b4e510636c4c8dbaa9ba62fcbcfab868995",
  pages: 198,
  outDir: "docs/qa/4ew1-capture",
  // لنگرهای پروب A1: PDF 1 (جلد) · 4 (فهرست مطالب) · 8 (آغاز یونیت ۱ — WORD LIST) · 12 (میانهٔ یونیت ۱) ·
  // 40 (میانهٔ کتاب) · 190 (Appendix) — بازتأیید لنگرهای A0 (۴/۸/۱۲) + لنگرهای ساختاری
  probe: [1, 4, 8, 12, 40, 190],
};

const PROMPT_VERSION = "4ew1-a1-v1";

function buildPrompt(cfg, page) {
  return `You will receive ONE scanned page (300 DPI) from a vocabulary course book: "${cfg.title}" (PDF page ${page} of ${cfg.pages}).

Transcribe the page VERBATIM as strict JSON:
{"footer": <printed page number at the bottom of the page, integer or null if none printed>,
 "pageKind": "<one of: cover | front-matter | toc | unit | appendix | index | ads | back-cover | other>",
 "unit": <integer unit number (1-30) if this page belongs to a numbered unit ("Unit N" printed), else null>,
 "unitTitle": "<printed unit title verbatim if visible, else null>",
 "partsOnPage": ["<ordered subset of: word-list | exercises | passage | reading-comprehension — the book's four fixed unit parts that appear on THIS page>"],
 "wordList": [
   {"idx": <printed order, 1-based>,
    "word": "<target word verbatim>",
    "ipa": "<printed pronunciation inside square brackets, copied EXACTLY e.g. [əˈbændən], or null>",
    "pos": "<printed part-of-speech abbreviation verbatim like n. / v. / adj. / adv. / prep. / pron. / conj., or null>",
    "definition": "<printed definition sentence verbatim, or null>",
    "example": "<printed example sentence verbatim, or null>"}
 ],
 "exercises": [
   {"label": "<printed exercise label like A, B, C, D or the printed numbering, or null>",
    "instruction": "<printed instruction sentence(s) verbatim>",
    "wordBank": ["<each word/option of the word bank / option list / box printed with this exercise, verbatim>"],
    "items": ["<each numbered item / clue / line of this exercise verbatim, in order — include blanks like ____ exactly as printed, and option letters a) b) c) d) where printed>"]}
 ],
 "passage": {"title": "<printed passage title verbatim or null>",
             "lines": ["<each sentence/line of the reading passage verbatim, in order — wrap every clearly bold-printed word in **bold**; this bold marking is the target-word boundary and must not be lost>"]},
 "readingComprehension": [
   {"n": <printed question number>,
    "question": "<printed question text verbatim>",
    "options": ["<each printed choice verbatim with its letter, e.g. \"a) Toronto\">"],
    "writtenResponse": <true if this is an open-response question with printed writing lines, else false>}
 ],
 "blocks": [
   {"kind": "<one of: section-heading | table | paragraph | note | tip | box | index-entry | other>",
    "label": "<verbatim printed label of this block if any, else null>",
    "lines": ["<each printed line / table row / entry verbatim, in natural reading order — for two-column layouts transcribe the left column fully first, then the right column>"]}
 ],
 "pictures": ["<one short note per picture/illustration/diagram/word-picture-strip without transcribing it, e.g. '20 small word illustrations, one per word list entry' — pictures are NEVER extracted as files>"],
 "unclassified": ["<any remaining printed text that does not fit above, verbatim, e.g. printed audio track labels like 'Track 1-1'>"]
}
HARD RULES:
- Only what is PRINTED on this page. Never invent, complete, or correct the text.
- Copy punctuation, brackets, slashes, dashes and IPA symbols EXACTLY as printed (IPA is inside [ ] — copy every symbol [ə] [ʌ] [æ] [ʃ] [ð] [ŋ] [θ] [ɜ] [ɡ] [ʊ] [ɪ] [ɔ] [ɑ] [eɪ] and stress marks exactly).
- Keep part-of-speech abbreviations exactly as printed (n. / v. / adj. / adv. / prep. / pron. / conj.).
- Preserve emphasis EXACTLY where clearly printed: bold text wrapped as **bold**, italic as *italic*, underlined as __underline__ (do not add these markers unless the printing clearly shows them).
- Tables (appendices, grid puzzles): transcribe one line per printed table row, cells separated by " | " (keep empty cells as empty between separators).
- If a word is unclear, transcribe your best reading and append "[?]".
- Do NOT answer the exercises — transcribe them only (include the full exercise lines and item blanks as printed).
- Word list pages: transcribe every target-word entry in printed order (typically 20 entries; use exactly the printed count — if fewer or more are visible, transcribe exactly what is printed).
- Reading passage: transcribe the FULL text and mark bold target words with **bold** — losing bold is losing the target-word boundary.
- Reading comprehension: 5 questions are typical (4 multiple choice a-d + 1 open response); transcribe exactly what is printed on THIS page.
- Index pages: transcribe each entry as one line "word ... unit number(s)" exactly as printed.
- Do not download or describe audio; the printed "Track N-1/N-2" labels are printed text — transcribe them verbatim under "unclassified".
- If part of the page is an illustration with no readable text, describe it under "pictures" only.
Return ONLY the JSON object, no commentary.`;
}

function renderPage(cfg, page) {
  const dir = `/tmp/4ew1/a1/${cfg.id}`;
  mkdirSync(dir, { recursive: true });
  const stem = `p${pad3(page)}`;
  // pdftoppm طول عدد پسوند را بر اساس تعداد کل صفحات سند انتخاب می‌کند (۱۹۸ صفحه ⇒ ۳ رقم) —
  // پس پسوند را با اسکن دایرکتوری پیدا می‌کنیم، نه با حدس padding (درس اجرای واقعی TYV ۲۰۲۶-۱۱-۲۲).
  execFileSync(
    "pdftoppm",
    ["-f", String(page), "-l", String(page), "-r", "300", "-gray", "-png", cfg.pdf, `${dir}/${stem}`],
    { timeout: 120000 },
  );
  const found = readdirSync(dir).find(
    (f) => f.startsWith(`${stem}-`) || f === `${stem}.png`,
  );
  if (found) return `${dir}/${found}`;
  throw new Error(`render failed: no PNG produced in ${dir}`);
}

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callVision(img, prompt) {
  const out = `/tmp/4ew1/a1/_last_response_${process.pid}.json`;
  const args = ["vision", "-p", prompt, "-i", img, "-o", out];
  // درس sweep زندهٔ iiu-adv ۲۰۲۶-۱۲-۱۱: پنجره‌های سقوط API (~۱ دقیقه‌ای) متناوب‌اند — بازپرداخت نهایی با
  // ۵ تلاش و backoff طولانی‌تر همگرا می‌شود (الگوی API 500/ECONNRESET ثبت‌شدهٔ rw1-A4).
  const backoffs = [0, 20000, 45000, 90000, 150000];
  for (let attempt = 0; attempt < backoffs.length; attempt++) {
    if (backoffs[attempt] > 0) await sleep(backoffs[attempt]);
    try {
      execFileSync("z-ai", args, { stdio: ["ignore", "ignore", "ignore"], timeout: 240000 });
      const raw = JSON.parse(readFileSync(out, "utf8"));
      const content = raw?.choices?.[0]?.message?.content ?? "";
      const obj = extractJson(content);
      return { obj, raw: content };
    } catch {
      /* retry */
    }
  }
  return null;
}

function sha256File(p) {
  return createHash("sha256").update(readFileSync(p)).digest("hex");
}

function readIndex(cfg) {
  const p = `${cfg.outDir}/a1-index.json`;
  if (existsSync(p)) {
    try {
      return JSON.parse(readFileSync(p, "utf8"));
    } catch {
      /* fallthrough */
    }
  }
  return null;
}

function parsePages(arg, total) {
  const out = new Set();
  for (const part of arg.split(",")) {
    const m = part.match(/^(\d+)-(\d+)$/);
    if (m) {
      for (let i = parseInt(m[1], 10); i <= parseInt(m[2], 10); i++) {
        if (i >= 1 && i <= total) out.add(i);
      }
    } else {
      const n = parseInt(part.trim(), 10);
      if (n >= 1 && n <= total) out.add(n);
    }
  }
  return [...out].sort((a, b) => a - b);
}

async function main() {
  const [pagesArg] = process.argv.slice(2);
  if (!pagesArg) {
    console.error(
      "usage: bun scripts/4ew1-a1-vlm-capture.mjs <pages: 8,12 | 8-13 | all>",
    );
    process.exit(1);
  }
  const cfg = BOOK;
  if (!existsSync(cfg.pdf)) {
    console.error(`source PDF missing: ${cfg.pdf} — بازیابی = checkout tracked upload/ با تطبیق SHA ${cfg.sha256.slice(0, 16)}…`);
    process.exit(1);
  }
  const sha = sha256File(cfg.pdf);
  if (sha !== cfg.sha256) {
    console.error(`PDF SHA mismatch: ${sha} != ${cfg.sha256} — صفرتلفاتی مطلوب: checkout مجدد`);
    process.exit(1);
  }
  const mode = pagesArg === "all" ? "all" : "range";
  const pages = mode === "all"
    ? Array.from({ length: cfg.pages }, (_, i) => i + 1)
    : parsePages(pagesArg, cfg.pages);
  if (pages.length === 0) {
    console.error("no valid pages selected");
    process.exit(1);
  }

  const a1Dir = `${cfg.outDir}/a1`;
  mkdirSync(a1Dir, { recursive: true });

  let captured = 0;
  let skipped = 0;
  const failed = [];
  const startedAt = new Date().toISOString();
  for (const page of pages) {
    const outPath = `${a1Dir}/page-${pad3(page)}.json`;
    if (existsSync(outPath)) {
      skipped++;
      continue; // checkpoint/resume
    }
    const img = renderPage(cfg, page);
    const renderSha = sha256File(img);
    const res = await callVision(img, buildPrompt(cfg, page));
    const attempts = res ? "≤5" : "5 (all failed)";
    const record = {
      provenance: {
        phase: "A1 — لایهٔ کپچر خام (رونویسی VLM صفحه‌محور 300DPI)",
        book: cfg.id,
        title: cfg.title,
        pdf: cfg.pdf,
        pdfSha256: cfg.sha256,
        pdfPage: page,
        dpi: 300,
        renderSha256: renderSha,
        model: "z-ai vision CLI",
        promptVersion: PROMPT_VERSION,
        ownerCommand: OWNER_COMMAND,
        attempts,
        timestamp: new Date().toISOString(),
      },
      status: res && res.obj ? "ok" : res ? "parse-failed" : "vision-failed",
      transcription: res && res.obj ? res.obj : null,
      rawModelText: res ? res.raw : null,
    };
    writeFileSync(outPath, JSON.stringify(record, null, 2), "utf8");
    if (record.status === "ok") captured++;
    else failed.push(page);
    console.log(`page ${page}: ${record.status} (${new Date().toISOString()})`);
  }

  if (mode === "all") {
    const prev = readIndex(cfg);
    const index = {
      book: cfg.id,
      title: cfg.title,
      pdf: cfg.pdf,
      pdfSha256: cfg.sha256,
      pagesTotal: cfg.pages,
      capturedPages: pages.length,
      capturedNow: captured,
      skippedExisting: skipped,
      failedNow: failed,
      failedTotal: failed.length,
      mode: "full-sweep (resumable)",
      probePages: cfg.probe,
      ownerCommand: OWNER_COMMAND,
      startedAt,
      updatedAt: new Date().toISOString(),
      previousIndex: prev ? { capturedPages: prev.capturedPages, updatedAt: prev.updatedAt } : null,
    };
    writeFileSync(`${cfg.outDir}/a1-index.json`, JSON.stringify(index, null, 2), "utf8");
  }
  console.log(
    `DONE ${cfg.id} [${mode} ${pagesArg}]: captured=${captured} skipped=${skipped} failed=${failed.length ? failed.join(",") : "0"}`,
  );
}

main();
