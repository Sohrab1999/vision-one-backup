/**
 * RW1-A1-d — نمونه‌گیری VLM برای راستی‌آزمایی متن مکانیکی (۵ صفحهٔ لنگری)
 * رندر pdftoppm در /tmp (خارج از مخزن — بازتولیدپذیر از PDF) → createVision → مقایسه با متن مکانیکی
 * خروجی: docs/qa/rw1-capture/vlm-sample-report.json
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from "node:fs";
import path from "node:path";
import ZAI from "z-ai-web-dev-sdk";

const ROOT = process.cwd();
const PDF = path.join(ROOT, "upload", "Reading for the Real World 1.pdf");
const OUT = path.join(ROOT, "docs", "qa", "rw1-capture");
const TMP = "/tmp/rw1-vlm-samples";

const SAMPLES = [5, 6, 8, 143, 147];
const DPI = 150;

mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const deSpaced = (s: string) => s.replace(/\b([A-Z]) (?=[a-z])/g, "$1");

type PageJson = { page: number; lines: string[] };
const pageJson = (p: number): PageJson =>
  JSON.parse(
    readFileSync(path.join(OUT, "pages", `page-${String(p).padStart(3, "0")}.json`), "utf8"),
  );

const zai = await ZAI.create();
const results: Array<Record<string, unknown>> = [];

for (const p of SAMPLES) {
  const prefix = path.join(TMP, `rw1-p${p}`);
  execFileSync("pdftoppm", ["-f", String(p), "-l", String(p), "-r", String(DPI), "-png", PDF, prefix]);
  const produced = readdirSync(TMP).filter((f) => f.startsWith(`rw1-p${p}-`) && f.endsWith(".png"));
  if (produced.length !== 1) throw new Error(`pdftoppm output ambiguous for p${p}: ${produced.join(",")}`);
  const png = path.join(TMP, produced[0]);
  const b64 = readFileSync(png).toString("base64");

  const response = await zai.chat.completions.createVision({
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text:
              "Transcribe ALL text visible on this book page EXACTLY as printed, line by line, preserving the original order. " +
              "Include headings, instructions, questions, passage text, page numbers, and any caption. Output only the transcription, no commentary.",
          },
          { type: "image_url", image_url: { url: `data:image/png;base64,${b64}` } },
        ],
      },
    ],
    thinking: { type: "disabled" },
  });

  const vlmText: string = response?.choices?.[0]?.message?.content ?? "";
  const mech = pageJson(p);
  const mechText = mech.lines.join("\n");

  // پروب‌های کلیدی این صفحه: تیترها/سرتیترهای بلوک/جملهٔ اول passage
  const mechLines = mech.lines.map(deSpaced);
  const probes = mechLines
    .map((l) => l.trim())
    .filter((l) => {
      if (l.length < 8 || l.length > 70) return false;
      return (
        /^(Pre-Reading Questions|Vocabulary Preview|Reading Comprehension|Summary|Vocabulary Extension|Supplemental Reading|Discussion|Track \d+.*|.*words)$/.test(l) ||
        /^[A-Z][^.!?]{15,69}[.?!]?$/.test(l) && l.split(" ").length >= 6
      );
    })
    .slice(0, 12);

  const vlmNorm = norm(vlmText);
  const probeResults = probes.map((pr) => ({
    probe: pr,
    inVlm: vlmNorm.includes(norm(pr)),
  }));

  // پوشش خطوط مکانیکی (≥۴ واژه) در متن VLM
  const longLines = mechLines
    .map((l) => l.trim())
    .filter((l) => l.split(/\s+/).length >= 5 && l.length >= 25 && l.length <= 120);
  let covered = 0;
  const uncovered: string[] = [];
  for (const l of longLines) {
    if (vlmNorm.includes(norm(l))) covered++;
    else if (uncovered.length < 10) uncovered.push(l);
  }

  results.push({
    pdfPage: p,
    render: { dpi: DPI, tool: "pdftoppm -png", imageKeptOutsideRepo: true },
    vlmChars: vlmText.length,
    mechChars: mechText.length,
    keyProbes: probeResults,
    keyProbesHit: probeResults.filter((r) => r.inVlm).length,
    keyProbesTotal: probeResults.length,
    longLineCoverage: {
      total: longLines.length,
      covered,
      ratio: longLines.length ? Number((covered / longLines.length).toFixed(3)) : null,
      uncoveredSample: uncovered,
    },
    vlmTextPreview: vlmText.slice(0, 600),
  });
  console.log(
    `p${p}: probes ${probeResults.filter((r) => r.inVlm).length}/${probeResults.length} · longLineCover=${covered}/${longLines.length}`,
  );
}

const report = {
  step: "rw1-A1-d",
  generatedAt: new Date().toISOString(),
  method:
    "pdftoppm 150DPI → z-ai-web-dev-sdk chat.completions.createVision (prompt: verbatim transcription) → مقایسهٔ نرمال‌شده با متن مکانیکی pdftotext",
  samples: results,
  honestNote:
    "VLM نمونه‌گیری راستی‌آزمایی است نه کپچر کامل — پوشش ≠ صحت؛ خروجی VLM رندر آزاد دارد و مقایسه فقط سطح حضور-رشته‌ای است",
};
writeFileSync(path.join(OUT, "vlm-sample-report.json"), JSON.stringify(report, null, 2));
console.log("VLM-SAMPLE-OK → docs/qa/rw1-capture/vlm-sample-report.json");
