// TYV سری — فاز A4-S54 — موج اصلاح لایهٔ ترجمهٔ فارسی FA-NEW (عین الگوی AVU-3 A4-3 + موج جمعیتی هدفمند).
// فرمان مالک trace 1a23b91cf30a18c5 — رأی گزینهٔ ① «موج اصلاح فقط-مردودها»:
//   «بازترجمهٔ مردودهای نمونه + موج جمعیتی هدفمند بر پایهٔ دلایل (انحراف معنایی / حذف جای‌خالی /
//    ترجمهٔ ناقص) و سپس نمونه‌گیری مجدد — عین الگوی AVU-3 که مردودی را از ۲۱٫۹٪ به ۱۳٫۹٪ رساند»
//
// دو موج — dedupe با کلید پایدار (W1 اولویت دارد — دلیل داور غنی‌تر است):
//   W1 (جراحی — عین AVU-3 A4-3): همهٔ ۹۹ مردود نمونهٔ پایه (docs/qa/tyv-a4-fa-sample-2026-12-03.json)
//      — بازترجمه با دلیل داوری به‌عنوان زمینه.
//   W2 (جمعیتی هدفمند — آشکارسازهای مکانیکی اعلان‌شده روی کل ۹,۶۹۳ قطعه — تصویب خانوادهٔ دلایل
//      «حذف یا شکستن جای‌خالی / ترجمهٔ ناقص» گزارش سیاستی A4-S53):
//        untranslated : fa==en پس از whitespace-collapse و مبدأ کد خالص نیست (حداقل یک واژهٔ انگلیسی ≥۴ حرف)
//        cjk          : fa حاوی نویسهٔ CJK (خروجی زبان اشتباه)
//        no-fa-script : مبدأ کد خالص نیست ∧ len(en)≥8 ∧ fa بدون هیچ نویسهٔ فارسی/عربی [\u0600-\u06FF]
//        blank-lost   : شمار جای‌خالی (…≥3 یا ___≥3) در fa < مبدأ — «حذف جای‌خالی»
//        blank-added  : شمار جای‌خالی در fa > مبدأ — «شکستن جای‌خالی» (الگوی «........واژه........» —
//                       دلیل ثبت‌شدهٔ داور در نمونهٔ پایه: «جای خالی اضافی و ساختار شکسته»)
//        truncated    : kind∈{item,instruction} ∧ len(en)≥60 ∧ len(fa)<0.35×len(en)
//   انحراف معنایی (انحراف معنایی) آشکارساز مکانیکی جمعیتی ندارد ⇒ به داوری نمونه‌گیری مجدد موکول می‌شود (اعلان‌شده).
//
// بازرسی مکانیکی پس از اصلاح (اعلان‌شده — صفر حدس):
//   P1: fa خالی نیست · P2: شمار جای‌خالی fa == مبدأ · P3: صفر نویسهٔ CJK در fa
//   P4: fa != en مگر مبدأ کد خالص باشد · P5: fa حاوی نویسهٔ فارسی است مگر مبدأ کد خالص باشد
//   قطعه‌های مردود بازرسی ⇒ حداکثر ۲ دور تلاش مجدد ⇒ باقی‌مانده در stillBad ثبت صادقانه.
//
// idempotent: قطعه‌های دارای faFixed=true skip می‌شوند — کلیدها پایدار — نوشتن پس از هر بچ.
// دفتر تلاش‌ها (/tmp/tyv-a4-fix-attempts.json — checkpoint بین اجراها): هر کلید حداکثر MAX_TOTAL_ATTEMPTS
// تلاش در طول کل گام — پس از آن به stillBad با note «max-attempts» ثبت صادقانه می‌شود (نمونه‌گیری مجدد داوری
// انتها-به-انتها را می‌سنجد — عین قرارداد checkpoint/resume گام‌های مکانیکی).
// کلاس دست‌نخورده FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED صفر (فقط داوری انسانی مالک).
// ورودی فقط tracked (fa-cache A4-S53 + نمونهٔ پایه A4-S53) — صفر PDF/VLM/جهش لایه‌های دیگر.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

