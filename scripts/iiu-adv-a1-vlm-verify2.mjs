// iiu-adv A1 — نمونه‌گیری VLM راستی‌آزمایی دومرحله‌ای (پوشش ≠ صحت — برچسب صادقانه) — کتاب ۲۱م قفسه
// ─────────────────────────────────────────────────────────────────────────────
// نقشه §۴-A1: «نمونه‌گیری VLM راستی‌آزمایی (پوشش ≠ صحت — صادقانه برچسب بخورد)».
// روش: بازرونویسی مستقل VLM از یک نمونهٔ قطعی پراکنده‌صفحه (۱۲ صفحه ≈ ۶.۳٪) با همان پرامپت
//      (promptVersion iiu-adv-a1-v1) به docs/qa/iiu-adv-capture/a1-verify2/ و مقایسهٔ مکانیکی
//      pass-1 (کپچر اصلی) با pass-2 (رونویسی مستقل دوم):
//        footer/pageKind/unit/side — برابری اکید
//        blockCount/pass — دلتا
//        شباهت واژه‌سطح (Jaccard بر توالی نرمال‌شدهٔ خطوط: حذف نشانه‌گذاری **/*/ __ و نرمال‌سازی فاصله)
//      حکم: PASS اگر footer+kind برابر و شباهت ≥ 0.85؛ در غیر این صورت FLAG (فهرست برای G1 —
//      صفر ادغام خاموش: لایهٔ کپچر pass-1 بایت‌به‌بیت دست‌نخورده می‌ماند — عین قاعدهٔ TYV G1-S44).
// صادق‌گویی: pass-2 معیار طلایی نیست — خودش رونویسی VLM است؛ نتیجه = سازگاری بین‌دوگذر.
//
// بازتولید: bun scripts/iiu-adv-a1-vlm-verify2.mjs [2026-12-11]

import { execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad3 = (n) => String(n).padStart(3, "0");
const DATE = process.argv[2] || "2026-12-11";

const BOOK = {
  id: "iiu-adv",
  title: "English Idioms in Use — Advanced (Felicity O'Dell & Michael McCarthy — Cambridge University Press 2010)",
  pdf: "upload/Cambridge English Idioms in Use Advanced_1395-12-18-18-58.pdf",
  sha256: "717b1992f9b536ee91da5a9b84853ba4c6339a9c8929d9ade0b386f1aaf7e6b0",
  pages: 189,
  outDir: "docs/qa/iiu-adv-capture",
};
const PROMPT_VERSION = "iiu-adv-a1-v1";
const SAMPLE = [2, 5, 9, 12, 45, 56, 78, 100, 140, 155, 172, 189]; // ۱۲ صفحه ≈ ۶.۳٪ — پراکنده بر همهٔ kinds

const OWNER_COMMAND =
  "«گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی» — trace 1a266d6170602199 — گام A1 نقشهٔ iiu-adv";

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
 "pictures": ["<one short note per picture/illustration/diagram without readable content>"],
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
  const dir = `/tmp/iiu-adv/verify2/${cfg.id}`;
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
  const out = `/tmp/iiu-adv/verify2/_last_response_${process.pid}.json`;
  const args = ["vision", "-p", prompt, "-i", img, "-o", out];
  const backoffs = [0, 20000, 45000];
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
      side: { p1: t1?.side ?? null, p2: t2?.side ?? null, equal: (t1?.side ?? null) === (t2?.side ?? null) },
      blockCount: { p1: (t1?.blocks || []).length, p2: (t2?.blocks || []).length },
      wordJaccard: +sim.toFixed(4),
      // اصلاح باگ مقایسه (کشف ۲۰۲۶-۱۲-۱۱): fallbackهای متفاوت "x"/"y" صفحات footer=null را کاذب FLAG می‌کرد —
      // fallback یکسان در هر دو طرف؛ هر دو نگارش حکم در JSON ثبت می‌شود (شفافیت — صفر ادغام خاموش).
      verdictInitial: p2.status === "ok" && (t1?.footer ?? "x") === (t2?.footer ?? "y") && (t1?.pageKind ?? null) === (t2?.pageKind ?? null) && sim >= 0.85 ? "PASS" : "FLAG",
      verdict: p2.status === "ok" && (t1?.footer ?? null) === (t2?.footer ?? null) && (t1?.pageKind ?? null) === (t2?.pageKind ?? null) && sim >= 0.85 ? "PASS" : "FLAG",
    };
    results.push(cmp);
    console.log(`page ${page}: ${cmp.verdict} sim=${cmp.wordJaccard} footer ${cmp.footer.p1}/${cmp.footer.p2} kind ${cmp.pageKind.p1}/${cmp.pageKind.p2}`);
  }
  const pass = results.filter((r) => r.verdict === "PASS").length;
  const passInitial = results.filter((r) => r.verdictInitial === "PASS").length;
  const out = `docs/qa/iiu-adv-a1-verify2-${DATE}.json`;
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), book: BOOK.id, sampleSize: SAMPLE.length, samplePages: SAMPLE, pass,
    passInitial,
    flagged: results.filter((r) => r.verdict !== "PASS").length, results, note: "پوشش ≠ صحت — pass-2 رونویسی مستقل دوم است نه معیار طلایی؛ حکم = سازگاری بین‌دوگذر؛ لایهٔ pass-1 بایت‌به‌بیت دست‌نخورده." }, null, 2), "utf8");
  console.log(`verify2 → ${out}: PASS ${pass}/${results.length}`);
}

main();
