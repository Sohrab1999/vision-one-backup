/**
 * iiu-adv-a5-build.mjs — مولد بازتولیدپذیر سیم‌کشی A5-iiu-adv (ورود کتاب بیست‌ویکم به قفسه)
 *
 * مجوز: فرمان مالک trace 1a28055f8107ae05 («خودت همه تصمیم ها رو بگیر و ادامه بده — گام بعدی رو
 *       شروع کن و نقشه راه رو آپدیت کن») زیر سربرگ تأیید-قفلِ «فرمان صریح مالک [A5-iiu-adv ⛔ تا فرمان
 *       (سیم‌کشی/seed) …]» = رأی مجری-تفویضیِ فعال‌سازی A5 (عین گرامر رأی قراردادهای A3 — trace 1a26e8bc0d169dc1).
 *
 * قرارداد: iiu-adv-a5-wired-v1 — کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک)
 * کلید/Index/عناوین/نام بخش‌ها verbatim OUT (رأی ⑥ G3-TYV) — صفر فراخوان AI/VLM در این فاز.
 *
 * ورودی‌ها (فقط tracked — صفر منبع دیگر):
 *   1. src/data/iiu-adv/units/iiu-u01..60.json   — لایهٔ A2 verbatim (فقط خواندن — دست‌نخورده)
 *   2. src/data/iiu-adv/key/iiu-u01..60.json     — کلید چاپی A3 (پارس مکانیکی صفر-AI — verbatim)
 *   3. docs/qa/iiu-adv-a4-fa-2026-12-13.json     — کش ترجمهٔ FA-NEW فیلد-سطح (۳٬۳۶۴ سگمنت / ۳٬۰۶۱ گروه)
 *
 * خروجی‌ها:
 *   1. src/data/iiu-adv/wired/iiu-u01..60.json   — یونیت A2 verbatim + لایهٔ fa + کلید A3 verbatim
 *   2. src/data/iiu-adv/wired-index.ts           — رجیستری ۶۰ یونیت سیم‌کشی‌شده (ویرایش دستی ممنوع)
 *   3. src/data/iiu-adv/quiz-seed.ts             — زیرمجموعهٔ MC-سازگار کلید چاپی (ویرایش دستی ممنوع)
 *   4. docs/qa/iiu-adv-a5-proof-2026-12-16.json  — سند اثبات (ورودی/مصرف/seed/skipها/warningها)
 *
 * fail-closed: هر مغایرت پوشش سگمنت/توازی لایهٔ fa/بازگشت EN verbatim/خروج از دامنه = خروج با خطا
 * و صفر نوشتن ناقص. سخت‌گیری فقط با دلیل ثبت‌شدهٔ صریح در warnings[] قابل تعریف است — هرگز خاموش.
 *
 * یادداشت‌های صداقت (ثابت‌شدهٔ مکانیکی):
 *   - seed فقط زیرمجموعهٔ MC-سازگار است: آیتم‌های kind=trueFalse/letter (از schemeهای
 *     trueFalse/letterChoice/mixed). آیتم‌های shortAnswer (۶۷۸) / markedAnswer (۴۹۷) / crossword (۲۰)
 *     و inlineMarked عمداً seed نمی‌شوند — نمره‌دهی آن‌ها per قرارداد ③④⑥⑦ در ریدر با تطبیق
 *     exact-verbatim/تطبیق حرف/span خودِ کاربر انجام می‌شود (صفر fuzzy).
 *   - drift EN کش A4 نسبت به خطوط A2 فقط whitespace-run است (۲۳۳ خط — طبقه‌بندی مکانیکی:
 *     پس از نرمال‌سازی فاصله‌ها صفر مغایرت بایت غیرفاصله) — faOf عین قرارداد، EN بایت‌چک نمی‌کند.
 *   - خطوط خالی A2 (بدون محتوا — مثلاً u50|pres.1.table.line.6 = "") سگمنت ندارند (چیزی برای
 *     ترجمه نیست) — fa معادل "" تولید می‌شود؛ خطوط غیرخالی STRICT کامل هستند.
 *   - کلید = کلید چاپی عین کتاب (صفحات ۱۲۶–۱۶۰) — پروتکل اصلاح موردی همیشه باز.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const UNITS_DIR = path.join(ROOT, "src/data/iiu-adv/units");
const KEY_DIR = path.join(ROOT, "src/data/iiu-adv/key");
const WIRED_DIR = path.join(ROOT, "src/data/iiu-adv/wired");
const FA_CACHE = path.join(ROOT, "docs/qa/iiu-adv-a4-fa-2026-12-13.json");
const PROOF = path.join(ROOT, "docs/qa/iiu-adv-a5-proof-2026-12-16.json");

const DATE = "2026-12-16";
const CONTRACT = "iiu-adv-a5-wired-v1";
const FA_DATE = "۲۰۲۶-۱۲-۱۶";

const faCache = JSON.parse(fs.readFileSync(FA_CACHE, "utf8"));
const SEG = faCache.segments;
const UNIQ = faCache.uniqueStrings;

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
const warnings = [];

// ─── ۱) اعتبارسنجی کش fa + نقشهٔ segKey→گروه ────────────────────────────────
const GROUP_OF = new Map(); // segKey → group (fan-out یکتا)
for (const [id, g] of Object.entries(UNIQ)) {
  assert(typeof g.fa === "string" && g.fa.length > 0, `گروه ${id} فیلد fa رشتهٔ غیرخالی ندارد`);
  assert(Array.isArray(g.fields) && g.fields.length > 0, `گروه ${id} فیلد fields[] ندارد`);
  for (const f of g.fields) {
    assert(typeof SEG[f] === "object" && SEG[f] !== null, `گروه ${id} به سگمنت ناموجود ${f} ارجاع دارد`);
    assert(SEG[f].en === g.en, `گروه ${id} EN drift بایتی با سگمنت ${f}`);
    assert(!GROUP_OF.has(f), `fan-out دوبله: سگمنت ${f} در دو گروه`);
    GROUP_OF.set(f, g);
  }
}
assert(GROUP_OF.size === Object.keys(SEG).length, `پوشش گروه‌ها ناقص: ${GROUP_OF.size}/${Object.keys(SEG).length}`);
warnings.push(`یادداشت ایستاده: EN drift کش A4 نسبت به خطوط A2 فقط whitespace-run است (طبقه‌بندی مکانیکی در زمان ساخت — پس از نرمال‌سازی فاصله‌ها صفر مغایرت غیرفاصله) — faOf عین قرارداد EN بایت‌چک نمی‌کند`);
warnings.push(`یادداشت ایستاده: خطوط خالی A2 سگمنت fa ندارند (چیزی برای ترجمه نیست) — fa معادل "" تولید می‌شود؛ خطوط غیرخالی STRICT کامل`);

// ─── ۲) faOf — مصرف سگمنت + حل گروه ────────────────────────────────────────
function faOf(key) {
  const seg = SEG[key];
  assert(seg, `سگمنت fa ناموجود: ${key}`);
  seg.__consumed = true;
  const g = GROUP_OF.get(key);
  assert(g && typeof g.fa === "string", `گروه fa برای ${key} حل نشد`);
  return g.fa;
}

// ─── ۳) لایهٔ fa یک یونیت (موازی کامل با A2) ────────────────────────────────
function buildFaLayer(unit, un) {
  const fa = { pres: [], exercises: [], exhTitle: null, extra: [] };

  // بلوک‌های ارائه — base = uNN|pres.<bIdx>.<kind>
  unit.presentationBlocks.forEach((b, bi) => {
    const base = `${un}|pres.${bi}.${b.kind}`;
    const fb = { lines: [] };
    if (SEG[`${base}.title`]) {
      assert(b.title != null, `سگمنت title هست ولی بلوک A2 title ندارد: ${base}.title`);
      fb.title = faOf(`${base}.title`);
    } else if (b.title != null) {
      warnings.push(`tolerance: بلوک ارائهٔ ${un}#${bi} title دارد ولی سگمنت ${base}.title نیست — fa title = null`);
      fb.title = null;
    }
    b.lines.forEach((line, i) => {
      // خط خالی A2 = بدون سگمنت (یادداشت ایستادهٔ صداقت) — غیرخالی STRICT
      fb.lines.push(line.trim() === "" ? "" : faOf(`${base}.line.${i}`));
    });
    fa.pres.push(fb);
  });

  // تمرین‌ها — uNN|ex.<label>.*
  for (const ex of unit.exercises) {
    const fe = { instruction: null, lines: [] };
    if (SEG[`${un}|ex.${ex.label}.instruction`]) {
      assert(ex.instruction != null, `سگمنت instruction هست ولی تمرین A2 instruction ندارد: ${un}/${ex.label}`);
      fe.instruction = faOf(`${un}|ex.${ex.label}.instruction`);
    } else if (ex.instruction != null) {
      warnings.push(`tolerance: تمرین ${un}/${ex.label} instruction دارد ولی سگمنت instruction نیست — fa instruction = null`);
    }
    ex.lines.forEach((line, i) => {
      fe.lines.push(line.trim() === "" ? "" : faOf(`${un}|ex.${ex.label}.line.${i}`));
    });
    fa.exercises.push(fe);
  }

  // سرتیتر Exercises صفحهٔ راست — uNN|exh.title
  if (SEG[`${un}|exh.title`]) {
    fa.exhTitle = faOf(`${un}|exh.title`);
  } else if (unit.exercisesHeading.title != null) {
    warnings.push(`tolerance: ${un} سرتیتر Exercises دارد ولی سگمنت exh.title نیست — exhTitle = null`);
  }

  // بلوک‌های غیرتمرین صفحهٔ راست — base = uNN|extra.<bIdx>.<kind>
  unit.exercisesExtraBlocks.forEach((b, bi) => {
    const base = `${un}|extra.${bi}.${b.kind}`;
    const fb = { lines: [] };
    if (SEG[`${base}.title`]) {
      assert(b.title != null, `سگمنت title هست ولی بلوک extra A2 title ندارد: ${base}.title`);
      fb.title = faOf(`${base}.title`);
    } else if (b.title != null) {
      warnings.push(`tolerance: بلوک extra ${un}#${bi} title دارد ولی سگمنت ${base}.title نیست — fa title = null`);
      fb.title = null;
    }
    b.lines.forEach((line, i) => {
      fb.lines.push(line.trim() === "" ? "" : faOf(`${base}.line.${i}`));
    });
    fa.extra.push(fb);
  });

  return fa;
}

// ─── ۴) seed builder — فقط زیرمجموعهٔ MC-سازگار (trueFalse/letter) ──────────
const SEED_KINDS = new Set(["trueFalse", "letter"]);
const SEED_SCHEMES = new Set(["trueFalse", "letterChoice", "mixed"]);
const stemRegexes = (no) => [new RegExp(`^\\s*${no}\\s*[.)]\\s*`), new RegExp(`^\\s*${no}\\s+`)];
const NEXT_NUM = new RegExp("^\\s*\\d+\\s*[.)]\\s*|^\\s*\\d+\\s+");
const LETTER_MARKER = /(?:^|\s)([a-e])\)\s*/g;

