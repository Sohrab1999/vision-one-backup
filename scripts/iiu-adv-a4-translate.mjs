// iiu-adv — فاز A4 موج ۱ — ترجمهٔ فارسی FA-NEW (GLM pipeline — عین الگوی TYV A4-S53 / rw1-A4-W1).
// منشور: docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md — مجوز: رأی قراردادهای A3 CLOSED +
// فرمان صریح مالک trace 1a26eac0b3b72b8d («گام بعدی رو شروع کن...») — زیر سربرگ تأیید-قفل A4.
//
// قرارداد iiu-adv-a4-fa-v1 — قواعد اعلان‌شدهٔ جمعیت (مکانیکی — صفر حدس):
//   R1: ورودی فقط src/data/iiu-adv/units/iiu-u01..60.json (tracked A2) — صفر PDF/VLM/کپچر.
//   R2: کلید قطعه = سطح-فیلد؛ لایهٔ ددوپ مکانیکی: EN نرمال یکسان ⇒ یک ترجمه، فن‌اوت به همهٔ مصداق‌ها.
//   R3: OUT fail-closed — unit.title · section · لایهٔ کلید key/ · book-index · برچسب‌های مکانیکی ·
//       variantHints/pages/source/stats — guard کلید + assert جمعیت عین منشور §۱.
//   R4: مبدأ = نرمال‌سازی whitespace-فشرده — نشانه‌گذاری عیناً در مبدأ می‌ماند — صفر تغییر دیگر.
//   R5: کلاس فقط FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED صفر.
//   R6: resume-safe — کش پس از هر دسته؛ هدف موجود skip — اجرای چندفراخوانی هم‌ارز تک‌نشست.
//   R7: دسته‌بندی بودجهٔ نویسه ۳۰۰۰ (JSONL — کاهش پس از مشاهدهٔ برش خروجی مدل در دسته‌های ۶k؛
//       ثبت صادقانه) — قطعهٔ بزرگ هرگز میانه‌شکسته نمی‌شود + شکست تطبیقی نیم‌ساز روی شکست مکرر.
//   R8: فقط backend SDK (z-ai-web-dev-sdk) — backoff نمای 429/5xx — ۵ تلاش.
//   R9: صفر تغییر در src/ · کد محصول · API · Schema · db · رجیستری قفسه — خروجی فقط آرتیافت QA.
//   R10: حفظ نشانه‌گذاری و مکانیک تمرین (bold/italic/underline · پایپ جدول · شماره/حرف گزینه ·
//        ‹[؟]› verbatim · ارجاع یونیت · نام‌خاص · پانویس) — سنجهٔ مستقل شمارسش پسا-موج.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const OUT = "docs/qa/iiu-adv-a4-fa-2026-12-13.json";
const SWEEP_OUT = "docs/qa/iiu-adv-a4-sweep-2026-12-13.json";
const PLAN = "docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md";
const CHAR_BUDGET = 3000;
const PACE_MS = 20000;
const SEED_OWNER = { trace: "1a26eac0b3b72b8d", vote: "گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]" };

// اعداد قطعی منشور §۱ (fail-closed — هر مغایرت ⇒ توقف) — نرمال‌شده (R4) = جمعیت مقتدر
const EXPECT = { fieldSegments: 3364, fieldChars: 301377, unique: 3061, uniqueChars: 293829 };

