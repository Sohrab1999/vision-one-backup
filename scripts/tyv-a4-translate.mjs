// TYV سری — فاز A4-S53 — لایهٔ ترجمهٔ فارسی FA-NEW (GLM pipeline — عین الگوی AVU-3 A4-1).
// دامنهٔ مصوب G3 — رأی جامع مالک «موافقم» trace 1a23af03fc525545 — سند تصمیم
// docs/qa/tyv-a3-g3-gate-decision-2026-12-03.md §A-⑥/§B.
//
// قرارداد tyv-a4-fa-v1 — قواعد اعلان‌شدهٔ جمعیت (مکانیکی — صفر حدس):
//   R1: فقط تمرین‌های کلیددار (سطرهای پیوند A3-S52 — رأی G3-①) — ۵ تمرین بی‌کلید خارج دامنه (رأی ①).
//   R2: قاعدهٔ پوشش: هر جفت (unitId|printedId) پیوندخورده ⇒ همهٔ اشیاء تمرین همان printedId در همان واحد
//       (دوقلوهای دو-فید ثبت‌شدهٔ G1-S44 شامل) یک‌بار ترجمه می‌شوند — هویت شیء با پسوند #idx.
//   R3: قطعه‌ها — I: دستور تمرین (سؤال) · Q: متن آیتم (سؤال) · O: گزینه (گزینهٔ آزمون).
//   R4: پاسخ آزمون ترجمه نمی‌شود — نمایش پاسخ = کلید چاپی verbatim لایهٔ A3-S51 (متن رأی ⑥:
//       «بدون ترجمهٔ واژه» — پاسخ‌های TYV عین واژه‌های واژگان‌اند).
//   R5: خارج دامنه: عناوین تست، باکس‌ها، مدخل‌های واژگانی، IPA.
//   R6: verbatim مبدأ: فقط فشرده‌سازی whitespace — صفر تغییر دیگر — مبدأ = پارس A2 (tracked).
//   R7: کلاس فقط FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED صفر (فقط داوری انسانی مالک).
//   R8: resume-safe: کش per book — قطعه‌های موجود skip می‌شوند — نوشتن پس از هر دسته.
//   R9: ورودی فقط tracked (A2 parse + A3 link) — صفر PDF / صفر VLM / صفر نوشتن در لایه‌های دیگر.
//
// Backend-only: uses z-ai-web-dev-sdk (هرگز در کد سمت کلاینت import نمی‌شود).

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";

const BOOKS = ["biz", "elem", "pri", "upp"];
const CHAR_BUDGET = 6000; // char-budget per call — reliable JSONL output per call
const PACE_MS = 20000; // gentle pacing — the endpoint 429s under rapid successive calls

const SYSTEM = `تو مترجم حرفه‌ای محتوای آموزشی کتاب‌های «Test Your English Vocabulary in Use» (چهار سطح) هستی و متن سؤال‌ها و گزینه‌های آزمون را به فارسی روانِ آموزشی ترجمه می‌کنی.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) جای‌خالی‌ها (نقاط پیوستهٔ «..........» یا «____») را عیناً و به همان تعداد/الگو نگه دار.
۳) شمارهٔ ابتدای آیتم‌ها، ارقام، حروف گزینه (a/b/c/…)، نقطه‌گذاری و علائم مثل «•» را حفظ کن.
۴) مخفف‌ها و کدهای مکانیکی (مثل FT/PT/P/T یا حروف تکی)، نمادهای IPA بین /…/، نام‌های خاص و آدرس‌ها را عیناً کپی کن؛ هیچ کاراکتر ناشناخته‌ای را بازسازی یا حذف نکن.
۵) فارسی طبیعی و روان بنویس؛ طول ترجمه هم‌ترازِ متن مبدأ باشد — هیچ چیزی اضافه یا کم نکن.
۶) اگر قطعه‌ای قابل ترجمهٔ معنادار نیست (کد حرفی/عددی خالص)، همان را بدون تغییر برگردان.`;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();

