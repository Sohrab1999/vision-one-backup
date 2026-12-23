// 4ew1 — فاز A4 موج ۲ — ترجمهٔ فارسی FA-NEW جمله‌های مثال (GLM pipeline — عین الگوی 4ew1-a4-w1-translate / iiu-adv-A4-W2).
// منشور: docs/qa/4ew1-a4-translation-plan-2026-12-23.md §۱-۳ (موج W2 مثال‌ها — پس از رأی مالک) + رأی G4 گزینهٔ ①
// («سپس W2 مثال‌ها فقط با فرمان مستقل شما» — docs/qa/4ew1-g4-decision-2026-12-23.md).
// مجوز این موج: فرمان صریح مستقل مالک trace 1a2a319d93e96899 — پیام مالک بلافاصله زیر سربرگ تأیید-قفل ارسال شد که
// تنها گام بعدی ممکن را صریحاً «فرمان مستقل مالک برای موج W2 مثال‌ها (۶۰۰)» نام‌برده بود:
//   «… گام بعدی مجاز: فرمان مستقل مالک برای موج W2 مثال‌ها (۶۰۰) … / ادامه بده / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن
//    و در انتها [الزام حیاتی پایداری — ۱۰بندی]» — عین گرامر فرمان W1 (trace 1a2a209a1f4b4c31) و A4-iiu-adv (1a26eac0b3b72b8d).
// مرز: این فرمان فقط موج W2 را باز می‌کند؛ W3 (متن‌ها+تمرین‌ها) فقط با فرمان مستقل بعدی مالک — اجرای خودسرانهٔ W3 ممنوع.
// پیشا-گام نشست: بازیابی ۹۹ (ریست پنهان #۵۹ — نوزدهمین بازگشت به لنگر O6 193269b — عقب از ریموت 63b8f58 سربرگ ۲۱۴مین —
// ANCESTOR-YES — فاز۱ hash-to-hash ۶٬۱۶۸ یکسان / ۰ کهنه / ۰ محتوای-یگانه / ۰ فقط-دیسک / ۰ غایب — کپی بیمه‌ای
// db/backups/custom-2026-12-23-pre-recovery59-*.db — reset --hard FF ⇒ HEAD == ls-remote == 63b8f58 — اثبات
// docs/qa/recovery99-proof-2026-12-23.json + اسکریپت NEW scripts/qa/recovery99-proof.mjs).
//
// قرارداد 4ew1-a4-fa-w2-v1 — قواعد اعلان‌شدهٔ جمعیت (مکانیکی — صفر حدس) — عین R1..R10 منشور با جایگزینی فیلد:
//   R1: ورودی فقط src/data/4ew1/units/4ew1-u01..30.json (tracked A2) — صفر PDF/VLM/کپچر.
//   R2: کلید قطعه = سطح-فیلد uNN|w.<idx>.example؛ ددوپ مکانیکی: EN نرمال یکسان ⇒ یک ترجمه، فن‌اوت
//       (در W2: صفر تکرار — ۶۰۰ یکتا == ۶۰۰ قطعه).
//   R3: OUT fail-closed — headword/ipa/pos/definition (موج W1 — تکمیل)/unit.title/exercises/passage/rc/
//       book-index/pages/source/stats/کلید A3 — assert جمعیت 600/29291/600/29291 + assert null=0.
//   R4: مبدأ = نرمال‌سازی whitespace-فشرده — نشانه‌گذاری **bold** عیناً در مبدأ می‌ماند.
//   R5: کلاس فقط FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED صفر.
//   R6: resume-safe — کش پس از هر دسته؛ هدف موجود skip.
//   R7: دسته‌بندی بودجهٔ نویسه ۳۰۰۰ (JSONL) — میانه‌شکستن ممنوع + حلقهٔ جبران + شکست نیم‌ساز + تلاش تک‌قطعه‌ای.
//   R8: فقط backend SDK (z-ai-web-dev-sdk) — backoff نمای 429/5xx — ۵ تلاش.
//   R9: صفر تغییر در src/ · کد محصول · API · Schema · db · رجیستری — خروجی فقط آرتیافت QA در docs/qa/.
//   R10: حفظ bold واژهٔ هدف روی معادل فارسی‌اش (جفت‌ها دقیقاً برابر مبدأ — ۵۲۰ قطعهٔ دارای bold / ۵۲۱ جفت) ·
//        ‹[؟]› verbatim (صفر مصداق در W2) · نام‌های خاص · اعداد فارسی · علائم سؤال طبیعی فارسی.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const OUT = "docs/qa/4ew1-a4-w2-fa-2026-12-23.json";
const SWEEP_OUT = "docs/qa/4ew1-a4-w2-sweep-2026-12-23.json";
const PLAN = "docs/qa/4ew1-a4-translation-plan-2026-12-23.md";
const CHAR_BUDGET = 3000;
const PACE_MS = 20000;
const SEED_OWNER = {
  trace: "1a2a319d93e96899",
  g4Vote: "گزینهٔ ① «مجاز - پذیرش» — «سپس W2 مثال‌ها فقط با فرمان مستقل شما» (trace 1a2a2b714b102d51)",
  vote: "ادامه بده / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی] — زیر سربرگِ تأیید-قفلی که تنها گام بعدی ممکن را «فرمان مستقل مالک برای موج W2 مثال‌ها (۶۰۰)» نام‌برده بود",
};