const BOOKS = ["biz", "elem", "pri", "upp"];
const BASE_SAMPLE = "docs/qa/tyv-a4-fa-sample-2026-12-03.json";
const REPORT = "docs/qa/tyv-a4-fa-fixwave-2026-12-03.json";
const CHAR_BUDGET = 6000;
const PACE_MS = 25000;
const MAX_TOTAL_ATTEMPTS = 2;
const ATTEMPTS_LEDGER = "/tmp/tyv-a4-fix-attempts.json";

const SYSTEM = `تو ویراستارِ ترجمهٔ فارسی محتوای آموزشی کتاب‌های «Test Your English Vocabulary in Use» هستی.
یک ترجمهٔ ماشینی مردود به‌همراه دلیل داوری به تو داده می‌شود؛ نسخهٔ اصلاح‌شدهٔ نهایی را بنویس.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) جای‌خالی‌ها (نقاط پیوستهٔ «..........» یا «____») را خالی و عیناً به همان تعدد و الگوی متن مبدأ نگه دار — هیچ واژه‌ای داخل جای‌خالی ننویس و هیچ جای‌خالی اضافه یا حذف نکن.
۳) شمارهٔ ابتدای آیتم‌ها، ارقام، حروف گزینه (a/b/c/…)، نقطه‌گذاری و علائم مثل «•» را حفظ کن.
۴) مخفف‌ها و کدهای مکانیکی (مثل FT/PT/P/T یا حروف تکی)، نمادهای IPA بین /…/، نام‌های خاص و آدرس‌ها را عیناً کپی کن.
۵) در آیتم‌هایی که واژه‌های گزینه داخل متن هستند (مثل «1 A nation B state C country») حروف A/B/C را نگه دار ولی واژه‌های انگلیسی بعد از هر حرف را به فارسی ترجمه کن.
۶) خروجی فقط فارسی است — هرگز نویسهٔ چینی/ژاپنی/کره‌ای به کار نبر؛ اگر متن مردود چینی یا انگلیسیِ ترجمه‌نشده بود، آن را به فارسی روان بازنویسی کن.
۷) اگر داخل نقاط پیوستهٔ متن مردود واژه‌ای درج شده (الگوی «........واژه........»)، آن واژه را حذف کن و نقاط را خالی و به همان تعدد مبدأ نگه دار.
۸) برای جای‌کلمه‌های ناقص مبدأ (مثل «e_______» یا «m _ _ _ _» یا واژهٔ ناتمام با نقاط)، همان ساختار ناتمام را عیناً نگه دار و فقط بقیهٔ جمله را ترجمه کن — واژهٔ ناقص را کامل نکن و حذف نکن.
۹) فارسی طبیعی و روان بنویس؛ طول ترجمه هم‌ترازِ متن مبدأ باشد — هیچ چیزی اضافه یا کم نکن.
۱۰) اگر قطعه‌ای واقعاً کد حرفی/عددی خالص است (مثل FT)، همان را بدون تغییر برگردان.`;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const dotrun = /\.{3,}|_{3,}/g;
const cjkRe = /[\u4e00-\u9fff]/;
const faScriptRe = /[\u0600-\u06FF]/;
const blankRuns = (s) => (String(s).match(dotrun) || []).length;
const isPureCode = (en) => {
  const words = String(en).match(/[A-Za-z]+/g) || [];
  return Boolean(en) && words.every((w) => w.length <= 3) && /[0-9A-Za-z]/.test(en);
};

// ---------- waves ----------
const caches = {};
for (const book of BOOKS) {
  caches[book] = JSON.parse(readFileSync(`docs/qa/tyv-a4-fa-${book}-2026-12-03.json`, "utf8"));
}

const population = [];
for (const book of BOOKS) {
  for (const [k, v] of Object.entries(caches[book].segments ?? {})) population.push({ k, book, ...v });
}
const N = population.length;
if (N !== 9693) throw new Error(`fail-closed: population ${N} != 9693 — run on the exact A4-S53 state`);

const base = JSON.parse(readFileSync(BASE_SAMPLE, "utf8"));
const baseFails = base.sample.filter((s) => s.verdict === "fail");
console.log(`A4-S54 fix wave — population ${N} — baseline fails ${baseFails.length}`);

