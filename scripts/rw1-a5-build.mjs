/**
 * rw1-a5-build.mjs — مولد بازتولیدپذیر سیم‌کشی A5-rw1 (ورود کتاب بیستم به قفسه)
 *
 * مجوز: رأی مالک «پذیرش — موافقم — ادامه بده» trace 1a265b0b6d13d02d
 *       (سند تصمیم docs/qa/rw1-a5-decision-2026-12-11.md — A5-rw1 باز شد)
 *
 * ورودی‌ها (فقط tracked — صفر منبع دیگر):
 *   1. src/data/reading-rw1/readings/rw1-r01..24.json  — لایهٔ A2 verbatim (دست‌نخورده — فقط خواندن)
 *   2. docs/qa/rw1-a4-fa-2026-12-11.json               — کش ترجمهٔ FA-NEW پسا-W2 (825 سگمنت فیلد-سطح)
 *   3. docs/qa/rw1-a3-derived-key-2026-12-10.json      — کلید مشتق ۱۶۸ آیتمی (A3 — تأیید کلی مالک)
 *
 * خروجی‌ها:
 *   1. src/data/reading-rw1/wired/rw1-r01..24.json — یونیت A2 verbatim + لایهٔ fa (قرارداد rw1-a5-wired-v1)
 *   2. src/data/reading-rw1/quiz-seed.ts           — ادغام سؤال+کلید ۱۶۸ آیتمی (A=۹۶ T/F · B=۷۲ MCQ — بخش C هرگز)
 *
 * fail-closed: هر مغایرت پوشش/بایت EN/کلید = خروج با خطا و صفر نوشتن ناقص.
 * دامنهٔ OUT verbatim بازتولید می‌شود: VP/VE (محتوا+دستور) · glosses · عناوین · محتوای Summary —
 * در لایهٔ fa ساختاری حضور ندارند (assert) — عین قرارداد A4 (رأی ① G2 · رأی ⑥ G3-TYV).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const READINGS_DIR = path.join(ROOT, "src/data/reading-rw1/readings");
const WIRED_DIR = path.join(ROOT, "src/data/reading-rw1/wired");
const FA_CACHE = path.join(ROOT, "docs/qa/rw1-a4-fa-2026-12-11.json");
const KEY_JSON = path.join(ROOT, "docs/qa/rw1-a3-derived-key-2026-12-10.json");

const faCache = JSON.parse(fs.readFileSync(FA_CACHE, "utf8"));
const keyDoc = JSON.parse(fs.readFileSync(KEY_JSON, "utf8"));
const SEG = faCache.segments;

// ─── کمکی‌ها ────────────────────────────────────────────────────────────────
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
const assert = (cond, msg) => {
  if (!cond) {
    console.error("✗ FAIL-CLOSED:", msg);
    process.exit(1);
  }
};
const pad2 = (n) => String(n).padStart(2, "0");

// نگاشت سرتیترهای بلوک (۱۰ سرتیتر یکتا — کلیدهای سراسری hdr|)
const HEADER_MAP = {
  "Pre-Reading Questions": "preQ",
  "Vocabulary Preview": "vp",
  "Reading Comprehension": "rc",
  "Part A": "partA",
  "Part B": "partB",
  "Part C": "partC",
  Summary: "summary",
  "Vocabulary Extension": "ve",
  "Supplemental Reading": "supp",
  Discussion: "disc",
};

const HEADERS_FA = {};
for (const [en, key] of Object.entries(HEADER_MAP)) {
  const seg = SEG[`hdr|${en}`];
  assert(seg && seg.kind === "header" && seg.en === en, `header segment hdr|${en}`);
  seg.__consumed = true;
  HEADERS_FA[key] = seg.fa;
}
assert(Object.keys(HEADERS_FA).length === 10, "10 block headers");

// ─── فن‌اوت fa برای یک یونیت ────────────────────────────────────────────────
function buildFaLayer(unit, id) {
  const get = (suffix) => {
    const key = `${id}|${suffix}`;
    const seg = SEG[key];
    assert(seg, `segment missing: ${key}`);
    seg.__consumed = true;
    return seg;
  };
  const eq = (seg, en, what) =>
    assert(seg.en === en, `EN byte drift at ${id} ${what}`);

  const fa = { headers: HEADERS_FA, instr: {}, preQ: {}, rcA: {}, rcB: {}, rcC: {}, disc: {} };

  // passage + supp
  const passage = get("passage");
  eq(passage, unit.passage.text, "passage");
  fa.passage = passage.fa;
  const supp = get("supp");
  eq(supp, unit.supplementalReading.text, "supp");
  fa.supp = supp.fa;

  // دستورهای بلوک‌های مجاز (VP/VE هرگز)
  const instrMap = { pre: unit.preReadingQuestions.instruction, rcA: unit.readingComprehension.a?.instruction, rcB: unit.readingComprehension.b?.instruction, rcC: unit.readingComprehension.c?.instruction, summ: unit.summary.instruction, disc: unit.discussion.instruction || null };
  for (const [k, en] of Object.entries(instrMap)) {
    if (!en) {
      assert(!SEG[`${id}|instr.${k}`], `unexpected instr.${k} for ${id}`);
      continue;
    }
    const seg = get(`instr.${k}`);
    eq(seg, en, `instr.${k}`);
    fa.instr[k] = seg.fa;
  }

  // preQ
  for (const q of unit.preReadingQuestions.questions) {
    const seg = get(`preQ.${q.n}`);
    eq(seg, q.text, `preQ.${q.n}`);
    fa.preQ[q.n] = seg.fa;
  }
  // rcA
  for (const q of unit.readingComprehension.a?.items ?? []) {
    const seg = get(`rcA.${q.n}`);
    eq(seg, q.text, `rcA.${q.n}`);
    fa.rcA[q.n] = seg.fa;
  }
  // rcB (stem + options)
  for (const q of unit.readingComprehension.b?.items ?? []) {
    const stem = get(`rcB.${q.n}.stem`);
    eq(stem, q.text, `rcB.${q.n}.stem`);
    const opts = {};
    for (const o of q.options) {
      const s = get(`rcB.${q.n}.opt.${o.letter}`);
      eq(s, o.text, `rcB.${q.n}.opt.${o.letter}`);
      opts[o.letter] = s.fa;
    }
    fa.rcB[q.n] = { stem: stem.fa, opts };
  }
  // rcC + disc
  for (const q of unit.readingComprehension.c?.items ?? []) {
    const seg = get(`rcC.${q.n}`);
    eq(seg, q.text, `rcC.${q.n}`);
    fa.rcC[q.n] = seg.fa;
  }
  for (const q of unit.discussion.questions) {
    const seg = get(`disc.${q.n}`);
    eq(seg, q.text, `disc.${q.n}`);
    fa.disc[q.n] = seg.fa;
  }
  return fa;
}

// ─── ساخت quiz-seed (ادغام A2 + کلید مشتق A3) ───────────────────────────────
function explanationFor(item) {
  const lines = item.lines.length ? `خطوط ${faNum(item.lines[0])}–${faNum(item.lines[item.lines.length - 1])}` : `خط ${faNum(item.lines[0] ?? 0)}`;
  const base = `کلید مشتق مجری (اطمینان: ${item.confidence === "high" ? "بالا" : "متوسط"}) — ارجاع passage ${lines}: «${item.quote}» · تأیید کلی مالک ۲۰۲۶-۱۲-۱۱ · اصلاح موردی باز`;
  return item.uncertainty ? `${base} · یادداشت اطمینان: ${item.uncertainty}` : base;
}

function buildQuizSeed() {
  const keyByReading = new Map();
  for (const it of keyDoc.items) {
    const k = `${it.reading}|${it.section}|${it.n}`;
    assert(!keyByReading.has(k), `duplicate key item ${k}`);
    keyByReading.set(k, it);
  }
  assert(keyDoc.items.length === 168, `derived key items = 168 (got ${keyDoc.items.length})`);

  const seed = [];
  const MCQ_INDEX = { a: 0, b: 1, c: 2, d: 3 };
  const used = new Set();

  for (let i = 1; i <= 24; i++) {
    const id = `rw1-r${pad2(i)}`;
    const unit = JSON.parse(fs.readFileSync(path.join(READINGS_DIR, `${id}.json`), "utf8"));
    const readingNo = i; // اندیس ریدینگ ۱..۲۴ (فقط در scope — قابلِ ردیابی)
    const lessonNo = unit.unit; // lesson = یونیت ۱..۱۲ — هم‌تراز chapterId/lessonFilter نمای فصل
    const rc = unit.readingComprehension;

    for (const q of rc.a?.items ?? []) {
      const key = keyByReading.get(`${unit.id.replace("rw1-", "")}|A|${q.n}`);
      assert(key, `no A key for ${unit.id} n${q.n}`);
      used.add(`${unit.id.replace("rw1-", "")}|A|${q.n}`);
      assert(key.answer === "T" || key.answer === "F", `A answer ${unit.id} n${q.n}`);
      seed.push({
        category: "reading",
        lesson: lessonNo,
        scope: `ریدینگ ${faNum(readingNo)} — درک مطلب بخش A (درست/نادرست)`,
        text: q.text,
        options: ["True", "False"],
        answer: key.answer === "T" ? 0 : 1,
        level: "استاندارد",
        explanation: explanationFor(key),
      });
    }
    for (const q of rc.b?.items ?? []) {
      const key = keyByReading.get(`${unit.id.replace("rw1-", "")}|B|${q.n}`);
      assert(key, `no B key for ${unit.id} n${q.n}`);
      used.add(`${unit.id.replace("rw1-", "")}|B|${q.n}`);
      assert(MCQ_INDEX[key.answer] !== undefined, `B answer letter ${unit.id} n${q.n}`);
      const options = q.options.map((o) => o.text);
      assert(new Set(options).size === options.length, `duplicate options ${unit.id} B${q.n}`);
      seed.push({
        category: "reading",
        lesson: lessonNo,
        scope: `ریدینگ ${faNum(readingNo)} — درک مطلب بخش B (چهارگزینه‌ای)`,
        text: q.text,
        options,
        answer: MCQ_INDEX[key.answer],
        level: "استاندارد",
        explanation: explanationFor(key),
      });
    }
  }
  assert(used.size === 168, `all 168 key items consumed (got ${used.size})`);
  const aCount = seed.filter((q) => q.options.length === 2).length;
  const bCount = seed.filter((q) => q.options.length === 4).length;
  assert(aCount === 96 && bCount === 72, `A=96/B=72 (got ${aCount}/${bCount})`);
  assert(seed.every((q) => q.answer >= 0 && q.answer < q.options.length), "answer index in range");
  return seed;
}

// ─── اجرا ───────────────────────────────────────────────────────────────────
fs.mkdirSync(WIRED_DIR, { recursive: true });
const quizSeed = buildQuizSeed();

let wiredCount = 0;
for (let i = 1; i <= 24; i++) {
  const id = `rw1-r${pad2(i)}`;
  const unit = JSON.parse(fs.readFileSync(path.join(READINGS_DIR, `${id}.json`), "utf8"));
  assert(unit.id === id, `unit id mismatch ${id}`);
  const fa = buildFaLayer(unit, id);
  const wired = { ...unit, fa };
  // assert دامنهٔ OUT: لایهٔ fa فقط کلیدهای مجاز دارد
  const faKeys = Object.keys(fa);
  assert(
    JSON.stringify(faKeys.sort()) === JSON.stringify(["disc", "headers", "instr", "passage", "preQ", "rcA", "rcB", "rcC", "supp"]),
    `fa layer keys for ${id}: ${faKeys}`,
  );
  // assert بازتولید EN verbatim (عمق کامل — بایت‌به‌بایت در برابر مبدأ A2)
  const { fa: _drop, ...enOnly } = wired;
  assert(JSON.stringify(enOnly) === JSON.stringify(unit), `EN verbatim drift ${id}`);
  fs.writeFileSync(path.join(WIRED_DIR, `${id}.json`), JSON.stringify(wired, null, 2) + "\n", "utf8");
  wiredCount++;
}

// همهٔ 825 سگمنت مصرف شدند؟ (بعد از نوشتن — حکم پوشش)
const unconsumed = Object.entries(SEG).filter(([, v]) => !v.__consumed);
assert(unconsumed.length === 0, `unconsumed segments: ${unconsumed.map(([k]) => k).join(", ").slice(0, 400)}`);

// ─── خروجی quiz-seed.ts ─────────────────────────────────────────────────────
const quizTs = `/**
 * بانک سؤال rw1 — ادغام مکانیکی A2 (src/data/reading-rw1/readings — verbatim) + کلید مشتق A3
 * (docs/qa/rw1-a3-derived-key-2026-12-10.json — رأی گزینهٔ ۲ trace 1a2623ad02c59de5 + داوری کلی مالک trace 1a264ead5d395769)
 * تولیدشده توسط scripts/rw1-a5-build.mjs (گام A5-rw1 — مجوز رأی مالک trace 1a265b0b6d13d02d) — ویرایش دستی ممنوع.
 * برچسب صداقت: کلیدها «مشتق مجری — تأیید کلی مالک»اند نه کلید چاپی (کلید چاپی در کتاب موجود نیست) — پروتکل اصلاح موردی همیشه باز.
 * بخش C (۴۸ پرسش باز) عمداً غایب است — هرگز نمره‌دهی قطعی نمی‌شود (قرارداد A3).
 * دستهٔ «reading» = درک مطلب (برچسب صادقانه — گرامر/واژگان نیست).
 */
import type { QuizQuestionSeed } from "../types";

export const QUIZ_SEED: QuizQuestionSeed[] = ${JSON.stringify(quizSeed, null, 2)};

export const QUESTION_COUNTS: Record<string, number> = {
  reading: QUIZ_SEED.filter((q) => q.category === "reading").length,
};
`;
fs.writeFileSync(path.join(ROOT, "src/data/reading-rw1/quiz-seed.ts"), quizTs, "utf8");

console.log(JSON.stringify({
  ok: true,
  wiredUnits: wiredCount,
  segmentsConsumed: Object.keys(SEG).length,
  quizSeed: { total: quizSeed.length, a: quizSeed.filter((q) => q.options.length === 2).length, b: quizSeed.filter((q) => q.options.length === 4).length },
  contract: "rw1-a5-wired-v1",
}, null, 2));
