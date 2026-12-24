// 4ew1 — A4 موج W2 — موج اصلاح هدفمند (گزینهٔ ① رأی G4-W2 مالک — trace 1a2a7676814395f9).
// منشور: docs/qa/4ew1-a4-translation-plan-2026-12-23.md (قرارداد 4ew1-a4-fa-w2-v1 — R1..R10 پابرجا)
// ثبت رأی: docs/qa/4ew1-g4-w2-decision-2026-12-24.md · الگوی اجرا: scripts/4ew1-a4-w1-repair.mjs (عین گرامر موج اصلاح W1)
// گزارش پسا-موج: docs/qa/4ew1-a4-w2-repair-report-2026-12-24.md
//
// دامنهٔ مصوب این موج (عین گزینهٔ ① مواد G4-W2):
//   الف) ۳۱ یافتهٔ مکانیکی sweep-W2 = ۵ لاتین درون‌واژه‌ای (۴ آلودگی نیم‌واژه‌ای قطعی + ۱ هم‌جوارگی سرواژه-پس‌وند)
//        + ۲۶ مغایرت پاریتهٔ bold (۱۹ حذف کامل + ۷ دوتایی‌سازی) — تعمیر با تعمیر مکانیکی قطعی قطعه‌به‌قطعه
//        (assert قبل/بعد بایت‌به‌بیت — fail-closed) — صفر فراخوان AI لازم (تمام ۳۱ مورد مکانیکی‌پذیر قطعی —
//        برخلاف موج W1 که یک بازترجمهٔ API تک‌قطعه‌ای داشت).
//   ب) مردودی‌های داوری ماشینی (۳۱ مورد — n=۲۳۴ — seed 20261223) ⇒ «پروتکل موردی همیشه‌باز» —
//        رجیستری tracked با وضعیت OPEN — هیچ موردی خودکار بسته نمی‌شود؛ بستن/گذار FA-REVIEWED
//        هر مورد فقط با داوری انسانی مالک + ۱ مورد مکانیکی-تعمیرشدهٔ قابل-بازداوری مالک (8f516749 UFO — مواد §D-۱).
//   پ) صفر نمونه‌گیری مجدد/کالیبراسیون داور (گزینهٔ ② رأی داده نشد) — صفر نمونه‌گیری انسانی (گزینهٔ ③) —
//        صفر W3 — صفر سیم‌کشی/seed.
//
// قرارداد پابرجا 4ew1-a4-fa-w2-v1: R3 fail-closed بازتولید · R9 صفر تغییر src/data/کد محصول/API/Schema/db/UI/رجیستری —
// خروجی فقط به‌روزرسانی کش FA-NEW + آرتیافت‌های QA در docs/qa. مرز: W3 فقط با فرمان مستقل مالک.

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FA = "docs/qa/4ew1-a4-w2-fa-2026-12-23.json";
const SWEEP_PRE = "docs/qa/4ew1-a4-w2-sweep-2026-12-23.json";
const SWEEP_OUT = "docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json";
const PROOF_OUT = "docs/qa/4ew1-a4-w2-repair-proof-2026-12-24.json";
const REGISTRY_OUT = "docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json";
const SAMPLE = "docs/qa/4ew1-a4-w2-fa-sample-2026-12-23.json";

const VOTE = {
  trace: "1a2a7676814395f9",
  session: "web-db5d9cf8-c8eb-44ee-996c-ef41ac30f574",
  channel: "zai-web",
  option: "① (توصیهٔ مجری) — رأی مالک: «ادامه بده / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی — ۱۰بندی]» — بلافاصله زیر سربرگ تأیید-قفلی که تنها گام بعدی ممکن را صریحاً «G4-W2 ⛔ رأی شما روی مواد W2» نام‌برده بود — عین گرامر رأی G4-W1 (trace 1a2a2b714b102d51) و فرمان W2 (trace 1a2a319d93e96899)",
  scope: "پذیرش W2 + موج اصلاح هدفمند W2 (۳۱ یافتهٔ مکانیکی + مردودی‌های داوری با پروتکل موردی همیشه‌باز) — سپس W3 (متن‌ها+تمرین‌ها) فقط با فرمان مستقل مالک",
};

