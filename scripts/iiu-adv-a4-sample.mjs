// iiu-adv — فاز A4 موج ۱ — نمونه‌گیری آماری QA از لایهٔ ترجمهٔ FA-NEW (عین الگوی TYV A4-S53 / rw1-A4-W1).
// منشور: docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md §۴.
// نمونه‌گیری استراتیفای (kind × باند طول) با n₀=۳۸۴ و تصحیح جمعیت متناهی
// (n = n₀ / (1 + (n₀−1)/N)) — PRNG mulberry32 seed ثابت ۲۰۲۶۱۲۱۳ — بازتولیدپذیر —
// بدون جایگزینی درون هر استرا — روی رشته‌های یکتا (en→fa) پس از ددوپ مکانیکی.
// داور GLM هر قطعهٔ نمونه را با چهار معیار ثابت داوری می‌کند:
//   ۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
//   ۲) حفظ ساختار مکانیکی: **bold** اصطلاح/نکته · پایپ جدول · شماره‌ها · حروف گزینه · ‹[؟]› · نام‌های خاص
//   ۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
//   ۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
// سنتز دامنه‌محور (اعلان‌شده — هم‌الگوی بند خلاصه‌سازی خفیف rw1):
//   در خطوط بانک‌واژه/فهرست واژه‌های تمرین تطبیقی (پایپ‌جدا) و حرف اولِ جای‌خالی، ماندن واژه‌ها به انگلیسی
//   مشروع است — خودِ مادهٔ تمرین انگلیسی است — فقط خرابی ساختار (پایپ/شماره/حرف گزینه) خطاست.
//   در جملات مکالمه، ماندن bold انگلیسی اصطلاح هدفِ یادگیری در کنار معنی فارسی مشروع است؛ حذف ترجمهٔ
//   بقیهٔ جمله خطاست.
//   [مصوب G4 ۲۰۲۶-۱۲-۱۳ رأی ①-هـ] کلاس verbatim مجاز (بانک‌واژه/قطعه‌فراگمنت تکمیل-اصطلاح/حرف-اول/
//   واژه‌های برهنهٔ شماره‌دار/عنوان کتاب/نام‌خاص بولد) عیناً انگلیسی می‌ماند — ماندن انگلیسی در آن‌ها مشروع است.
// قانون توقف (منشور §۳): نرخ مردودی > ۲۵٪ ⇒ توقف و گزارش سیاستی به مالک (مواد G4).
// «پوشش ≠ صحت» در هر گزارش الزامی — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const argv = process.argv.slice(2);
const arg = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };

const SRC = "docs/qa/iiu-adv-a4-fa-2026-12-13.json";
const SWEEP = arg("sweep", "docs/qa/iiu-adv-a4-sweep-2026-12-13.json");
const OUT = arg("out", "docs/qa/iiu-adv-a4-fa-sample-2026-12-13.json");
const N0 = 384;
const SEED = Number(arg("seed", "20261213"));
const STEP = arg("step", "A4-W1");
const FAIL_RATE_STOP = 0.25;
const JUDGE_CHAR_BUDGET = 9000;
const JUDGE_MAX_ROWS = 20;
const CKPT = `/tmp/iiu-adv-a4-judge-checkpoint-${STEP}.json`;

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
if (!cache.uniqueStrings || !Object.keys(cache.uniqueStrings).length) throw new Error("fail-closed: no FA-NEW unique strings — run iiu-adv-a4-translate.mjs first");
if (cache.status && cache.status !== "A4-FA-NEW-w1-complete") console.error(`WARNING: cache status = ${cache.status}`);
const entries = Object.entries(cache.uniqueStrings).map(([gk, v]) => ({ gk, en: v.en, fa: v.fa, kind: v.kind, fanout: (v.fields || []).length }));
if (entries.some((e) => !e.fa)) throw new Error("fail-closed: missing fa in cache — coverage incomplete");
const N = entries.length;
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
  picked.forEach((p) => sample.push({ id: `IIUA4S-${String(sample.length + 1).padStart(3, "0")}`, ...p }));
}

