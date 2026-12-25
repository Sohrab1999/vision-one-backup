/**
 * 4ew1-a5-build.mjs — مولد بازتولیدپذیر سیم‌کشی A5-4ew1 (ورود کتاب بیست‌ودوم قفسه)
 *
 * مجوز: فرمان مستقل مالک trace `1a2ad354841b23f5` («منظورم اینه ادامه بده») بلافاصله زیر سربرگ
 *       گام-بعدی-مجازِ تأیید-قفلی که تنها گام ممکن را صریحاً «A5-4ew1 (سیم‌کشی/seed/رجیستری قفسه)
 *       فقط با فرمان مستقل شما — عین متن رأی ① (سپس A5 فقط با فرمان مستقل شما)» نام‌برده بود
 *       — عین گرامر فرمان‌های W1 `1a2a209a1f4b4c31` / W2 `1a2a319d93e96899` / W3 `1a2a7f811b1ab951`
 *       و رأی‌های G4-W1 `1a2a2b714b102d51` / G4-W2 `1a2a7676814395f9` / G4-W3 `1a2a9834ae154985`.
 *
 * قرارداد: 4ew1-a5-wired-v1 — کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک)
 * OUT verbatim: wordBank · label · variantHints · rcPageStrayExercises · pageBlocks · کلید A3 ·
 * شمارنده‌های چاپی · rc.writtenResponse — صفر فراخوان AI/VLM/شبکه در این فاز.
 *
 * ورودی‌ها (فقط tracked — صفر منبع دیگر):
 *   1. src/data/4ew1/units/4ew1-u01..30.json             — لایهٔ A2 verbatim (فقط خواندن)
 *   2. docs/qa/4ew1-a4-w1-fa-2026-12-23.json             — کش FA-NEW تعریف‌ها (۵۹۹ سگمنت / ۵۹۹ گروه)
 *   3. docs/qa/4ew1-a4-w2-fa-2026-12-23.json             — کش FA-NEW مثال‌ها (۶۰۰ سگمنت / ۶۰۰ گروه)
 *   4. docs/qa/4ew1-a4-w3-fa-2026-12-24.json             — کش FA-NEW متن‌ها+تمرین‌ها+RC (۲٬۴۰۵ سگمنت / ۲٬۳۰۴ گروه)
 *   5. docs/qa/4ew1-a3-derived-key-2026-12-22.json       — کلید مشتق A3 (۹۱ بلوک + ۱۲۰ RC-MCQ — verbatim)
 *
 * خروجی‌ها:
 *   1. src/data/4ew1/wired/4ew1-u01..30.json             — یونیت A2 verbatim + لایهٔ fa + لایهٔ کلید A3 verbatim
 *   2. src/data/4ew1/wired-index.ts                      — رجیستری ۳۰ یونیت سیم‌کشی‌شده (ویرایش دستی ممنوع)
 *   3. src/data/4ew1/quiz-seed.ts                        — زیرمجموعهٔ MC-سازگار کلید مشتق (ویرایش دستی ممنوع)
 *   4. docs/qa/4ew1-a5-proof-2026-12-25.json             — سند اثبات (ورودی/مصرف/کلید/seed/skipها/warningها)
 *
 * fail-closed: هر مغایرت پوشش سگمنت/توازی لایهٔ fa/بازگشت EN verbatim/عدم پوشش کلید/خروج از دامنه =
 * خروج با خطا و صفر نوشتن ناقص. سخت‌گیری فقط با دلیل ثبت‌شدهٔ صریح در warnings[] — هرگز خاموش.
 *
 * تصمیم‌های مجری (ثبت صداقت — رأی مجری تحت فرمان مستقل A5):
 *   - seed فقط زیرمجموعهٔ MC-سازگار: ۱۲۰ RC-MCQ (category "reading" — عین الگوی rw1) + خانواده‌های
 *     انتخاب-گزینهٔ کلیددار با گزینهٔ ساختاریافته (۳۴۶ اسلات — عین قرارداد ① A3). آیتم‌های word-key
 *     (wordBankFill/writeSimilar/wordFormFill/writePhrase)، جفتی (circleRelated/circleOpposites — ③)،
 *     matchPos (④)، writeBestFit و crossword عمداً seed نمی‌شوند — نمره‌دهی per قراردادهای ②③④⑥⑦
 *     در ریدر با تطبیق exact-verbatim/مجموعهٔ دوحرفی/آشکارسازی — صفر fuzzy.
 *   - لایهٔ کلید = برش verbatim بستهٔ A3 (blocks[]/rc[] per unit) — صفر بازنویسی؛ برچسب صداقت:
 *     «کلید مشتق مجری» + confidence (high/medium — پنج medium عین §E) + مبنا (⑧) — داوری مصداقی مالک پابرجا.
 *   - ground-truth EN: هر سگمنت پیش از مصرف با فیلد متناظر A2 بایت‌به‌بیت سنجیده می‌شود؛
 *     واگرایی whitespace-run ⇒ tolerance ثبت‌شده در warnings (عین یادداشت ایستادهٔ iiu-adv)؛
 *     واگرایی غیرفاصله ⇒ FAIL-CLOSED.
 *   - تعریف null (photograph — u03 w11) verbatim حفظ می‌شود: definitionFa = null — صفر جعل.
 *   - پروونانس SHA: هش هشت‌حرفی هر پنج ورودی در proof ثبت می‌شود (هش‌های فایل فعلی — نه اسنپ‌شات پیشا-موج).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const UNITS_DIR = path.join(ROOT, "src/data/4ew1/units");
const WIRED_DIR = path.join(ROOT, "src/data/4ew1/wired");
const W1_CACHE = path.join(ROOT, "docs/qa/4ew1-a4-w1-fa-2026-12-23.json");
const W2_CACHE = path.join(ROOT, "docs/qa/4ew1-a4-w2-fa-2026-12-23.json");
const W3_CACHE = path.join(ROOT, "docs/qa/4ew1-a4-w3-fa-2026-12-24.json");
const A3_KEY = path.join(ROOT, "docs/qa/4ew1-a3-derived-key-2026-12-22.json");
const PROOF = path.join(ROOT, "docs/qa/4ew1-a5-proof-2026-12-25.json");

const DATE = "2026-12-25";
const CONTRACT = "4ew1-a5-wired-v1";
const FA_DATE = "۲۰۲۶-۱۲-۲۵";
const CONTRACTS_TRACE = "1a29fb65e7d5d049"; // رأی قراردادهای نمره‌دهی A3

const w1 = JSON.parse(fs.readFileSync(W1_CACHE, "utf8"));
const w2 = JSON.parse(fs.readFileSync(W2_CACHE, "utf8"));
const w3 = JSON.parse(fs.readFileSync(W3_CACHE, "utf8"));
const a3 = JSON.parse(fs.readFileSync(A3_KEY, "utf8"));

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
const sha8 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
const warnings = [];

/** هشت‌حرفی نشانی فیلد → کلید سگمنت همان موج */
const fieldKey = (un, rest) => `${un}|${rest}`;

