// rw1 — فاز A4 موج ۱ — ترجمهٔ فارسی FA-NEW (GLM pipeline — عین الگوی TYV A4-S53).
// منشور: docs/qa/rw1-a4-translation-plan-2026-12-11.md — مجوز: A3-rw1 CLOSED کامل +
// داوری کلی مالک trace 1a264ead5d395769 (docs/qa/rw1-a3-arbitration-decision-2026-12-11.md).
//
// قرارداد rw1-a4-fa-v1 — قواعد اعلان‌شدهٔ جمعیت (مکانیکی — صفر حدس):
//   R1: ورودی فقط src/data/reading-rw1/readings/rw1-r01..24.json (tracked A2) — صفر PDF/VLM.
//   R2: کلید قطعه = سطح-فیلد؛ لایهٔ ددوپ مکانیکی: EN یکسان ⇒ یک ترجمه، فن‌اوت به همهٔ مصداق‌ها.
//   R3: OUT fail-closed — VP/VE (رأی ① G2 تا G3-③) · glosses · عناوین (رأی ⑥ G3-TYV) ·
//       محتوای Summary (پیش‌فرض محافظه‌کارانه) · readingTime/tracks/wordCount/blankLines.
//   R4: مبدأ = نرمال‌سازی whitespace-فشرده — صفر تغییر دیگر.
//   R5: کلاس فقط FA-NEW — «پوشش ≠ صحت» — FA-REVIEWED صفر.
//   R6: resume-safe — کش پس از هر دسته؛ قطعهٔ موجود skip.
//   R7: دسته‌بندی بودجهٔ نویسه ۶۰۰۰ (JSONL) — قطعهٔ بزرگ هرگز میانه‌شکسته نمی‌شود.
//   R8: فقط backend SDK (z-ai-web-dev-sdk) — backoff نمای 429/5xx.
//   R9: صفر تغییر در src/ · کد محصول · API · Schema · db — خروجی فقط آرتیافت QA در docs/qa/.

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const OUT = "docs/qa/rw1-a4-fa-2026-12-11.json";
const CHAR_BUDGET = 6000;
const PACE_MS = 20000;

const SYSTEM = `تو مترجم حرفه‌ای محتوای آموزشی کتاب «Reading for the Real World 1» (Compass) هستی و متن‌های آموزشی (متن ریدینگ، پرسش‌ها، دستور بلوک‌ها) را به فارسی روانِ آموزشی ترجمه می‌کنی.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) جای‌خالی‌ها («____» یا نقاط پیوستهٔ «..........») را عیناً و به همان تعداد/الگو نگه دار.
۳) شماره‌ها، درصدها، ارقام، حروف گزینه (a/b/c/…) و علائم را حفظ کن؛ نام‌های خاص را با معادل رایج فارسی بنویس و اگر معادل رایج ندارد همان لاتین را نگه دار.
۴) فارسی طبیعی و روان بنویس؛ طول ترجمه هم‌ترازِ متن مبدأ باشد — هیچ چیزی اضافه یا کم نکن.
۵) اگر قطعه‌ای قابل ترجمهٔ معنادار نیست (کد حرفی/عددی خالص)، همان را بدون تغییر برگردان.`;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

