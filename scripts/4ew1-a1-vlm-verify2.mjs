// 4ew1 A1 — نمونه‌گیری VLM راستی‌آزمایی دومرحله‌ای (پوشش ≠ صحت — برچسب صادقانه) — کتاب ۲۲م قفسه
// ─────────────────────────────────────────────────────────────────────────────
// عین الگوی scripts/iiu-adv-a1-vlm-verify2.mjs — نقشه §۴-A1: «دوگذر verify2 + نمونه‌برداری QA».
// روش: بازرونویسی مستقل VLM از یک نمونهٔ قطعی پراکنده‌صفحه (۱۳ صفحه ≈ ۶.۶٪ از ۱۹۸) با همان پرامپت
//      (promptVersion 4ew1-a1-v1) به docs/qa/4ew1-capture/a1-verify2/ و مقایسهٔ مکانیکی
//      pass-1 (کپچر اصلی) با pass-2 (رونویسی مستقل دوم):
//        footer/pageKind/unit — برابری اکید
//        blockCount/pass — دلتا
//        شباهت واژه‌سطح (Jaccard بر توالی نرمال‌شدهٔ خطوط: حذف نشانه‌گذاری **/*/ __ و نرمال‌سازی فاصله)
//      حکم: PASS اگر footer+kind برابر و شباهت ≥ 0.85؛ در غیر این صورت FLAG (فهرست برای G1 —
//      صفر ادغام خاموش: لایهٔ کپچر pass-1 بایت‌به‌بیت دست‌نخورده می‌ماند — عین قاعدهٔ TYV G1-S44).
// صادق‌گویی: pass-2 معیار طلایی نیست — خودش رونویسی VLM است؛ نتیجه = سازگاری بین‌دوگذر.
//
// بازتگدید: bun scripts/4ew1-a1-vlm-verify2.mjs [2026-12-21]

import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, "0");
const DATE = process.argv[2] || "2026-12-21";

const BOOK = {
  id: "4ew1",
  title:
    "4000 Essential English Words — Book 1 — Second Edition (Paul Nation — Compass Publishing — CEFR A2)",
  pdf: "upload/4000_Essential_English_Words,_Book_1,_z_library_sk,_1lib_sk,.pdf",
  sha256: "83cbd5d8234a32686f205c735d5a0b4e510636c4c8dbaa9ba62fcbcfab868995",
  pages: 198,
  outDir: "docs/qa/4ew1-capture",
};
const PROMPT_VERSION = "4ew1-a1-v1";
// ۱۳ صفحه ≈ ۶.۶٪ — پراکنده بر همهٔ kinds: front-matter · toc · word-list(+1) · exercises(+2/+3) ·
// passage(+4) · RC(+5) · appendix · index — از سراسر کتاب (یونیت‌های ۱..۳۰)
const SAMPLE = [2, 5, 9, 16, 20, 45, 80, 111, 120, 150, 160, 190, 195];

