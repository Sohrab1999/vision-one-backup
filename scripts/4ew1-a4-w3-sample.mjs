// 4ew1 — فاز A4 موج ۳ — نمونه‌گیری آماری QA از لایهٔ ترجمهٔ FA-NEW متن‌ها+تمرین‌ها (عین الگوی 4ew1-a4-w2-sample).
// منشور: docs/qa/4ew1-a4-translation-plan-2026-12-23.md §۳-۴ (موج W3) — مجوز: فرمان صریح مستقل مالک trace 1a2a7f811b1ab951
// (زیر سربرگ تأیید-قفلِ W3 — عین گرامر فرمان W2 trace 1a2a319d93e96899) + رأی G4-W2 ① («سپس موج W3 فقط با فرمان مستقل مالک» — trace 1a2a7676814395f9).
// نمونه‌گیری استراتیفای (kind × باند طول) با n₀=۳۸۴ و تصحیح جمعیت متناهی
// (n = n₀ / (1 + (n₀−1)/N)) — PRNG mulberry32 seed ثابت ۲۰۲۶۱۲۲۴ — بازتولیدپذیر —
// بدون جایگزینی درون هر استرا — روی رشته‌های یکتا (en→fa) پس از ددوپ مکانیکی (W3: ۲٬۳۰۴ یکتا ⇒ n=۳۲۹).
// داور GLM هر قطعهٔ نمونه را با چهار معیار ثابت داوری می‌کند:
//   ۱) وفاداری معنایی به قطعهٔ مبدأ انگلیسی (خط متن/دستور/آیتم/سؤال/گزینه) — انحراف معنایی جدی = خطا
//   ۲) حفظ ساختار مکانیکی: bold روی معادل فارسی (جفت برابر مبدأ) · خط جای‌خالی (شمار رد برابر) · شمارهٔ آیتم/حرف گزینهٔ چاپی ·
//      ☐ چک‌باکس · ‹[؟]› · نام‌های خاص — انحرافش خطا دارد
//   ۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
//   ۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی (شامل نویسه‌های اسکریپت بیگانه)
// سنتز دامنه‌محور (اعلان‌شده — هم‌الگوی منشورهای مادر):
//   ماندن نام‌خاص لاتین (معادل رایج ندارد) و معادل کوتاه در پرانتز مشروع است؛
//   پر کردن جای‌خالی در ترجمه خرابی ساختار است (شمار رد باید برابر مبدأ باشد)؛
//   DOWN/ACROSS ⇒ «عمودی»/«افقی» (قاعدهٔ ۸ قرارداد w3-v1) مشروع و الزامی است.
// قانون توقف (منشور §۳): نرخ مردودی نمونه > ۲۵٪ ⇒ توقف و گزارش سیاستی به مالک (مواد G4-W3).
// «پوشش ≠ صحت» در هر گزارش الزامی — کلاس FA-NEW — FA-REVIEWED صفر — داوری ماشینی نه انسانی.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

const argv = process.argv.slice(2);
const arg = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };

const SRC = "docs/qa/4ew1-a4-w3-fa-2026-12-24.json";
const SWEEP = arg("sweep", "docs/qa/4ew1-a4-w3-sweep-2026-12-24.json");
const OUT = arg("out", "docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json");
const N0 = 384;
const SEED = Number(arg("seed", "20261224"));
const STEP = "A4-W3";
const FAIL_RATE_STOP = 0.25;
const JUDGE_CHAR_BUDGET = 9000;
const JUDGE_MAX_ROWS = 20;
const CKPT = `/tmp/4ew1-a4-judge-checkpoint-${STEP}.json`;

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
if (!cache.uniqueStrings || !Object.keys(cache.uniqueStrings).length) throw new Error("fail-closed: no FA-NEW unique strings — run 4ew1-a4-w3-translate.mjs first");
if (cache.status && cache.status !== "A4-FA-NEW-w3-complete") console.error(`WARNING: cache status = ${cache.status}`);
const entries = Object.entries(cache.uniqueStrings).map(([gk, v]) => ({ gk, en: v.en, fa: v.fa, kind: v.kind, fanout: (v.fields || []).length }));
if (entries.some((e) => !e.fa)) throw new Error("fail-closed: missing fa in cache — coverage incomplete");
const N = entries.length;
const n = Math.min(N, Math.round(N0 / (1 + (N0 - 1) / N)));

const lenBand = (l) => (l <= 40 ? "short" : l <= 70 ? "medium" : "long");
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
  picked.forEach((p) => sample.push({ id: `4EWA4W3S-${String(sample.length + 1).padStart(3, "0")}`, ...p }));
}

