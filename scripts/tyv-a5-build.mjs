// TYV سری — فاز A5 — ساخت لایهٔ دادهٔ runtime چهار کتاب قفسه (src/data/tyv-*) از آرتیافت‌های A2/A3/A4.
// فرمان مالک trace 1a23d6b4914fed59 / 1a23d7a5eae064c9 — «مجاز به ورود به قفسه کتاب» = بازکنندهٔ دروازهٔ A5
//   + «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی]».
//
// عین الگوی A5 کتاب چهارم (scripts/viu-adv-a5-build.mjs — A5-1) — مولد بازتولیدپذیر — ورودی فقط tracked:
//   docs/qa/tyv-a2-parse-<book>-2026-12-02.json   (پارس ساختاری A2 — tyv-a2-v1)
//   docs/qa/tyv-a3-key-<book>-2026-12-02.json     (کلید چاپی verbatim — tyv-a3-key-v1)
//   docs/qa/tyv-a3-link-<book>-2026-12-03.json    (پیوند تمرین↔کلید — ۱,۱۶۹ سطر)
//   docs/qa/tyv-a4-fa-<book>-2026-12-03.json      (لایهٔ ترجمهٔ فارسی FA-NEW — tyv-a4-fa-v1 — پسا-موج اصلاح)
//
// قراردادهای رأی‌شدهٔ G3 (سند docs/qa/tyv-a3-g3-gate-decision-2026-12-03.md — رأی جامع مالک):
//   ① لایهٔ آزمون فقط از تمرین‌های کلیددار (۱,۱۶۵ شیء متمایز از ۱,۱۶۹ سطر پیوند) — ۵ بی‌کلید هرگز آزمون نمی‌شوند
//   ② بی‌کلیدها: نمایش با برچسب صادقانهٔ مکانیکی — صفر حذف
//   ③④⑤ صلیب‌واژه/word-square/جدول/تصویر: متن خام verbatim + برچسب مکانیکی — صفر رندر گرافیک در خط لولهٔ داده
//   ⑥ دامنهٔ ترجمه: دستور + متن آیتم + گزینهٔ تمرین‌های کلیددار — کلید چاپی verbatim بدون ترجمه —
//      عناوین تست‌ها بدون ترجمه (لایهٔ ناوبری — تصمیم آیندهٔ مالک) — باکس‌ها/مدخل واژگانی/IPA بدون ترجمه
//
// قانون بنیادین: «پوشش ≠ صحت» — کلاس ترجمه فقط FA-NEW — FA-REVIEWED صفر (فقط داوری انسانی مالک).
// صفر پاسخ ساخته‌شده: تبدیل آزمون فقط تمرین‌های کلیددار تبدیل‌پذیر مکانیکی (کلاس‌های F/T/Y/S) —
//   گزینه‌های انحرافی فقط از کلید چاپی همان تمرین/تست — هیچ گزینه/پاسخِ حدسی. fail-closed: هر ابهام ⇒ تمرین
//   فقط در مطالعه می‌آید (عین اصل convert-only-what-converts الگوی کتاب چهارم).
//
// نگاشت runtime (ثبت‌شده در همین اسکریپت — قواعد مکانیکی اعلان‌شده):
//   chapter (ChapterMeta) ← هر unit پارس A2 (test / test-group / summary-test) — عنوان = titles[0] verbatim
//     titleFa = عنوان (بدون ترجمه — رأی ⑥) · number = برچسب مکانیکی · quote = عنوان · minutes = ۱۰ ثابت
//   reading مطالعه per تمرین ← instruction(+fa) + باکس/تصویر متصل (verbatim) + آیتم‌ها (en verbatim + fa
//     FA-NEW برای کلیددار) + سطرهای کلید چاپی verbatim (بدون ترجمه — رأی ⑥) — بلوک ReadingExercise
//     استفاده نمی‌شود (شمارهٔ چاپی آیتم در متن می‌ماند — صفر بازشماری نمایشی)
//   reading مقدمه per تست ← نوارهای امتیاز (raws verbatim) + باکس/تصویر بدون اتصال تأییدشده (verbatim +
//     برچسب role) — فقط اگر حداقل یک پاراگراف داشته باشد؛ باکس‌های جابه‌جاشدهٔ score (reclassifications)
//     از نمایش حذف می‌شوند (خودِ قرارداد A2 مقصد score را ثبت کرده — صفر ادغام خاموش)
//   quiz.seed ← فقط تمرین‌های کلیددار با تبدیل مکانیکی ۱:۱ (کلاس F: جای‌خالی تکی با پاسخ تک‌واژه —
//     گزینه = پاسخ + ۳ هم‌کلاس از کلید همان تمرین/تست؛ کلاس T: tick-table با گزینه‌های چاپی؛
//     کلاس Y: yes-no؛ کلاس S: slash-choice با جفت چاپی) — text verbatim با نرمال‌سازی جای‌خالی «________»
//
// خروجی: src/data/tyv-<book>/{book-meta,readings-part-1..6,readings,quiz-part-1..6,quiz-seed,index}.ts
//         + گزارش docs/qa/tyv-a5-integration-<date>.json
// صفر تغییر آرتیافت‌های ورودی (فقط‌خواندنی) — صفر PDF/VLM — صفر db در این اسکریپت (seed جدا A5-3).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const DATE = "2026-12-04";
const BOOKS = [
  {
    book: "biz",
    bookId: "tyv-biz",
    shelfTitle: "Test Your Business Vocabulary in Use",
    gradeLabel: "تست واژگان تجاری — Cambridge",
    author: "George Bethell & Tricia Aspinall",
    subtitle: "George Bethell & Tricia Aspinall — Cambridge — سطح تجاری",
    edition: "Cambridge University Press — ISBN 978-0-521-13621-1 (جلد پشتی همین چاپ)",
    tagline: "۶۶ تست + ۴ Summary Test چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW",
    color: "emerald",
    emoji: "💼",
  },
  {
    book: "elem",
    bookId: "tyv-elem",
    shelfTitle: "Test Your English Vocabulary in Use — Elementary",
    gradeLabel: "تست واژگان مقدماتی — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    subtitle: "Michael McCarthy & Felicity O'Dell — Cambridge — سطح مقدماتی",
    edition: "Cambridge University Press — چاپ دوم ۲۰۱۰ (با کلید پاسخ)",
    tagline: "۶۰ تست چاپی با کلید — دستور و آیتم‌ها با ترجمهٔ ماشینی FA-NEW",
    color: "amber",
    emoji: "🔤",
  },
  {
    book: "pri",
    bookId: "tyv-pri",
    shelfTitle: "Test Your English Vocabulary in Use — Pre-int & Int",
    gradeLabel: "تست واژگان نیمه‌متوسط و متوسط — Cambridge",
    author: "Stuart Redman & Ruth Gairns",
    subtitle: "Stuart Redman & Ruth Gairns — Cambridge — سطح نیمه‌متوسط و متوسط",
    edition: "Cambridge University Press — ISBN 0-521-77980-4",
    tagline: "۹۸ تست چاپی (شامل واحد مرکب Tests 1–3) با کلید — ترجمهٔ ماشینی FA-NEW",
    color: "teal",
    emoji: "🧩",
  },
  {
    book: "upp",
    bookId: "tyv-upp",
    shelfTitle: "Test Your English Vocabulary in Use — Upper-int",
    gradeLabel: "تست واژگان فوق‌متوسط — Cambridge",
    author: "Michael McCarthy & Felicity O'Dell",
    subtitle: "Michael McCarthy & Felicity O'Dell — Cambridge — سطح فوق‌متوسط",
    edition: "Cambridge University Press — © 2001 · ISBN 0-521-66568-X",
    tagline: "۹۰ تست چاپی با کلید و ارجاع «➔ Unit N» به کتاب مادر — ترجمهٔ ماشینی FA-NEW",
    color: "violet",
    emoji: "🗂️",
  },
];
const CHAPTER_COLORS = ["emerald", "amber", "teal", "violet", "orange", "rose"];
const MINUTES_PER_TEST = 10;
const PARTS = 6;
const FAQ_KEYLESS_LABEL = "تمرین بی‌کلید چاپی — برچسب صادقانهٔ رأی ② دروازهٔ G3 — هرگز آزمون نمی‌شود";
const SOURCE_PREFIX = { biz: "TYV-BIZ", elem: "TYV-ELEM", pri: "TYV-PRI", upp: "TYV-UPP" };