const OWNER_COMMAND =
  "«گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی» — trace 1a29a091e2345179 — گیت صریح A1 نقشهٔ 4ew1";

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
    "options": ["<each printed choice verbatim with its letter, e.g. \"a. Toronto\">"],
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
- Copy punctuation, brackets, slashes, dashes and IPA symbols EXACTLY as printed (IPA is inside [ ] — copy every symbol exactly).
- Keep part-of-speech abbreviations exactly as printed (n. / v. / adj. / adv. / prep. / pron. / conj.).
- Preserve emphasis EXACTLY where clearly printed: bold text wrapped as **bold**, italic as *italic*, underlined as __underline__ (do not add these markers unless the printing clearly shows them).
- Tables (appendices, grid puzzles): transcribe one line per printed table row, cells separated by " | " (keep empty cells as empty between separators).
- If a word is unclear, transcribe your best reading and append "[?]".
- Do NOT answer the exercises — transcribe them only (include the full exercise lines and item blanks as printed).
- Word list pages: transcribe every target-word entry in printed order (typically 10 entries per word-list page; use exactly the printed count).
- Reading passage: transcribe the FULL text and mark bold target words with **bold** — losing bold is losing the target-word boundary.
- Reading comprehension: transcribe exactly what is printed on THIS page.
- Index pages: transcribe each entry as one line "word ... unit number(s)" exactly as printed.
- Do not download or describe audio; the printed "Track N-1/N-2" labels are printed text — transcribe them verbatim under "unclassified".
- If part of the page is an illustration with no readable text, describe it under "pictures" only.
Return ONLY the JSON object, no commentary.`;
}

function renderPage(cfg, page) {
  const dir = `/tmp/4ew1/verify2/${cfg.id}`;
  mkdirSync(dir, { recursive: true });
  const stem = `p${pad3(page)}`;
  execFileSync(
    "pdftoppm",
    ["-f", String(page), "-l", String(page), "-r", "300", "-gray", "-png", cfg.pdf, `${dir}/${stem}`],
    { timeout: 120000 },
  );
  const found = readdirSync(dir).find((f) => f.startsWith(`${stem}-`) || f === `${stem}.png`);
  if (found) return `${dir}/${found}`;
  throw new Error(`render failed: ${page}`);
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
  const out = `/tmp/4ew1/verify2/_last_response_${process.pid}.json`;
  const args = ["vision", "-p", prompt, "-i", img, "-o", out];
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

const sha256File = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

// نرمال‌سازی متن برای شباهت واژه‌سطح: حذف نشانه‌گذاری + فاصله‌ها
const norm = (s) =>
  s
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const words = (t) => {
  if (!t) return [];
  const out = [];
  for (const b of t.blocks || []) for (const l of b.lines || []) out.push(...norm(l).split(" "));
  for (const l of t.unclassified || []) out.push(...norm(l).split(" "));
  for (const wl of t.wordList || [])
    for (const k of ["word", "ipa", "pos", "definition", "example"])
      if (wl[k]) out.push(...norm(String(wl[k])).split(" "));
  if (t.passage) {
    if (t.passage.title) out.push(...norm(t.passage.title).split(" "));
    for (const l of t.passage.lines || []) out.push(...norm(l).split(" "));
  }
  for (const q of t.readingComprehension || []) {
    if (q.question) out.push(...norm(q.question).split(" "));
    for (const o of q.options || []) out.push(...norm(o).split(" "));
  }
  for (const e of t.exercises || []) {
    if (e.instruction) out.push(...norm(e.instruction).split(" "));
    for (const w of e.wordBank || []) out.push(...norm(w).split(" "));
    for (const it of e.items || []) out.push(...norm(it).split(" "));
  }
  return out.filter(Boolean);
};

function jaccard(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

async function main() {
  const a1 = `${BOOK.outDir}/a1`;
  const v2 = `${BOOK.outDir}/a1-verify2`;
  mkdirSync(v2, { recursive: true });
  const results = [];
  for (const page of SAMPLE) {
    const p1Path = `${a1}/page-${pad3(page)}.json`;
    if (!existsSync(p1Path)) {
      results.push({ pdfPage: page, verdict: "NO-PASS1", note: "pass-1 missing" });
      continue;
    }
    const p1 = JSON.parse(readFileSync(p1Path, "utf8"));
    const v2Path = `${v2}/pass2-page-${pad3(page)}.json`;
    let p2;
    if (existsSync(v2Path)) {
      p2 = JSON.parse(readFileSync(v2Path, "utf8")); // checkpoint/resume
    } else {
      const img = renderPage(BOOK, page);
      const renderSha = sha256File(img);
      const res = await callVision(img, buildPrompt(BOOK, page));
      const record = {
        provenance: {
          phase: "A1 — راستی‌آزمایی دومرحله‌ای (نمونه‌گیری VLM — pass-2 مستقل)",
          book: BOOK.id,
          pdfPage: page,
          dpi: 300,
          renderSha256: renderSha,
          model: "z-ai vision CLI",
          promptVersion: PROMPT_VERSION,
          ownerCommand: OWNER_COMMAND,
          timestamp: new Date().toISOString(),
        },
        status: res && res.obj ? "ok" : res ? "parse-failed" : "vision-failed",
        transcription: res && res.obj ? res.obj : null,
        rawModelText: res ? res.raw : null,
      };
      writeFileSync(v2Path, JSON.stringify(record, null, 2), "utf8");
      p2 = record;
      console.log(`page ${page}: pass2 ${record.status} (${new Date().toISOString()})`);
    }
    const t1 = p1.transcription;
    const t2 = p2.transcription;
    const sim = jaccard(words(t1), words(t2));
    const cmp = {
      pdfPage: page,
      pass1Status: p1.status,
      pass2Status: p2.status,
      footer: { p1: t1?.footer ?? null, p2: t2?.footer ?? null, equal: (t1?.footer ?? null) === (t2?.footer ?? null) },
      pageKind: { p1: t1?.pageKind ?? null, p2: t2?.pageKind ?? null, equal: (t1?.pageKind ?? null) === (t2?.pageKind ?? null) },
      unit: { p1: t1?.unit ?? null, p2: t2?.unit ?? null, equal: (t1?.unit ?? null) === (t2?.unit ?? null) },
      partsOnPage: { p1: t1?.partsOnPage ?? null, p2: t2?.partsOnPage ?? null },
      wordJaccard: +sim.toFixed(4),
      verdict: p2.status === "ok" && (t1?.footer ?? null) === (t2?.footer ?? null) && (t1?.pageKind ?? null) === (t2?.pageKind ?? null) && sim >= 0.85 ? "PASS" : "FLAG",
    };
    results.push(cmp);
    console.log(`page ${page}: ${cmp.verdict} sim=${cmp.wordJaccard} footer ${cmp.footer.p1}/${cmp.footer.p2} kind ${cmp.pageKind.p1}/${cmp.pageKind.p2} unit ${cmp.unit.p1}/${cmp.unit.p2}`);
  }
  const pass = results.filter((r) => r.verdict === "PASS").length;
  const out = `docs/qa/4ew1-a1-verify2-${DATE}.json`;
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), book: BOOK.id, sampleSize: SAMPLE.length, samplePages: SAMPLE, pass,
    flagged: results.filter((r) => r.verdict !== "PASS").length, results, note: "پوشش ≠ صحت — pass-2 رونویسی مستقل دوم است نه معیار طلایی؛ حکم = سازگاری بین‌دوگذر؛ لایهٔ pass-1 بایت‌به‌بیت دست‌نخورده." }, null, 2), "utf8");
  console.log(`verify2 → ${out}: PASS ${pass}/${results.length}`);
}

main();