// اعداد قطعی شمارسش مکانیکی W2 (fail-closed — هر مغایرت ⇒ توقف) — نرمال‌شده (R4) = جمعیت مقتدر
const EXPECT = { fieldSegments: 600, fieldChars: 29291, unique: 600, uniqueChars: 29291 };
const EXPECT_NULL = { count: 0 };

const SYSTEM = `تو مترجم حرفه‌ای محتوای آموزشی کتاب «4000 Essential English Words — Book 1 — Second Edition» (Paul Nation — Compass Publishing؛ سطح CEFR A2) هستی و جمله‌های مثالِ چاپی واژه‌های هدف (WORD LIST) را به فارسی روانِ آموزشی ترجمه می‌کنی.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) نشانه‌گذاری bold مبدأ (**واژهٔ هدف**) را حفظ کن: در ترجمه، معادل فارسیِ همان واژهٔ هدف با **...** نشانه‌گذاری شود؛ تعداد جفت‌های bold دقیقاً برابر مبدأ.
۳) جملهٔ مثال را به فارسی طبیعی، روان و هم‌ترازِ مبدأ برگردان؛ هیچ چیزی اضافه یا کم نکن؛ ترجمهٔ خشک واژه‌به‌واژه ممنوع.
۴) علامت ‹[؟]› یا [؟] را بدون تغییر حفظ کن.
۵) نام‌های خاص (اشخاص/اماکن/ماه‌ها/برندها) را با معادل رایج فارسی بنویس و اگر معادل رایج ندارد همان لاتین را نگه دار.
۶) اعداد و ترتیب‌ها را طبیعی فارسی بنویس.
۷) علائم سؤال و تعجب را با نشانه‌گذاری طبیعی فارسی بنویس (؟ برای سؤال).
۸) اگر قطعه‌ای قابل ترجمهٔ معنادار نیست (عدد/نشانهٔ خالص)، همان را بدون تغییر برگردان.`;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

