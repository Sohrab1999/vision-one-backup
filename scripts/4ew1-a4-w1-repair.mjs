// 4ew1 — A4 موج W1 — موج اصلاح هدفمند (گزینهٔ ① رأی G4 مالک — trace 1a2a2b714b102d51 — «مجاز - پذیرش»).
// منشور: docs/qa/4ew1-a4-translation-plan-2026-12-23.md (قرارداد 4ew1-a4-fa-w1-v1 — R1..R10 پابرجا)
// ثبت رأی: docs/qa/4ew1-g4-decision-2026-12-23.md · الگوی اجرا: docs/qa/iiu-adv-a4-w2-report-2026-12-13.md §۱
// گزارش پسا-موج: docs/qa/4ew1-a4-w1-repair-report-2026-12-23.md
//
// دامنهٔ مصوب این موج (عین گزینهٔ ① مواد G4):
//   الف) ۱۴ یافتهٔ مکانیکی sweep-W1 = ۱ آلودگی CJK + ۱۳ مغایرت پاریتهٔ bold — تعمیر با
//        ①تعمیر مکانیکی قطعی قطعه‌به‌قطعه (assert قبل/بعد بایت‌به‌بیت — fail-closed) +
//        ②بازترجمهٔ API تک‌قطعهٔ غیرمکانیکی‌پذیر (5899602a — figure…out) با راستی‌آزمایی پاریته
//        و جایگزین قطعی مستند در صورت شکست تکراری.
//   ب) مردودی‌های داوری ماشینی (۵۴ مورد — n=۲۳۴ — seed 20261223) ⇒ «پروتکل موردی همیشه‌باز» —
//        رجیستری tracked با وضعیت OPEN — هیچ موردی خودکار بسته نمی‌شود؛ بستن/گذار FA-REVIEWED
//        هر مورد فقط با داوری انسانی مالک.
//   پ) صفر نمونه‌گیری مجدد/کالیبراسیون داور (گزینهٔ ② رأی داده نشد) — صفر W2/W3 — صفر سیم‌کشی/seed.
//
// قرارداد پابرجا 4ew1-a4-fa-w1-v1: R3 fail-closed بازتولید · R8 فقط backend SDK · R9 صفر تغییر
// src/data/کد محصول/API/Schema/db/UI/رجیستری — خروجی فقط به‌روزرسانی کش FA-NEW + آرتیافت‌های QA در docs/qa.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FA = "docs/qa/4ew1-a4-w1-fa-2026-12-23.json";
const SWEEP_PRE = "docs/qa/4ew1-a4-w1-sweep-2026-12-23.json";
const SWEEP_OUT = "docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json";
const PROOF_OUT = "docs/qa/4ew1-a4-w1-repair-proof-2026-12-23.json";
const REGISTRY_OUT = "docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json";
const SAMPLE = "docs/qa/4ew1-a4-w1-fa-sample-2026-12-23.json";

const VOTE = {
  trace: "1a2a2b714b102d51",
  session: "web-db5d9cf8-c8eb-44ee-996c-ef41ac30f574",
  channel: "zai-web",
  option: "① (توصیهٔ مجری) — رأی مالک: «مجاز - پذیرش» + «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی — ۱۰بندی]»",
  scope: "پذیرش W1 + موج اصلاح هدفمند (۱۴ یافتهٔ مکانیکی + مردودی‌های داوری با پروتکل موردی همیشه‌باز) — سپس W2 مثال‌ها فقط با فرمان مستقل مالک",
};

// اعداد قطعی منشور §۱ (fail-closed — عین اسکریپت ترجمه)
const EXPECT = { fieldSegments: 599, fieldChars: 32986, unique: 599, uniqueChars: 32986 };
const EXPECT_NULL = { key: "u03|w.11.definition", word: "photograph", count: 1 };

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