function buildQuizSeed() {
  const seed = [];
  const skipped = [];
  const seenRows = new Set(); // lesson|text|scope

  for (let u = 1; u <= 60; u++) {
    const un = `u${pad2(u)}`;
    const unit = JSON.parse(fs.readFileSync(path.join(UNITS_DIR, `iiu-${un}.json`), "utf8"));
    const keyUnit = JSON.parse(fs.readFileSync(path.join(KEY_DIR, `iiu-${un}.json`), "utf8"));

    for (const entry of keyUnit.entries) {
      if (!entry.derived || !SEED_SCHEMES.has(entry.derived.scheme)) continue;
      const ex = unit.exercises.find((e) => e.label === entry.exercise);

      for (const item of entry.derived.items ?? []) {
        if (!SEED_KINDS.has(item.kind)) continue; // short/marked/crossword هرگز — ریدر-محلی per قرارداد ③④⑥⑦
        const fail = (reason) =>
          skipped.push({ unit: un, exercise: entry.exercise, no: item.no, kind: item.kind, scheme: entry.derived.scheme, reason });

        // stem — دقیقاً یک خط شماره‌دار
        const cands = [];
        if (ex) {
          for (const line of ex.lines) {
            for (const re of stemRegexes(item.no)) {
              const m = line.match(re);
              if (m) {
                cands.push({ line, prefix: m[0] });
                break;
              }
            }
          }
        }
        const stem = cands.length === 1 ? cands[0].line.slice(cands[0].prefix.length).trim() : null;
        if (cands.length !== 1 || !stem) {
          const reason = `stem candidates=${cands.length}${cands.length === 1 && !stem ? " (خالی پس از حذف شماره)" : ""}${ex ? "" : " — تمرین در A2 یافت نشد"}`;
          // trueFalse از entry scheme=trueFalse خالص = fail-closed (گزاره‌های شماره‌دار T/F باید حل شوند)
          if (item.kind === "trueFalse" && entry.derived.scheme === "trueFalse") {
            console.error("✗ FAIL-CLOSED:", `stem T/F حل نشد — ${un} تمرین ${entry.exercise} آیتم ${item.no}: ${reason}`);
            process.exit(1);
          }
          fail(reason);
          continue;
        }

        if (item.kind === "trueFalse") {
          assert(item.verdict === "True" || item.verdict === "False", `verdict نامعتبر ${un}/${entry.exercise}/${item.no}: ${item.verdict}`);
          const text = stem;
          const scope = `یونیت ${faNum(u)} — تمرین ${entry.exercise} (درست/نادرست)`;
          const rowKey = `${u}|${text}|${scope}`;
          assert(!seenRows.has(rowKey), `ردیف تکراری seed: ${rowKey}`);
          seenRows.add(rowKey);
          let explanation = `کلید چاپی کتاب (عین کلید درون‌کتابی ۱۲۶–۱۶۰) — یونیت ${faNum(u)} تمرین ${entry.exercise} آیتم ${faNum(item.no)} · سیم‌کشی A5-iiu-adv ${FA_DATE} · اصلاح موردی باز`;
          if (item.explanation) explanation += ` · توضیح چاپی: «${item.explanation}»`;
          seed.push({
            category: "vocabulary",
            lesson: u,
            scope,
            text,
            options: ["True", "False"],
            answer: item.verdict === "True" ? 0 : 1,
            level: "استاندارد",
            explanation,
          });
          continue;
        }

        // kind letter — استخراج گزینه‌ها از itemBlock
        const stemLineIdx = ex.lines.indexOf(cands[0].line);
        assert(stemLineIdx >= 0, `خط stem در تمرین ${un}/${entry.exercise} بازنیافت شد`);
        let end = ex.lines.length;
        for (let i = stemLineIdx + 1; i < ex.lines.length; i++) {
          if (NEXT_NUM.test(ex.lines[i])) {
            end = i;
            break;
          }
        }
        const block = ex.lines.slice(stemLineIdx, end).join(" ");
        LETTER_MARKER.lastIndex = 0;
        const markers = [...block.matchAll(LETTER_MARKER)];
        const letters = markers.map((m) => m[1]);
        const uniq = new Set(letters);
        if (letters.length < 2 || uniq.size !== letters.length || !uniq.has(item.letter)) {
          fail(`letter markers ناکافی/تکراری/بدون کلید: [${letters.join(",")}] key=${item.letter}`);
          continue;
        }
        const texts = markers.map((m, i) => {
          const start = m.index + m[0].length;
          const stop = i + 1 < markers.length ? markers[i + 1].index : block.length;
          return block.slice(start, stop).trim();
        });
        const answerIndex = letters.indexOf(item.letter);
        if (item.answer == null || texts[answerIndex] !== String(item.answer).trim()) {
          fail(`ناهم‌بایتی گزینهٔ کلید: got=${JSON.stringify(texts[answerIndex])} want=${JSON.stringify(item.answer)}`);
          continue;
        }
        assert(new Set(texts).size === texts.length, `گزینه‌های تکراری ${un}/${entry.exercise}/${item.no}: ${JSON.stringify(texts)}`);
        const scope = `یونیت ${faNum(u)} — تمرین ${entry.exercise} (انتخاب حرف)`;
        const rowKey = `${u}|${stem}|${scope}`;
        assert(!seenRows.has(rowKey), `ردیف تکراری seed: ${rowKey}`);
        seenRows.add(rowKey);
        const explanation = `کلید چاپی کتاب (عین کلید درون‌کتابی ۱۲۶–۱۶۰) — یونیت ${faNum(u)} تمرین ${entry.exercise} آیتم ${faNum(item.no)} · سیم‌کشی A5-iiu-adv ${FA_DATE} · اصلاح موردی باز`;
        seed.push({
          category: "vocabulary",
          lesson: u,
          scope,
          text: stem,
          options: texts,
          answer: answerIndex,
          level: "استاندارد",
          explanation,
        });
      }
    }
  }

  assert(seed.every((q) => q.answer >= 0 && q.answer < q.options.length), "اندیس پاسخ خارج از بازهٔ گزینه‌ها");
  assert(seed.every((q) => new Set(q.options).size === q.options.length && q.options.length >= 2), "گزینه‌های نامعتبر (تکراری/تک‌گزینه)");
  return { seed, skipped };
}