// ---------- population (tyv-a4-fa-v1 — قواعد R1..R6) ----------
const buildSegments = (book) => {
  const p = JSON.parse(readFileSync(`docs/qa/tyv-a2-parse-${book}-2026-12-02.json`, "utf8"));
  const l = JSON.parse(readFileSync(`docs/qa/tyv-a3-link-${book}-2026-12-03.json`, "utf8"));
  const um = new Map(p.units.map((u) => [u.unitId, u]));
  const linkedPairs = [...new Set(l.links.map((x) => x.unitId + "|" + x.exercise.printedId))];
  const segs = [];
  const push = (k, en, unit, ex, kind) => {
    if (en && norm(en)) segs.push({ k, en: norm(en), unit: unit, ex, kind });
  };
  let objects = 0, nI = 0, nQ = 0, nO = 0;
  for (const pair of linkedPairs) {
    const [uid, pid] = pair.split("|");
    const u = um.get(uid);
    if (!u) throw new Error(`fail-closed: unit ${uid} (pair ${pair}) not in A2 parse`);
    const twins = u.exercises.filter((e) => e.printedId === pid);
    if (!twins.length) throw new Error(`fail-closed: exercise ${uid}|${pid} not in A2 parse`);
    twins.forEach((ex, ti) => {
      objects++;
      const suf = twins.length > 1 ? "#" + ti : "";
      if (ex.instruction && norm(ex.instruction)) { push(`I|${uid}|${pid}${suf}`, ex.instruction, uid, pid, "instruction"); nI++; }
      const nCount = new Map();
      for (const it of ex.items) {
        const n = String(it.n);
        const occ = nCount.get(n) ?? 0; nCount.set(n, occ + 1);
        const nSuf = occ > 0 ? "#" + occ : "";
        if (it.text && norm(it.text)) { push(`Q|${uid}|${pid}${suf}|${n}${nSuf}`, it.text, uid, pid, "item"); nQ++; }
        if (Array.isArray(it.options)) it.options.forEach((o, oi) => { push(`O|${uid}|${pid}${suf}|${n}${nSuf}|${oi}`, o, uid, pid, "option"); nO++; });
      }
    });
  }
  return { segs, stats: { objects, instruction: nI, items: nQ, options: nO, segments: segs.length, chars: segs.reduce((a, s) => a + s.en.length, 0), linkedRows: l.links.length, keylessExcluded: (l.keylessExercises || []).length } };
};