// W2 detector pass (mechanical, declared rules)
const detect = (e) => {
  const dets = [];
  if (norm(e.fa) === norm(e.en) && !isPureCode(e.en)) dets.push("untranslated");
  if (cjkRe.test(e.fa)) dets.push("cjk");
  if (!isPureCode(e.en) && e.en.length >= 8 && !faScriptRe.test(e.fa)) dets.push("no-fa-script");
  if (blankRuns(e.en) > blankRuns(e.fa)) dets.push("blank-lost");
  if (blankRuns(e.en) < blankRuns(e.fa)) dets.push("blank-added");
  if ((e.kind === "item" || e.kind === "instruction") && e.en.length >= 60 && e.fa.length < 0.35 * e.en.length) dets.push("truncated");
  return dets;
};

const DET_REASON = {
  untranslated: "عدم ترجمه — ترجمهٔ فعلی عین متن انگلیسی است؛ واژه‌ها را به فارسی ترجمه کن",
  "no-fa-script": "عدم ترجمه — ترجمهٔ فعلی فارسی ندارد؛ فقط فارسی بنویس",
  cjk: "زبان خراب — متن فعلی حاوی نویسهٔ چینی است؛ فقط فارسی روان بنویس",
  "blank-lost": "حذف جای‌خالی — جای‌خالی‌های متن مبدأ در ترجمه حذف شده‌اند؛ همان تعدد را خالی نگه دار",
  "blank-added": "شکستن جای‌خالی — جای‌خالی اضافی به ترجمه راه یافته (الگوی «........واژه........»)؛ تعدد جای‌خالی را عین مبدأ و خالی نگه دار",
  truncated: "ترجمهٔ ناقص — ترجمه به‌شدت کوتاه‌تر از مبدأ است؛ ترجمهٔ کامل و هم‌تراز بنویس",
};

const wave = new Map(); // k -> {book, en, fa, kind, unit, ex, wave, reason}
for (const s of baseFails) {
  const seg = caches[s.book]?.segments?.[s.k];
  if (!seg) throw new Error(`fail-closed: baseline fail key ${s.k} not in cache`);
  wave.set(s.k, { book: s.book, en: seg.en, fa: seg.fa, kind: seg.kind, wave: "W1-sample-fail", reason: s.reason || "مردود داوری نمونهٔ پایه" });
}
const detStats = {};
for (const e of population) {
  const dets = detect(e);
  if (!dets.length || wave.has(e.k)) continue;
  detStats[dets[0]] = (detStats[dets[0]] || 0) + 1;
  wave.set(e.k, { book: e.book, en: e.en, fa: e.fa, kind: e.kind, wave: "W2-population", reason: dets.map((d) => DET_REASON[d]).join(" + ") });
}
const perBook = {}, perDet = {};
for (const w of wave.values()) { perBook[w.book] = (perBook[w.book] || 0) + 1; }
for (const e of population) for (const d of detect(e)) perDet[d] = (perDet[d] || 0) + 1;
console.log(`wave W1: ${baseFails.length} — wave W2: ${wave.size - baseFails.length} — union: ${wave.size}`, perBook, perDet);

// idempotency — skip already-fixed + attempts ledger cap
let attempts = {};
try { attempts = JSON.parse(readFileSync(ATTEMPTS_LEDGER, "utf8")); } catch { /* fresh */ }
const saveAttempts = () => writeFileSync(ATTEMPTS_LEDGER, JSON.stringify(attempts));
const pending = [...wave.entries()].filter(([k, w]) => !caches[w.book].segments[k].faFixed);
const maxed = pending.filter(([k]) => (attempts[k] || 0) >= MAX_TOTAL_ATTEMPTS);
const todo0 = pending.filter(([k]) => (attempts[k] || 0) < MAX_TOTAL_ATTEMPTS);
console.log(`pending after idempotency: ${pending.length} (already fixed: ${wave.size - pending.length}) — attempts-capped: ${maxed.length} — retrying now: ${todo0.length}`);

