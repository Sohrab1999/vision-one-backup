// iiu-adv A1 — لایهٔ کپچر خام صفحه‌محور (رونویسی VLM) — English Idioms in Use Advanced (کتاب ۲۱م قفسه)
// ─────────────────────────────────────────────────────────────────────────────
// مأموریت: کپچر کامل ۱۸۹ صفحهٔ PDF اسکن تصویری (LuraDocument — صفر لایهٔ متنی، اثبات A0) به JSON خام
//          per-page با پروونانس کامل — عین الگوی خانوادهٔ TYV (scripts/tyv-a1-vlm-capture.mjs — ۴۸۹/۴۸۹).
// نقشه راه: «نقشه راه ها/نقشه-راه-استخراج-باکیفیت-English-Idioms-in-Use-Advanced-2026-12-11.md» §۴ گام A1.
// فرمان مالک (گیت صریح A1): «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی»
//          — trace 1a266d6170602199 (و بازارسال trace 1a266e1c443b4399) — channel zai-web — ۱۴۰۵/۹/۲۰ (۲۰۲۶-۱۲-۱۱)
//          — پیام مالک بلافاصله زیر گزارشی ارسال شد که تنها گام بعدی ممکن را صریحاً «A1» نام‌برده بود
//          — عین گرامر گشایش A1 سری TYV (trace 1a22ff4ca48f3625) و A1-rw1 (trace 1a25afba7c33ec4d).
//
// روش: pdftoppm 300DPI grayscale → z-ai vision (رونویسی verbatim ساختارمند با نشانه‌گذاری inline) →
//      JSON با پروونانس کامل (SHA صفحهٔ رندر / DPI / مدل / نسخهٔ پرامپت / زمان) →
//      docs/qa/iiu-adv-capture/a1/page-NNN.json
// checkpoint/resume: صفحات دارای JSON موجود رد می‌شوند — ادامهٔ مأموریت = اجرای مجدد با همان بازه.
// mode=all: index سراسری بازنویسی می‌شود؛ mode=range (پیش‌فرض برای کارگرهای موازی): فقط فایل صفحات —
//           index نهایی توسط اجرای پایانی all یا census مکانیکی ساخته می‌شود (ضد clobber).
//
// قرارداد نشانه‌گذاری inline (نسخهٔ پرامپت iiu-adv-a1-v1 — ریسک ۲ نقشه §۵):
//   **bold** · *italic* · __underline__ — فقط جایی که چاپی واضح است؛ جدول‌ها = سطر به سطر با «|».
//
// بازتولید از Clone صرف (PDF tracked در ریپو — تطبیق SHA الزامی):
//   bun scripts/iiu-adv-a1-vlm-capture.mjs 9,10          ← پروب/صفحات مشخص
//   bun scripts/iiu-adv-a1-vlm-capture.mjs 67-131        ← بازهٔ با خط‌تیره
//   bun scripts/iiu-adv-a1-vlm-capture.mjs all           ← پوشش کامل (resumable — index را بازنویسی می‌کند)
//
// صفر تغییر دادهٔ runtime در این اسکریپت — صفر wired به src/ — فقط کپچر خام (A2 پارس جداگانهٔ گیت‌دار).

import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, "0");

const OWNER_COMMAND =
  "«گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی» — trace 1a266d6170602199 (بازارسال trace 1a266e1c443b4399) — گیت صریح A1 نقشهٔ iiu-adv";

const BOOK = {
  id: "iiu-adv",
  title: "English Idioms in Use — Advanced (Felicity O'Dell & Michael McCarthy — Cambridge University Press 2010)",
  pdf: "upload/Cambridge English Idioms in Use Advanced_1395-12-18-18-58.pdf",
  sha256: "717b1992f9b536ee91da5a9b84853ba4c6339a9c8929d9ade0b386f1aaf7e6b0",
  pages: 189,
  outDir: "docs/qa/iiu-adv-capture",
  // لنگرهای A0: PDF 7,8,9,10 (فوتر 4..7) · 129 (Key/126) · 165 (Index/162) — پروب A1 این‌ها را با کپچر واقعی
  // بازمی‌سنجد + لنگرهای اضافهٔ A1 (نقشه §۳): 67 (میانهٔ یونیت‌ها) · 131 (میانهٔ Key) · 164 (phonemic/161) ·
  // 186/187/188 (دم کتاب — رفتار شماره‌گذاری سه برگ پایانی)
  probe: [9, 10, 67, 129, 131, 164, 165, 186, 187, 188],
};

