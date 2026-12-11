// rw1 — فاز A4 موج ۱ — نمونه‌گیری آماری QA از لایهٔ ترجمهٔ FA-NEW (عین الگوی TYV A4-S53/AVU-3).
// منشور: docs/qa/rw1-a4-translation-plan-2026-12-11.md §۴.
// نمونه‌گیری استراتیفای (kind × باند طول) با n₀=۳۸۴ و تصحیح جمعیت متناهی
// (n = n₀ / (1 + (n₀−1)/N)) — PRNG mulberry32 seed ثابت ۲۰۲۶۱۲۱۱ — بازتولیدپذیر —
// بدون جایگزینی درون هر استرا — روی رشته‌های یکتا (en→fa) پس از ددوپ مکانیکی.
// داور GLM هر قطعهٔ نمونه را با چهار معیار ثابت داوری می‌کند:
//   ۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
//   ۲) حفظ ساختار مکانیکی: جای‌خالی‌ها (____/نقاط پیوسته)/شماره‌ها/حروف گزینه/نام‌های خاص/درصدها
//   ۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
//   ۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
// قانون توقف (نقشه راه): نرخ مردودی > ۲۵٪ ⇒ توقف و گزارش سیاستی به مالک (مواد G4).
// «پوشش ≠ صحت» در هر گزارش الزامی — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

// پارامترهای CLI (پسا-G4: نمونه‌گیری مجدد seed جدید — سند تصمیم docs/qa/rw1-g4-decision-2026-12-11.md §۲-۳)
// پیش‌فرض = رفتار W1 (بازتولید‌پذیری عین اجرای ثبت‌شدهٔ ۲۰۲۶۱۲۱۱)
const argv = process.argv.slice(2);
const arg = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };

const SRC = "docs/qa/rw1-a4-fa-2026-12-11.json";
const OUT = arg("out", "docs/qa/rw1-a4-fa-sample-2026-12-11.json");
const N0 = 384;
const SEED = Number(arg("seed", "20261211"));
const STEP = arg("step", "A4-W1");
const FAIL_RATE_STOP = 0.25;
const JUDGE_CHAR_BUDGET = 9000;
const JUDGE_MAX_ROWS = 20;
const CKPT = `/tmp/rw1-a4-judge-checkpoint-${STEP}.json`;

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

// ---------- population (رشته‌های یکتا پس از ددوپ) ----------
const cache = JSON.parse(readFileSync(SRC, "utf8"));
if (!cache.uniqueStrings || !Object.keys(cache.uniqueStrings).length) throw new Error("fail-closed: no FA-NEW unique strings — run rw1-a4-translate.mjs first");
const entries = Object.entries(cache.uniqueStrings).map(([gk, v]) => ({ gk, en: v.en, fa: v.fa, kind: v.kind, fanout: v.fanout ?? 1 }));
const N = entries.length;
if (cache.status && cache.status !== "A4-FA-NEW-complete") console.error(`WARNING: cache status = ${cache.status}`);
const n = Math.min(N, Math.round(N0 / (1 + (N0 - 1) / N)));

const lenBand = (l) => (l <= 60 ? "short" : l <= 180 ? "medium" : "long");
const strata = new Map();
for (const e of entries) {
  const key = `${e.kind}|${lenBand(e.en.length)}`;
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
  picked.forEach((p) => sample.push({ id: `RW1A4S-${String(sample.length + 1).padStart(3, "0")}`, ...p }));
}