const postCheck = (en, fa) => {
  const fails = [];
  if (!fa || !fa.trim()) fails.push("P1-empty");
  const code = isPureCode(en);
  if (!code && blankRuns(en) !== blankRuns(fa)) fails.push(`P2-blanks(en=${blankRuns(en)},fa=${blankRuns(fa)})`);
  if (cjkRe.test(fa)) fails.push("P3-cjk");
  if (!code && norm(fa) === norm(en)) fails.push("P4-untranslated");
  if (!code && !faScriptRe.test(fa)) fails.push("P5-no-fa-script");
  return fails;
};

const extract = (raw, keys) => {
  const map = new Map();
  for (const line of String(raw).split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try {
      const row = JSON.parse(t);
      if (row && typeof row.k === "string" && typeof row.fa === "string" && row.fa.trim() && (!keys || keys.has(row.k))) map.set(row.k, norm(row.fa));
    } catch { /* skip malformed line */ }
  }
  return map;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// char-budget batches
const todo = todo0.map(([k, w]) => ({ k, ...w }));
const batches = [];
let cur = [], curLen = 0;
for (const t of todo) {
  const itemLen = t.en.length + t.fa.length + t.reason.length + 40;
  if (curLen + itemLen > CHAR_BUDGET && cur.length) { batches.push(cur); cur = []; curLen = 0; }
  cur.push(t); curLen += itemLen;
}
if (cur.length) batches.push(cur);
console.log(`batches: ${batches.length} (char-budget ${CHAR_BUDGET})`);

if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify({ population: N, wave: wave.size, w1: baseFails.length, w2: wave.size - baseFails.length, perBook, perDet, pending: pending.length, capped: maxed.length, retrying: todo0.length, batches: batches.length }, null, 2));
  process.exit(0);
}

// --report-only: بدون هیچ فراخوانی API — گزارش وضعیت فعلی دیسک (برای ثبت صادقانهٔ گام در تعطیلی سهمیه/توقف)
const reportOnly = process.argv.includes("--report-only");

const fixedRows = [], stillBad = [];

if (!reportOnly) {
const zai = await ZAI.create();
let batchNo = 0;
for (const batch of batches) {
  batchNo++;
  const todoRows = batch.filter((t) => !caches[t.book].segments[t.k].faFixed);
  for (let round = 1; round <= 2 && todoRows.length; round++) {
    const user = `موارد زیر را اصلاح کن. خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"k":"کلید","fa":"ترجمهٔ اصلاح‌شده"} — بدون بک‌تیک و بدون هیچ متن دیگر؛ برای هر کلید دقیقاً یک خط به همان ترتیب.
موارد:
${todoRows.map((t, j) => `${j + 1}. کلید: ${t.k}
   متن انگلیسی: ${t.en}
   ترجمهٔ مردود: ${t.fa}
   دلیل داوری: ${t.reason}`).join("\n")}`;
    let map = new Map();
    try {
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
      map = extract(raw, new Set(todoRows.map((t) => t.k)));
    } catch (e) {
      console.error(`[batch ${batchNo}] round ${round} api failed: ${e.message}`);
      await sleep(45000 * round);
      continue;
    }
    const remaining = [];
    for (const t of todoRows) {
      const fa = map.get(t.k);
      const seg = caches[t.book].segments[t.k];
      attempts[t.k] = (attempts[t.k] || 0) + 1;
      if (fa) {
        const pc = postCheck(t.en, fa);
        if (!pc.length) {
          seg.fa = fa; seg.faFixed = true; seg.fixReason = t.reason; seg.fixWave = t.wave;
          fixedRows.push({ k: t.k, book: t.book, wave: t.wave, oldLen: t.fa.length, newLen: fa.length });
        } else if (round < 2 && (attempts[t.k] || 0) < MAX_TOTAL_ATTEMPTS) {
          remaining.push({ ...t, fa, reason: `${t.reason} — بازبینی مکانیکی مردود: ${pc.join(", ")}` });
        } else {
          stillBad.push({ k: t.k, book: t.book, wave: t.wave, note: `postCheck: ${pc.join(", ")} (attempts=${attempts[t.k]})` });
        }
      } else if (round < 2 && (attempts[t.k] || 0) < MAX_TOTAL_ATTEMPTS) {
        remaining.push(t);
      } else {
        stillBad.push({ k: t.k, book: t.book, wave: t.wave, note: `no valid JSONL line (attempts=${attempts[t.k]})` });
      }
    }
    todoRows.length = 0; todoRows.push(...remaining);
    if (todoRows.length && round < 2) await sleep(PACE_MS);
  }
  for (const t of todoRows) stillBad.push({ k: t.k, book: t.book, wave: t.wave, note: `exhausted rounds (attempts=${attempts[t.k]})` });
  saveAttempts();
  for (const book of BOOKS) if (batch.some((t) => t.book === book)) writeFileSync(`docs/qa/tyv-a4-fa-${book}-2026-12-03.json`, JSON.stringify(caches[book], null, 2) + "\n");
  console.log(`[batch ${batchNo}/${batches.length}] fixed ${fixedRows.length} stillBad ${stillBad.length}`);
  await sleep(PACE_MS);
}
for (const [k, w] of maxed) stillBad.push({ k, book: w.book, wave: w.wave, note: "max-attempts reached (پایان سهمیهٔ تلاش — ثبت صادقانه برای نمونه‌گیری مجدد)" });
for (const book of BOOKS) writeFileSync(`docs/qa/tyv-a4-fa-${book}-2026-12-03.json`, JSON.stringify(caches[book], null, 2) + "\n");
} else {
  console.log("report-only — صفر فراخوانی API");
}