// ---------- تعمیرهای مکانیکی قطعی (قبل/بعد بایت‌به‌بیت — fail-closed) ----------
// ۱ آلودگی CJK + ۷ حذف کامل bold (افزودن جفت روی معادل آغازین) + ۵ دوتایی‌سازی معادل (حذف جفت دوم)
const MECHANICAL = [
  { h: "1ce8c1ce", field: "u26|w.11.definition", type: "cjk-token-replace", note: "آلودگی CJK «可能性» ⇒ «احتمال» — نگهداشت واژهٔ neither لاتین عین مبدأ (نکتهٔ کاربردی واژه‌نامه)",
    before: "شما از neither برای دو可能性 منفی استفاده می‌کنید.",
    after: "شما از neither برای دو احتمال منفی استفاده می‌کنید." },
  { h: "2e5d6719", field: "u04|w.3.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «رفتار کردن» (behave)",
    before: "رفتار کردن یعنی به شیوه‌ای خاص عمل کردن، به‌ویژه خوب بودن.",
    after: "**رفتار کردن** یعنی به شیوه‌ای خاص عمل کردن، به‌ویژه خوب بودن." },
  { h: "aa9d431b", field: "u09|w.9.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «شنیدن» (hear)",
    before: "شنیدن یعنی از طریق گوش‌های خود آگاهی صدا پیدا کردن.",
    after: "**شنیدن** یعنی از طریق گوش‌های خود آگاهی صدا پیدا کردن." },
  { h: "375707b8", field: "u09|w.10.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «کمک کردن» (help)",
    before: "کمک کردن یعنی کاری انجام دادن که برای دیگری آسان‌تر باشد.",
    after: "**کمک کردن** یعنی کاری انجام دادن که برای دیگری آسان‌تر باشد." },
  { h: "63b3ef39", field: "u10|w.7.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «تمرکز کردن» (focus)",
    before: "تمرکز کردن روی چیزی یعنی در مورد آن فکر کردن و به آن توجه کردن.",
    after: "**تمرکز کردن** روی چیزی یعنی در مورد آن فکر کردن و به آن توجه کردن." },
  { h: "f64b926b", field: "u10|w.10.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «محافظت کردن» (guard)",
    before: "محافظت کردن از چیزی یعنی مراقبت کردن از آن.",
    after: "**محافظت کردن** از چیزی یعنی مراقبت کردن از آن." },
  { h: "f659e506", field: "u11|w.1.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «تبلیغ کردن» (advertise)",
    before: "تبلیغ کردن یعنی توصیف کردن یا توجه یک محصول یا رویداد را با استفاده از یک رسانه عمومی جلب کردن.",
    after: "**تبلیغ کردن** یعنی توصیف کردن یا توجه یک محصول یا رویداد را با استفاده از یک رسانه عمومی جلب کردن." },
  { h: "0f5e7dd8", field: "u11|w.6.definition", type: "bold-readd", note: "باز-افزایی قطعی جفت bold روی معادل آغازین «تمیز کردن» (clean)",
    before: "تمیز کردن یعنی چیزی را مرتب و منظم کردن.",
    after: "**تمیز کردن** یعنی چیزی را مرتب و منظم کردن." },
  { h: "0ce6f362", field: "u12|w.5.definition", type: "bold-second-remove", note: "حذف جفت دوم («روحیه») — نگهداشت جفت نخست روی معادل اصلی «نگاه» (attitude) — پاریته ۱==۱",
    before: "**نگاه** یا **روحیه** کسی، نحوه احساس و فکر کردن اوست.",
    after: "**نگاه** یا روحیه کسی، نحوه احساس و فکر کردن اوست." },
  { h: "513394a4", field: "u12|w.12.definition", type: "bold-second-remove", note: "حذف جفت دوم («شیوه») — نگهداشت جفت نخست روی معادل اصلی «روش» (method) — پاریته ۱==۱",
    before: "**روش** یا **شیوه** راه انجام دادن چیزی است.",
    after: "**روش** یا شیوه راه انجام دادن چیزی است." },
  { h: "b5ffc631", field: "u13|w.7.definition", type: "bold-second-remove", note: "حذف جفت دوم («کسل») — نگهداشت جفت نخست روی معادل اصلی «بی‌روح» (dull) — پاریته ۱==۱",
    before: "اگر چیزی **بی‌روح** یا **کسل** باشد، هیجان‌انگیز نیست.",
    after: "اگر چیزی **بی‌روح** یا کسل باشد، هیجان‌انگیز نیست." },
  { h: "ca223bfc", field: "u13|w.15.definition", type: "bold-second-remove", note: "حذف جفت دوم («یک ربع») — نگهداشت جفت نخست روی معادل اصلی «یک چهارم» (quarter) — پاریته ۱==۱",
    before: "**یک چهارم** یا **یک ربع** ۱/۴ یا ۲۵٪ از چیزی است.",
    after: "**یک چهارم** یا یک ربع ۱/۴ یا ۲۵٪ از چیزی است." },
  { h: "cb816282", field: "u29|w.3.definition", type: "bold-second-remove", note: "حذف جفت دوم تکرارواژه («ساختن» دوم) — جفت نخست = معادل craft — پاریته ۱==۱",
    before: "**ساختن** چیزی با مهارت یعنی **ساختن** آن.",
    after: "**ساختن** چیزی با مهارت یعنی ساختن آن." },
];