// ─── ۱) اعتبارسنجی سه کش fa + نقشهٔ segKey→گروه (per cache) ─────────────────
function validateCache(cache, name, expectSegments, expectKinds, expectUnique) {
  const SEG = cache.segments;
  const UNIQ = cache.uniqueStrings;
  const GROUP_OF = new Map();
  for (const [id, g] of Object.entries(UNIQ)) {
    assert(typeof g.fa === "string" && g.fa.length > 0, `[${name}] گروه ${id} فیلد fa رشتهٔ غیرخالی ندارد`);
    assert(Array.isArray(g.fields) && g.fields.length > 0, `[${name}] گروه ${id} فیلد fields[] ندارد`);
    for (const f of g.fields) {
      assert(typeof SEG[f] === "object" && SEG[f] !== null, `[${name}] گروه ${id} به سگمنت ناموجود ${f} ارجاع دارد`);
      assert(SEG[f].en === g.en, `[${name}] گروه ${id} EN drift بایتی با سگمنت ${f}`);
      assert(!GROUP_OF.has(f), `[${name}] fan-out دوبله: سگمنت ${f} در دو گروه`);
      GROUP_OF.set(f, g);
    }
  }
  assert(GROUP_OF.size === Object.keys(SEG).length, `[${name}] پوشش گروه‌ها ناقص: ${GROUP_OF.size}/${Object.keys(SEG).length}`);
  assert(Object.keys(SEG).length === expectSegments, `[${name}] شمارش سگمنت ${Object.keys(SEG).length} ≠ ${expectSegments}`);
  assert(Object.keys(UNIQ).length === expectUnique, `[${name}] شمارش گروه ${Object.keys(UNIQ).length} ≠ ${expectUnique}`);
  for (const [f, seg] of Object.entries(SEG)) {
    assert(expectKinds.has(seg.kind), `[${name}] kind نامجاز «${seg.kind}» در ${f}`);
  }
  return { SEG, GROUP_OF, name };
}

const C1 = validateCache(w1, "W1", 599, new Set(["word.definition"]), 599);
const C2 = validateCache(w2, "W2", 600, new Set(["word.example"]), 600);
const C3 = validateCache(w3, "W3", 2405, new Set(["passage.title", "passage.line", "ex.instruction", "ex.item", "rc.question", "rc.opt"]), 2304);