// cache top-level metadata (G4 vote provenance)
for (const book of BOOKS) {
  caches[book].g4Vote = { trace: "1a23b91cf30a18c5", vote: "موافقم باهات (رأی گزینهٔ ① — موج اصلاح فقط-مردودها + موج جمعیتی هدفمند + نمونه‌گیری مجدد)", decisionDoc: "docs/qa/tyv-a4-g4-gate-decision-2026-12-03.md" };
  caches[book].fixWave = { step: "A4-S54", generator: "scripts/tyv-a4-fix.mjs", waves: { W1: "sample-fails (AVU-3 A4-3 pattern)", W2: "population mechanical detectors" }, fixedTotal: caches[book] && Object.values(caches[book].segments).filter((s) => s.faFixed).length };
  writeFileSync(`docs/qa/tyv-a4-fa-${book}-2026-12-03.json`, JSON.stringify(caches[book], null, 2) + "\n");
}

const w1Fixed = reportOnly ? 0 : fixedRows.filter((r) => r.wave === "W1-sample-fail").length;
const w2Fixed = reportOnly ? 0 : fixedRows.filter((r) => r.wave === "W2-population").length;
// cumulative truth across all resume-runs (faFixed flags on disk)
const fixedCumulative = BOOKS.reduce((a, book) => a + Object.values(caches[book].segments).filter((s) => s.faFixed).length, 0);
const fixedPerBook = {};
for (const book of BOOKS) fixedPerBook[book] = Object.values(caches[book].segments).filter((s) => s.faFixed).length;
const detectedRemaining = population.filter((e) => !caches[e.book].segments[e.k].faFixed && detect(e).length).length;
const remainingKeys = population.filter((e) => !caches[e.book].segments[e.k].faFixed && detect(e).length).map((e) => e.k);
const exhaustedRemaining = remainingKeys.filter((k) => (attempts[k] || 0) >= MAX_TOTAL_ATTEMPTS).length;
const allExhausted = remainingKeys.length === exhaustedRemaining && exhaustedRemaining > 0;
const waveStatus = fixedCumulative >= 1690
  ? "A4-S54-fixwave-complete(1690/1690 = 100%)"
  : allExhausted
    ? `A4-S54-fixwave-executed(نرخ اصلاح ${fixedCumulative}/1690 = ${(100 * fixedCumulative / 1690).toFixed(1)}% — ${exhaustedRemaining} قطعهٔ سرسخت با اتمام سهمیهٔ تلاش در stillBad ثبت صادقانه — نمونه‌گیری مجدد معیار نهایی کیفیت)`
    : `A4-S54-fixwave-partial(${fixedCumulative}/1690 = ${(100 * fixedCumulative / 1690).toFixed(1)}% — resume-safe — ازسرگیری با همان دستور bun scripts/tyv-a4-fix.mjs (idempotent faFixed)`;
