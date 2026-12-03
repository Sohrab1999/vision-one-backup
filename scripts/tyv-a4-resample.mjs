// TYV سری — فاز A4-S54 — نمونه‌گیری آماری مجدد از لایهٔ ترجمهٔ FA-NEW پسا-موج اصلاح (عین الگوی AVU-3 —
// پس از A4-3 نمونهٔ مجدد شد و مردودی از ۲۱٫۹٪ به ۱۳٫۹٪ رسید).
// رأی مالک G4-① trace 1a23b91cf30a18c5: «… و سپس نمونه‌گیری مجدد».
//
// طراحی:
//   — همان روش نمونهٔ پایه A4-S53 (scripts/tyv-a4-sample.mjs): استراتیفای book×kind×طول با
//     n₀=۳۸۴ و تصحیح جمعیت متناهی — mulberry32 — بدون جایگزینی درون استرا — تخصیص متناسب +
//     بزرگ‌ترین باقیمانده.
//   — seed جدید 20261204 (اعلان‌شده): نمونهٔ مستقل تازه برای برآورد بی‌طرف کیفیت کل جمعیت
//     پسا-موج — موج W2 قطعه‌هایی بیرون نمونهٔ پایه را هم اصلاح کرده است؛ seed پایه فقط همان
//     ۳۶۹ کلید را می‌دید و اثر جمعیتی را نمی‌سنجید. مقایسهٔ مردودی با نمونهٔ پایه در گزارش الزامی.
//   — ناحیهٔ checkpoint مجزا (/tmp/tyv-a4-judge-checkpoint2.json) — صفر تداخل با checkpoint نمونهٔ پایه.
//   — داوری GLM عین همان ۴ معیار ثابت نمونهٔ پایه — داوری ماشینی، نه داوری انسانی.
//   — قانون توقف عین نمونهٔ پایه: مردودی جدید > ۲۵٪ ⇒ توقف + گزارش سیاستی به مالک.
//   — نمونهٔ پایه docs/qa/tyv-a4-fa-sample-2026-12-03.json دست‌خوردهٔ صفر (مواد G4).
//
import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

const BOOKS = ["biz", "elem", "pri", "upp"];
const BASE_SAMPLE = "docs/qa/tyv-a4-fa-sample-2026-12-03.json";
const OUT = "docs/qa/tyv-a4-fa-sample2-2026-12-03.json";
const N0 = 384;
const SEED = 20261204;
const FAIL_RATE_STOP = 0.25;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 14), 1 | a)) >>> 0;
    return t / 4294967296;
  };
}
const rand = mulberry32(SEED);
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[j], a[i]] = [a[i], a[j]];
  }
  return a;
}

// ---------- population ----------
const entries = [];
for (const book of BOOKS) {
  const f = `docs/qa/tyv-a4-fa-${book}-2026-12-03.json`;
  const cache = JSON.parse(readFileSync(f, "utf8"));
  for (const [k, v] of Object.entries(cache.segments ?? {})) entries.push({ k, book, ...v });
}
const N = entries.length;
if (!N) { console.error("no A4 fa segments"); process.exit(1); }
const n = Math.min(N, Math.round(N0 / (1 + (N0 - 1) / N)));

const lenBand = (l) => (l <= 60 ? "short" : l <= 180 ? "medium" : "long");
const strata = new Map();
for (const e of entries) {
  const key = `${e.book}|${e.kind}|${lenBand(e.en.length)}`;
  if (!strata.has(key)) strata.set(key, []);
  strata.get(key).push({ ...e, lengthBand: lenBand(e.en.length) });
}
const alloc = [];
let allocated = 0;
for (const [key, items] of strata) {
  const exact = (items.length / N) * n;
  alloc.push({ key, items, exact, base: Math.floor(exact) });
  allocated += Math.floor(exact);
}
const remainder = [...alloc].sort((a, b) => (b.exact - b.base) - (a.exact - a.base) || b.key.localeCompare(a.key));
let r = n - allocated;
for (const a of alloc) { if (r <= 0) break; a.base++; r--; }
const sample = [];
for (const a of alloc) {
  const picked = shuffle(a.items).slice(0, a.base);
  picked.forEach((p) => sample.push({ id: `A4S2-${String(sample.length + 1).padStart(3, "0")}`, ...p }));
}