/** سرشماری kindهای W3 — عین منشور §۱-۴ */
{
  const counts = { "passage.title": 0, "passage.line": 0, "ex.instruction": 0, "ex.item": 0, "rc.question": 0, "rc.opt": 0 };
  for (const seg of Object.values(C3.SEG)) counts[seg.kind] += 1;
  assert(counts["passage.title"] === 30, `W3 passage.title ${counts["passage.title"]} ≠ ۳۰`);
  assert(counts["passage.line"] === 222, `W3 passage.line ${counts["passage.line"]} ≠ ۲۲۲`);
  assert(counts["ex.instruction"] === 91, `W3 ex.instruction ${counts["ex.instruction"]} ≠ ۹۱`);
  assert(counts["ex.item"] === 1432, `W3 ex.item ${counts["ex.item"]} ≠ ۱٬۴۳۲`);
  assert(counts["rc.question"] === 150, `W3 rc.question ${counts["rc.question"]} ≠ ۱۵۰`);
  assert(counts["rc.opt"] === 480, `W3 rc.opt ${counts["rc.opt"]} ≠ ۴۸۰`);
}

// nullهای ثبت‌شده — تعریف photograph (u03 w11) verbatim حفظ می‌شود
{
  assert(Array.isArray(w1.nullDefinitions) && w1.nullDefinitions.length === 1, "nullDefinitions W1 باید دقیقاً photograph باشد");
  const nd = w1.nullDefinitions[0];
  assert(nd.key === "u03|w.11.definition" && nd.word === "photograph", `nullDefinitions ناشناس: ${nd.key}`);
  assert(!C1.SEG[nd.key], "سگمنت تعریف null نباید در کش W1 باشد");
  assert(Array.isArray(w2.nullExamples) && w2.nullExamples.length === 0, "nullExamples W2 باید خالی باشد");
  assert(Array.isArray(w3.nulls) && w3.nulls.length === 0, "nulls W3 باید خالی باشد");
}

// ─── ۲) faOf per cache + ground-truth EN ────────────────────────────────────
function consume(cache, key, expectedEn, ctx) {
  const seg = cache.SEG[key];
  assert(seg, `[${cache.name}] سگمنت fa ناموجود: ${key} (${ctx})`);
  seg.__consumed = true;
  if (typeof expectedEn === "string") {
    if (seg.en !== expectedEn) {
      // tolerance کلاس whitespace-run: پس از نرمال‌سازی همهٔ runs فاصله/تب/سطر جدید باید بایت‌به‌بیت برابر شوند
      const norm = (s) => s.replace(/\s+/g, " ");
      assert(norm(seg.en) === norm(expectedEn), `[${cache.name}] EN drift غیرفاصله در ${key} (${ctx})`);
      warnings.push(`tolerance-whitespace: EN drift whitespace-run در ${key} (${ctx}) — fa مصرف شد (عین یادداشت ایستادهٔ iiu-adv)`);
    }
  }
  const g = cache.GROUP_OF.get(key);
  assert(g && typeof g.fa === "string", `[${cache.name}] گروه fa برای ${key} حل نشد`);
  return g.fa;
}

// ─── ۳) لایهٔ کلید A3 — برش verbatim per unit ───────────────────────────────
{
  assert(a3.stats && a3.stats.totalKeyed === 761, "بستهٔ A3 stats.totalKeyed ≠ ۷۶۱");
  assert(a3.stats.blocks === 91 && a3.stats.rcMcq === 120, "بستهٔ A3 blocks/rcMcq ≠ ۹۱/۱۲۰");
  assert(Array.isArray(a3.blocks) && a3.blocks.length === 91, "A3 blocks ≠ ۹۱");
  assert(Array.isArray(a3.rc) && a3.rc.length === 120, "A3 rc ≠ ۱۲۰");
  const keyedSum = a3.blocks.reduce((s, b) => s + b.keyedCount, 0);
  assert(keyedSum === 641, `جمع keyedCount بلوک‌ها ${keyedSum} ≠ ۶۴۱`);
  const conf = { high: 0, medium: 0 };
  for (const b of a3.blocks) for (const q of b.questions) conf[q.confidence] += 1;
  for (const r of a3.rc) conf[r.confidence] += 1;
  assert(conf.high === 714 && conf.medium === 5, `اطمینان A3 ${JSON.stringify(conf)} ≠ high ۷۱۴/medium ۵`);
}