// ---------- GLM adjudication (۴ معیار ثابت) ----------
const SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای محتوای آموزشی کتاب واژگان «4000 Essential English Words — Book 1» (CEFR A2) هستی؛ هر مورد یکی از این هاست: خطِ متن خوانداری (passage)، دستورِ تمرین، آیتمِ تمرین (گاه با شماره، حرف گزینه، جای‌خالی یا چک‌باکس)، سؤالِ درک مطلب یا گزینهٔ آن.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به قطعهٔ مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: bold روی معادل فارسی (تعداد جفت برابر مبدأ)، خط جای‌خالی (ردِ زیرخط با همان شمار و بدون پر شدن)، شمارهٔ آیتم/حرف گزینهٔ چاپی در ابتدای قطعه، تعداد ☐ چک‌باکس، ‹[؟]›، نام‌های خاص — انحرافش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی — شامل حضور نویسه‌های اسکریپت بیگانه (چینی/سیریلیک/...)
سنتز دامنه‌محور (اعلان‌شده):
- ماندن نام‌خاص لاتین در پرانتز یا متن، وقتی معادل رایج ندارد، مشروع است.
- افزودن معادل کوتاه در پرانتز برای روشن‌سازی مشروع است.
- سرتیترهای جدول‌واژهٔ متقاطع: DOWN ⇒ «عمودی» و ACROSS ⇒ «افقی» (قاعدهٔ ۸ قرارداد w3-v1) مشروع و الزامی است.
- پر شدن جای‌خالی در ترجمه، خرابی ساختار است (شمار رد زیرخط باید برابر مبدأ باشد) — ذیل معیار ۲ بشمار.
- bold دوگانه برای دو معادل هم‌ارز، خرابی ساختار است (تعداد جفت باید برابر مبدأ باشد) — ذیل معیار ۲ بشمار.
- bold گم‌شدهٔ کامل (مبدأ bold دارد، ترجمه ندارد) ذیل معیار ۲ خطاست.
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
// هم‌پوشانی نمونه با آشکارسازهای مکانیکی سه‌کلاسه و سنجه‌های R10 (شفاف‌سازی داوری ماشینی)
const sweepOverlap = (() => {
  try {
    const sw = JSON.parse(readFileSync(SWEEP, "utf8"));
    const flags = {};
    for (const cat of ["untranslated", "foreignScript", "mixedRatio", "intraWordLatin"])
      for (const it of (sw.detectors?.[cat] || [])) (flags[it.h] ??= []).push(cat);
    for (const it of (sw.r10?.boldPairMismatch || [])) (flags[it.h] ??= []).push("r10.boldPair");
    for (const it of (sw.r10?.blankMismatch || [])) (flags[it.h] ??= []).push("r10.blank");
    for (const it of (sw.r10?.numberPrefixMismatch || [])) (flags[it.h] ??= []).push("r10.numberPrefix");
    for (const it of (sw.r10?.letterDotMismatch || [])) (flags[it.h] ??= []).push("r10.letterDot");
    for (const it of (sw.r10?.checkboxMismatch || [])) (flags[it.h] ??= []).push("r10.checkbox");
    return { sweepFile: SWEEP, sampledFlagged: judged.filter((x) => flags[x.gk]).map((x) => ({ id: x.id, gk: x.gk, verdict: verdicts.get(x.id)?.verdict ?? "unjudged", flags: flags[x.gk] })) };
  } catch { return null; }
})();
const report = {
  materials: "4ew1-a4-w3-fa-sample",
  step: STEP,
  date: "2026-12-24",
  jalali: "۱۴۰۵/۱۰/۳",
  plan: "docs/qa/4ew1-a4-translation-plan-2026-12-23.md",
  ownerCommand: {
    trace: "1a2a7f811b1ab951",
    g4W2Vote: "گزینهٔ ① — «سپس موج W3 فقط با فرمان مستقل مالک» (trace 1a2a7676814395f9)",
    vote: "موافقم ومیپذیرم / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی] — زیر سربرگ تأیید-قفل W3",
  },
  script: "scripts/4ew1-a4-w3-sample.mjs (tracked)",
  reproduce: `bun scripts/4ew1-a4-w3-sample.mjs --seed ${SEED} --out ${OUT}`,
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
    stopRule: { threshold: FAIL_RATE_STOP, exceeded: failRate > FAIL_RATE_STOP, action: failRate > FAIL_RATE_STOP ? "خط توقف — توقف و گزارش سیاستی به مالک (مواد G4-W3)" : "زیر خط توقف — مواد G4-W3 با توصیهٔ مجری" },
    byKind, byLen,
    failsDetail: fails.map((f) => ({ id: f.id, gk: f.gk, kind: f.kind, reason: f.reason })),
  },
  sweepOverlap,
  law: "پوشش ≠ صحت — کلاس FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک) — داوری نمونه، ارجاع G4-W3 را جایگزین نمی‌کند — سنتز دامنه‌محور اعلان‌شده در داوری اعمال شد — A5 فقط با فرمان صریح بعدی مالک",
  sample: judged,
};
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
console.log(`${STEP} sampling done: ${judgedCount}/${sample.length} judged — fail ${fails.length} (${(failRate * 100).toFixed(1)}%) — stop rule ${failRate > FAIL_RATE_STOP ? "EXCEEDED" : "not exceeded"}`);
if (unjudged) { console.log(`unjudged ${unjudged} — re-run to complete (checkpoint resumed)`); process.exitCode = 2; }