// اعداد قطعی منشور W2 (fail-closed — عین اسکریپت ترجمه)
const EXPECT = { fieldSegments: 600, fieldChars: 29291, unique: 600, uniqueChars: 29291 };
const EXPECT_NULL = { count: 0 };

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);

// ---------- تعمیرهای مکانیکی قطعی (قبل/بعد بایت‌به‌بیت — fail-closed) ----------
// ۴ آلودگی نیم‌واژه‌ای + ۱ ZWNJ سرواژه + ۱۹ باز-افزایی جفت bold روی معادل واقعی واژهٔ هدف +
// ۷ حذف جفت نخست دوتایی‌سازی (جفت دوم = معادل واقعی واژهٔ هدف — نگهداشت)
const MECHANICAL = [
  // — ۵ لاتین درون‌واژه‌ای (مواد G4-W2 §D-۱) —
  { h: "98964c46", field: "u15|w.4.example", type: "halfword-token-replace", note: "آلودگی نیم‌واژه‌ای «بشقپasta» (بشق+پasta — plate of spaghetti) ⇒ «بشقاب کامل پاستا» — نگهداشت bold **خورد** (consumed)",
    before: "جک یک بشقپasta کامل **خورد**.",
    after: "جک یک بشقاب کامل پاستا **خورد**." },
  { h: "6a99783e", field: "u22|w.15.example", type: "halfword-token-replace", note: "آلودگی نیم‌واژه‌ای «**پlates**» (پ+lates — my plate) ⇒ «**بشقابم**» — نگهداشت bold روی معادل واژهٔ هدف plate",
    before: "من **پlates** را پایین گذاشتم تا بتوانم کمی غذا رویش بگذارم.",
    after: "من **بشقابم** را پایین گذاشتم تا بتوانم کمی غذا رویش بگذارم." },
  { h: "7b098313", field: "u24|w.6.example", type: "halfword-token-replace", note: "آلودگی نیم‌واژه‌ای «رIVER» (ر+IVER — the river) ⇒ «رودخانه» — نگهداشت bold **سمت** (direction)",
    before: "به این **سمت** ۱۰ دقیقه بروید، و به رIVER خواهید رسید.",
    after: "به این **سمت** ۱۰ دقیقه بروید، و به رودخانه خواهید رسید." },
  { h: "1f922b9a", field: "u29|w.6.example", type: "halfword-token-replace", note: "آلودگی نیم‌واژه‌ای «ماchine» (ما+chine — The machine) ⇒ «ماشین» — نگهداشت bold **نیم** (half)",
    before: "ماchine می‌تواند کتاب را به **نیم** تقسیم کند.",
    after: "ماشین می‌تواند کتاب را به **نیم** تقسیم کند." },
  { h: "8f516749", field: "u30|w.10.example", type: "zwj-acronym-separate", note: "هم‌جوارگی سرواژه-پس‌وند «UFOها» ⇒ «UFO‌ها» (درج ZWNJ U+200C) — نگهداشت سرواژهٔ لاتین عین مبدأ (EN «UFOs» — R10 نام‌خاص/معادل-ندار مشروع مواد §D-۱) + رفع یافتهٔ مکانیکی هم‌جوارگی — مورد محتمل-مشروع — بازداوری مالک باز (رجیستری همیشه‌باز)",
    before: "او از تصاویر به عنوان **شواهد** استفاده کرد که UFOها واقعی هستند.",
    after: "او از تصاویر به عنوان **شواهد** استفاده کرد که UFO\u200Cها واقعی هستند." },
  // — ۱۹ حذف کامل bold ⇒ باز-افزایی جفت روی معادل واقعی واژهٔ هدف —
  { h: "5ff159b0", field: "u01|w.19.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «هفتهٔ» (week — next week) عین مبدأ",
    before: "تو هفتهٔ آینده چه کاری انجام می‌دهی؟",
    after: "تو **هفتهٔ** آینده چه کاری انجام می‌دهی؟" },
  { h: "7e135cd3", field: "u01|w.20.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «شراب» (wine — both red and white wine) عین مبدأ",
    before: "فروشگاه هم شراب قرمز و هم سفید را داشت.",
    after: "فروشگاه هم **شراب** قرمز و هم سفید را داشت." },
  { h: "f40cee7d", field: "u03|w.17.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «ناگهان» (suddenly) عین مبدأ",
    before: "وقتی دوستانم ناگهان فریاد زدند، «تولدت مبارک!»، شگفت‌زده شدم.",
    after: "وقتی دوستانم **ناگهان** فریاد زدند، «تولدت مبارک!»، شگفت‌زده شدم." },
  { h: "03960c0e", field: "u06|w.9.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «شکاف» (gulf — a gulf between) عین مبدأ",
    before: "از زمانی که پدر و مادرشان فوت شده، شکاف بزرگی بین جیمز و تونی وجود داشته است.",
    after: "از زمانی که پدر و مادرشان فوت شده، **شکاف** بزرگی بین جیمز و تونی وجود داشته است." },
  { h: "7b5ca79f", field: "u06|w.15.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «گفته شده» (spoken — what has been spoken) عین مبدأ",
    before: "ما نمی‌توانیم آنچه گفته شده را پس بگیریم.",
    after: "ما نمی‌توانیم آنچه **گفته شده** را پس بگیریم." },
  { h: "00d89844", field: "u12|w.1.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «تنها» (alone — to be alone) عین مبدأ",
    before: "پسر می‌خواست تنها بماند تا فکر کند.",
    after: "پسر می‌خواست **تنها** بماند تا فکر کند." },
  { h: "abce033a", field: "u12|w.3.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «مقاله‌ای» (article — the article) عین مبدأ",
    before: "مقاله‌ای را در روزنامه درباره مسابقه فوتبال خواندی؟",
    after: "**مقاله‌ای** را در روزنامه درباره مسابقه فوتبال خواندی؟" },
  { h: "8d306d21", field: "u12|w.17.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «فضای» (space — much space) عین مبدأ",
    before: "فضای زیادی برای چیزها در خانه کوچکم ندارم.",
    after: "**فضای** زیادی برای چیزها در خانه کوچکم ندارم." },
  { h: "ecbb4cae", field: "u13|w.19.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «گنج» (treasure — the buried treasure) عین مبدأ",
    before: "آن‌ها وقتی گنج دفن‌شده را پیدا کردند، بسیار ثروتمند شدند.",
    after: "آن‌ها وقتی **گنج** دفن‌شده را پیدا کردند، بسیار ثروتمند شدند." },
  { h: "cce1dfca", field: "u13|w.20.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «خواست» (urged) عین مبدأ",
    before: "او از آن‌ها خواست داستانش را باور کنند.",
    after: "او از آن‌ها **خواست** داستانش را باور کنند." },
  { h: "20e72212", field: "u14|w.5.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «امتحان» (exam — the math exam) عین مبدأ",
    before: "برای امتحان ریاضی روی تخته، چند سؤال تمرینی حل کردم.",
    after: "برای **امتحان** ریاضی روی تخته، چند سؤال تمرینی حل کردم." },
  { h: "eab5c686", field: "u14|w.11.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «رمان» (novel — a great novel) عین مبدأ",
    before: "او یک رمان عالی دربارهٔ چین باستان نوشت.",
    after: "او یک **رمان** عالی دربارهٔ چین باستان نوشت." },
  { h: "6025f708", field: "u15|w.11.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «اشتباهی» (mistake — make a mistake) عین مبدأ",
    before: "مدیرم همیشه وقتی من اشتباهی می‌کنم فریاد می‌زند.",
    after: "مدیرم همیشه وقتی من **اشتباهی** می‌کنم فریاد می‌زند." },
  { h: "57985c1a", field: "u15|w.15.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «مسابقه» (race — won the race) عین مبدأ",
    before: "پل یک دویدن سریع است، پس به راحتی مسابقه را برد.",
    after: "پل یک دویدن سریع است، پس به راحتی **مسابقه** را برد." },
  { h: "99d9b971", field: "u15|w.20.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «هنوز» نخست (yet — can't go out yet؛ هنوز دوم = still عین مبدأ غیر-bold)",
    before: "ما هنوز نمی‌توانیم بیرون برویم؛ هنوز در حال خوردن هستیم.",
    after: "ما **هنوز** نمی‌توانیم بیرون برویم؛ هنوز در حال خوردن هستیم." },
  { h: "3978673e", field: "u18|w.5.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «کیک» (cake — birthday cake) عین مبدأ",
    before: "چه کیک تولد زیبایی!",
    after: "چه **کیک** تولد زیبایی!" },
  { h: "e373119e", field: "u19|w.2.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «استخوان» (bone — a nice bone) عین مبدأ",
    before: "من یک استخوان خوب برای سگم به خانه آوردم.",
    after: "من یک **استخوان** خوب برای سگم به خانه آوردم." },
  { h: "cbb20629", field: "u25|w.13.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «طیفی» (range — a range of cars) عین مبدأ",
    before: "من طیفی از ماشین‌ها برای انتخاب دیدم.",
    after: "من **طیفی** از ماشین‌ها برای انتخاب دیدم." },
  { h: "02434103", field: "u29|w.1.example", type: "bold-readd", note: "باز-افزایی جفت bold روی «بار» (burden — a burden؛ «سنگینی» توصیف افزودنی مترجم عین مبدأ غیر-bold) عین مبدأ",
    before: "کودکانی که رفتار مناسبی ندارند، بار سنگینی برای والدینشان هستند.",
    after: "کودکانی که رفتار مناسبی ندارند، **بار** سنگینی برای والدینشان هستند." },
  // — ۷ دوتایی‌سازی ⇒ حذف جفت نخست (عضو ساختاری/معادل واژهٔ غیر-bold مبدأ) + نگهداشت جفت دوم (معادل واقعی واژهٔ هدف) —
  { h: "b94209ca", field: "u01|w.17.example", type: "bold-first-remove", note: "حذف جفت نخست («از» — حرف اضافهٔ ساختاری) — نگهداشت جفت دوم روی معادل واقعی «بازدید» (visit) — پاریتهٔ ۱==۱",
    before: "او می‌خواهد **از** مادربزرگش **بازدید** کند.",
    after: "او می‌خواهد از مادربزرگش **بازدید** کند." },
  { h: "2f9a585d", field: "u02|w.2.example", type: "bold-first-remove", note: "حذف جفت نخست («سوی» — عضو ساختاری حرکت) — نگهداشت جفت دوم روی معادل واقعی «نزدیک» (approached) — پاریتهٔ ۱==۱",
    before: "پسر به **سوی** مدرسه **نزدیک** شد.",
    after: "پسر به سوی مدرسه **نزدیک** شد." },
  { h: "baaaf8fd", field: "u04|w.2.example", type: "bold-first-remove", note: "حذف جفت نخست («از» — حرف اضافهٔ ساختاری فعل عبارتی از…دور بایستن) — نگهداشت جفت دوم روی معادل واقعی «دور» (Avoid) — پاریتهٔ ۱==۱",
    before: "**از** بطری شکسته روی زمین **دور** بایست.",
    after: "از بطری شکسته روی زمین **دور** بایست." },
  { h: "31364c3b", field: "u04|w.10.example", type: "bold-first-remove", note: "حذف جفت نخست («مبحث» — معادل subjects که در مبدأ bold نیست) — نگهداشت جفت دوم روی معادل واقعی «تدریس» (instructs) — پاریتهٔ ۱==۱",
    before: "معلم من در چندین **مبحث** به ما **تدریس** می‌کند.",
    after: "معلم من در چندین مبحث به ما **تدریس** می‌کند." },
  { h: "002c29eb", field: "u26|w.5.example", type: "bold-first-remove", note: "حذف جفت نخست («قله» — معادل top که در مبدأ bold نیست) — نگهداشت جفت دوم روی معادل واقعی «صعود» (climbed) — پاریتهٔ ۱==۱",
    before: "دخترها به **قله** کوه **صعود** کردند.",
    after: "دخترها به قله کوه **صعود** کردند." },
  { h: "f6b04550", field: "u27|w.1.example", type: "bold-first-remove", note: "حذف جفت نخست («بداخلاق» — معادل mean که در مبدأ bold نیست) — نگهداشت جفت دوم روی معادل واقعی «واقعاً» (actually) — پاریتهٔ ۱==۱",
    before: "پدرم کمی **بداخلاق** به نظر می‌رسد، اما **واقعاً** خیلی مهربان است.",
    after: "پدرم کمی بداخلاق به نظر می‌رسد، اما **واقعاً** خیلی مهربان است." },
  { h: "0a80c9b5", field: "u27|w.17.example", type: "bold-first-remove", note: "حذف جفت نخست («مکان» — معادل place که در مبدأ bold نیست) — نگهداشت جفت دوم روی معادل واقعی «خاص» (specific) — پاریتهٔ ۱==۱",
    before: "لطفاً یک **مکان** **خاص** روی نقشه انتخاب کن.",
    after: "لطفاً یک مکان **خاص** روی نقشه انتخاب کن." },
];