function keyLayerFor(unit, un) {
  const blocks = a3.blocks.filter((b) => b.unit === unit.unit);
  const rc = a3.rc.filter((r) => r.unit === unit.unit);
  assert(blocks.length === unit.exercises.length, `بلوک کلید ${un}: ${blocks.length} ≠ تمرین‌های A2 ${unit.exercises.length}`);
  blocks.forEach((kb, i) => {
    const ex = unit.exercises[i];
    assert(kb.label === ex.label, `بلوک کلید ${un}#${i} label «${kb.label}» ≠ A2 «${ex.label}»`);
    assert(kb.items === ex.itemsCount, `بلوک کلید ${un}/${kb.label} items ${kb.items} ≠ itemsCount A2 ${ex.itemsCount}`);
    assert(kb.unit === unit.unit, `بلوک کلید unit drift در ${un}/${kb.label}`);
    assert(Array.isArray(kb.questions) && kb.questions.length > 0, `بلوک کلید ${un}/${kb.label} questions خالی است`);
    // اسلات‌ها: هر پرسش تک-اسلات؛ writeBestFit دو-اسلات (keys[2]) — جمع اسلات‌ها == keyedCount
    const slots = kb.questions.reduce((s, q) => s + (Array.isArray(q.keys) ? q.keys.length : 1), 0);
    assert(slots === kb.keyedCount, `بلوک کلید ${un}/${kb.label} slots ${slots} ≠ keyedCount ${kb.keyedCount}`);
    for (const q of kb.questions) {
      assert(typeof q.n === "number" && q.n >= 1, `کلید ${un}/${kb.label} n نامعتبر`);
      assert(typeof q.basis === "string" && q.basis.length > 0, `کلید ${un}/${kb.label}#${q.n} basis ندارد (قرارداد ⑧)`);
      assert(q.confidence === "high" || q.confidence === "medium", `کلید ${un}/${kb.label}#${q.n} confidence نامعتبر`);
    }
  });
  const mcq = unit.readingComprehension.filter((q) => !q.writtenResponse);
  assert(rc.length === mcq.length, `RC کلید ${un}: ${rc.length} ≠ MCQهای A2 ${mcq.length}`);
  rc.forEach((kr, i) => {
    assert(kr.n === mcq[i].n, `RC کلید ${un}#${i} n «${kr.n}» ≠ A2 «${mcq[i].n}»`);
    assert(kr.unit === unit.unit, `RC کلید unit drift در ${un}#${kr.n}`);
    assert(typeof kr.key === "string" && kr.key.length > 0, `RC کلید ${un}#${kr.n} key ندارد`);
    assert(typeof kr.keyText === "string" && kr.keyText.length > 0, `RC کلید ${un}#${kr.n} keyText ندارد`);
    assert(Array.isArray(kr.lines) && kr.lines.length > 0, `RC کلید ${un}#${kr.n} lines ندارد (قرارداد ⑤)`);
    assert(typeof kr.quote === "string" && kr.quote.length > 0, `RC کلید ${un}#${kr.n} quote ندارد`);
    assert(typeof kr.basis === "string" && kr.basis.length > 0, `RC کلید ${un}#${kr.n} basis ندارد (قرارداد ⑧)`);
    assert(kr.confidence === "high" || kr.confidence === "medium", `RC کلید ${un}#${kr.n} confidence نامعتبر`);
  });
  return { blocks, rc };
}