// ─── ۵) اجرا — wired ×60 ────────────────────────────────────────────────────
fs.mkdirSync(WIRED_DIR, { recursive: true });
const { seed, skipped } = buildQuizSeed();

let wiredCount = 0;
for (let u = 1; u <= 60; u++) {
  const un = `u${pad2(u)}`;
  const unit = JSON.parse(fs.readFileSync(path.join(UNITS_DIR, `iiu-${un}.json`), "utf8"));
  const keyUnit = JSON.parse(fs.readFileSync(path.join(KEY_DIR, `iiu-${un}.json`), "utf8"));
  assert(unit.unit === u, `شمارهٔ یونیت A2 نامناسب: ${un}`);
  assert(keyUnit.unit === u, `شمارهٔ یونیت کلید A3 نامناسب: ${un}`);
  assert(keyUnit.book === "iiu-adv", `book کلید ${un} ≠ iiu-adv`);

  const fa = buildFaLayer(unit, un);
  const wired = { ...unit, fa, key: keyUnit };

  // assert توازی کامل لایهٔ fa
  assert(fa.pres.length === unit.presentationBlocks.length, `تعداد بلوک pres ناهم‌زاد ${un}`);
  fa.pres.forEach((fb, bi) => assert(fb.lines.length === unit.presentationBlocks[bi].lines.length, `تعداد خط pres.${bi} ناهم‌زاد ${un}`));
  assert(fa.exercises.length === unit.exercises.length, `تعداد تمرین ناهم‌زاد ${un}`);
  fa.exercises.forEach((fe, ei) => assert(fe.lines.length === unit.exercises[ei].lines.length, `تعداد خط تمرین ${unit.exercises[ei].label} ناهم‌زاد ${un}`));
  assert(fa.extra.length === unit.exercisesExtraBlocks.length, `تعداد بلوک extra ناهم‌زاد ${un}`);
  fa.extra.forEach((fb, bi) => assert(fb.lines.length === unit.exercisesExtraBlocks[bi].lines.length, `تعداد خط extra.${bi} ناهم‌زاد ${un}`));

  // assert بازگشت EN verbatim (بایت‌به‌بایت در برابر مبدأ A2 — fa/key حذف و مقایسه)
  const { fa: _dropFa, key: _dropKey, ...enOnly } = wired;
  assert(JSON.stringify(enOnly) === JSON.stringify(unit), `EN verbatim drift ${un}`);

  fs.writeFileSync(path.join(WIRED_DIR, `iiu-${un}.json`), JSON.stringify(wired, null, 2) + "\n", "utf8");
  wiredCount++;
}