const SYSTEM = `تو مترجم حرفه‌ای محتوای آموزشی کتاب «English Idioms in Use — Advanced» (O'Dell & McCarthy — Cambridge 2010) هستی و بدنهٔ ارائه و تمرین‌های آن را به فارسی روانِ آموزشی ترجمه می‌کنی. این کتاب اصطلاح‌های انگلیسی را آموزش می‌دهد؛ **متن داخل ستاره‌های دوتایی (bold) همان اصطلاح/نکتهٔ هدف یادگیری است**.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) نشانه‌گذاری را حفظ کن: متن bold مبدأ (**...**) باید در ترجمه هم با **...** روی معادل فارسی‌اش نشانه‌گذاری شود؛ *italic* و __underline__ نیز همان‌جایی که در مبدأ هستند حفظ شوند.
۳) خطوط جدولی مبدأ با « | » جدا شده‌اند؛ تعداد پایپ‌ها و ستون‌ها را دقیقاً حفظ کن.
۴) شماره‌های آیتم (1، 2، ...) و حروف گزینهٔ چاپی (a) b) c)) را عیناً حفظ کن؛ ارجاع «Unit 9» را «یونیت ۹» بنویس.
۵) براکت‌های توضیحی مبدأ ([...]) را ترجمه کن (معنی اصطلاح درون‌متنی‌اند)؛ علامت ‹[؟]› یا [؟] را بدون تغییر حفظ کن؛ پانویس‌ها (¹ و مانند آن) حفظ شوند.
۶) اصطلاح‌های idiom را با نزدیک‌ترین معادل طبیعی فارسی یا توصیف روان معنا کن؛ اگر اصطلاح معادل رایج ندارد، معنای روان + در صورت لزوم همان صورت انگلیسی در پرانتز بنویس.
۷) نام‌های خاص/برند را با معادل رایج فارسی بنویس و اگر معادل رایج ندارد همان لاتین را نگه دار؛ تیترهای روزنامه‌ای با حروف بزرگ را معنادار به فارسی برگردان.
۸) فارسی طبیعی و روان بنویس؛ طول ترجمه هم‌ترازِ متن مبدأ باشد — هیچ چیزی اضافه یا کم نکن.
۹) اگر قطعه‌ای قابل ترجمهٔ معنادار نیست (عدد/نشانهٔ خالص)، همان را بدون تغییر برگردان.`;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

