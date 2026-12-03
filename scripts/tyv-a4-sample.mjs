// TYV سری — فاز A4-S53 — نمونه‌گیری آماری QA از لایهٔ ترجمهٔ FA-NEW (عین الگوی AVU-3 A4-2).
// Roadmap دفتر 02 §۵ سطر A4-S53: «JSON ترجمه + گزارش کیفیت + نمونه‌گیری آماری».
// نمونه‌گیری استراتیفای (book × kind × طول) با n₀=۳۸۴ و تصحیح جمعیت متناهی
// (n = n₀ / (1 + (n₀−1)/N)) — PRNG mulberry32 با seed ثابت — بازتولیدپذیر —
// بدون جایگزینی درون هر استرا. صفر ساختگی: جمعیت = قطعه‌های کش fa فقط (خروجی A4-S53).
// داور GLM هر قطعهٔ نمونه را با چهار معیار ثابت داوری می‌کند (ساق‌شده برای محتوای آزمون):
//   ۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
//   ۲) حفظ ساختار مکانیکی: شماره‌ها/جای‌خالی‌ها (نقاط پیوسته یا ____)/حروف گزینه/کدهای مکانیکی
//   ۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
//   ۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
// قانون توقف (نقشه راه): نرخ مردودی > ۲۵٪ ⇒ موج اصلاح متوقف و گزارش سیاستی به مالک (مواد G4).
// «پوشش ≠ صحت» در هر گزارش الزامی — کلاس FA-NEW — FA-REVIEWED صفر.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

const BOOKS = ["biz", "elem", "pri", "upp"];
const OUT = "docs/qa/tyv-a4-fa-sample-2026-12-03.json";
const N0 = 384;
const SEED = 20261203;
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
  let cache;
  try { cache = JSON.parse(readFileSync(f, "utf8")); } catch { throw new Error(`fail-closed: ${f} not found — run tyv-a4-translate.mjs ${book} first`); }
  if (cache.status && cache.status !== "A4-FA-NEW-complete") {
    console.error(`[${book}] WARNING: cache status = ${cache.status}`);
  }
  for (const [k, v] of Object.entries(cache.segments ?? {})) {
    entries.push({ k, book, ...v });
  }
}
const N = entries.length;
if (!N) { console.error("no A4 fa segments — run tyv-a4-translate.mjs first"); process.exit(1); }
const n = Math.min(N, Math.round(N0 / (1 + (N0 - 1) / N)));

// strata: book × kind (instruction/item/option) × length band (en length)
const lenBand = (l) => (l <= 60 ? "short" : l <= 180 ? "medium" : "long");
const strata = new Map();
for (const e of entries) {
  const key = `${e.book}|${e.kind}|${lenBand(e.en.length)}`;
  if (!strata.has(key)) strata.set(key, []);
  strata.get(key).push({ ...e, lengthBand: lenBand(e.en.length) });
}
// proportional allocation per stratum, largest-remainder rounding to hit n exactly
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
  picked.forEach((p) => sample.push({ id: `A4S-${String(sample.length + 1).padStart(3, "0")}`, ...p }));
}

// ---------- GLM adjudication (4 fixed criteria) ----------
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
// checkpoint/resume — judge verdicts survive process interruptions
const CKPT = "/tmp/tyv-a4-judge-checkpoint.json";
try { for (const [id, v] of Object.entries(JSON.parse(readFileSync(CKPT, "utf8")))) verdicts.set(id, v); console.log(`resumed ${verdicts.size} judge verdicts from checkpoint`); } catch { /* fresh */ }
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
const report = {
  materials: "tyv-a4-fa-sample",
  step: "A4-S53",
  date: "2026-12-03",
  jalali: "۱۴۰۵/۹/۱۲",
  g3Decision: "docs/qa/tyv-a3-g3-gate-decision-2026-12-03.md",
  ownerCommand: { trace: "1a23af03fc525545", vote: "موافقم" },
  script: "scripts/tyv-a4-sample.mjs (tracked)",
  reproduce: "bun scripts/tyv-a4-sample.mjs",
  method: "stratified (book×kind×length) — n₀=384 با تصحیح جمعیت متناهی — mulberry32 seed 20261203 — بدون جایگزینی درون استرا — داوری GLM با ۴ معیار ثابت — داوری ماشینی، نه داوری انسانی",
  population: { N, n, n0Formula: "n = n₀/(1+(n₀−1)/N)", strata: [...strata.entries()].map(([key, items]) => ({ key, count: items.length, sampled: alloc.find((a) => a.key === key)?.base ?? 0 })) },
  results: {
    judgedCount: judged.filter((x) => x.verdict !== "unjudged").length,
    unjudgedCount: unjudged,
    passCount: judged.filter((x) => x.verdict === "pass").length,
    failCount: fails.length,
    failRate: Number(failRate.toFixed(4)),
    stopRule: { threshold: FAIL_RATE_STOP, exceeded: failRate > FAIL_RATE_STOP, action: failRate > FAIL_RATE_STOP ? "موج اصلاح متوقف — گزارش سیاستی به مالک (مواد G4)" : "زیر خط توقف — کاندید ارجاع به دروازهٔ G4 مالک" },
    byBook, byKind, byLen,
  },
  law: "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، ارجاع G4 را جایگزین نمی‌کند",
  sample: judged,
};
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
console.log(`A4-S53 sampling done: ${judged.filter((x) => x.verdict !== "unjudged").length}/${sample.length} judged — fail ${fails.length} (${(failRate * 100).toFixed(1)}%) — stop rule ${failRate > FAIL_RATE_STOP ? "EXCEEDED" : "not exceeded"}`);
if (unjudged) { console.log(`unjudged ${unjudged} — re-run to complete (checkpoint resumed)`); process.exitCode = 2; }