// ─── ۴) لایهٔ fa یک یونیت (موازی کامل با A2) ────────────────────────────────
function buildFaLayer(unit, un) {
  const fa = { words: [], passage: { titleFa: "", lineFa: [] }, exercises: [], rc: [] };

  // واژه‌ها — W1 تعریف + W2 مثال (کلید یگانه: unit + idx 1..20)
  unit.words.forEach((wd, wi) => {
    assert(wd.idx === wi + 1, `واژهٔ ${un}#${wi} idx «${wd.idx}» ≠ ${wi + 1}`);
    const defKey = fieldKey(un, `w.${wd.idx}.definition`);
    let definitionFa = null;
    if (wd.definition == null) {
      assert(!C1.SEG[defKey], `[W1] تعریف null اما سگمنت هست: ${defKey}`);
      assert(w1.nullDefinitions.some((nd) => nd.key === defKey), `تعریف null بدون ثبت nullDefinitions: ${defKey}`);
    } else {
      definitionFa = consume(C1, defKey, wd.definition, `word ${wd.idx} definition`);
    }
    const exKey = fieldKey(un, `w.${wd.idx}.example`);
    assert(wd.example != null, `مثال null بدون ثبت nullExamples: ${exKey}`);
    const exampleFa = consume(C2, exKey, wd.example, `word ${wd.idx} example`);
    fa.words.push({ definitionFa, exampleFa });
  });

  // متن خواندنی — W3
  {
    const tKey = fieldKey(un, "passage.title");
    fa.passage.titleFa = consume(C3, tKey, unit.passage.title, "passage title");
    unit.passage.lines.forEach((line, i) => {
      const k = fieldKey(un, `passage.line.${i + 1}`);
      assert(line.trim() !== "", `خط خالی متن A2 دارای سگمنت است: ${k}`);
      fa.passage.lineFa.push(consume(C3, k, line, `passage line ${i + 1}`));
    });
  }

  // تمرین‌ها — W3 (دستور + آیتم‌ها موازی با items[] خام شامل سطرهای سرنویس)
  for (const ex of unit.exercises) {
    const fe = { instructionFa: null, itemFa: [] };
    const iKey = fieldKey(un, `ex.${ex.label}.instruction`);
    if (C3.SEG[iKey]) {
      if (ex.instruction != null) {
        fe.instructionFa = consume(C3, iKey, ex.instruction, `ex ${ex.label} instruction`);
      } else {
        warnings.push(`tolerance: سگمنت instruction هست ولی تمرین A2 ${un}/${ex.label} instruction=null — instructionFa = null`);
      }
    } else {
      assert(ex.instruction == null, `دستور تمرین A2 ${un}/${ex.label} بدون سگمنت W3 — پوشش ناقص`);
    }
    ex.items.forEach((item, ii) => {
      const k = fieldKey(un, `ex.${ex.label}.item.${ii + 1}`);
      fe.itemFa.push(consume(C3, k, item, `ex ${ex.label} item ${ii + 1}`));
    });
    assert(fe.itemFa.length === ex.itemsCount, `توازی itemFa ${un}/${ex.label}: ${fe.itemFa.length} ≠ ${ex.itemsCount}`);
    fa.exercises.push(fe);
  }

  // درک مطلب — W3 (پرسش ۱..۵ — گزینه‌ها فقط MCQ)
  unit.readingComprehension.forEach((q, qi) => {
    const qKey = fieldKey(un, `rc.${qi + 1}.question`);
    const questionFa = consume(C3, qKey, q.question, `rc ${qi + 1} question`);
    const optFa = q.options.map((opt, oi) =>
      consume(C3, fieldKey(un, `rc.${qi + 1}.opt.${oi + 1}`), opt, `rc ${qi + 1} opt ${oi + 1}`),
    );
    if (q.writtenResponse) {
      assert(q.options.length === 0, `RC باز ${un}#${qi + 1} گزینه دارد؟`);
      const stray = Object.keys(C3.SEG).filter((k) => k.startsWith(`${un}|rc.${qi + 1}.opt.`));
      assert(stray.length === 0, `سگمنت opt برای پرسش باز: ${stray.join("، ")}`);
    }
    fa.rc.push({ questionFa, optFa });
  });

  return fa;
}

// ─── ۵) سیم‌کشی ×۳۰ ─────────────────────────────────────────────────────────
fs.mkdirSync(WIRED_DIR, { recursive: true });
const FA_NUM = { W1: 599, W2: 600, W3: 2405 };
const caches = [C1, C2, C3];
for (const cache of caches) {
  const before = Object.values(cache.SEG).filter((s) => s.__consumed).length;
  assert(before === 0, `[${cache.name}] مصرف پیشا-یونیت صفر نیست (${before})`);
}

for (let u = 1; u <= 30; u++) {
  const file = path.join(UNITS_DIR, `4ew1-u${pad2(u)}.json`);
  const unit = JSON.parse(fs.readFileSync(file, "utf8"));
  assert(unit.unit === u, `unit drift در فایل ${file}`);
  const un = `u${pad2(u)}`;
  const fa = buildFaLayer(unit, un);
  const key = keyLayerFor(unit, un);
  const wired = { ...unit, fa, key };
  const { fa: _f, key: _k, ...enOnly } = wired;
  assert(
    JSON.stringify(enOnly) === JSON.stringify(unit),
    `بازگشت EN verbatim شکست در یونیت ${u} (drift ساختاری)`,
  );
  fs.writeFileSync(path.join(WIRED_DIR, `4ew1-u${pad2(u)}.json`), JSON.stringify(wired, null, 2) + "\n");
}

for (const cache of caches) {
  const unconsumed = Object.entries(cache.SEG).filter(([, s]) => !s.__consumed).map(([k]) => k);
  assert(unconsumed.length === 0, `[${cache.name}] سگمنت مصرف‌نشده: ${unconsumed.slice(0, 10).join("، ")}…`);
  const total = Object.keys(cache.SEG).length;
  assert(total === FA_NUM[cache.name], `[${cache.name}] جمع مصروف ${total} ≠ ${FA_NUM[cache.name]}`);
}