// قطعهٔ غیرمکانیکی‌پذیر: 5899602a (u27|w.9 — figure…out) — فعل عبارتی دومجفتی با معادل واحد +
// فاصلهٔ سرگردان درون bold + ساختار شکستهٔ «به آن می‌فهمید» ⇒ بازترجمهٔ API با راستی‌آزمایی پاریته
const API_TARGET = {
  h: "5899602a",
  field: "u27|w.9.definition",
  en: "When you **figure** something **out**, you come to understand it and find an answer.",
  before: "وقتی شما چیزی را ** حل می‌کنید**، به آن می‌فهمید و به پاسخ می‌رسید.",
  // جایگزین قطعی مستند: دو نیمهٔ فعل عبارتی «سر در آوردن» — نگاشت جزء-به-جزء عین دو جفت مبدأ
  fallback: "وقتی شما **سرِ** چیزی را **درمی‌آورید**، آن را می‌فهمید و به پاسخ می‌رسید.",
};

const SYSTEM_REPAIR = `تو مترجم حرفه‌ای محتوای آموزشی کتاب «4000 Essential English Words — Book 1 — Second Edition» (Paul Nation — Compass Publishing؛ سطح CEFR A2) هستی و یک تعریف چاپی واژهٔ هدف را برای اصلاح کنترل‌شده بازترجمه می‌کنی.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) مبدأ دقیقاً دو جفت bold دارد (دو نیمهٔ فعل عبارتی «figure … out»). ترجمهٔ فارسی هم دقیقاً دو جفت bold دارد: دو نیمهٔ معادل فارسیِ همان فعل عبارتی با **...** نشانه‌گذاری شوند — تعداد جفت‌های bold دقیقاً ۲.
۳) فارسی طبیعی، روان و هم‌ترازِ مبدأ؛ هیچ چیزی اضافه یا کم نکن؛ ترجمهٔ خشک واژه‌به‌واژه ممنوع؛ ساختارهای شکسته مثل «به آن می‌فهمید» ممنوع.
۴) هیچ نویسهٔ اسکریپت بیگانه (CJK/سیریلیک/...) در خروجی ممنوع — جز واژهٔ لاتین مبدأ در صورت لزوم.
۵) اعداد و ساختارها طبیعی فارسی.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- population (R3 — بازتولید fail-closed عین اسکریپت ترجمه) ----------
const buildPopulation = () => {
  const segs = [];
  const nulls = [];
  const guard = (k) => {
    if (!/^u\d{2}\|w\.\d{1,2}\.definition$/.test(k)) throw new Error(`fail-closed: forbidden segment key ${k}`);
  };
  for (let i = 1; i <= 30; i++) {
    const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, "0")}.json`, "utf8"));
    if (u.words.length !== 20) throw new Error(`fail-closed: unit ${i} words=${u.words.length} ≠ 20`);
    for (const w of u.words) {
      const k = `u${String(i).padStart(2, "0")}|w.${w.idx}.definition`;
      if (w.definition == null) { guard(k); nulls.push({ key: k, word: w.word }); continue; }
      const d = norm(w.definition);
      if (!d) throw new Error(`fail-closed: empty definition ${k}`);
      guard(k);
      segs.push({ k, en: d, kind: "word.definition" });
    }
  }
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");
  assertEq(nulls.length, EXPECT_NULL.count, "nullDefinitions");
  if (nulls[0].key !== EXPECT_NULL.key || nulls[0].word !== EXPECT_NULL.word)
    throw new Error(`fail-closed: null definition mismatch ${JSON.stringify(nulls[0])}`);
  const uniq = new Map();
  for (const s of segs) {
    const h = h8(s.en);
    const g = uniq.get(h);
    if (g) g.fields.push(s.k);
    else uniq.set(h, { h, en: s.en, kind: s.kind, fields: [s.k], fa: null });
  }
  const uChars = [...uniq.values()].reduce((a, g) => a + g.en.length, 0);
  assertEq(uniq.size, EXPECT.unique, "unique");
  assertEq(uChars, EXPECT.uniqueChars, "uniqueChars");
  return { segs, uniq, nulls };
};