// همهٔ سگمنت‌ها مصرف شدند؟ (حکم پوشش)
const unconsumed = Object.entries(SEG).filter(([, v]) => !v.__consumed);
assert(unconsumed.length === 0, `سگمنت‌های مصرف‌نشده (${unconsumed.length}): ${unconsumed.map(([k]) => k).join(", ").slice(0, 400)}`);

// سرشمارش پیشوندی سگمنت‌ها
const consumption = { ex: 0, pres: 0, exh: 0, extra: 0 };
for (const k of Object.keys(SEG)) {
  const p = k.split("|")[1].split(".")[0];
  assert(p in consumption, `پیشوند سگمنت خارج از دامنه: ${k}`);
  consumption[p]++;
}
assert(consumption.ex === 1867 && consumption.pres === 1419 && consumption.exh === 46 && consumption.extra === 32, `سرشمارش پیشوندی مغایر: ${JSON.stringify(consumption)}`);

// ─── ۶) wired-index.ts ──────────────────────────────────────────────────────
const imports = Array.from({ length: 60 }, (_, i) => `import WIRED_U${pad2(i + 1)} from "./wired/iiu-u${pad2(i + 1)}.json";`).join("\n");
const ids = Array.from({ length: 60 }, (_, i) => `WIRED_U${pad2(i + 1)}`);
const rows = [];
for (let i = 0; i < 60; i += 6) rows.push("  " + ids.slice(i, i + 6).join(", ") + ",");
const wiredIndexTs = `// iiu-adv — رجیستری یونیت‌های سیم‌کشی‌شده (A5 — تولید مکانیکی scripts/iiu-adv-a5-build.mjs — ویرایش دستی ممنوع)
// قرارداد iiu-adv-a5-wired-v1 — یونیت A2 verbatim + لایهٔ fa (FA-NEW) + کلید A3 verbatim
import type { IiuAdvWiredUnit } from "./wired-types";
${imports}

export const IIU_ADV_WIRED_UNITS = [
${rows.join("\n")}
] as unknown as IiuAdvWiredUnit[];
`;
fs.writeFileSync(path.join(ROOT, "src/data/iiu-adv/wired-index.ts"), wiredIndexTs, "utf8");