// ─── ۶) quiz-seed — زیرمجموعهٔ MC-سازگار کلید مشتق ──────────────────────────
const LETTER_FAMILIES = new Set([
  "checkBestFit",
  "circleAnswerFits",
  "checkBetterResponse",
  "circleOpposite",
  "circleSimilar",
  "circleDefinition",
  "circleWordForDef",
]);

/** checkBoldSense — آیتم سطر-جمله‌ای: stem چاپی خالی یا علامت چک‌باکس (□) — seed MC نامعتبر ⇒ صرفاً ریدر (قرارداد ①) */
const SENTENCE_ROW_FAMILIES = new Set(["checkBoldSense"]);

const FAMILY_FA = {
  wordBankFill: "تکمیل با بانک‌واژه",
  writeSimilar: "واژهٔ مشابه بنویس",
  wordFormFill: "صرف واژه",
  writePhrase: "نوشتن عبارت",
  checkBestFit: "بهترین گزینه",
  checkBoldSense: "معنای واژهٔ توپر",
  circleAnswerFits: "گزینهٔ درست",
  checkBetterResponse: "پاسخ بهتر",
  circleOpposite: "متضاد",
  circleSimilar: "مشابه",
  circleDefinition: "انتخاب تعریف",
  circleWordForDef: "واژه برای تعریف",
  circleRelated: "جفتی — مرتبط",
  circleOpposites: "جفتی — متضاد",
  crossword: "جدول‌واژه",
  writeBestFit: "جفت بهترین‌گزینه",
  matchPos: "تطبیق POS",
};

const seed = [];
const skipped = [];
const seenSeedKeys = new Set();

function pushSeed(row, ctx) {
  const dedupeKey = `${row.lesson}|${row.text}|${row.scope}`;
  if (seenSeedKeys.has(dedupeKey)) {
    skipped.push({ ...ctx, reason: "تکرار سه‌گانهٔ lesson|text|scope" });
    return;
  }
  assert(row.options.length >= 2, `گزینهٔ کمتر از دو: ${dedupeKey}`);
  assert(new Set(row.options).size === row.options.length, `گزینهٔ تکراری: ${dedupeKey}`);
  assert(row.answer >= 0 && row.answer < row.options.length, `اندیس پاسخ خارج از دامنه: ${dedupeKey}`);
  seenSeedKeys.add(dedupeKey);
  seed.push(row);
}

const confFa = (c) => (c === "high" ? "بالا" : "متوسط");
const A3_LABEL = `[قراردادهای نمره‌دهی مالک trace ${CONTRACTS_TRACE}]`;
const WIRE_LABEL = `سیم‌کشی A5-4ew1 ${FA_DATE} · اصلاح موردی باز`;