// ---------- GLM adjudication (۴ معیار ثابت) ----------
const SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای محتوای آموزشی کتاب ریدینگ «Reading for the Real World 1» هستی.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: جای‌خالی‌ها (____ یا نقاط پیوسته)، شماره‌ها، حروف گزینه، نام‌های خاص و درصدها باید حفظ شده باشند — فقدانش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
قواعد خروجی: فقط JSON معتبر؛ هیچ توضیح اضافه نده. برای هر مورد فقط «pass» یا «fail» و اگر مردود است دلیل کوتاه (حداکثر ۱۲ کلمه) بنویس.
توجه: متن‌های طولانی (passage) ممکن است فشرده‌تر از مبدأ شوند؛ فقط انحراف معنایی جدی یا حذف بخش مهم خطاست، خلاصه‌سازی خفیف خطا نیست.`;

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
try { for (const [id, v] of Object.entries(JSON.parse(readFileSync(CKPT, "utf8")))) verdicts.set(id, v); console.log(`resumed ${verdicts.size} judge verdicts from checkpoint`); } catch { /* fresh */ }
const saveCkpt = () => writeFileSync(CKPT, JSON.stringify(Object.fromEntries(verdicts)));

// دسته‌بندی داوری بر مبنای بودجهٔ نویسه (passageهای ۳-۴k را نمی‌شکند)
const judgeBatches = [];
let cur = [], curLen = 0;
for (const x of sample) {
  const w = x.en.length + x.fa.length;
  if ((curLen + w > JUDGE_CHAR_BUDGET || cur.length >= JUDGE_MAX_ROWS) && cur.length) { judgeBatches.push(cur); cur = []; curLen = 0; }
  cur.push(x); curLen += w;
}
if (cur.length) judgeBatches.push(cur);
console.log(`sample n=${n}/${N} — judge batches: ${judgeBatches.length}`);

let bi = 0;
for (const rows of judgeBatches) {
  const todo = rows.filter((x) => !verdicts.has(x.id));
  if (!todo.length) { bi++; continue; }
  let ok = false;
  for (let round = 1; round <= 3 && !ok; round++) {
    try {
      const map = await judgeBatch(zai, todo);
      for (const x of todo) if (map.has(x.id)) verdicts.set(x.id, map.get(x.id));
      ok = todo.every((x) => verdicts.has(x.id));
    } catch (e) {
      console.error(`judge batch ${bi} round ${round} failed: ${e.message}`);
      await sleep(45000 * round);
    }
  }
  saveCkpt();
  bi++;
  console.log(`judged ${bi}/${judgeBatches.length} batches — verdicts ${verdicts.size}`);
  if (!ok) await sleep(45000);
  else await sleep(15000);
}

// ---------- report ----------
const judged = sample.map((x) => ({ ...x, ...(verdicts.get(x.id) ?? { verdict: "unjudged", reason: "" }) }));
const fails = judged.filter((x) => x.verdict === "fail");
const unjudged = judged.filter((x) => x.verdict === "unjudged").length;
const judgedCount = judged.length - unjudged;
const failRate = judgedCount ? fails.length / judgedCount : 0;
const byKind = {}, byLen = {};
for (const x of judged) {
  const m = (o, key) => { o[key] ??= { total: 0, fail: 0 }; o[key].total++; if (x.verdict === "fail") o[key].fail++; };
  m(byKind, x.kind); m(byLen, x.lengthBand);
}
const prevSample = (() => { try {
  const p = JSON.parse(readFileSync("docs/qa/rw1-a4-fa-sample-2026-12-11.json", "utf8"));
  const prevFails = new Set((p.results?.failsDetail ?? []).map((f) => f.gk));
  return { step: p.step, failCount: p.results?.failCount ?? null, failRate: p.results?.failRate ?? null, prevFailGks: prevFails };
} catch { return null; } })();
const report = {
  materials: "rw1-a4-fa-sample",
  step: STEP,
  date: "2026-12-11",
  jalali: "۱۴۰۵/۹/۲۰",
  plan: "docs/qa/rw1-a4-translation-plan-2026-12-11.md",
  arbitration: "docs/qa/rw1-a3-arbitration-decision-2026-12-11.md",
  ownerCommand: { trace: "1a264ead5d395769", vote: "بهترین تصمیم رو بگیر و ادامه بده / گام بعدی رو شروع کن" },
  g4Decision: STEP === "A4-W2" ? { trace: "1a265437bf0198fd", vote: "موافقم با پیشنهادهای مجری", decision: "docs/qa/rw1-g4-decision-2026-12-11.md", resampledSeed: "seed جدید عین گزینهٔ ① مصوب" } : undefined,
  script: "scripts/rw1-a4-sample.mjs (tracked)",
  reproduce: `bun scripts/rw1-a4-sample.mjs --seed ${SEED} --step ${STEP} --out ${OUT}`,
  method: `stratified (kind×length) روی رشته‌های یکتای پسا-ددوپ — n₀=384 با تصحیح جمعیت متناهی — mulberry32 seed ${SEED} — بدون جایگزینی درون استرا — داوری GLM با ۴ معیار ثابت — داوری ماشینی، نه داوری انسانی`,
  population: {
    N, n, n0Formula: "n = n₀/(1+(n₀−1)/N)", fanoutNote: "N = رشته‌های یکتا پسا-ددوپ؛ هر گاه یک رشته چند مصداق سطح-فیلد دارد، داوریِ یکتا به همهٔ مصداق‌ها تعمیم می‌یابد (fanout ذخیره شده)",
    strata: [...strata.entries()].map(([key, items]) => ({ key, count: items.length, sampled: alloc.find((a) => a.key === key)?.base ?? 0 })),
  },
  results: {
    judgedCount,
    unjudgedCount: unjudged,
    passCount: judged.filter((x) => x.verdict === "pass").length,
    failCount: fails.length,
    failRate: Number(failRate.toFixed(4)),
    stopRule: { threshold: FAIL_RATE_STOP, exceeded: failRate > FAIL_RATE_STOP, action: failRate > FAIL_RATE_STOP ? "خط توقف — توقف و گزارش سیاستی به مالک (مواد G4)" : "زیر خط توقف — مواد G4 با توصیهٔ مجری" },
    byKind, byLen,
    failsDetail: fails.map((f) => ({ id: f.id, gk: f.gk, kind: f.kind, reason: f.reason })),
  },
  w2Comparison: prevSample && STEP === "A4-W2" ? {
    prevStep: prevSample.step, prevFailCount: prevSample.failCount, prevFailRate: prevSample.failRate,
    prevFailGksRejudgedThisRun: sample.filter((x) => prevSample.prevFailGks.has(x.gk)).map((x) => ({ id: x.id, gk: x.gk, verdict: verdicts.get(x.id)?.verdict ?? "unjudged" })),
  } : undefined,
  law: STEP === "A4-W2" ? "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، پذیرش نهایی مالک را جایگزین نمی‌کند — A5 سیم‌کشی/seed فقط با فرمان صریح مالک" : "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، ارجاع G4 را جایگزین نمی‌کند — تا رأی G4 هیچ موج اصلاح/سیم‌کشی/seed انجام نمی‌شود",
  sample: judged,
};
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
console.log(`${STEP} sampling done: ${judgedCount}/${sample.length} judged — fail ${fails.length} (${(failRate * 100).toFixed(1)}%) — stop rule ${failRate > FAIL_RATE_STOP ? "EXCEEDED" : "not exceeded"}`);
if (unjudged) { console.log(`unjudged ${unjudged} — re-run to complete (checkpoint resumed)`); process.exitCode = 2; }