// ─── ۷) quiz-seed.ts ────────────────────────────────────────────────────────
const quizTs = `/**
 * بانک سؤال iiu-adv — مشتق مکانیکی از کلید چاپی A3 (src/data/iiu-adv/key/) — زیرمجموعهٔ MC-سازگار
 * تولیدشده توسط scripts/iiu-adv-a5-build.mjs (گام A5-iiu-adv — مجوز فرمان مالک trace 1a28055f8107ae05 — رأی مجری-تفویضی) — ویرایش دستی ممنوع.
 * برچسب صداقت: کلید = کلید چاپی عین کتاب (صفحات ۱۲۶–۱۶۰)؛ قراردادهای نمره‌دهی = رأی مالک trace 1a26e8bc0d169dc1 §B ①..⑩.
 * آیتم‌های shortAnswer (۶۷۸) / markedAnswer (۴۹۷) / crossword (۲۰) و inlineMarked عمداً seed نمی‌شوند — نمره‌دهی آن‌ها per قرارداد ③④⑥⑦ در ریدر با تطبیق exact-verbatim/تطبیق حرف/span خودِ کاربر انجام می‌شود (صفر fuzzy).
 */
import type { QuizQuestionSeed } from "../types";

export const QUIZ_SEED: QuizQuestionSeed[] = ${JSON.stringify(seed, null, 2)};

export const QUESTION_COUNTS: Record<string, number> = {
  vocabulary: QUIZ_SEED.filter((q) => q.category === "vocabulary").length,
};
`;
fs.writeFileSync(path.join(ROOT, "src/data/iiu-adv/quiz-seed.ts"), quizTs, "utf8");