// ---------- population (iiu-adv-a4-fa-v1 — قواعد R1..R3) ----------
const buildPopulation = () => {
  const segs = [];
  const push = (k, en, kind) => { if (en && norm(en)) segs.push({ k, en: norm(en), kind }); };
  const guard = (k) => {
    if (/unitTitle|\.section$|variantHints|\.pages|\.source|\/key\/|book-index|\.label$|followUps|derived/.test(k))
      throw new Error(`fail-closed: forbidden segment key ${k}`);
  };
  const add = (k, en, kind) => { guard(k); push(k, en, kind); };

  for (let i = 1; i <= 60; i++) {
    const id = `u${String(i).padStart(2, "0")}`;
    const u = JSON.parse(readFileSync(`src/data/iiu-adv/units/iiu-u${String(i).padStart(2, "0")}.json`, "utf8"));
    u.presentationBlocks.forEach((b, bi) => {
      if (b.title) add(`${id}|pres.${bi}.${b.kind}.title`, b.title, `pres.${b.kind}.title`);
      (b.lines || []).forEach((ln, li) => add(`${id}|pres.${bi}.${b.kind}.line.${li}`, ln, `pres.${b.kind}`));
      // labelهای مکانیکی (section-heading/error-warning) عمداً کلید نمی‌شوند — OUT §۱-۵
    });
    if (u.exercisesHeading?.title) add(`${id}|exh.title`, u.exercisesHeading.title, "exh.title");
    (u.exercises || []).forEach((ex) => {
      if (ex.instruction) add(`${id}|ex.${ex.label}.instruction`, ex.instruction, "ex.instruction");
      (ex.lines || []).forEach((ln, li) => add(`${id}|ex.${ex.label}.line.${li}`, ln, "ex.line"));
    });
    (u.exercisesExtraBlocks || []).forEach((b, bi) => {
      if (b.title) add(`${id}|extra.${bi}.${b.kind}.title`, b.title, `extra.${b.kind}.title`);
      (b.lines || []).forEach((ln, li) => add(`${id}|extra.${bi}.${b.kind}.line.${li}`, ln, `extra.${b.kind}`));
    });
    // OUT fail-closed: unit.title / section / variantHints / pages / source / key/ / book-index هرگز کلید نمی‌شوند
  }

  // شمارسش دقیق fail-closed — عین اعداد سند منشور §۱
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");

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
  return { segs, uniq };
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
  const user = `این قطعه‌های متنی یک کتاب آموزش اصطلاح انگلیسی است. برای هر قطعه fa (ترجمهٔ فارسی روان مطابق قواعد) بنویس. فقط و فقط JSON آرایه برگردان:\n${JSON.stringify(payload, null, 0)}`;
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
  const out = await translateOne(zai, [g]);
  if (out.missing.length) throw new Error(`unresolvable piece ${g.h}`);
  results.push(...out.got);
  return results;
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
  // سنجهٔ R10 — حفظ مکانیک تمرین (روی مصداق‌های سطح-فیلد)
  const r10 = { pipeMismatch: [], optionLetterMismatch: [], itemNumberMissing: [], markupBoldMissing: [], qmarkLost: 0, pipeChecked: 0, optsChecked: 0, boldChecked: 0, qmarkChecked: 0 };
  const fanout = (g, fieldKey) => {
    const en = g.en, fa = g.fa ?? "";
    const pipesEn = (en.match(/\|/g) || []).length, pipesFa = (fa.match(/\|/g) || []).length;
    if (pipesEn > 0) { r10.pipeChecked++; if (pipesFa !== pipesEn) r10.pipeMismatch.push({ h: g.h, field: fieldKey, en: pipesEn, fa: pipesFa }); }
    const optsEn = (en.match(/[abcd]\)/g) || []).length, optsFa = (fa.match(/[ابجد]\)|[abcd]\)/g) || []).length;
    if (optsEn > 0) { r10.optsChecked++; if (optsFa < optsEn) r10.optionLetterMismatch.push({ h: g.h, field: fieldKey, en: optsEn, fa: optsFa }); }
    const boldEn = (en.match(/\*\*/g) || []).length, boldFa = (fa.match(/\*\*/g) || []).length;
    if (boldEn >= 2) { r10.boldChecked++; if (boldFa < 2) r10.markupBoldMissing.push({ h: g.h, field: fieldKey, en: boldEn, fa: boldFa }); }
    if (/\[\?\]/.test(en)) { r10.qmarkChecked++; if (!/\[\?\]/.test(fa)) r10.qmarkLost++; }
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
  console.log(`population: ${pop.segs.length} fieldSegments / ${goals.length} unique / ${goals.reduce((a, g) => a + g.en.length, 0)} chars`);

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
      book: "iiu-adv", contract: "iiu-adv-a4-fa-v1", phase: "A4-W1", cls: "FA-NEW",
      plan: PLAN, ownerCommand: SEED_OWNER, arbitration: "منشور §۰ — واگذاری داوری مالک trace 1a26e8bc0d169dc1 — توسعهٔ دامنه/W2 فقط با رأی G4",
      scope: { in: EXPECT, out: ["unit.title", "section", "key/", "book-index.json", "labels", "variantHints", "pages", "source", "stats"] },
      segments: {}, uniqueStrings: {}, faNew: 0, faReviewed: 0, meta: {}, status: "A4-FA-NEW-w1-in-progress", wave2: null,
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
    store.meta = { generator: "scripts/iiu-adv-a4-translate.mjs (A4-W1)", generatedAt: new Date().toISOString(), population: EXPECT, translated: goals.filter((g) => g.fa).length, missing: goals.filter((g) => !g.fa).length, law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed فقط با فرمان صریح مالک — دامنهٔ OUT verbatim (unit.title/section/key/index) دست‌نخورده" };
    writeFileSync(OUT, JSON.stringify(store, null, 1));
    console.log(`batch ${bi + 1}/${batches.length} ok (${batch.length} pieces, pace ${PACE_MS}ms)`);
    if (bi < batches.length - 1) await sleep(PACE_MS);
  }

  const translated = goals.filter((g) => g.fa).length;
  console.log(`coverage: ${translated}/${goals.length}`);
  if (translated === goals.length) {
    store.status = "A4-FA-NEW-w1-complete";
    store.faNew = translated;
    store.faReviewed = 0;
    store.meta.generatedAt = new Date().toISOString();
    store.meta.missing = 0;
    store.meta.missingKeys = [];
    const sw = sweep(pop.uniq);
    writeFileSync(OUT, JSON.stringify(store, null, 1));
    writeFileSync(SWEEP_OUT, JSON.stringify({ book: "iiu-adv", phase: "A4-W1", contract: "iiu-adv-a4-fa-v1", coverage: { translated, unique: goals.length }, detectors: { untranslated: sw.untranslated, foreignScript: sw.foreignScript, mixedRatio: sw.mixedRatio, intraWordLatin: sw.intraWordLatin }, r10: sw.r10 }, null, 1));
    console.log(`sweep written: ${SWEEP_OUT} — untranslated=${sw.untranslated.length} foreign=${sw.foreignScript.length} mixed=${sw.mixedRatio.length} intraWord=${sw.intraWordLatin.length} | r10: pipes=${sw.r10.pipeMismatch.length}/${sw.r10.pipeChecked} opts=${sw.r10.optionLetterMismatch.length}/${sw.r10.optsChecked} bold=${sw.r10.markupBoldMissing.length}/${sw.r10.boldChecked} qmarkLost=${sw.r10.qmarkLost}/${sw.r10.qmarkChecked}`);
  }
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