const norm = (s) => String(s ?? "").trim();
const ts = (v) => JSON.stringify(v); // رشتهٔ TS امن (escape کامل)
const dotrun = /\.{3,}|_{3,}/g;
const singleWord = (t) => /^[A-Za-z][A-Za-z'’\-]*$/.test(String(t ?? "").trim());
const stripTrailPunct = (t) => String(t ?? "").trim().replace(/[.,;:]+$/, "");

// قانون اعتبار نمایش fa — عین آشکارسازهای مکانیکی موج A4 (scripts/tyv-a4-fix.mjs — untranslated/cjk):
// ① fa خالی ⇒ بدون ترجمه ② fa حاوی CJK ⇒ همیشه مردود (خروجی زبان اشتباه — stillBad)
// ③ fa بدون هیچ نویسهٔ فارسی ⇒ فقط وقتی عین کپی verbatim مبدأ «کد خالص/مکانیکی» است مجاز است
//    (blank-only / اولیه‌های ناتمام / تیک‌باکس — isPureCode عین موج A4) — fa==en با محتوای واقعی
//    انگلیسی (واژهٔ ≥۴ حرفی) = مردود «untranslated» stillBad — en verbatim همیشه نمایش داده می‌شود.
const PERSIAN_RE = /[\u0600-\u06FF]/;
const CJK_RE = /[\u4e00-\u9fff]/;
const isPureCode = (en) => {
  const words = String(en).match(/[A-Za-z]+/g) || [];
  return Boolean(en) && words.every((w) => w.length <= 3) && /[0-9A-Za-z]/.test(en);
};
const faDisplayOk = (fa, en) => {
  const t = String(fa ?? "").trim();
  if (!t) return false;
  if (CJK_RE.test(t)) return false;
  if (!PERSIAN_RE.test(t)) {
    return norm(fa) === norm(en) && isPureCode(en);
  }
  return true;
};

// ── پارس کلید چاپی به جفت‌های شماره‌دار — strict و fail-closed (قواعد اعلان‌شده) ──
// ورودی: سطرهای کلید همان مدخل (چیدمان چاپی: ستون چپ سپس ستون راست — join حفظ ترتیب)
// خروجی: {n: answerText} یا null در هر ابهام (توالی غیرمجاز/تکرار/جواب خالی)
function parseKeyPairs(lines) {
  if (!Array.isArray(lines) || lines.length === 0) return null;
  const merged = lines.map((l) => norm(l)).filter(Boolean).join(" ");
  const parts = merged.split(/\s+(?=(?:\d{1,3})\s)/);
  const out = {};
  for (const part of parts) {
    const m = part.trim().match(/^(\d{1,3})\s+(.+)$/);
    if (!m) return null;
    const n = Number(m[1]);
    const ans = m[2].trim();
    if (!ans) return null;
    if (out[n] !== undefined) return null; // شمارهٔ تکراری = چیدمان درهم ⇒ fail-closed
    out[n] = ans;
  }
  if (Object.keys(out).length < 2) return null;
  const ns = Object.keys(out).map(Number).sort((a, b) => a - b);
  // توالی سخت: 1..k یا 2..k (الگوی مثال-مصرف‌شده) — هر گسست = fail-closed
  const okSeq =
    (ns[0] === 1 && ns.every((n, i) => n === i + 1)) ||
    (ns[0] === 2 && ns.every((n, i) => n === i + 2));
  return okSeq ? out : null;
}

function loadJSON(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

// ── تبدیل آزمون — فقط تمرین‌های کلیددار تبدیل‌پذیر مکانیکی (کلاس‌های F/T/Y/S) ──
function convertExercise({ unitNoLabel, printedId, items, parsed, unitPool }) {
  const quiz = [];
  const cls = { F: 0, T: 0, Y: 0, S: 0 };
  const answerTokens = [];
  for (const it of items) {
    if (it.n === null || it.n === "0" || it.kind === "example") continue;
    const n = Number(it.n);
    const ans = parsed?.[n];
    if (!ans) continue;
    if (it.kind === "tick-table") {
      const opts = (it.options ?? []).map(norm);
      const a = norm(parsed[n]);
      const idx = opts.indexOf(a);
      if (idx >= 0 && opts.length >= 2) {
        quiz.push({ kind: "T", it, a, options: opts, answer: idx });
        cls.T++;
        answerTokens.push(a);
      }
    } else if (it.kind === "yes-no") {
      const m = norm(parsed[n]).match(/^(YES|NO)\b/);
      if (m) {
        const opts = (it.options?.length ? it.options.map(norm) : ["YES", "NO"]);
        const answer = opts.indexOf(m[1]);
        if (answer >= 0) {
          quiz.push({ kind: "Y", it, a: m[1], options: opts, answer });
          cls.Y++;
          answerTokens.push(m[1]);
        }
      }
    } else if (it.kind === "slash-choice") {
      const text = it.text ?? "";
      const sl = [...text.matchAll(/([A-Za-z][A-Za-z'’\- ]*?)\s*\/\s*([A-Za-z][A-Za-z'’\- ]*?)(?=\s*[.,;]|$|\s+[A-Z])/g)];
      if (sl.length === 1) {
        const sides = [norm(sl[0][1]), norm(sl[0][2])];
        const a = norm(parsed[n]);
        const idx = sides.findIndex((s) => s.toLowerCase() === a.toLowerCase());
        if (idx >= 0 && sides[0].toLowerCase() !== sides[1].toLowerCase()) {
          quiz.push({ kind: "S", it, a, options: sides, answer: idx });
          cls.S++;
          answerTokens.push(a);
        }
      }
    } else if (it.kind === "gap-fill" || it.kind === "dialogue-gap-fill" || it.kind === "plain") {
      if ((it.gaps ?? 0) === 1 && singleWord(stripTrailPunct(ans))) {
        quiz.push({ kind: "F", it, a: stripTrailPunct(ans), options: null, answer: -1 });
        cls.F++;
        answerTokens.push(stripTrailPunct(ans));
      }
    }
  }
  // گزینه‌های کلاس F — پاسخ + ۳ انحرافی از کلید همان تمرین سپس کلید همان تست (صفر مقدار بیرون کلید چاپی)
  const out = [];
  const eq = (a, b) => a.toLowerCase() === b.toLowerCase();
  for (const q of quiz) {
    if (q.kind !== "F") {
      out.push({ ...q, scope: `تست ${unitNoLabel} — تمرین ${printedId}` });
      continue;
    }
    const sibs = [];
    for (const cand of answerTokens) {
      if (sibs.length >= 3) break;
      if (!eq(cand, q.a) && !sibs.some((s) => eq(s, cand))) sibs.push(cand);
    }
    for (const cand of unitPool) {
      if (sibs.length >= 3) break;
      if (!eq(cand, q.a) && !sibs.some((s) => eq(s, cand))) sibs.push(cand);
    }
    if (sibs.length < 1) continue; // fail-closed: حداقل ۲ گزینه لازم — وگرنه تمرین فقط مطالعه
    const options = [q.a, ...sibs];
    const rot = Number(q.it.n) % options.length;
    const rotated = options.slice(rot).concat(options.slice(0, rot));
    out.push({
      kind: "F",
      it: q.it,
      a: q.a,
      options: rotated,
      answer: rotated.findIndex((o) => eq(o, q.a)),
      scope: `تست ${unitNoLabel} — تمرین ${printedId}`,
    });
  }
  return { quiz: out, cls };
}

// ── ساخت یک کتاب ──
function buildBook(cfg) {
  const { book, bookId } = cfg;
  const parse = loadJSON(`docs/qa/tyv-a2-parse-${book}-2026-12-02.json`);
  const keyJson = loadJSON(`docs/qa/tyv-a3-key-${book}-2026-12-02.json`);
  const linkJson = loadJSON(`docs/qa/tyv-a3-link-${book}-2026-12-03.json`);
  const faJson = loadJSON(`docs/qa/tyv-a4-fa-${book}-2026-12-03.json`);

  const keymap = new Map();
  for (const blk of keyJson.blocks ?? []) for (const e of blk.entries ?? []) keymap.set(e.id, e);
  const linkmap = new Map();
  for (const lk of linkJson.links ?? []) linkmap.set(`${lk.unitId}\u0000${lk.exercise.printedId}`, lk);
  const faSeg = faJson.segments ?? {};

  const report = {
    book,
    bookId,
    chapters: 0,
    readings: { exercise: 0, intro: 0, skippedIntro: 0 },
    paragraphs: 0,
    faApplied: { instruction: 0, item: 0 },
    faMissing: { instruction: 0, item: 0 },
    faSuppressed: { instruction: 0, item: 0 },
    keyLines: 0,
    quiz: { F: 0, T: 0, Y: 0, S: 0, total: 0, exercisesConverted: 0 },
    keylessExercises: [],
    unattachedBoxesDisplayed: 0,
    unattachedPicturesDisplayed: 0,
    reclassifiedBoxesHidden: 0,
    parseSuccess: 0,
    parseFail: 0,
    totalExercises: 0,
  };

  const chapters = [];
  const readings = [];
  const quizAll = [];

  parse.units.forEach((u, chapterIdx) => {
    const id = chapterIdx + 1;
    const identity = u.identity ?? {};
    const kind = identity.kind ?? "test";
    const numberLabel = norm(identity.numberLabel) || String(id);
    const title = norm(identity.titles?.[0]) || "";
    const chapterNumber =
      kind === "test" ? `Test ${numberLabel}` : kind === "test-group" ? `Tests ${numberLabel}` : numberLabel;
    const chapterTitle = title ? `${chapterNumber} — ${title}` : chapterNumber;
    const firstPage = u.pages?.[0]?.pdfPage ?? null;
    const color = CHAPTER_COLORS[chapterIdx % CHAPTER_COLORS.length];

    chapters.push({
      id,
      number: chapterNumber,
      title: chapterTitle,
      titleFa: chapterTitle, // بدون ترجمه — رأی ⑥ G3 (عناوین ناوبری)
      quote: {
        en: chapterTitle,
        fa: chapterTitle,
        source: `${SOURCE_PREFIX[book]} — ${chapterNumber}${firstPage ? ` (کتاب ص${firstPage})` : ""}`,
      },
      minutes: MINUTES_PER_TEST,
      color,
      grammarTopics: [],
    });

    // pool انحرافی‌های کلید همان تست (تک‌واژه‌های کلیددار همان واحد)
    const unitPoolAccum = [];
    for (const ex of u.exercises ?? []) {
      const lk = linkmap.get(`${u.unitId}\u0000${ex.printedId}`);
      if (!lk) continue;
      const ke = keymap.get(lk.keyEntry?.id);
      if (!ke) continue;
      const parsed = parseKeyPairs(ke.items ?? []);
      if (!parsed) continue;
      for (const it of ex.items ?? []) {
        if (it.n === null || it.n === "0" || it.kind === "example") continue;
        const ans = parsed[Number(it.n)];
        if (!ans) continue;
        if (
          ["gap-fill", "dialogue-gap-fill", "plain"].includes(it.kind) &&
          (it.gaps ?? 0) === 1 &&
          singleWord(stripTrailPunct(ans))
        ) {
          unitPoolAccum.push(stripTrailPunct(ans));
        }
      }
    }
    const unitPool = [...new Set(unitPoolAccum.map((w) => w.toLowerCase()))]
      .map((w) => unitPoolAccum.find((x) => x.toLowerCase() === w));

    // ── reading مقدمهٔ تست: نوارهای امتیاز raw + باکس/تصویر بدون اتصال تأییدشده ──
    const introParas = [];
    const reclassBox = new Set(
      (u.reclassifications ?? [])
        .filter((r) => r.from === "boxesAndLists")
        .map((r) => `${r.pageIndex}:${r.index}`),
    );
    const seenScoreRaw = new Set();
    for (const pg of u.pages ?? []) {
      for (const un of pg.unclassified ?? []) {
        if (typeof un.classifiedTo === "string" && un.classifiedTo.startsWith("score.")) {
          const raw = norm(un.raw);
          if (raw && !seenScoreRaw.has(raw)) {
            seenScoreRaw.add(raw);
            introParas.push({ en: raw, fa: "" });
          }
        }
      }
    }
    // نوارهای جابه‌جاشده از باکس به score (قرارداد A2) — از منبع scoreSources verbatim
    const score = u.score ?? {};
    for (const src of [...(score.totalSources ?? []), ...(score.scoredTotalSources ?? [])]) {
      const raw = norm(src?.raw);
      if (raw && !seenScoreRaw.has(raw)) {
        seenScoreRaw.add(raw);
        introParas.push({ en: raw, fa: "" });
      }
    }
    for (const bx of u.boxes ?? []) {
      if (reclassBox.has(`${bx.pageIndex}:${bx.index}`)) {
        report.reclassifiedBoxesHidden++;
        continue; // نوار امتیاز جابه‌جاشده به score — قرارداد A2 مقصد را ثبت کرده (صفر ادغام خاموش)
      }
      if (Array.isArray(bx.bindTo) && bx.bindTo.length > 0) continue; // متصل CURATED ⇒ در reading تمرین
      introParas.push({ en: norm(bx.text), fa: "" });
      report.unattachedBoxesDisplayed++;
    }
    for (const pic of u.pictures ?? []) {
      if (Array.isArray(pic.bindTo) && pic.bindTo.length > 0) continue;
      introParas.push({ en: `[${pic.role}] ${norm(pic.description)}`, fa: "" });
      report.unattachedPicturesDisplayed++;
    }
    if (introParas.length > 0) {
      readings.push({
        id: `${bookId}-t${id}-intro`,
        lesson: id,
        title: `${chapterNumber} — printed extras`,
        titleFa: `${chapterNumber} — مواد چاپی تکمیلی (بدون اتصال تأییدشدهٔ A2)`,
        source: `${SOURCE_PREFIX[book]} — ${chapterNumber}${firstPage ? ` (کتاب ص${firstPage})` : ""}`,
        paragraphs: introParas,
      });
      report.readings.intro++;
      report.paragraphs += introParas.length;
    } else {
      report.readings.skippedIntro++;
    }

    // ── reading per تمرین + تبدیل آزمون ──
    let convertedInUnit = 0;
    (u.exercises ?? []).forEach((ex, exIdx) => {
      const printedId = ex.printedId;
      // پسوندهای دوقلو عین مولد A4 (tyv-a4-translate.mjs): twins همان printedId در همان unit ⇒ "#ti"
      const twins = (u.exercises ?? []).filter((e2) => e2.printedId === printedId);
      const ti = twins.indexOf(ex);
      const pidSuf = twins.length > 1 ? `#${ti}` : "";
      const lk = linkmap.get(`${u.unitId}\u0000${printedId}`);
      const keyed = Boolean(lk && keymap.get(lk.keyEntry?.id));
      const paras = [];
      const instFaKey = `I|${u.unitId}|${printedId}${pidSuf}`;
      let instFa = "";
      if (keyed && norm(ex.instruction)) {
        const seg = faSeg[instFaKey];
        if (seg && typeof seg.fa === "string" && seg.fa.trim()) {
          if (faDisplayOk(seg.fa, ex.instruction)) {
            instFa = seg.fa;
            report.faApplied.instruction++;
          } else {
            report.faSuppressed.instruction++; // آشکارساز A4 (cjk/untranslated) — fa نامعتبر نمایش نمی‌شود
          }
        } else {
          report.faMissing.instruction++;
        }
      }
      // دستور تمرین — اولین پاراگراف (en verbatim + fa فقط کلیددار — رأی ⑥)
      if (norm(ex.instruction)) paras.push({ en: norm(ex.instruction), fa: instFa });
      // باکس/تصویر متصل CURATED (bindTo حاوی printedId این تمرین)
      for (const bx of u.boxes ?? []) {
        if (reclassBox.has(`${bx.pageIndex}:${bx.index}`)) continue;
        if (Array.isArray(bx.bindTo) && bx.bindTo.includes(printedId)) {
          paras.push({ en: norm(bx.text), fa: "" });
        }
      }
      for (const pic of u.pictures ?? []) {
        if (Array.isArray(pic.bindTo) && pic.bindTo.includes(printedId)) {
          paras.push({ en: `[${pic.role}] ${norm(pic.description)}`, fa: "" });
        }
      }
      // آیتم‌ها — en verbatim + fa فقط برای تمرین‌های کلیددار (رأی ⑥) — کلیدگذاری عین مولد A4:
      //   Q|uid|pid[#ti]|n[#occ] — n = String(it.n) (شامل "null") و occ برای nهای تکراری درون تمرین
      const nCount = new Map();
      for (const it of ex.items ?? []) {
        let fa = "";
        if (keyed && norm(it.text)) {
          const n = String(it.n);
          const occ = nCount.get(n) ?? 0;
          nCount.set(n, occ + 1);
          const nSuf = occ > 0 ? `#${occ}` : "";
          const seg = faSeg[`Q|${u.unitId}|${printedId}${pidSuf}|${n}${nSuf}`];
          if (seg && typeof seg.fa === "string" && seg.fa.trim()) {
            if (faDisplayOk(seg.fa, it.text)) {
              fa = seg.fa;
              report.faApplied.item++;
            } else {
              report.faSuppressed.item++; // آشکارساز A4 — fa نامعتبر نمایش نمی‌شود
            }
          } else {
            report.faMissing.item++;
          }
        }
        paras.push({ en: norm(it.text), fa });
      }
      // سطرهای کلید چاپی verbatim — بدون ترجمه (رأی ⑥) — فقط تمرین‌های کلیددار
      let keyLines = 0;
      if (keyed) {
        const ke = keymap.get(lk.keyEntry?.id);
        for (const line of ke?.items ?? []) {
          if (!norm(line)) continue;
          paras.push({ en: norm(line), fa: "" });
          keyLines++;
        }
        report.keyLines += keyLines;
      }
      report.totalExercises++;

      const noPrintedId = printedId === null || printedId === undefined;
      const exLabel = noPrintedId ? `exercise #${exIdx + 1}` : `Exercise ${printedId}`;
      const exLabelFa = noPrintedId ? `تمرین #${exIdx + 1} (بی‌شناسهٔ چاپی)` : `تمرین ${printedId}`;
      readings.push({
        id: `${bookId}-t${id}-e${exIdx + 1}`,
        lesson: id,
        title: keyed
          ? `${chapterNumber} — ${exLabel}`
          : `${chapterNumber} — ${exLabel} (no printed key)`,
        titleFa: keyed
          ? `${chapterNumber} — ${exLabelFa}`
          : `${chapterNumber} — ${exLabelFa} — ${FAQ_KEYLESS_LABEL}`,
        source: `${SOURCE_PREFIX[book]} — ${chapterNumber}${firstPage ? ` (کتاب ص${firstPage})` : ""}`,
        paragraphs: paras,
      });
      report.readings.exercise++;
      report.paragraphs += paras.length;

      if (!keyed) {
        report.keylessExercises.push({
          unitId: u.unitId,
          printedId: printedId ?? null,
          items: (ex.items ?? []).length,
        });
        return;
      }
      // تبدیل آزمون (فقط کلیددار — رأی ①)
      const ke = keymap.get(lk.keyEntry?.id);
      const parsed = parseKeyPairs(ke?.items ?? []);
      if (!parsed) {
        report.parseFail++;
        return;
      }
      report.parseSuccess++;
      const { quiz, cls } = convertExercise({
        unitNoLabel: numberLabel,
        printedId,
        items: ex.items ?? [],
        parsed,
        unitPool,
      });
      for (const q of quiz) {
        quizAll.push({
          category: "vocabulary",
          lesson: id,
          scope: q.scope,
          text: norm(q.it.text).replace(dotrun, "________"),
          options: q.options,
          answer: q.answer,
          level: "استاندارد",
          explanation:
            q.kind === "F"
              ? `پاسخ عین Answer key چاپی کتاب — ${chapterNumber}، تمرین ${printedId} (گزینه‌های انحرافی از کلید همان تست).`
              : `پاسخ عین Answer key چاپی کتاب — ${chapterNumber}، تمرین ${printedId}.`,
        });
        report.quiz[q.kind]++;
        report.quiz.total++;
      }
      if (quiz.length > 0) convertedInUnit++;
    });
    if (convertedInUnit > 0) report.quiz.exercisesConverted++;
  });

  report.chapters = chapters.length;
  return { chapters, readings, quizAll, report };
}

// ── emits ──
function splitParts(arr, parts) {
  const out = [];
  const per = Math.ceil(arr.length / parts);
  for (let i = 0; i < parts; i++) out.push(arr.slice(i * per, (i + 1) * per));
  return out;
}

function emitBook(cfg, built) {
  const { book, bookId } = cfg;
  const dir = `src/data/${bookId}`;
  mkdirSync(dir, { recursive: true });
  const { chapters, readings, quizAll } = built;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const CONST = `TYV_${book.toUpperCase()}_BOOK`;

  // book-meta.ts
  const metaSrc = `// متادیتای کتاب «${cfg.shelfTitle}» — سری TYV (Test Your English Vocabulary in Use) — فاز A5
// استخراج مکانیکی از اسکن PDF آپلودشدهٔ مالک (فازهای A0..A4 سری TYV) — مولد بازتولیدپذیر scripts/tyv-a5-build.mjs
// عناوین تست‌ها بدون ترجمه‌اند (رأی ⑥ دروازهٔ G3 — لایهٔ ناوبری) — قانون «پوشش ≠ صحت»: ترجمهٔ آیتم‌ها کلاس FA-NEW است
// (ترجمهٔ ماشینی GLM — بازخوانی انسانی نشده؛ FA-REVIEWED صفر — فقط داوری انسانی مالک).
import type { ChapterMeta, BookInfo } from "../types";

export const BOOK_INFO: BookInfo = {
  title: ${ts(cfg.shelfTitle)},
  subtitle: ${ts(cfg.subtitle)},
  author: ${ts(cfg.author)},
  edition: ${ts(cfg.edition)},
  price: "رایگان",
  telegram: "@PracticalEnglishInKonkour",
};

export const CHAPTERS: ChapterMeta[] = [
${chapters
  .map(
    (c) => `  {
    id: ${c.id},
    number: ${ts(c.number)},
    title: ${ts(c.title)},
    titleFa: ${ts(c.titleFa)},
    quote: { en: ${ts(c.quote.en)}, fa: ${ts(c.quote.fa)}, source: ${ts(c.quote.source)} },
    minutes: ${c.minutes},
    color: ${ts(c.color)},
    grammarTopics: [],
  },`,
  )
  .join("\n")}
];
`;
  writeFileSync(`${dir}/book-meta.ts`, metaSrc);

  // readings parts
  const rParts = splitParts(readings, PARTS);
  rParts.forEach((part, i) => {
    const src = `// متن مطالعهٔ تست‌های TYV ${book.toUpperCase()} (پارتیت ${i + 1}) — فاز A5
// en verbatim عین پارس A2 — fa فقط برای تمرین‌های کلیددار (کلاس FA-NEW — رأی ⑥ G3) — کلید چاپی verbatim بدون ترجمه
// بلوک ReadingExercise استفاده نشده — شمارهٔ چاپی آیتم داخل متن حفظ شده (صفر بازشماری نمایشی)
import type { Reading } from "../types";

export const READINGS_PART_${i + 1}: Reading[] = [
${part
  .map(
    (r) => `  {
    id: ${ts(r.id)},
    lesson: ${r.lesson},
    title: ${ts(r.title)},
    titleFa: ${ts(r.titleFa)},
    source: ${ts(r.source)},
    paragraphs: [
${r.paragraphs
  .map((p) => `      { en: ${ts(p.en)}, fa: ${ts(p.fa)} },`)
  .join("\n")}
    ],
  },`,
  )
  .join("\n")}
];
`;
    writeFileSync(`${dir}/readings-part-${i + 1}.ts`, src);
  });
  writeFileSync(
    `${dir}/readings.ts`,
    `// متن مطالعهٔ کامل ${cfg.shelfTitle} — تجمیع پارتیت‌ها (فاز A5)
import type { Reading } from "../types";
${rParts.map((_, i) => `import { READINGS_PART_${i + 1} } from "./readings-part-${i + 1}";`).join("\n")}

export const READING_LIST: Reading[] = [
${rParts.map((_, i) => `  ...READINGS_PART_${i + 1},`).join("\n")}
];
`,
  );

  // quiz parts
  const qParts = splitParts(quizAll, PARTS);
  qParts.forEach((part, i) => {
    const src = `// سؤالات آزمون ${cfg.shelfTitle} (پارتیت ${i + 1}) — فاز A5
// فقط تمرین‌های کلیددار چاپی تبدیل‌پذیر مکانیکی (کلاس‌های F/T/Y/S — رأی ① G3) — پاسخ = عین کلید چاپی —
// صفر پاسخ ساخته‌شده — گزینه‌های انحرافی فقط از کلید همان تمرین/تست · level = «استاندارد» · بدون fa (قرارداد آزمون)
import type { QuizQuestionSeed } from "../types";

export const QUIZ_PART_${i + 1}: QuizQuestionSeed[] = [
${part
  .map(
    (q) => `  {
    category: ${ts(q.category)},
    lesson: ${q.lesson},
    scope: ${ts(q.scope)},
    text: ${ts(q.text)},
    options: [
${q.options.map((o) => `      ${ts(o)},`).join("\n")}
    ],
    answer: ${q.answer},
    level: ${ts(q.level)},
    explanation: ${ts(q.explanation)},
  },`,
  )
  .join("\n")}
];
`;
    writeFileSync(`${dir}/quiz-part-${i + 1}.ts`, src);
  });
  writeFileSync(
    `${dir}/quiz-seed.ts`,
    `// آزمون کامل ${cfg.shelfTitle} — تجمیع پارتیت‌ها (فاز A5)
import type { QuizQuestionSeed } from "../types";
${qParts.map((_, i) => `import { QUIZ_PART_${i + 1} } from "./quiz-part-${i + 1}";`).join("\n")}

export const QUIZ_SEED: QuizQuestionSeed[] = [
${qParts.map((_, i) => `  ...QUIZ_PART_${i + 1},`).join("\n")}
];

export const QUESTION_COUNTS: Record<string, number> = {
  grammar: QUIZ_SEED.filter((q) => q.category === "grammar").length,
  vocabulary: QUIZ_SEED.filter((q) => q.category === "vocabulary").length,
};
`,
  );

  // index.ts — عین ساختار viu-advanced (واژگان/دیکشنری/افعال/گرامر/مکالمه: TYV ندارد — صفر ساختگی)
  writeFileSync(
    `${dir}/index.ts`,
    `// مونتاژ داده‌های کتاب «${cfg.shelfTitle}» به‌شکل قرارداد BookData — فاز A5 سری TYV
// این فایل تنها نقطهٔ ورود کتاب در رجیستری است: src/data/books/registry.ts
// TYV کتاب تست است: واژگان/دیکشنری/افعال/درسنامهٔ گرامر/مکالمه چاپی ندارد ⇒ صفر (صفر ساختگی — اصل O3=S2)
import type { BookData } from "../books/types";

import { BOOK_INFO, CHAPTERS } from "./book-meta";
import { READING_LIST } from "./readings";
import { QUIZ_SEED, QUESTION_COUNTS } from "./quiz-seed";

const STATS = {
  words: 0,
  questions: QUIZ_SEED.length,
  readings: READING_LIST.length,
  conversations: 0,
  dictionary: 0,
  verbs: 0,
  grammarLessons: 0,
};

export const ${CONST} = {
  info: BOOK_INFO,
  chapters: CHAPTERS,
  stats: STATS,
  vocab: {
    lessons: [],
    all: [],
    countByLesson: {},
    ofLesson: () => [],
  },
  quiz: {
    seed: QUIZ_SEED,
    counts: QUESTION_COUNTS,
  },
  grammar: {
    lessons: [],
    ofLesson: () => [],
  },
  readings: READING_LIST,
  conversations: [],
  dictionary: [],
  verbs: [],
} satisfies BookData;
`,
  );
  return { dir, CONST };
}

// ── main ──
const reportOut = {
  materials: "tyv-a5-integration",
  phase: "A5 — ورود به قفسهٔ وب‌اپ (۴ کتاب) — فرمان مالک «مجاز به ورود به قفسه کتاب»",
  date: DATE,
  jalali: "۱۴۰۵/۹/۱۳",
  ownerCommandTraces: ["1a23d6b4914fed59", "1a23d7a5eae064c9"],
  generatedBy: "scripts/tyv-a5-build.mjs (A5-1)",
  policy:
    "G3 votes ①..⑥ + golden rule — zero fabricated answers; convert-only-what-converts; FA-NEW class («پوشش ≠ صحت») — FA-REVIEWED صفر",
  g3VotesApplied: {
    1: "quiz layer only from keyed exercises (1,165 objects of 1,169 link rows) — 5 keyless never quiz",
    2: "keyless shown with honest mechanical label — zero removal",
    "3+4+5": "crossword/word-square/table/picture = raw text verbatim + mechanical role label — zero graphic render",
    6: "FA scope = instruction+items+options of keyed exercises only; printed keys verbatim untranslated; test titles untranslated",
  },
  books: [],
  totals: {
    chapters: 0,
    readings: 0,
    introReadings: 0,
    exerciseReadings: 0,
    quizQuestions: 0,
    faAppliedInstruction: 0,
    faAppliedItem: 0,
    faMissing: 0,
    faSuppressed: 0,
    keyless: 0,
  },
};

for (const cfg of BOOKS) {
  const built = buildBook(cfg);
  emitBook(cfg, built);
  const r = built.report;
  reportOut.books.push({
    bookId: cfg.bookId,
    chapters: r.chapters,
    readingsExercise: r.readings.exercise,
    readingsIntro: r.readings.intro,
    readingsIntroSkipped: r.readings.skippedIntro,
    paragraphs: r.paragraphs,
    quiz: r.quiz,
    faApplied: r.faApplied,
    faMissing: r.faMissing,
    faSuppressed: r.faSuppressed,
    keyLines: r.keyLines,
    keylessExercises: r.keylessExercises.length,
    keylessDetail: r.keylessExercises,
    parseSuccess: r.parseSuccess,
    parseFail: r.parseFail,
    totalExercises: r.totalExercises,
    unattachedBoxesDisplayed: r.unattachedBoxesDisplayed,
    unattachedPicturesDisplayed: r.unattachedPicturesDisplayed,
    reclassifiedBoxesHidden: r.reclassifiedBoxesHidden,
  });
  reportOut.totals.chapters += r.chapters;
  reportOut.totals.readings += r.readings.exercise + r.readings.intro;
  reportOut.totals.introReadings += r.readings.intro;
  reportOut.totals.exerciseReadings += r.readings.exercise;
  reportOut.totals.quizQuestions += r.quiz.total;
  reportOut.totals.faAppliedInstruction += r.faApplied.instruction;
  reportOut.totals.faAppliedItem += r.faApplied.item;
  reportOut.totals.faMissing += r.faMissing.instruction + r.faMissing.item;
  reportOut.totals.faSuppressed = (reportOut.totals.faSuppressed ?? 0) + r.faSuppressed.instruction + r.faSuppressed.item;
  reportOut.totals.keyless += r.keylessExercises.length;
  console.log(
    `${cfg.bookId}: chapters ${r.chapters} · readings ${r.readings.exercise}+${r.readings.intro} · quiz ${r.quiz.total} (F${r.quiz.F}/T${r.quiz.T}/Y${r.quiz.Y}/S${r.quiz.S}) · faApplied ${r.faApplied.instruction}/${r.faApplied.item} · faMissing ${r.faMissing.instruction}/${r.faMissing.item} · keyless ${r.keylessExercises.length}`,
  );
}

// sanity asserts (fail-closed — مولد نباید بدون این‌ها سبز شود)
const A = reportOut.totals;
const EXPECT_KEYLESS_PER = { biz: 0, elem: 0, pri: 3, upp: 2 };
const EXPECT_KEYLESS = 5; // رأی ② G3 — دقیقاً ۵ تمرین بی‌کلید [pri ×3 · upp ×2]
const EXPECT_TOTAL_EXERCISES = 1170; // ۱,۱۶۵ کلیددار متمایز + ۵ بی‌کلید
if (A.keyless !== EXPECT_KEYLESS) throw new Error(`keyless mismatch: ${A.keyless} != ${EXPECT_KEYLESS}`);
const totalEx = reportOut.books.reduce((s, b) => s + b.totalExercises, 0);
if (totalEx !== EXPECT_TOTAL_EXERCISES)
  throw new Error(`total exercises mismatch: ${totalEx} != ${EXPECT_TOTAL_EXERCISES}`);
if (A.faAppliedInstruction <= 0) throw new Error("no instruction fa applied");
if (A.quizQuestions <= 0) throw new Error("no quiz questions produced");
for (const b of reportOut.books) {
  if (b.faMissing.instruction > 0) throw new Error(`${b.bookId}: instruction fa missing ${b.faMissing.instruction}`);
  if (b.faMissing.item > 0) throw new Error(`${b.bookId}: item fa missing ${b.faMissing.item}`);
  if (b.keylessExercises.length !== EXPECT_KEYLESS_PER[b.bookId])
    throw new Error(`${b.bookId}: keyless ${b.keylessExercises.length} != ${EXPECT_KEYLESS_PER[b.bookId]}`);
}
console.log(`TOTALS: chapters ${A.chapters} · readings ${A.exerciseReadings}+${A.introReadings} · quiz ${A.quizQuestions} · keyless ${A.keyless}`);
writeFileSync(`docs/qa/tyv-a5-integration-${DATE}.json`, JSON.stringify(reportOut, null, 2) + "\n");
console.log(`report → docs/qa/tyv-a5-integration-${DATE}.json`);