// ---------- GLM adjudication (same 4 fixed criteria as baseline) ----------
const SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای کتاب‌های آزمون واژگان «Test Your English Vocabulary in Use» هستی.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: شمارهٔ ابتدای آیتم، جای‌خالی‌ها (نقاط پیوسته یا ____)، حروف گزینه و کدهای مکانیکی (مثل FT/PT/P/T) باید حفظ شده باشند — فقدانش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
قواعد خروجی: فقط JSON معتبر؛ هیچ توضیح اضافه نده. برای هر مورد فقط «pass» یا «fail» و اگر مردود است دلیل کوتاه (حداکثر ۱۲ کلمه) بنویس.
توجه: اگر متن مبدأ فقط کد حرفی/عددی خالص است (مثل FT)، برگرداندن همان کد صحیح است.`;

const extractJson = (s) => {
  const t = String(s).replace(/```json|```/g, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  return JSON.parse(t.slice(a, b + 1));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const judgeBatch = async (zai, rows, round = 1) => {
  const payload = rows.map((x) => ({ id: x.id, en: x.en, fa: x.fa, kind: x.kind }));
  const user = `موارد زیر را داوری کن. خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"id":"…","verdict":"pass"|"fail","reason":"…"} — reason فقط برای fail — بدون بک‌تیک و متن دیگر.