// ---------- population (4ew1-a4-fa-w2-v1 — قواعد R1..R3) ----------
const buildPopulation = () => {
  const segs = [];
  const nulls = [];
  const guard = (k) => {
    if (!/^u\d{2}\|w\.\d{1,2}\.example$/.test(k))
      throw new Error(`fail-closed: forbidden segment key ${k}`);
  };
  for (let i = 1; i <= 30; i++) {
    const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, "0")}.json`, "utf8"));
    if (u.words.length !== 20) throw new Error(`fail-closed: unit ${i} words=${u.words.length} ≠ 20`);
    for (const w of u.words) {
      const k = `u${String(i).padStart(2, "0")}|w.${w.idx}.example`;
      if (w.example == null) { guard(k); nulls.push({ key: k, word: w.word }); continue; }
      const d = norm(w.example);
      if (!d) throw new Error(`fail-closed: empty example ${k}`);
      guard(k);
      segs.push({ k, en: d, kind: "word.example" });
    }
  }
  // شمارسش دقیق fail-closed — اعداد شمارسش مکانیکی W2
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");
  assertEq(nulls.length, EXPECT_NULL.count, "nullExamples");

  // ددوپ مکانیکی (R2): EN نرمال یکسان ⇒ یک ترجمه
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

// ---------- batching (R6..R7) ----------
const packBatches = (goals) => {
  const batches = [];
  let cur = [];
  let curChars = 0;
  for (const g of goals) {
    if (cur.length && curChars + g.en.length > CHAR_BUDGET) {
      batches.push(cur);
      cur = []; curChars = 0;
    }
    cur.push(g); curChars += g.en.length;
  }
  if (cur.length) batches.push(cur);
  return batches;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const translateOne = async (zai, batch) => {
  const payload = batch.map((g) => ({ k: g.h, en: g.en }));
  const user = `این جمله‌های مثال واژه‌های هدف یک کتاب آموزش واژگان انگلیسی (سطح A2) است. برای هر قطعه fa (ترجمهٔ فارسی روان مطابق قواعد) بنویس. فقط و فقط JSON آرایه برگردان:\n${JSON.stringify(payload, null, 0)}`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      const raw = completion.choices[0]?.message?.content ?? "";
      const cleaned = raw.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
      const arr = JSON.parse(cleaned);
      if (!Array.isArray(arr)) throw new Error("non-array response");
      const map = new Map();
      for (const it of arr) {
        if (!it || typeof it.k !== "string" || typeof it.fa !== "string") continue; // آیتم معیوب ⇒ حذف؛ در حلقهٔ بعدی جبران
        if (!it.fa.trim()) continue;
        map.set(it.k, norm(it.fa));
      }
      if (map.size === 0) throw new Error("empty valid response");
      const got = [], missing = [];
      for (const g of batch) (map.has(g.h) ? got : missing).push(g);
      return { got: got.map((g) => ({ h: g.h, fa: map.get(g.h) })), missing };
    } catch (e) {
      lastErr = e;
      const msg = String(e.message || "");
      console.error(`  batch attempt ${attempt}/5 failed: ${msg.slice(0, 140)}`);
      if (attempt < 5) {
        // 429 ⇒ backoff طولانی (۴۵ث × تلاش) — سایر خطاها backoff نمای کوتاه
        await sleep(msg.includes("429") ? 45000 * attempt : 5000 * attempt);
      }
    }
  }
  throw new Error(`batch failed after 5 attempts: ${lastErr?.message}`);
};

// پذیرش جزئی + حلقهٔ جبران + شکست نیم‌ساز + تلاش تک‌قطعه‌ای — صفر از دست رفتن قطعه
const translateBatch = async (zai, batch, depth = 0) => {
  const results = [];
  let todo = batch;
  for (let round = 1; round <= 3 && todo.length; round++) {
    const { got, missing } = await translateOne(zai, todo);
    results.push(...got);
    todo = missing;
    if (!todo.length) return results;
    console.error(`  round ${round}: ${got.length} ok / ${todo.length} missing — repairing`);
  }
  if (todo.length > 1) {
    console.error(`  splitting remaining (n=${todo.length}, depth=${depth})`);
    const mid = Math.ceil(todo.length / 2);
    results.push(...await translateBatch(zai, todo.slice(0, mid), depth + 1));
    await sleep(1500);
    results.push(...await translateBatch(zai, todo.slice(mid), depth + 1));
    return results;
  }
  // تک‌قطعهٔ لجوار — تلاش مستقل تا ۸ بار
  const g = todo[0];
  console.error(`  single-piece stubborn retry: ${g.h}`);
  let out = null;
  for (let a = 1; a <= 8; a++) {
    out = await translateOne(zai, [g]);
    if (!out.missing.length) { results.push(...out.got); return results; }
    await sleep(8000 * a);
  }
  throw new Error(`unresolvable piece ${g.h}`);
};

// ---------- شمارسش مکانیکی پسا-موج (آشکارسازهای سه‌کلاسه + سنجهٔ R10) ----------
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
  // سنجهٔ R10 — حفظ bold واژهٔ هدف + ‹[؟]› (روی مصداق‌های سطح-فیلد)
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

// ---------- main ----------
const main = async () => {
  const t0 = Date.now();
  const maxSeconds = Number(process.argv.find((a) => a === "--max-seconds")?.[1] ?? 0) || 0;
  const pop = buildPopulation();
  const goals = [...pop.uniq.values()];
  console.log(`population: ${pop.segs.length} fieldSegments / ${goals.length} unique / ${goals.reduce((a, g) => a + g.en.length, 0)} chars / nulls: ${pop.nulls.length}`);

  // resume-safe (R6)
  let store;
  if (existsSync(OUT)) {
    store = JSON.parse(readFileSync(OUT, "utf8"));
    let restored = 0;
    for (const g of goals) {
      const prev = store.uniqueStrings?.[g.h];
      if (prev?.fa) { g.fa = prev.fa; restored++; }
    }
    console.log(`resume: restored ${restored}/${goals.length} from cache`);
  } else {
    store = {
      book: "4ew1", contract: "4ew1-a4-fa-w2-v1", phase: "A4-W2", cls: "FA-NEW",
      plan: PLAN, ownerCommand: SEED_OWNER,
      scope: { in: EXPECT, out: ["word (headword)", "word.ipa", "word.ipaNormalized", "word.pos", "word.definition (موج W1 — تکمیل‌شده)", "unit.title", "exercises (W3)", "passage (W3)", "rc (W3)", "book-index.json", "pages", "source", "stats", "key A3 (docs/qa, UNWIRED)"] },
      nullExamples: pop.nulls, segments: {}, uniqueStrings: {}, faNew: 0, faReviewed: 0, meta: {}, status: "A4-FA-NEW-w2-in-progress", wave3: null,
    };
    for (const s of pop.segs) store.segments[s.k] = { en: s.en, kind: s.kind };
    for (const g of goals) store.uniqueStrings[g.h] = { en: g.en, kind: g.kind, fields: g.fields, fa: null };
  }

  const pending = goals.filter((g) => !g.fa);
  console.log(`pending: ${pending.length} unique targets in ${packBatches(pending).length} batches`);
  const zai = await ZAI.create();
  const batches = packBatches(pending);
  let done = 0;
  for (let bi = 0; bi < batches.length; bi++) {
    if (maxSeconds && (Date.now() - t0) / 1000 > maxSeconds) { console.log(`time budget reached — resuming next invocation`); break; }
    const batch = batches[bi];
    const out = await translateBatch(zai, batch);
    for (const r of out) {
      const g = pop.uniq.get(r.h);
      g.fa = r.fa;
      store.uniqueStrings[r.h].fa = r.fa;
    }
    done++;
    store.meta = { generator: "scripts/4ew1-a4-w2-translate.mjs (A4-W2)", generatedAt: new Date().toISOString(), population: EXPECT, translated: goals.filter((g) => g.fa).length, missing: goals.filter((g) => !g.fa).length, law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed فقط با فرمان صریح مالک — W3 فقط با فرمان مستقل بعدی مالک — دامنهٔ OUT verbatim (headword/ipa/pos/definition/exercises/passage/rc/key) دست‌نخورده" };
    writeFileSync(OUT, JSON.stringify(store, null, 1));
    console.log(`batch ${bi + 1}/${batches.length} ok (${batch.length} pieces, pace ${PACE_MS}ms)`);
    if (bi < batches.length - 1) await sleep(PACE_MS);
  }

  const translated = goals.filter((g) => g.fa).length;
  console.log(`coverage: ${translated}/${goals.length}`);
  if (translated === goals.length) {
    store.status = "A4-FA-NEW-w2-complete";
    store.faNew = translated;
    store.faReviewed = 0;
    store.meta.generatedAt = new Date().toISOString();
    store.meta.missing = 0;
    store.meta.missingKeys = [];
    const sw = sweep(pop.uniq);
    writeFileSync(OUT, JSON.stringify(store, null, 1));
    writeFileSync(SWEEP_OUT, JSON.stringify({ book: "4ew1", phase: "A4-W2", contract: "4ew1-a4-fa-w2-v1", coverage: { translated, unique: goals.length }, detectors: { untranslated: sw.untranslated, foreignScript: sw.foreignScript, mixedRatio: sw.mixedRatio, intraWordLatin: sw.intraWordLatin }, r10: sw.r10 }, null, 1));
    console.log(`sweep written: ${SWEEP_OUT} — untranslated=${sw.untranslated.length} foreign=${sw.foreignScript.length} mixed=${sw.mixedRatio.length} intraWord=${sw.intraWordLatin.length} | r10: boldPairs=${sw.r10.boldPairMismatch.length}/${sw.r10.boldPairsChecked} (en=${sw.r10.boldPairTotalEn}/fa=${sw.r10.boldPairTotalFa}) qmarkLost=${sw.r10.qmarkLost}/${sw.r10.qmarkChecked}`);
  }
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