// ---------- شمارسش مکانیکی (عین تابع sweep اسکریپت ترجمه — byte-consistent) ----------
const sweep = (uniq) => {
  const quoteNorm = (s) => String(s).replace(/[\u2018\u2019\u02BC\u201C\u201D"'«»]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const scripts = {
    cyrillic: /[\u0400-\u04FF]/, cjk: /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/,
    greek: /[\u0370-\u03FF]/, thai: /[\u0E00-\u0E7F]/, devanagari: /[\u0900-\u097F]/,
    hebrew: /[\u0590-\u05FF]/, armenian: /[\u0530-\u058F]/, georgian: /[\u10A0-\u10FF]/,
    fullwidth: /[\uFF01-\uFF60]/,
  };
  const PURE_NUM = /^[\d\s.,:;()\-–—+%°'"«»]+$/u;
  const res = { untranslated: [], foreignScript: [], mixedRatio: [], intraWordLatin: [], r10: {} };
  for (const g of uniq.values()) {
    const fa = g.fa ?? "";
    if (!fa) continue;
    if (!PURE_NUM.test(g.en) && quoteNorm(fa) === quoteNorm(g.en))
      res.untranslated.push({ h: g.h, kind: g.kind, en: g.en.slice(0, 80) });
    for (const [nm, re] of Object.entries(scripts))
      if (re.test(fa)) res.foreignScript.push({ h: g.h, script: nm, fa: fa.slice(0, 80) });
    const lat = (fa.match(/[A-Za-z]/g) || []).length;
    const letters = (fa.match(/\p{L}/gu) || []).length;
    if (letters > 0 && lat / letters > 0.5 && lat > 12)
      res.mixedRatio.push({ h: g.h, kind: g.kind, ratio: +(lat / letters).toFixed(2), fa: fa.slice(0, 80) });
    if (/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/u.test(fa.replace(/https?:\/\/\S*/g, "")))
      res.intraWordLatin.push({ h: g.h, fa: fa.slice(0, 80) });
  }
  const r10 = { boldPairMismatch: [], boldPairsChecked: 0, boldPairTotalEn: 0, boldPairTotalFa: 0, qmarkLost: 0, qmarkChecked: 0 };
  const fanout = (g, fieldKey) => {
    const en = g.en, fa = g.fa ?? "";
    const pairsEn = (en.match(/\*\*/g) || []).length;
    const pairsFa = (fa.match(/\*\*/g) || []).length;
    if (pairsEn >= 2) {
      r10.boldPairsChecked++;
      r10.boldPairTotalEn += pairsEn / 2;
      r10.boldPairTotalFa += pairsFa / 2;
      if (pairsFa !== pairsEn) r10.boldPairMismatch.push({ h: g.h, field: fieldKey, enPairs: pairsEn / 2, faPairs: pairsFa / 2, en: en.slice(0, 60), fa: fa.slice(0, 60) });
    }
    if (/\[؟\]/.test(en)) { r10.qmarkChecked++; if (!/\[؟\]/.test(fa)) r10.qmarkLost++; }
  };
  for (const g of uniq.values()) {
    if (!g.fa) continue;
    for (const fk of g.fields) fanout(g, fk);
  }
  res.r10 = r10;
  return res;
};

// ---------- بازترجمهٔ API تک‌قطعه با راستی‌آزمایی مکانیکی ----------
const retranslateApiTarget = async (zai) => {
  const user = `این یک تعریف چاپی واژهٔ هدف کتاب آموزش واژگان انگلیسی (سطح A2) است:\n${JSON.stringify({ k: API_TARGET.h, en: API_TARGET.en }, null, 0)}\nمبدأ دقیقاً دو جفت bold دارد (دو نیمهٔ فعل عبارتی figure … out). برای آن fa (ترجمهٔ فارسی روان مطابق قواعد — دقیقاً دو جفت bold روی دو نیمهٔ معادل فارسیِ فعل عبارتی) بنویس. فقط و فقط JSON آرایه برگردان.`;
  const attempts = [];
  let accepted = null;
  for (let attempt = 1; attempt <= 5 && !accepted; attempt++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM_REPAIR }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      const raw = completion.choices[0]?.message?.content ?? "";
      const cleaned = raw.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
      const arr = JSON.parse(cleaned);
      const item = Array.isArray(arr) ? arr.find((x) => x && x.k === API_TARGET.h && typeof x.fa === "string") : null;
      const fa = item ? norm(item.fa) : null;
      // راستی‌آزمایی مکانیکی: پاریتهٔ ۲ == ۲ + صفر اسکریپت بیگانه + فارسی‌مسلط + بدون فاصلهٔ سرگردان درون bold
      const cjk = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(fa ?? "");
      const cyr = /[\u0400-\u04FF]/.test(fa ?? "");
      const pairs = ((fa ?? "").match(/\*\*/g) || []).length;
      const lat = ((fa ?? "").match(/[A-Za-z]/g) || []).length;
      const letters = ((fa ?? "").match(/\p{L}/gu) || []).length;
      const ok = !!fa && pairs === 4 && !cjk && !cyr && !(lat > 12 && letters && lat / letters > 0.5) && !/\*\s/.test(fa);
      attempts.push({ attempt, fa: fa ?? String(raw).slice(0, 120), pairs, accepted: ok });
      if (ok) accepted = fa;
      else await sleep(4000 * attempt);
    } catch (e) {
      attempts.push({ attempt, error: String(e.message || e).slice(0, 160) });
      await sleep(msg429(e) ? 45000 * attempt : 5000 * attempt);
    }
  }
  const method = accepted ? "api-retranslate (پاریتهٔ ۲==۲ راستی‌آزمایی‌شده)" : "curated-fallback (جایگزین قطعی مستند پس از شکست تکراری API)";
  return { fa: accepted ?? API_TARGET.fallback, method, attempts, usedFallback: !accepted };
};
const msg429 = (e) => String(e?.message || "").includes("429");