for (let u = 1; u <= 30; u++) {
  const unit = JSON.parse(fs.readFileSync(path.join(UNITS_DIR, `4ew1-u${pad2(u)}.json`), "utf8"));
  // — RC-MCQ (۱۲۰ — category "reading" — عین الگوی rw1)
  for (const q of unit.readingComprehension) {
    if (q.writtenResponse) continue;
    const kr = a3.rc.find((r) => r.unit === u && r.n === q.n);
    assert(kr, `RC کلید برای u${u}#${q.n} یافت نشد`);
    const letters = [];
    const texts = [];
    for (const opt of q.options) {
      const m = /^([a-d])[.)]\s*/.exec(opt);
      if (!m) {
        skipped.push({ unit: u, kind: "rcMcq", no: q.n, reason: `گزینه بدون حرف چاپی: ${opt.slice(0, 30)}…` });
        letters.length = 0;
        break;
      }
      letters.push(m[1]);
      texts.push(opt.slice(m[0].length));
    }
    if (letters.length === 0) continue;
    const answer = letters.indexOf(kr.key);
    const keyTextStripped = kr.keyText.replace(/^[a-d][.)]\s*/, "");
    if (answer < 0) {
      skipped.push({ unit: u, kind: "rcMcq", no: q.n, reason: `حرف کلید «${kr.key}» ∈ گزینه‌ها نیست` });
      continue;
    }
    if (keyTextStripped !== texts[answer]) {
      skipped.push({ unit: u, kind: "rcMcq", no: q.n, reason: "keyText ≠ گزینهٔ کلید (بایت)" });
      continue;
    }
    pushSeed(
      {
        category: "reading",
        lesson: u,
        scope: `یونیت ${faNum(u)} — درک مطلب (چهارگزینه‌ای)`,
        text: q.question,
        options: texts,
        answer,
        level: "استاندارد",
        explanation:
          `کلید مشتق مجری (اطمینان: ${confFa(kr.confidence)}) — مبنا: ${kr.basis}` +
          ` · ارجاع خطوط ${faNum(kr.lines.join("، "))}: «${kr.quote}»` +
          ` · ${A3_LABEL} · ${WIRE_LABEL}`,
      },
      { unit: u, kind: "rcMcq", no: q.n },
    );
  }

  // — خانواده‌های انتخاب-گزینهٔ کلیددار (قرارداد ① — بدون checkBoldSense سطر-جمله‌ای)
  const kbBlocks = a3.blocks.filter((b) => b.unit === u);
  for (const kb of kbBlocks) {
    if (SENTENCE_ROW_FAMILIES.has(kb.family)) {
      for (const q of kb.questions) {
        skipped.push({
          unit: u,
          exercise: kb.label,
          family: kb.family,
          no: q.n,
          reason: "stem چاپی خالی/علامت چک‌باکس (□) — آیتم سطر-جمله‌ای — seed MC نامعتبر؛ نمره‌دهی در ریدر (قرارداد ①)",
        });
      }
      continue;
    }
    if (!LETTER_FAMILIES.has(kb.family)) continue;
    for (const q of kb.questions) {
      const letters = (q.options ?? []).map((o) => o.letter);
      const texts = (q.options ?? []).map((o) => o.text);
      const answer = letters.indexOf(q.key);
      if (!q.stem || !q.options || q.options.length < 2) {
        skipped.push({ unit: u, exercise: kb.label, family: kb.family, no: q.n, reason: "stem/options ناقص" });
        continue;
      }
      if (answer < 0) {
        skipped.push({ unit: u, exercise: kb.label, family: kb.family, no: q.n, reason: `حرف کلید «${q.key}» ∈ گزینه‌ها نیست` });
        continue;
      }
      if (q.keyText !== texts[answer]) {
        skipped.push({ unit: u, exercise: kb.label, family: kb.family, no: q.n, reason: "keyText ≠ گزینهٔ کلید (بایت)" });
        continue;
      }
      pushSeed(
        {
          category: "vocabulary",
          lesson: u,
          scope: `یونیت ${faNum(u)} — تمرین ${kb.label} (${FAMILY_FA[kb.family] ?? kb.family})`,
          text: q.stem,
          options: texts,
          answer,
          level: "استاندارد",
          explanation:
            `کلید مشتق مجری (اطمینان: ${confFa(q.confidence)}) — مبنا: ${q.basis}` +
            ` · ${A3_LABEL} · ${WIRE_LABEL}`,
        },
        { unit: u, exercise: kb.label, family: kb.family, no: q.n },
      );
    }
  }
}

// ─── ۷) wired-index.ts ──────────────────────────────────────────────────────
const importLines = Array.from({ length: 30 }, (_, i) => `import WIRED_U${pad2(i + 1)} from "./wired/4ew1-u${pad2(i + 1)}.json";`);
const rows = [];
for (let r = 0; r < 5; r++) {
  rows.push("  " + Array.from({ length: 6 }, (_, c) => `WIRED_U${pad2(r * 6 + c + 1)}`).join(", ") + ",");
}
const wiredIndexTs = `// 4ew1 — رجیستری یونیت‌های سیم‌کشی‌شده (A5 — تولید مکانیکی scripts/4ew1-a5-build.mjs — ویرایش دستی ممنوع)
// قرارداد 4ew1-a5-wired-v1 — یونیت A2 verbatim + لایهٔ fa (FA-NEW) + لایهٔ کلید مشتق A3 verbatim
import type { FourEWWiredUnit } from "./wired-types";
${importLines.join("\n")}

export const FOUR_EW_WIRED_UNITS = [
${rows.join("\n")}
] as unknown as FourEWWiredUnit[];
`;

// ─── ۸) quiz-seed.ts ────────────────────────────────────────────────────────
const counts = {};
for (const q of seed) counts[q.category] = (counts[q.category] ?? 0) + 1;
const quizSeedTs = `/**
 * بانک سؤال 4ew1 — مشتق مکانیکی از کلید مشتق A3 (docs/qa/4ew1-a3-derived-key-2026-12-22.json) — زیرمجموعهٔ MC-سازگار
 * تولیدشده توسط scripts/4ew1-a5-build.mjs (گام A5-4ew1 — مجوز فرمان مستقل مالک trace 1a2ad354841b23f5) — ویرایش دستی ممنوع.
 * برچسب صداقت: کلید = کلید مشتق مجری (کتاب کلید چاپی ندارد) — قراردادهای نمره‌دهی = رأی مالک trace 1a29fb65e7d5d049 §C ①..⑧
 * — مبنا/اطمینان/ارجاع خطوط هر سؤال در explanation حفظ شده (پنج medium با برچسب صادقانهٔ متوسط — عین §E).
 * آیتم‌های word-key (wordBankFill/writeSimilar/wordFormFill/writePhrase)، سطر-جمله‌ای checkBoldSense (stem چاپی خالی/□)،
 * جفتی (③)، matchPos (④)، writeBestFit و crossword و پرسش‌های باز RC (۶۰ — قرارداد ⑥) عمداً seed نمی‌شوند —
 * نمره‌دهی در ریدر (exact-verbatim/مجموعهٔ دوحرفی/تطبیق حرف — صفر fuzzy).
 */
import type { QuizQuestionSeed } from "../types";

export const QUIZ_SEED: QuizQuestionSeed[] = ${JSON.stringify(seed, null, 2)};

export const QUESTION_COUNTS: Record<string, number> = ${JSON.stringify(counts)};
`;