const report = {
  materials: "tyv-a4-fa-fixwave",
  step: "A4-S54",
  date: "2026-12-03",
  jalali: "۱۴۰۵/۹/۱۲",
  g4Vote: { trace: "1a23b91cf30a18c5", vote: "موافقم باهات — گزینهٔ ①", policy: "بازترجمهٔ مردودهای نمونه + موج جمعیتی هدفمند بر پایهٔ دلایل (انحراف معنایی / حذف جای‌خالی / ترجمهٔ ناقص) و سپس نمونه‌گیری مجدد — عین الگوی AVU-3" },
  script: "scripts/tyv-a4-fix.mjs (tracked)",
  reproduce: "bun scripts/tyv-a4-fix.mjs — idempotent (faFixed flag) — dry-run: bun scripts/tyv-a4-fix.mjs --dry-run",
  baselineSample: BASE_SAMPLE,
  detectorsDeclared: {
    W1: "همهٔ مردودهای نمونهٔ پایه با دلیل داور verbatim (AVU-3 A4-3 pattern)",
    W2: { untranslated: "fa==en ∧ en واژهٔ ≥۴حرفی دارد (کد خالص مستثنا)", cjk: "fa حاوی CJK", "no-fa-script": "en غیرکد ∧ len(en)≥8 ∧ fa بدون [\u0600-\u06FF]", "blank-lost": "blankRuns(fa)<blankRuns(en)", "blank-added": "blankRuns(fa)>blankRuns(en) — خانوادهٔ «حذف یا شکستن جای‌خالی» گزارش A4-S53", truncated: "kind item/instruction ∧ len(en)≥60 ∧ len(fa)<0.35len(en)", notMechanical: "انحراف معنایی آشکارساز مکانیکی ندارد ⇒ به نمونه‌گیری مجدد موکول (اعلان‌شده)" },
  },
  postCheck: "P1 خالی نیست · P2 شمار جای‌خالی == مبدأ · P3 صفر CJK · P4 fa≠en مگر کد خالص · P5 فارسی‌داشتن مگر کد خالص — ۲ دور در هر اجرا + سقف تلاش per key: ۴ تلاش جلسهٔ نخست (دفتر /tmp — تلف‌شده با بازیابی ۶۲) + ۲ تلاش جلسهٔ دوم پسا-بازیابی (مجموع ≥۶ تلاش برای قطعه‌های سرسخت)",
  status: waveStatus,
  waveCensus: { preWaveDryRunRecorded: "union 1,690 = W1 99 + W2 1,591 — perDet: untranslated 987 · no-fa-script 998 · blank-added 423 · blank-lost 132 · cjk 67 · truncated 10 (dry-run پیشا-موج — عین تحلیل پیام گام)", waveOriginal: 1690, fixedCumulative, stillBadCumulative: 1690 - fixedCumulative, detectedRemainingAfterRun: detectedRemaining, note: "waveOriginal از dry-run پیشا-موج (cached untouched == کامیت 86cfd64) — fixedCumulative از پرچم faFixed روی دیسک — stillBadCumulative = waveOriginal − fixedCumulative" },
  population: { N, w1: baseFails.length, w2ObservedThisRun: wave.size - baseFails.length, perBookWave: perBook, perDetector: perDet },
  totals: { fixedThisRun: fixedRows.length, w1Fixed, w2Fixed, stillBadThisRun: stillBad.length, fixedCumulative, fixedPerBook },
  stillBad,
  law: "پوشش ≠ صحت — کلاس دست‌نخوردهٔ FA-NEW؛ FA-REVIEWED فقط با داوری انسانی مالک — مقادیر قدیمی fa در تاریخچهٔ Git (کامیت A4-S53 محتوایی 86cfd64) و برای W1 در نمونهٔ پایه قابل بازیابی",
};
writeFileSync(REPORT, JSON.stringify(report, null, 2) + "\n");
console.log(`A4-S54 fix wave done: wave=${wave.size} fixed=${fixedRows.length} (W1 ${w1Fixed} / W2 ${w2Fixed}) stillBad=${stillBad.length} → ${REPORT}`);
if (stillBad.length) process.exitCode = 2;