// ---------- main ----------
const main = async () => {
  const t0 = new Date().toISOString();
  const pop = buildPopulation();
  const store = JSON.parse(readFileSync(FA, "utf8"));
  if (store.status !== "A4-FA-NEW-w1-complete") throw new Error(`fail-closed: cache status ${store.status} ≠ A4-FA-NEW-w1-complete`);
  const preSweepFile = JSON.parse(readFileSync(SWEEP_PRE, "utf8"));

  // اتصال fa کش به جمعیت + اثبات یکسانی EN بایت‌به‌بیت
  for (const g of pop.uniq.values()) {
    const c = store.uniqueStrings[g.h];
    if (!c) throw new Error(`fail-closed: cache missing ${g.h}`);
    if (c.en !== g.en) throw new Error(`fail-closed: EN drift ${g.h}`);
    if (c.kind !== g.kind) throw new Error(`fail-closed: kind drift ${g.h}`);
    if (JSON.stringify(c.fields) !== JSON.stringify(g.fields)) throw new Error(`fail-closed: fields drift ${g.h}`);
    g.fa = c.fa;
    if (!g.fa) throw new Error(`fail-closed: untranslated piece ${g.h}`);
  }

  // فاز ۰ — شمارسش پیشا-موج روی کش فعلی == sweep-W1 ثبت‌شده (بازتولید)
  const pre = sweep(pop.uniq);
  const preCounts = {
    untranslated: pre.untranslated.length, foreignScript: pre.foreignScript.length,
    mixedRatio: pre.mixedRatio.length, intraWordLatin: pre.intraWordLatin.length,
    boldPairMismatch: pre.r10.boldPairMismatch.length,
    boldPairTotalEn: pre.r10.boldPairTotalEn, boldPairTotalFa: pre.r10.boldPairTotalFa,
  };
  const preFileCounts = {
    untranslated: preSweepFile.detectors.untranslated.length, foreignScript: preSweepFile.detectors.foreignScript.length,
    mixedRatio: preSweepFile.detectors.mixedRatio.length, intraWordLatin: preSweepFile.detectors.intraWordLatin.length,
    boldPairMismatch: preSweepFile.r10.boldPairMismatch.length,
    boldPairTotalEn: preSweepFile.r10.boldPairTotalEn, boldPairTotalFa: preSweepFile.r10.boldPairTotalFa,
  };
  console.log(`pre-wave sweep: ${JSON.stringify(preCounts)}`);
  if (JSON.stringify(preCounts) !== JSON.stringify(preFileCounts))
    throw new Error(`fail-closed: pre-wave sweep ≠ registered sweep-W1\n${JSON.stringify(preCounts)}\n${JSON.stringify(preFileCounts)}`);

  // فاز ۱ — تعمیرهای مکانیکی قطعی (۱۳ مورد — قبل/بعد بایت‌به‌بیت fail-closed)
  const repairs = [];
  for (const r of MECHANICAL) {
    const g = pop.uniq.get(r.h);
    if (!g) throw new Error(`fail-closed: repair target missing ${r.h}`);
    if (!g.fields.includes(r.field)) throw new Error(`fail-closed: field mismatch ${r.h} ${r.field}`);
    if (g.fa !== r.before) throw new Error(`fail-closed: BEFORE mismatch ${r.h}\n  expected: ${r.before}\n  actual:   ${g.fa}`);
    g.fa = r.after;
    store.uniqueStrings[r.h].fa = r.after;
    repairs.push({ h: r.h, field: r.field, type: r.type, method: "mechanical-definitive", before: r.before, after: r.after, note: r.note });
  }
  console.log(`mechanical repairs applied: ${repairs.length}/13`);

  // فاز ۲ — بازترجمهٔ API تک‌قطعهٔ 5899602a (پاریته ۲==۲) با جایگزین قطعی
  const zai = await ZAI.create();
  const api = await retranslateApiTarget(zai);
  {
    const g = pop.uniq.get(API_TARGET.h);
    if (g.fa !== API_TARGET.before) throw new Error(`fail-closed: API target BEFORE mismatch ${API_TARGET.h}`);
    g.fa = api.fa;
    store.uniqueStrings[API_TARGET.h].fa = api.fa;
    repairs.push({ h: API_TARGET.h, field: API_TARGET.field, type: "api-retranslate-or-fallback", method: api.method, before: API_TARGET.before, after: api.fa, note: "فعل عبارتی دومجفتی figure…out — پاریتهٔ ۲==۲ + رفع ساختار شکستهٔ «به آن می‌فهمید» — نگهداشت دو نیمهٔ معادل عین دو جفت مبدأ", apiAttempts: api.attempts, usedFallback: api.usedFallback });
  }
  console.log(`API target: ${api.method} — fa: ${api.fa}`);

  // فاز ۳ — شمارسش پسا-موج (هدف: ALL-ZERO)
  const post = sweep(pop.uniq);
  const postCounts = {
    untranslated: post.untranslated.length, foreignScript: post.foreignScript.length,
    mixedRatio: post.mixedRatio.length, intraWordLatin: post.intraWordLatin.length,
    boldPairMismatch: post.r10.boldPairMismatch.length,
    boldPairTotalEn: post.r10.boldPairTotalEn, boldPairTotalFa: post.r10.boldPairTotalFa,
    qmarkLost: post.r10.qmarkLost, qmarkChecked: post.r10.qmarkChecked,
  };
  const allZero = postCounts.untranslated === 0 && postCounts.foreignScript === 0 && postCounts.mixedRatio === 0
    && postCounts.intraWordLatin === 0 && postCounts.boldPairMismatch === 0 && postCounts.qmarkLost === 0;
  console.log(`post-wave sweep: ${JSON.stringify(postCounts)} — ALL-ZERO: ${allZero}`);
  if (!allZero) {
    console.error(JSON.stringify({ untranslated: post.untranslated, foreignScript: post.foreignScript, mixedRatio: post.mixedRatio, intraWordLatin: post.intraWordLatin, bold: post.r10.boldPairMismatch }, null, 1));
    throw new Error("fail-closed: post-wave sweep NOT all-zero");
  }

  // فاز ۴ — نوشتن کش به‌روزشده + sweep پسا-موج
  store.meta = {
    generator: "scripts/4ew1-a4-w1-translate.mjs (A4-W1) + scripts/4ew1-a4-w1-repair.mjs (موج اصلاح هدفمند)",
    generatedAt: t0,
    repairedAt: new Date().toISOString(),
    population: EXPECT,
    translated: 599, missing: 0, missingKeys: [],
    repair: {
      authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-decision-2026-12-23.md",
      mechanicalDefinitive: 13, apiRetranslateOrFallback: 1,
      postSweep: SWEEP_OUT, proof: PROOF_OUT, caseRegistry: REGISTRY_OUT,
      law: "کلاس پابرجا FA-NEW — پوشش ≠ صحت — FA-REVIEWED صفر — مردودی‌های داوری در پروتکل موردی همیشه‌باز (بستن فقط با داوری انسانی مالک) — صفر نمونه‌گیری مجدد (گزینهٔ ② رأی داده نشد) — UNWIRED پابرجا",
    },
    law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM + موج اصلاح هدفمند مصوب G4)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed فقط با فرمان صریح مالک — دامنهٔ OUT verbatim دست‌نخورده",
  };
  writeFileSync(FA, JSON.stringify(store, null, 1));
  writeFileSync(SWEEP_OUT, JSON.stringify({
    book: "4ew1", phase: "A4-W1-repair", contract: "4ew1-a4-fa-w1-v1", authority: VOTE,
    coverage: { translated: 599, unique: 599 },
    preWave: preCounts, postWave: postCounts, allZero,
    detectors: { untranslated: post.untranslated, foreignScript: post.foreignScript, mixedRatio: post.mixedRatio, intraWordLatin: post.intraWordLatin },
    r10: post.r10,
  }, null, 1));

  // فاز ۵ — رجیستری پروتکل موردی همیشه‌باز (۵۴ مردودی داوری ماشینی)
  const sample = JSON.parse(readFileSync(SAMPLE, "utf8"));
  const fails = sample.sample.filter((x) => x.verdict && x.verdict !== "pass");
  if (fails.length !== 54) throw new Error(`fail-closed: sample fails ${fails.length} ≠ 54`);
  const sweepOverlapIds = new Map((sample.sweepOverlap?.sampledFlagged ?? []).map((x) => [x.gk, x]));
  const repairedH = new Map(repairs.map((r) => [r.h, r]));
  const cases = fails.map((f, i) => {
    const g = store.uniqueStrings[f.gk];
    if (!g) throw new Error(`fail-closed: registry target missing ${f.gk}`);
    const ov = sweepOverlapIds.get(f.gk);
    const rep = repairedH.get(f.gk);
    return {
      caseId: `4EWCASE-${String(i + 1).padStart(3, "0")}`,
      sampleId: f.id, gk: f.gk, fields: g.fields, fanout: g.fields.length,
      en: g.en, faJudged: f.fa, faCurrent: g.fa,
      judgeReason: f.reason, judgeLabel: "ماشینی (GLM — seed 20261223) — نه داوری انسانی",
      sweepOverlap: ov ? ov.flags : [],
      repairApplied: rep ? { method: rep.method, note: rep.note } : null,
      status: "OPEN",
    };
  });
  writeFileSync(REGISTRY_OUT, JSON.stringify({
    materials: "4ew1-a4-w1-case-registry", date: "2026-12-23", jalali: "۱۴۰۵/۱۰/۲",
    protocol: "پروتکل موردی همیشه‌باز — عین الگوی iiu-adv (docs/qa/iiu-adv-a4-w2-report-2026-12-13.md §۴/§۷) — مصوب رأی G4 گزینهٔ ①",
    authority: VOTE,
    gate: "هیچ موردی خودکار بسته نمی‌شود — بستن/گذار FA-REVIEWED هر مورد فقط با داوری انسانی مالک — این رجیستری همیشه‌باز است",
    sampling: { n: 234, seed: 20261223, failCount: 54, failRate: "23.1% زیر خط توقف ۲۵٪" },
    totalCases: cases.length, statusCounts: { OPEN: cases.length },
    cases,
  }, null, 1));

  // فاز ۶ — اثبات
  writeFileSync(PROOF_OUT, JSON.stringify({
    proof: "4ew1-a4-w1-repair", date: "2026-12-23", jalali: "۱۴۰۵/۱۰/۲", generatedAt: t0,
    authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-decision-2026-12-23.md",
    script: "scripts/4ew1-a4-w1-repair.mjs",
    populationAsserts: { ...EXPECT, null: EXPECT_NULL, reproduced: true },
    preWaveReproduced: { counts: preCounts, equalsRegisteredSweepW1: true },
    repairs: {
      total: repairs.length, mechanicalDefinitive: 13, apiRetranslateOrFallback: 1,
      detail: repairs,
    },
    postWaveSweep: { file: SWEEP_OUT, counts: postCounts, allZero },
    boldParity: { en: postCounts.boldPairTotalEn, fa: postCounts.boldPairTotalFa, equal: postCounts.boldPairTotalEn === postCounts.boldPairTotalFa },
    caseRegistry: { file: REGISTRY_OUT, totalCases: cases.length, protocol: "همیشه‌باز — بستن فقط با داوری انسانی مالک", overlapRepaired: repairs.filter((r) => ["1ce8c1ce", "0ce6f362", "cb816282", "375707b8"].includes(r.h)).map((r) => r.h) },
    outOfScopePerVote: ["نمونه‌گیری مجدد/کالیبراسیون داور (گزینهٔ ② — رأی داده نشد)", "موج W2 مثال‌ها (فقط با فرمان مستقل مالک)", "موج W3", "سیم‌کشی/seed/رجیستری (A5 ⛔)", "گذار FA-REVIEWED"],
    standingGatesUntouched: ["src/data/4ew1 UNWIRED", "لایهٔ کلید A3 (docs/qa) verbatim", "رجیستری قفسهٔ ۲۲کتابه", "کد محصول/API/Schema/db/UI", "FA-REVIEWED = صفر", "O2/U1/R13/R6/R8/R9"],
  }, null, 1));

  console.log(`DONE — repairs ${repairs.length} (13 mechanical + 1 API/fallback[${api.method}]) — post-wave ALL-ZERO: ${allZero} — bold parity ${postCounts.boldPairTotalEn}==${postCounts.boldPairTotalFa} — registry ${cases.length} cases OPEN`);
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