// فاز ۲ (بازترجمهٔ API) — صفر مورد: تمام ۳۱ یافتهٔ مکانیکی sweep-W2 مکانیکی‌پذیر قطعی‌اند
// (برخلاف موج W1 که قطعهٔ 5899602a figure…out غیرمکانیکی‌پذیر بود) — ثبت صادقانه.
const API_TARGETS = [];

// ---------- population (R3 — بازتولید fail-closed عین اسکریپت ترجمه W2) ----------
const buildPopulation = () => {
  const segs = [];
  const nulls = [];
  const guard = (k) => {
    if (!/^u\d{2}\|w\.\d{1,2}\.example$/.test(k)) throw new Error(`fail-closed: forbidden segment key ${k}`);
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
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");
  assertEq(nulls.length, EXPECT_NULL.count, "nullExamples");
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

// ---------- شمارسش مکانیکی (عین تابع sweep اسکریپت ترجمه W2 — byte-consistent) ----------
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

// ---------- main ----------
const main = async () => {
  const t0 = new Date().toISOString();
  const pop = buildPopulation();
  const store = JSON.parse(readFileSync(FA, "utf8"));
  if (store.status !== "A4-FA-NEW-w2-complete") throw new Error(`fail-closed: cache status ${store.status} ≠ A4-FA-NEW-w2-complete`);
  const generatedAtOriginal = store.meta?.generatedAt ?? null;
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

  // فاز ۰ — شمارسش پیشا-موج روی کش فعلی == sweep-W2 ثبت‌شده (بازتولید)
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
    throw new Error(`fail-closed: pre-wave sweep ≠ registered sweep-W2\n${JSON.stringify(preCounts)}\n${JSON.stringify(preFileCounts)}`);

  // فاز ۱ — تعمیرهای مکانیکی قطعی (۳۱ مورد — قبل/بعد بایت‌به‌بیت fail-closed)
  const repairs = [];
  for (const r of MECHANICAL) {
    const g = pop.uniq.get(r.h);
    if (!g) throw new Error(`fail-closed: repair target missing ${r.h}`);
    if (!g.fields.includes(r.field)) throw new Error(`fail-closed: field mismatch ${r.h} ${r.field}`);
    if (g.fa !== r.before) throw new Error(`fail-closed: BEFORE mismatch ${r.h}\n  expected: ${JSON.stringify(r.before)}\n  actual:   ${JSON.stringify(g.fa)}`);
    g.fa = r.after;
    store.uniqueStrings[r.h].fa = r.after;
    repairs.push({ h: r.h, field: r.field, type: r.type, method: "mechanical-definitive", before: r.before, after: r.after, note: r.note });
  }
  console.log(`mechanical repairs applied: ${repairs.length}/31`);

  // فاز ۲ — بازترجمهٔ API — صفر مورد (تمام ۳۱ یافته مکانیکی‌پذیر قطعی)
  if (API_TARGETS.length !== 0) throw new Error("fail-closed: API_TARGETS must be empty for W2 wave");
  console.log("API retranslate targets: 0 (all 31 findings mechanically-fixable — documented)");

  // فاز ۳ — شمارسش پسا-موج (هدف: ALL-ZERO + پاریتهٔ ۵۲۱==۵۲۱)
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
  const parity = postCounts.boldPairTotalEn === postCounts.boldPairTotalFa && postCounts.boldPairTotalEn === 521;
  console.log(`post-wave sweep: ${JSON.stringify(postCounts)} — ALL-ZERO: ${allZero} — parity 521==521: ${parity}`);
  if (!allZero) {
    console.error(JSON.stringify({ untranslated: post.untranslated, foreignScript: post.foreignScript, mixedRatio: post.mixedRatio, intraWordLatin: post.intraWordLatin, bold: post.r10.boldPairMismatch }, null, 1));
    throw new Error("fail-closed: post-wave sweep NOT all-zero");
  }
  if (!parity) throw new Error(`fail-closed: bold parity ${postCounts.boldPairTotalEn}≠${postCounts.boldPairTotalFa} (expect 521==521)`);

  // فاز ۴ — نوشتن کش به‌روزشده + sweep پسا-موج
  store.meta = {
    generator: "scripts/4ew1-a4-w2-translate.mjs (A4-W2) + scripts/4ew1-a4-w2-repair.mjs (موج اصلاح هدفمند)",
    generatedAt: generatedAtOriginal,
    generatedAtOriginalNote: "generatedAt اصلی موج W2 دست‌نخورده نگهداشت شد (بهبود الزام ۸ نسبت به الگوی W1)",
    repairedAt: new Date().toISOString(),
    population: EXPECT,
    translated: 600, missing: 0, missingKeys: [],
    repair: {
      authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-w2-decision-2026-12-24.md",
      mechanicalDefinitive: 31, apiRetranslateOrFallback: 0,
      postSweep: SWEEP_OUT, proof: PROOF_OUT, caseRegistry: REGISTRY_OUT,
      law: "کلاس پابرجا FA-NEW — پوشش ≠ صحت — FA-REVIEWED صفر — مردودی‌های داوری + مورد قابل-بازداوری UFO در پروتکل موردی همیشه‌باز (بستن فقط با داوری انسانی مالک) — صفر نمونه‌گیری مجدد (گزینهٔ ② رأی داده نشد) — صفر W3 (فقط فرمان مستقل مالک) — UNWIRED پابرجا",
    },
    law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM + موج اصلاح هدفمند مصوب G4-W2)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed فقط با فرمان صریح مالک — دامنهٔ OUT verbatim دست‌نخورده",
  };
  writeFileSync(FA, JSON.stringify(store, null, 1));
  writeFileSync(SWEEP_OUT, JSON.stringify({
    book: "4ew1", phase: "A4-W2-repair", contract: "4ew1-a4-fa-w2-v1", authority: VOTE,
    coverage: { translated: 600, unique: 600 },
    preWave: preCounts, postWave: postCounts, allZero, boldParity: { en: postCounts.boldPairTotalEn, fa: postCounts.boldPairTotalFa, equal: parity },
    detectors: { untranslated: post.untranslated, foreignScript: post.foreignScript, mixedRatio: post.mixedRatio, intraWordLatin: post.intraWordLatin },
    r10: post.r10,
  }, null, 1));

  // فاز ۵ — رجیستری پروتکل موردی همیشه‌باز (۳۱ مردودی داوری ماشینی + ۱ مورد مکانیکی قابل-بازداوری مالک)
  const sample = JSON.parse(readFileSync(SAMPLE, "utf8"));
  const fails = sample.sample.filter((x) => x.verdict && x.verdict !== "pass");
  if (fails.length !== 31) throw new Error(`fail-closed: sample fails ${fails.length} ≠ 31`);
  const sweepOverlapIds = new Map((sample.sweepOverlap?.sampledFlagged ?? []).map((x) => [x.gk, x]));
  const repairedH = new Map(repairs.map((r) => [r.h, r]));
  const cases = fails.map((f, i) => {
    const g = store.uniqueStrings[f.gk];
    if (!g) throw new Error(`fail-closed: registry target missing ${f.gk}`);
    const ov = sweepOverlapIds.get(f.gk);
    const rep = repairedH.get(f.gk);
    return {
      caseId: `4EWCASE-${String(i + 1).padStart(3, "0")}`,
      type: "judgment-machine",
      sampleId: f.id, gk: f.gk, fields: g.fields, fanout: g.fields.length,
      en: g.en, faJudged: f.fa, faCurrent: g.fa,
      judgeReason: f.reason, judgeLabel: "ماشینی (GLM — seed 20261223) — نه داوری انسانی",
      sweepOverlap: ov ? ov.flags : [],
      repairApplied: rep ? { method: rep.method, note: rep.note } : null,
      status: "OPEN",
    };
  });
  // مورد ویژه: 8f516749 (UFO — مواد §D-۱ محتمل-مشروع — تعمیر مکانیکی ZWNJ اعمال شد — بازداوری مالک باز)
  // واقعیت ثبت‌شده (صادقانه): این قطعه در نمونهٔ ۲۳۴گانه داوری نبود (sample.sample فاقد gk=8f516749 —
  // flagged صرفاً در sweep پیشا-موج IWL) — مواد §D-۳ «۴ bold + ۱ UFO پذیرفتهٔ داور» توصیف خلاصه‌وار بود؛
  // دادهٔ مقتدر نمونه: ۵ پذیرفتهٔ flagged همگی bold (0a80c9b5/7b5ca79f/002c29eb/6025f708/5ff159b0) —
  // صفر تغییر مواد تاریخی — یادداشت در گزارش پسا-موج.
  const ufo = store.uniqueStrings["8f516749"];
  if (!ufo) throw new Error("fail-closed: UFO case 8f516749 missing");
  if (sample.sample.some((x) => x.gk === "8f516749")) throw new Error("fail-closed: UFO unexpectedly in sample — assertion drift");
  if (!pre.intraWordLatin.some((x) => x.h === "8f516749")) throw new Error("fail-closed: UFO not flagged in pre-wave sweep");
  const ufoRep = repairedH.get("8f516749");
  if (!ufoRep) throw new Error("fail-closed: UFO repair missing");
  cases.push({
    caseId: "4EWCASE-032",
    type: "mechanical-fixed-owner-reopenable",
    sampleId: null, gk: "8f516749", fields: ufo.fields, fanout: ufo.fields.length,
    en: ufo.en, faJudged: ufoRep.before, faCurrent: ufo.fa,
    judgeReason: null, judgeLabel: "نمونه‌گیری‌نشده (خارج از n=۲۳۴ — seed 20261223) — یافتهٔ مکانیکی sweep (intraWordLatin) — مواد §D-۱: محتمل-مشروع — بازداوری مالک باز",
    sweepOverlap: ["intraWordLatin"],
    repairApplied: { method: ufoRep.method, note: ufoRep.note },
    status: "OPEN",
    ownerReopenNote: "مواد G4-W2 §D-۱: «محتمل-مشروع — بازداوری مالک باز» — در صورت رأی مالک به مشروعیت حالت پیشا-ZWNJ، برگرداندن با یک تعمیر معکوس بایت‌به‌بیت مستند انجام می‌شود",
  });
  writeFileSync(REGISTRY_OUT, JSON.stringify({
    materials: "4ew1-a4-w2-case-registry", date: "2026-12-24", jalali: "۱۴۰۵/۱۰/۳",
    protocol: "پروتکل موردی همیشه‌باز — عین الگوی موج اصلاح W1 (docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json) و iiu-adv — مصوب رأی G4-W2 گزینهٔ ①",
    authority: VOTE,
    gate: "هیچ موردی خودکار بسته نمی‌شود — بستن/گذار FA-REVIEWED هر مورد فقط با داوری انسانی مالک — این رجیستری همیشه‌باز است",
    sampling: { n: 234, seed: 20261223, failCount: 31, failRate: "13.2% زیر خط توقف ۲۵٪" },
    totalCases: cases.length,
    typeCounts: { "judgment-machine": 31, "mechanical-fixed-owner-reopenable": 1 },
    statusCounts: { OPEN: cases.length },
    cases,
  }, null, 1));

  // فاز ۶ — اثبات
  writeFileSync(PROOF_OUT, JSON.stringify({
    proof: "4ew1-a4-w2-repair", date: "2026-12-24", jalali: "۱۴۰۵/۱۰/۳", generatedAt: t0,
    authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-w2-decision-2026-12-24.md",
    script: "scripts/4ew1-a4-w2-repair.mjs",
    populationAsserts: { ...EXPECT, null: EXPECT_NULL, reproduced: true },
    preWaveReproduced: { counts: preCounts, equalsRegisteredSweepW2: true },
    repairs: {
      total: repairs.length, mechanicalDefinitive: 31, apiRetranslateOrFallback: 0,
      breakdown: {
        halfwordTokenReplace: 4, zwjAcronymSeparate: 1, boldReadd: 19, boldFirstRemove: 7,
      },
      detail: repairs,
    },
    postWaveSweep: { file: SWEEP_OUT, counts: postCounts, allZero },
    boldParity: { en: postCounts.boldPairTotalEn, fa: postCounts.boldPairTotalFa, equal: parity, note: "۵۰۹ پیشا-موج + ۱۹ باز-افزایی − ۷ حذف جفت نخست = ۵۲۱ == EN" },
    caseRegistry: { file: REGISTRY_OUT, totalCases: cases.length, judgmentMachine: 31, mechanicalFixedOwnerReopenable: 1, protocol: "همیشه‌باز — بستن فقط با داوری انسانی مالک", overlapRepaired: repairs.filter((r) => cases.some((c) => c.gk === r.h && c.type === "judgment-machine")).map((r) => r.h) },
    zeroAiCalls: "صفر فراخوان AI در موج اصلاح W2 — تمام ۳۱ یافته مکانیکی‌پذیر قطعی (برخلاف موج W1: ۱ بازترجمهٔ API)",
    outOfScopePerVote: ["نمونه‌گیری مجدد/کالیبراسیون داور (گزینهٔ ② — رأی داده نشد)", "نمونه‌گیری انسانی (گزینهٔ ③ — رأی داده نشد)", "موج W3 متن‌ها+تمرین‌ها (فقط با فرمان مستقل مالک)", "سیم‌کشی/seed/رجیستری (A5 ⛔)", "گذار FA-REVIEWED"],
    standingGatesUntouched: ["src/data/4ew1 UNWIRED", "لایهٔ کلید A3 (docs/qa) verbatim", "رجیستری قفسهٔ ۲۲کتابه", "کد محصول/API/Schema/db/UI", "FA-REVIEWED = صفر", "رجیستری همیشه‌باز W1 (۵۴ OPEN) — دست‌خوردهٔ صفر", "کش/sweep/نمونه/اثبات پیشا-موج W2 — دست‌خوردهٔ صفر (فقط کش FA-NEW با ۳۱ تعمیر مصوب به‌روز شد)", "O2/U1/R13/R6/R8/R9"],
  }, null, 1));

  console.log(`DONE — repairs ${repairs.length} (31 mechanical: 4 halfword + 1 ZWNJ-acronym + 19 bold-readd + 7 bold-first-remove) — API: 0 — post-wave ALL-ZERO: ${allZero} — bold parity ${postCounts.boldPairTotalEn}==${postCounts.boldPairTotalFa} — registry ${cases.length} cases OPEN (31 judgment + 1 UFO owner-reopenable)`);
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