const PROMPT_VERSION = "iiu-adv-a1-v1";

function buildPrompt(cfg, page) {
  return `You will receive ONE scanned page (300 DPI) from a Cambridge English idioms self-study book: "${cfg.title}" (PDF page ${page} of ${cfg.pages}).

Transcribe the page VERBATIM as strict JSON:
{"footer": <printed page number at the bottom of the page, integer or null if none printed>,
 "pageKind": "<one of: cover | front-matter | toc | using-this-book | unit | key | phonemic | index | ads | back-cover | other>",
 "unit": <integer unit number if this page belongs to a numbered unit (big printed unit number), else null>,
 "side": "<"presentation" if this is the LEFT teaching page of a unit spread (lettered sections A/B/C..., tables, examples), "exercises" if this is the RIGHT practice page of a unit spread (heading "Exercises" + numbered exercises), else null>",
 "unitTitle": "<printed unit title verbatim if visible, else null>",
 "blocks": [
   {"kind": "<one of: section-heading | table | paragraph | example | error-warning | exercises-heading | exercise | answer | index-entry | phonemic-entry | note | other>",
    "label": "<verbatim printed label of this block, e.g. "A", "B", "1.1", "2.3", "Exercises", "ERROR WARNING", or null>",
    "title": "<verbatim printed heading/title of this block if any, else null>",
    "lines": ["<each printed line / table row / exercise item / answer line / index entry verbatim, in natural reading order — for two-column layouts transcribe the left column fully first, then the right column>"]}
 ],
 "pictures": ["<one short note per picture/illustration/diagram without readable content, e.g. 'small line drawing of a person shrugging'>"],
 "unclassified": ["<any remaining printed text that does not fit above, verbatim>"]
}
HARD RULES:
- Only what is PRINTED on this page. Never invent, complete, or correct the text.
- Copy punctuation, brackets, slashes, dashes and IPA symbols EXACTLY as printed.
- Preserve emphasis EXACTLY where clearly printed: bold text wrapped as **bold**, italic as *italic*, underlined as __underline__ (do not add these markers unless the printing clearly shows them).
- Tables: transcribe one line per printed table row, cells separated by " | " (keep empty cells as empty between separators).
- If a word is unclear, transcribe your best reading and append "[?]".
- Do NOT answer the exercises — transcribe them only (include the full exercise lines and item blanks as printed).
- Index pages: transcribe each entry as one line "idiom/phrasal verb ... unit number(s)" exactly as printed.
- Key pages: transcribe each answer block under its printed exercise label (e.g. "1.1") with the answer text verbatim, keeping parentheses and underline markers.
- If part of the page is an illustration with no readable text, describe it under "pictures" only.
Return ONLY the JSON object, no commentary.`;
}

function renderPage(cfg, page) {
  const dir = `/tmp/iiu-adv/a1/${cfg.id}`;
  mkdirSync(dir, { recursive: true });
  const stem = `p${pad3(page)}`;
  // pdftoppm طول عدد پسوند را بر اساس تعداد کل صفحات سند انتخاب می‌کند (۱۸۹ صفحه ⇒ ۳ رقم) —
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
  const out = `/tmp/iiu-adv/a1/_last_response_${process.pid}.json`;
  const args = ["vision", "-p", prompt, "-i", img, "-o", out];
  // درس sweep زندهٔ ۲۰۲۶-۱۲-۱۱: پنجره‌های سقوط API (~۱ دقیقه‌ای) متناوب‌اند — بازپرداخت نهایی با
  // ۵ تلاش و backoff طولانی‌تر هم‌گرا می‌شود (الگوی API 500/ECONNRESET ثبت‌شدهٔ rw1-A4).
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
      "usage: bun scripts/iiu-adv-a1-vlm-capture.mjs <pages: 9,10 | 67-131 | all>",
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
    const attempts = res ? "≤3" : "3 (all failed)";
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