// ---------- GLM adjudication (۴ معیار ثابت) ----------
const SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای محتوای آموزشی کتاب اصطلاح «English Idioms in Use — Advanced» هستی.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: نشانه‌گذاری **bold** اصطلاح/نکته، پایپ‌های جدول، شماره‌های آیتم، حروف گزینه، ‹[؟]›، نام‌های خاص — فقدانش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
سنتز دامنه‌محور (اعلان‌شده + مصوب G4 ۲۰۲۶-۱۲-۱۳ رأی ①-هـ):
- در خطوط بانک‌واژه/فهرست واژه‌های تمرین تطبیقی (پایپ‌جدا)، خطوط حرف-اول/واژه-اولِ جای‌خالی، قطعه‌فراگمنت‌های تمرین تکمیل-اصطلاح، واژه‌های برهنهٔ شماره‌دار، عنوان کتاب/سرصفحهٔ جاری و نام‌خاص بولد، ماندن انگلیسی مشروع است (خودِ مادهٔ تمرین انگلیسی است) — فقط خرابی ساختار پایپ/شماره/حرف گزینه خطاست.
- در جملات مکالمه/مثال، ماندن انگلیسیِ **bold** اصطلاح هدف یادگیری در کنار معنی فارسی مشروع است؛ اما حذف ترجمهٔ بقیهٔ جمله یا نیمه‌کاره ماندنش خطاست.
- در خطوط تمرین تکمیل-جمله با جای‌خالی، گپ باید بماند نه پر شود؛ فارسی‌سازی قاب جمله با حفظ گپ الزامی است.
- نگه‌داشتن اصطلاح انگلیسی در پرانتز/براکت برای روشن‌سازی مشروع است.
قواعد خروجی: فقط JSON معتبر؛ هیچ توضیح اضافه نده. برای هر مورد فقط «pass» یا «fail» و اگر مردود است دلیل کوتاه (حداکثر ۱۲ کلمه) بنویس.`;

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
// هم‌پوشانی نمونه با آشکارسازهای مکانیکی سه‌کلاسه (شفاف‌سازی داوری ماشینی)
const sweepOverlap = (() => {
  try {
    const sw = JSON.parse(readFileSync(SWEEP, "utf8"));
    const flags = {};
    for (const cat of ["untranslated", "foreignScript", "mixedRatio", "intraWordLatin"])
      for (const it of (sw.detectors?.[cat] || [])) (flags[it.h] ??= []).push(cat);
    return { sweepFile: SWEEP, sampledFlagged: judged.filter((x) => flags[x.gk]).map((x) => ({ id: x.id, gk: x.gk, verdict: verdicts.get(x.id)?.verdict ?? "unjudged", flags: flags[x.gk] })) };
  } catch { return null; }
})();
const report = {
  materials: "iiu-adv-a4-fa-sample",
  step: STEP,
  date: STEP === "A4-W3" ? "2026-12-15" : "2026-12-13",
  jalali: STEP === "A4-W3" ? "۱۴۰۵/۹/۲۴" : "۱۴۰۵/۹/۲۲",
  plan: "docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md",
  arbitration: STEP === "A4-W3"
    ? "واگذاری داوری مالک «ادامه بده و خودت تصمیم بگیر» — trace 1a26e8bc0d169dc1 (رأی قراردادهای A3) + رأی پسا-W2 ① (trace 1a2788a6ed72a171) برای W3"
    : "واگذاری داوری مالک «ادامه بده و خودت تصمیم بگیر» — trace 1a26e8bc0d169dc1 (رأی قراردادهای A3) + رأی G4 ① (trace 1a26f12801ed5549) برای W2",
  ownerCommand: STEP === "A4-W3"
    ? { trace: "1a2788a6ed72a171", vote: "گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی] — رأی پسا-W2 = گزینهٔ ① موج W3 هدفمند", decision: "docs/qa/iiu-adv-w2-post-decision-2026-12-15.md" }
    : STEP === "A4-W2"
      ? { trace: "1a26f12801ed5549", vote: "موافقم — گزینهٔ ① موج اصلاح هدفمند W2 + فرمان شروع گام بعدی", decision: "docs/qa/iiu-adv-g4-decision-2026-12-13.md" }
      : { trace: "1a26eac0b3b72b8d", vote: "گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]" },
  script: "scripts/iiu-adv-a4-sample.mjs (tracked)",
  reproduce: `bun scripts/iiu-adv-a4-sample.mjs --seed ${SEED} --step ${STEP} --out ${OUT}`,
  method: `stratified (kind×length) روی رشته‌های یکتای پسا-ددوپ — n₀=384 با تصحیح جمعیت متناهی — mulberry32 seed ${SEED} — بدون جایگزینی درون استرا — داوری GLM با ۴ معیار ثابت + سنتز دامنه‌محور اعلان‌شده — داوری ماشینی، نه داوری انسانی`,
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
  sweepOverlap,
  w2Comparison: STEP === "A4-W2" ? undefined : undefined,
  law: "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، ارجاع G4 را جایگزین نمی‌کند — کلاس verbatim مجاز مصوب G4 ①-هـ در داوری اعمال شد",
  sample: judged,
};
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
console.log(`${STEP} sampling done: ${judgedCount}/${sample.length} judged — fail ${fails.length} (${(failRate * 100).toFixed(1)}%) — stop rule ${failRate > FAIL_RATE_STOP ? "EXCEEDED" : "not exceeded"}`);
if (unjudged) { console.log(`unjudged ${unjudged} — re-run to complete (checkpoint resumed)`); process.exitCode = 2; }