موارد:
${JSON.stringify(payload)}`;
  let raw = "";
  for (let apiTry = 1; apiTry <= 6; apiTry++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      raw = completion.choices[0]?.message?.content ?? "";
      break;
    } catch (e) {
      if (!/429|5\d\d|timeout|ECONN/i.test(String(e.message)) || apiTry === 6) throw e;
      await sleep(30000 * apiTry);
    }
  }
  const map = new Map();
  for (const line of raw.split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try {
      const v = JSON.parse(t);
      if (v && typeof v.id === "string") map.set(v.id, { verdict: v.verdict === "fail" ? "fail" : "pass", reason: String(v.reason ?? "") });
    } catch { /* skip malformed line */ }
  }
  const missing = rows.filter((x) => !map.has(x.id));
  if (missing.length && round < 3) {
    const more = await judgeBatch(zai, missing, round + 1);
    for (const [id, v] of more) map.set(id, v);
  }
  return map;
};

const zai = await ZAI.create();
const verdicts = new Map();
const CKPT = "/tmp/tyv-a4-judge-checkpoint2.json";
try { for (const [id, v] of Object.entries(JSON.parse(readFileSync(CKPT, "utf8")))) verdicts.set(id, v); console.log(`resumed ${verdicts.size} judge verdicts from checkpoint2`); } catch { /* fresh */ }
const saveCkpt = () => writeFileSync(CKPT, JSON.stringify(Object.fromEntries(verdicts)));
const JUDGE_BATCH = 12;
for (let i = 0; i < sample.length; i += JUDGE_BATCH) {
  const rows = sample.slice(i, i + JUDGE_BATCH);
  const todo = rows.filter((x) => !verdicts.has(x.id));
  if (!todo.length) continue;
  let ok = false;
  for (let round = 1; round <= 3 && !ok; round++) {
    try {
      const map = await judgeBatch(zai, todo);
      for (const x of todo) if (map.has(x.id)) verdicts.set(x.id, map.get(x.id));
      ok = todo.every((x) => verdicts.has(x.id));
    } catch (e) {
      console.error(`judge batch ${i} round ${round} failed: ${e.message}`);
      await sleep(45000 * round);
    }
  }
  saveCkpt();
  console.log(`judged ${Math.min(i + JUDGE_BATCH, sample.length)}/${sample.length} — verdicts ${verdicts.size}`);
  if (!ok) await sleep(45000);
  else await sleep(15000);
}

// ---------- report ----------
const judged = sample.map((x) => ({ ...x, ...(verdicts.get(x.id) ?? { verdict: "unjudged", reason: "" }) }));
const fails = judged.filter((x) => x.verdict === "fail");
const unjudged = judged.filter((x) => x.verdict === "unjudged").length;
const failRate = judged.length ? fails.length / judged.filter((x) => x.verdict !== "unjudged").length : 0;
const byBook = {}, byKind = {}, byLen = {};
for (const x of judged) {
  const m = (o, key) => { o[key] ??= { total: 0, fail: 0 }; o[key].total++; if (x.verdict === "fail") o[key].fail++; };
  m(byBook, x.book); m(byKind, x.kind); m(byLen, x.lengthBand);
}
// baseline comparison
let baseRate = null;
try { baseRate = JSON.parse(readFileSync(BASE_SAMPLE, "utf8")).results.failRate; } catch { /* absent */ }
const report = {
  materials: "tyv-a4-fa-sample2",
  step: "A4-S54",
  date: "2026-12-03",
  jalali: "۱۴۰۵/۹/۱۲",
  g4Vote: { trace: "1a23b91cf30a18c5", vote: "موافقم باهات — گزینهٔ ① (موج اصلاح + نمونه‌گیری مجدد)", decisionDoc: "docs/qa/tyv-a4-g4-gate-decision-2026-12-03.md" },
  script: "scripts/tyv-a4-resample.mjs (tracked)",
  reproduce: "bun scripts/tyv-a4-resample.mjs — checkpoint/resume /tmp/tyv-a4-judge-checkpoint2.json",
  method: "استراتیفای (book×kind×طول) — n₀=384 با تصحیح جمعیت متناهی — mulberry32 seed 20261204 (نمونهٔ مستقل تازه پسا-موج — بی‌طرف برای کل جمعیت شامل اصلاح‌شده‌های بیرون نمونهٔ پایه) — بدون جایگزینی درون استرا — داوری GLM با همان ۴ معیار ثابت نمونهٔ پایه — داوری ماشینی، نه داوری انسانی",
  baselineSample: { file: BASE_SAMPLE, seed: 20261203, n: 369, failRate: baseRate, untouched: "مواد G4 — دست‌خوردهٔ صفر" },
  population: { N, n, n0Formula: "n = n₀/(1+(n₀−1)/N)", strata: [...strata.entries()].map(([key, items]) => ({ key, count: items.length, sampled: alloc.find((a) => a.key === key)?.base ?? 0 })) },
  results: {
    judgedCount: judged.filter((x) => x.verdict !== "unjudged").length,
    unjudgedCount: unjudged,
    passCount: judged.filter((x) => x.verdict === "pass").length,
    failCount: fails.length,
    failRate: Number(failRate.toFixed(4)),
    comparison: baseRate != null ? { baselineFailRate: baseRate, newFailRate: Number(failRate.toFixed(4)), deltaPoints: Number(((failRate - baseRate) * 100).toFixed(1)), note: "نمونه‌های مستقل (seedهای متفاوت) — مقایسهٔ برآوردها، نه جفت‌سازی موردی" } : null,
    stopRule: { threshold: FAIL_RATE_STOP, exceeded: failRate > FAIL_RATE_STOP, action: failRate > FAIL_RATE_STOP ? "مردودی پسا-موج همچنان بالای ۲۵٪ — توقف و گزارش سیاستی جدید به مالک" : "زیر خط توقف — گزارش به مالک؛ A5 فقط با فرمان صریح مالک" },
    byBook, byKind, byLen,
  },
  law: "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، ارجاع مالک را جایگزین نمی‌کند",
  sample: judged,
};
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
console.log(`A4-S54 resample done: ${judged.filter((x) => x.verdict !== "unjudged").length}/${sample.length} judged — fail ${fails.length} (${(failRate * 100).toFixed(1)}%) — baseline ${baseRate != null ? (baseRate * 100).toFixed(1) + "%" : "?"} — stop rule ${failRate > FAIL_RATE_STOP ? "EXCEEDED" : "not exceeded"} → ${OUT}`);
if (unjudged) { console.log(`unjudged ${unjudged} — re-run to complete (checkpoint2 resumed)`); process.exitCode = 2; }