const extractJson = (s) => {
  const t = String(s).replace(/```json|```/g, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  return JSON.parse(t.slice(a, b + 1));
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const translateBatch = async (zai, batch, attempt = 1) => {
  const payload = batch.map((s) => ({ k: s.k, text: s.en }));
  const user = `فهرست قطعه‌های زیر را به فارسی ترجمه کن. خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"k":"کلید","fa":"ترجمه"} — بدون شماره، بدون بک‌تیک، بدون هیچ متن دیگر. برای هر کلیدِ ورودی دقیقاً یک خط، به همان ترتیب.
قطعه‌ها:
${JSON.stringify(payload)}`;
  let raw = "";
  // rate-limit resilient API loop: 429/5xx → exponential backoff (20s·attempt), up to 6 tries
  for (let apiTry = 1; apiTry <= 6; apiTry++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      raw = completion.choices[0]?.message?.content ?? "";
      break;
    } catch (e) {
      const retryable = /429|5\d\d|timeout|ECONN/i.test(String(e.message));
      if (!retryable || apiTry === 6) throw e;
      await sleep(20000 * apiTry);
    }
  }
  // JSONL parse — line-by-line salvage: a truncated tail only loses its own line
  const map = new Map();
  for (const line of raw.split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try {
      const row = JSON.parse(t);
      if (row && typeof row.k === "string" && typeof row.fa === "string" && row.fa.trim()) map.set(row.k, norm(row.fa));
    } catch { /* skip malformed line */ }
  }
  const missing = batch.filter((s) => !map.has(s.k)).map((s) => s.k);
  if (missing.length && attempt < 3) {
    const retry = batch.filter((s) => missing.includes(s.k));
    const more = await translateBatch(zai, retry, attempt + 1);
    for (const [k, v] of more) map.set(k, v);
  }
  return map;
};

// ---------- run per book ----------
const books = process.argv.slice(2).filter((a) => BOOKS.includes(a));
if (!books.length) { console.error("usage: bun scripts/tyv-a4-translate.mjs biz elem pri upp"); process.exit(1); }

for (const book of books) {
  const OUT = `docs/qa/tyv-a4-fa-${book}-2026-12-03.json`;
  const { segs, stats } = buildSegments(book);
  let cache;
  try { cache = JSON.parse(readFileSync(OUT, "utf8")); } catch { cache = {}; }
  cache.book ??= "tyv-" + book;
  cache.contract ??= "tyv-a4-fa-v1";
  cache.phase ??= "A4-S53";
  cache.cls ??= "FA-NEW";
  cache.g3Decision ??= "docs/qa/tyv-a3-g3-gate-decision-2026-12-03.md";
  cache.ownerCommand ??= { trace: "1a23af03fc525545", vote: "موافقم (رأی جامع رأی‌نامهٔ ۶بندی G3 — عین پیام)", followUp: "گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]" };
  cache.population = stats;
  cache.scope = { translated: "instruction+item+option of keyed exercises (G3-①/⑥)", notTranslated: "key answers verbatim (A3-S51 layer — بدون ترجمهٔ واژه) · titles · boxes · keyless exercises (G3-② برچسب صادقانه)" };
  cache.segments ??= {};
  const pending = segs.filter((s) => !cache.segments[s.k]);
  console.log(`[${book}] A4-S53 population: ${segs.length} segments (${stats.objects} exercise objects) — pending: ${pending.length} — cached: ${segs.length - pending.length}`);
  if (!pending.length) {
    const missing = segs.filter((s) => !cache.segments[s.k]).length;
    cache.status = missing === 0 ? "A4-FA-NEW-complete" : "A4-FA-NEW-complete";
    cache.faNew = Object.keys(cache.segments).length;
    cache.faReviewed = 0;
    cache.meta = { generator: "scripts/tyv-a4-translate.mjs (A4-S53)", generatedAt: new Date().toISOString(), law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM)؛ FA-REVIEWED فقط با داوری انسانی مالک" };
    writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
    console.log(`[${book}] fa-cache complete — nothing to translate`);
    continue;
  }

  const zai = await ZAI.create();
  // char-budget batches — reliable JSONL output per call
  const batches = [];
  let cur = [], curLen = 0;
  for (const s of pending) {
    if (curLen + s.en.length > CHAR_BUDGET && cur.length) { batches.push(cur); cur = []; curLen = 0; }
    cur.push(s); curLen += s.en.length;
  }
  if (cur.length) batches.push(cur);
  console.log(`[${book}] batches: ${batches.length} (char-budget ${CHAR_BUDGET}, JSONL)`);
  let done = 0;
  const failedKeys = [];
  for (const batch of batches) {
    let ok = false;
    for (let round = 1; round <= 4 && !ok; round++) {
      try {
        const map = await translateBatch(zai, batch, 1);
        for (const s of batch) {
          const fa = map.get(s.k);
          if (fa) cache.segments[s.k] = { en: s.en, fa, unit: s.unit, ex: s.ex, kind: s.kind, cls: "FA-NEW" };
        }
        ok = batch.every((s) => cache.segments[s.k]);
      } catch (e) {
        console.error(`[${book}] batch ${done + 1} round ${round} failed: ${e.message}`);
        await sleep(60000 * round);
      }
    }
    if (!ok) failedKeys.push(...batch.filter((s) => !cache.segments[s.k]).map((s) => s.k));
    done++;
    writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
    console.log(`[${book}] progress ${done}/${batches.length} batches — translated ${Object.keys(cache.segments).length}/${segs.length} — failed ${failedKeys.length}`);
    if (!ok) await sleep(60000); // cooldown before the next batch after a failed one
    else await sleep(PACE_MS);
  }

  // final sweep: retry rounds for all failed keys, small batches of 5, backoff between rounds
  const failed = segs.filter((s) => failedKeys.includes(s.k) && !cache.segments[s.k]);
  for (let i = 0; i < failed.length; i += 5) {
    for (let round = 1; round <= 4; round++) {
      try {
        const map = await translateBatch(zai, failed.slice(i, i + 5), 1);
        for (const s of failed.slice(i, i + 5)) {
          const fa = map.get(s.k);
          if (fa) cache.segments[s.k] = { en: s.en, fa, unit: s.unit, ex: s.ex, kind: s.kind, cls: "FA-NEW" };
        }
        break;
      } catch (e) {
        console.error(`[${book}] sweep ${i} round ${round} failed: ${e.message}`);
        await sleep(60000 * round);
      }
    }
    await sleep(PACE_MS);
  }

  const missing = segs.filter((s) => !cache.segments[s.k]).map((s) => s.k);
  cache.faNew = Object.keys(cache.segments).filter((k) => segs.some((s) => s.k === k)).length;
  cache.faReviewed = 0;
  cache.meta = {
    generator: "scripts/tyv-a4-translate.mjs (A4-S53)",
    generatedAt: new Date().toISOString(),
    population: segs.length,
    translated: cache.faNew,
    missing: missing.length,
    missingKeys: missing.slice(0, 20),
    law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM)؛ FA-REVIEWED فقط با داوری انسانی مالک",
    populationNote: "instruction + item text + options of keyed exercises (رأی G3-①/⑥ — ۱,۱۶۵ شیء) — key answers verbatim (بدون ترجمهٔ واژه) · titles/boxes/keyless خارج دامنه — دوقلوهای دو-فید با هویت شیء (#idx) پوشش کامل",
  };
  cache.status = missing.length === 0 ? "A4-FA-NEW-complete" : `A4-FA-NEW-partial(${missing.length}-missing)`;
  writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
  console.log(`[${book}] A4-S53 done: ${cache.faNew}/${segs.length} segments FA-NEW — missing ${missing.length}`);
  if (missing.length) { console.log(`[${book}] missing keys:`, missing.slice(0, 30).join(", ")); process.exitCode = 2; }
}