// ─── ۹) نوشتن خروجی‌های تولیدی ──────────────────────────────────────────────
fs.writeFileSync(path.join(ROOT, "src/data/4ew1/wired-index.ts"), wiredIndexTs);
fs.writeFileSync(path.join(ROOT, "src/data/4ew1/quiz-seed.ts"), quizSeedTs);

const proof = {
  contract: CONTRACT,
  date: DATE,
  inputs: {
    unitsDir: "src/data/4ew1/units (۳۰ فایل A2 — فقط خواندن)",
    w1FaCache: "docs/qa/4ew1-a4-w1-fa-2026-12-23.json",
    w2FaCache: "docs/qa/4ew1-a4-w2-fa-2026-12-23.json",
    w3FaCache: "docs/qa/4ew1-a4-w3-fa-2026-12-24.json",
    a3Key: "docs/qa/4ew1-a3-derived-key-2026-12-22.json",
    w1FaSha256_8: sha8(W1_CACHE),
    w2FaSha256_8: sha8(W2_CACHE),
    w3FaSha256_8: sha8(W3_CACHE),
    a3KeySha256_8: sha8(A3_KEY),
    note: "هش‌ها = فایل فعلی پسا-موج اصلاح (نه اسنپ‌شات پیشا-موج proofs)",
  },
  consumption: {
    w1: { segments: FA_NUM.W1, kind: "word.definition", nulls: 1 },
    w2: { segments: FA_NUM.W2, kind: "word.example", nulls: 0 },
    w3: {
      segments: FA_NUM.W3,
      byKind: { "passage.title": 30, "passage.line": 222, "ex.instruction": 91, "ex.item": 1432, "rc.question": 150, "rc.opt": 480 },
    },
    zeroUnconsumed: true,
  },
  keyLayer: {
    source: "docs/qa/4ew1-a3-derived-key-2026-12-22.json — برش verbatim per unit",
    blocks: 91,
    rcMcq: 120,
    keyedExerciseBlanks: 641,
    totalKeyed: 761,
    confidence: { high: 714, medium: 5 },
    seededKinds: ["rcMcq (reading)", ...[...LETTER_FAMILIES].sort()],
    notSeeded: {
      wordKey: ["wordBankFill", "writeSimilar", "wordFormFill", "writePhrase"],
      sentenceRow: { families: ["checkBoldSense"], reason: "stem چاپی خالی/علامت چک‌باکس (□) — آیتم سطر-جمله‌ای — seed MC نامعتبر؛ نمره‌دهی در ریدر (قرارداد ①)" },
      pair: ["circleRelated", "circleOpposites"],
      matchPos: true,
      writeBestFit: true,
      crossword: true,
      rcWritten: 30,
      law: "نمره‌دهی per قراردادهای A3 ②③④⑥⑦ در ریدر — exact-verbatim/مجموعهٔ دوحرفی/آشکارسازی — صفر fuzzy",
    },
  },
  wiredUnits: 30,
  seed: {
    reading: counts["reading"] ?? 0,
    vocabulary: counts["vocabulary"] ?? 0,
    total: seed.length,
    skipped: skipped,
  },
  warnings: warnings,
  assertsPass: true,
};
fs.writeFileSync(PROOF, JSON.stringify(proof, null, 2) + "\n");

console.log(
  JSON.stringify(
    {
      ok: true,
      contract: CONTRACT,
      wiredUnits: 30,
      consumption: { w1: FA_NUM.W1, w2: FA_NUM.W2, w3: FA_NUM.W3 },
      keyLayer: { blocks: 91, rcMcq: 120, totalKeyed: 761 },
      seed: { reading: counts["reading"] ?? 0, vocabulary: counts["vocabulary"] ?? 0, total: seed.length, skippedCount: skipped.length },
      warningsCount: warnings.length,
      proof: path.relative(ROOT, PROOF),
    },
    null,
    2,
  ),
);