// ---------- population (rw1-a4-fa-v1 — قواعد R1..R3) ----------
const buildSegments = () => {
  const segs = [];
  const push = (k, en, kind, r) => {
    if (en && norm(en)) segs.push({ k, en: norm(en), kind, r });
  };
  const stats = { fieldSegments: 0, chars: 0, byKind: {} };
  const bump = (kind, n) => { stats.byKind[kind] ??= { segments: 0, chars: 0 }; stats.byKind[kind].segments += n; };
  for (let i = 1; i <= 24; i++) {
    const id = `rw1-r${String(i).padStart(2, "0")}`;
    const r = JSON.parse(readFileSync(`src/data/reading-rw1/readings/${id}.json`, "utf8"));
    // fail-closed: صفر نشت OUT دامنه — مسیرهای ممنوع هرگز کلید نمی‌شوند
    const FORBIDDEN = /vocabularyPreview|vocabularyExtension|glosses|summary\.(choices|text|sentences|firstSentence|headers)|title|readingTime|wordCount|blankLines|track/;
    const guard = (k) => { if (FORBIDDEN.test(k)) throw new Error(`fail-closed: forbidden segment key ${k}`); };
    const add = (k, en, kind) => { guard(k); push(k, en, kind, id); };

    add(`${id}|passage`, r.passage.text, "passage");
    add(`${id}|supp`, r.supplementalReading.text, "supplemental");
    add(`${id}|instr.pre`, r.preReadingQuestions.instruction, "instruction");
    add(`${id}|instr.rcA`, r.readingComprehension.a?.instruction, "instruction");
    add(`${id}|instr.rcB`, r.readingComprehension.b?.instruction, "instruction");
    add(`${id}|instr.rcC`, r.readingComprehension.c?.instruction, "instruction");
    add(`${id}|instr.summ`, r.summary.instruction, "instruction");
    add(`${id}|instr.disc`, r.discussion.instruction, "instruction");
    r.preReadingQuestions.questions.forEach((q) => add(`${id}|preQ.${q.n}`, q.text, "preQ"));
    (r.readingComprehension.a?.items || []).forEach((q) => add(`${id}|rcA.${q.n}`, q.text, "rcA"));
    (r.readingComprehension.b?.items || []).forEach((q) => {
      add(`${id}|rcB.${q.n}.stem`, q.text, "rcB");
      (q.options || []).forEach((o) => add(`${id}|rcB.${q.n}.opt.${o.letter}`, o.text, "rcB"));
    });
    (r.readingComprehension.c?.items || []).forEach((q) => add(`${id}|rcC.${q.n}`, q.text, "rcC"));
    r.discussion.questions.forEach((q) => add(`${id}|disc.${q.n}`, q.text, "disc"));
  }
  // سرتیترهای بلوک — مجموعهٔ یکتا (یک‌بار ترجمه، فن‌اوت در A5)
  const HEADERS = ["Pre-Reading Questions", "Vocabulary Preview", "Reading Comprehension", "Part A", "Part B", "Part C", "Summary", "Vocabulary Extension", "Supplemental Reading", "Discussion"];
  HEADERS.forEach((h) => segs.push({ k: `hdr|${h}`, en: h, kind: "header", r: "*" }));

  // شمارسش دقیق fail-closed — عین اعداد سند منشور §۱
  const byKind = {};
  for (const s of segs) { byKind[s.kind] ??= { segments: 0, chars: 0 }; byKind[s.kind].segments++; byKind[s.kind].chars += s.en.length; }
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(byKind.passage?.segments, 24, "passage count");
  assertEq(byKind.supplemental?.segments, 24, "supplemental count");
  // واریانس مکانیکی ثبت‌شده: دستور Discussion در r02 در کتاب چاپی وجود ندارد (ص16 — هدر مستقیم به سؤال‌ها —
  // کپچر A1 page-016 + پارس A2 با instruction:"" — صفر نقص پارس) ⇒ ۱۴۳ نه ۱۴۴
  assertEq(byKind.instruction?.segments, 143, "instruction instances (6×24 − r02/disc absent in source)");
  assertEq(byKind.preQ?.segments, 72, "preQ count (3×24)");
  assertEq(byKind.rcA?.segments, 96, "rcA count (A3: 96 T/F)");
  assertEq(byKind.rcB?.segments, 360, "rcB stems+options (72+288)");
  assertEq(byKind.rcC?.segments, 48, "rcC count (2×24)");
  assertEq(byKind.disc?.segments, 48, "disc count (2×24)");
  assertEq(byKind.header?.segments, 10, "header set");

  // لایهٔ ددوپ مکانیکی — EN یکسان ⇒ یک ترجمه
  const groups = new Map();
  for (const s of segs) {
    const gk = h8(s.en);
    if (!groups.has(gk)) groups.set(gk, { gk, en: s.en, kind: s.kind, keys: [] });
    groups.get(gk).keys.push(s.k);
  }
  const uniq = [...groups.values()];
  return { segs, uniq, stats: { fieldSegments: segs.length, fieldChars: segs.reduce((a, s) => a + s.en.length, 0), uniqueStrings: uniq.length, uniqueChars: uniq.reduce((a, u) => a + u.en.length, 0), byKind } };
};