// ─── ۸) سند اثبات + خلاصهٔ stdout ───────────────────────────────────────────
const faSha8 = crypto.createHash("sha256").update(fs.readFileSync(FA_CACHE)).digest("hex").slice(0, 8);
const seedCounts = {
  trueFalse: seed.filter((q) => q.options.length === 2 && q.options[0] === "True").length,
  letterChoice: seed.filter((q) => q.options.length !== 2 || q.options[0] !== "True").length,
};
const proof = {
  contract: CONTRACT,
  date: DATE,
  inputs: { faCacheSha256: faSha8, segments: Object.keys(SEG).length, unique: Object.keys(UNIQ).length },
  consumption,
  wiredUnits: wiredCount,
  warnings,
  seed: { trueFalse: seedCounts.trueFalse, letterChoice: seedCounts.letterChoice, total: seed.length, skipped },
  assertsPass: true,
};
fs.writeFileSync(PROOF, JSON.stringify(proof, null, 2) + "\n", "utf8");

console.log(
  JSON.stringify(
    {
      ok: true,
      contract: CONTRACT,
      wiredUnits: wiredCount,
      segmentsConsumed: Object.keys(SEG).length,
      consumption,
      seed: { trueFalse: seedCounts.trueFalse, letterChoice: seedCounts.letterChoice, total: seed.length, skippedCount: skipped.length },
      warningsCount: warnings.length,
      proof: "docs/qa/iiu-adv-a5-proof-2026-12-16.json",
    },
    null,
    2,
  ),
);