const extractJson = (s) => {
  const t = String(s).replace(/```json|```/g, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  return JSON.parse(t.slice(a, b + 1));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const translateBatch = async (zai, batch, attempt = 1) => {
  const payload = batch.map((u) => ({ k: u.gk, text: u.en }));
  const user = `فهرست قطعه‌های زیر را به فارسی ترجمه کن. خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"k":"کلید","fa":"ترجمه"} — بدون شماره، بدون بک‌تیک، بدون هیچ متن دیگر. برای هر کلیدِ ورودی دقیقاً یک خط، به همان ترتیب.
قطعه‌ها:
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
      const retryable = /429|5\d\d|timeout|ECONN/i.test(String(e.message));
      if (!retryable || apiTry === 6) throw e;
      await sleep(20000 * apiTry);
    }
  }
  const map = new Map();
  for (const line of raw.split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try {
      const row = JSON.parse(t);
      if (row && typeof row.k === "string" && typeof row.fa === "string" && row.fa.trim()) map.set(row.k, norm(row.fa));
    } catch { /* skip malformed line */ }
  }
  const missing = batch.filter((u) => !map.has(u.gk)).map((u) => u.gk);
  if (missing.length && attempt < 3) {
    const retry = batch.filter((u) => missing.includes(u.gk));
    const more = await translateBatch(zai, retry, attempt + 1);
    for (const [k, v] of more) map.set(k, v);
  }
  return map;
};

// ---------- run ----------
const cache = (() => { try { return JSON.parse(readFileSync(OUT, "utf8")); } catch { return {}; } })();
cache.book ??= "rw1";
cache.contract ??= "rw1-a4-fa-v1";
cache.phase ??= "A4-W1";
cache.cls ??= "FA-NEW";
cache.plan ??= "docs/qa/rw1-a4-translation-plan-2026-12-11.md";
cache.arbitration ??= "docs/qa/rw1-a3-arbitration-decision-2026-12-11.md";
cache.ownerCommand ??= { trace: "1a264ead5d395769", vote: "بهترین تصمیم رو بگیر و ادامه بده / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام پایداری ۱۰بندی]", arbitration: "تأیید کلی کلید مشتق در وضعیت ارائه‌شده (رأی کلی تفویضی — سند تصمیم A3)" };
cache.scope ??= {
  translated: "passages+supplemental+instructions(pre/rcA/rcB/rcC/summ/disc)+headers+preQ+rcA+rcB(stem+opt)+rcC+disc — «سرتیترها/دستورها/متن» دامنهٔ مصوب",
  notTranslated: "VP/VE به‌تمامی (رأی ① G2 تا G3-③) · glosses · عناوین · محتوای Summary (پیش‌فرض محافظه‌کارانه — فقط سرتیتر+دستور) · مکانیک‌ها (readingTime/tracks/wordCount)",
};
cache.segments ??= {};
cache.uniqueStrings ??= {};

const { segs, uniq, stats } = buildSegments();
cache.population = stats;
const pending = uniq.filter((u) => !cache.uniqueStrings[u.gk]);
console.log(`[rw1] A4-W1 population: ${stats.fieldSegments} field segments (${stats.uniqueStrings} unique / ${stats.uniqueChars} unique chars of ${stats.fieldChars} field chars) — pending: ${pending.length} — cached: ${uniq.length - pending.length}`);
console.log(`[rw1] byKind:`, JSON.stringify(stats.byKind));

if (pending.length) {
  const zai = await ZAI.create();
  const batches = [];
  let cur = [], curLen = 0;
  for (const u of [...pending].sort((a, b) => a.en.length - b.en.length)) {
    if (curLen + u.en.length > CHAR_BUDGET && cur.length) { batches.push(cur); cur = []; curLen = 0; }
    cur.push(u); curLen += u.en.length;
  }
  if (cur.length) batches.push(cur);
  console.log(`[rw1] batches: ${batches.length} (char-budget ${CHAR_BUDGET}, JSONL)`);

  let done = 0;
  const failedGks = [];
  for (const batch of batches) {
    let ok = false;
    for (let round = 1; round <= 4 && !ok; round++) {
      try {
        const map = await translateBatch(zai, batch, 1);
        for (const u of batch) {
          const fa = map.get(u.gk);
          if (fa) {
            cache.uniqueStrings[u.gk] = { en: u.en, fa, kind: u.kind, cls: "FA-NEW", fanout: u.keys.length };
            for (const k of u.keys) cache.segments[k] = { en: u.en, fa, kind: u.kind, cls: "FA-NEW" };
          }
        }
        ok = batch.every((u) => cache.uniqueStrings[u.gk]);
      } catch (e) {
        console.error(`[rw1] batch ${done + 1} round ${round} failed: ${e.message}`);
        await sleep(60000 * round);
      }
    }
    if (!ok) failedGks.push(...batch.filter((u) => !cache.uniqueStrings[u.gk]).map((u) => u.gk));
    done++;
    writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
    console.log(`[rw1] progress ${done}/${batches.length} batches — unique ${Object.keys(cache.uniqueStrings).length}/${uniq.length} — failed ${failedGks.length}`);
    await sleep(ok ? PACE_MS : 60000);
  }

  // sweep نهایی — دسته‌های کوچک ۵تایی برای مردودهای باقی‌مانده
  const failed = uniq.filter((u) => failedGks.includes(u.gk) && !cache.uniqueStrings[u.gk]);
  for (let i = 0; i < failed.length; i += 5) {
    for (let round = 1; round <= 4; round++) {
      try {
        const map = await translateBatch(zai, failed.slice(i, i + 5), 1);
        for (const u of failed.slice(i, i + 5)) {
          const fa = map.get(u.gk);
          if (fa) {
            cache.uniqueStrings[u.gk] = { en: u.en, fa, kind: u.kind, cls: "FA-NEW", fanout: u.keys.length };
            for (const k of u.keys) cache.segments[k] = { en: u.en, fa, kind: u.kind, cls: "FA-NEW" };
          }
        }
        break;
      } catch (e) {
        console.error(`[rw1] sweep ${i} round ${round} failed: ${e.message}`);
        await sleep(60000 * round);
      }
    }
    await sleep(PACE_MS);
  }
}

const missing = uniq.filter((u) => !cache.uniqueStrings[u.gk]).map((u) => u.gk);
cache.faNew = Object.keys(cache.uniqueStrings).length;
cache.faReviewed = 0;
cache.meta = {
  generator: "scripts/rw1-a4-translate.mjs (A4-W1)",
  generatedAt: new Date().toISOString(),
  population: { fieldSegments: stats.fieldSegments, uniqueStrings: stats.uniqueStrings },
  translated: cache.faNew,
  missing: missing.length,
  missingKeys: missing.slice(0, 20),
  law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM)؛ FA-REVIEWED فقط با داوری انسانی مالک — تا رأی G4 و A5 هیچ سیم‌کشی/seed انجام نمی‌شود",
};
cache.status = missing.length === 0 ? "A4-FA-NEW-complete" : `A4-FA-NEW-partial(${missing.length}-missing)`;
writeFileSync(OUT, JSON.stringify(cache, null, 2) + "\n");
console.log(`[rw1] A4-W1 done: ${cache.faNew}/${stats.uniqueStrings} unique FA-NEW (${Object.keys(cache.segments).length}/${stats.fieldSegments} field segments) — missing ${missing.length}`);
if (missing.length) { console.log(`[rw1] missing:`, missing.slice(0, 30).join(", ")); process.exitCode = 2; }
