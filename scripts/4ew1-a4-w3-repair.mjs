// 4ew1 — A4 موج W3 — موج اصلاح هدفمند (گزینهٔ ① رأی G4-W3 مالک — trace 1a2a9834ae154985 — «پذیرش و ادامه»).
// منشور: docs/qa/4ew1-a4-translation-plan-2026-12-23.md (قرارداد 4ew1-a4-fa-w3-v1 — R1..R10 پابرجا)
// ثبت رأی: docs/qa/4ew1-g4-w3-decision-2026-12-24.md · الگوی اجرا: موج اصلاح W1 (scripts/4ew1-a4-w1-repair.mjs) و W2 (scripts/4ew1-a4-w2-repair.mjs)
// مواد گیت: docs/qa/4ew1-a4-g4-w3-materials-2026-12-24.md §F-① · گزارش پسا-موج: docs/qa/4ew1-a4-w3-repair-report-2026-12-24.md
//
// دامنهٔ مصوب این موج (عین گزینهٔ ① مواد G4-W3 §F — ۳۲۴ یافتهٔ مکانیکی یکتا با ترکیب‌های هم‌پوشان):
//   الف) تعمیر مکانیکی قطعی (قبل/بعد بایت‌به‌بیت fail-closed — ۷۳ قطعه): توکن-جایگزینی آلودگی CJK/یونانی/لاتین ·
//        باز-افزایی/حذف/انتقال جفت bold تا پاریتهٔ عین مبدأ · باز-افزایی پیش‌شمارهٔ چاپی حذف‌شده ·
//        بازگردانی verbatim خطوط گزینهٔ واژه‌ای (wordBank) · بازسازی verbatim کادر حروف جدول‌واژه.
//   ب) بازترجمهٔ کنترل‌شدهٔ API (GLM — فقط backend SDK — ۱۵۱ قطعه): ۷۳ اکوی قابل‌ترجمه (گزینه‌های تعریف) +
//        ۷۵ جای‌خالی پرشده (الزام حفظ رد زیرخط) + ۳ خط سنگین-آلوده — با اعتبارسنجی ساختاری سخت هر قطعه
//        (پیشوند لاتین چاپی · شمار رد زیرخط · پاریتهٔ جفت bold · ☐ · صفر اسکریپت بیگانه · fa≠en) +
//        fallback قطعی مستند برای تخطی پیشوند (نرمال‌سازی مکانیکی پیشوند).
//   پ) رجیستری موردی همیشه‌باز برای مرزها [الف./ب. · UFO-مانندها]: ۹ مرز حرف گزینهٔ فارسی · ۸۸ بازطبقه‌بندی-
//        پیشنهادی verbatim (واژهٔ-سر/جفت‌واژه/خط گزینهٔ واژه‌ای/گروه واژه/سرنخ جدول‌واژه/پازل واژه — عین گرامر
//        headword/wordBank منشور §۱) · ۲ مرز bold (bold چندجمله‌ای مبدأ / فعل عبارتی دو-جفت) · ۱ مصنوع آستانهٔ
//        mixed-ratio (حصار __underline__ — عین کنوانسیون ۵گانهٔ پیکره) · ۵ مورد مکانیکی-تعمیرشدهٔ قابل-بازداوری ·
//        ۵۰ مردودی داوری ماشینی (n=۳۲۹ — seed ۲۰۲۶۱۲۲۴) · سرشماری یافته‌های نو-مشاهده (خارج ۳۲۴ — ثبت بدون تعمیر).
//
// قرارداد پابرجا 4ew1-a4-fa-w3-v1: R3 fail-closed بازتولید (جمعیت 2405/128320/2304/123982 + null=0) ·
// R8 فقط backend SDK · R9 صفر تغییر src/کد محصول/API/Schema/db/UI/رجیستری — خروجی فقط کش FA-NEW W3 (meta.repair) +
// آرتیافت‌های QA در docs/qa. اتحاد سه کلاس == دقیقاً ۳۲۴ یافتهٔ sweep-W3 (fail-closed — صفر دست‌کاری خاموش).

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const FA = "docs/qa/4ew1-a4-w3-fa-2026-12-24.json";
const SWEEP_PRE = "docs/qa/4ew1-a4-w3-sweep-2026-12-24.json";
const PLAN_FILE = "docs/qa/4ew1-a4-w3-repair-plan-2026-12-24.json";
const SWEEP_OUT = "docs/qa/4ew1-a4-w3-repair-sweep-2026-12-24.json";
const PROOF_OUT = "docs/qa/4ew1-a4-w3-repair-proof-2026-12-24.json";
const REGISTRY_OUT = "docs/qa/4ew1-a4-w3-case-registry-2026-12-24.json";
const SAMPLE = "docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json";
const CHAR_BUDGET = 3000;
const PACE_MS = 20000;
const RESUME = process.env.W3_REPAIR_RESUME ?? "/tmp/4ew1-w3-repair-resume.json";

const VOTE = {
  trace: "1a2a9834ae154985",
  session: "web-db5d9cf8-c8eb-44ee-996c-ef41ac30f574",
  channel: "zai-web",
  option: "① (توصیهٔ مجری) — رأی مالک: «پذیرش و ادامه» + «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی — ۱۰بندی]»",
  scope: "پذیرش W3 + موج اصلاح هدفمند W3 (۳۲۴ یافته — بازترجمهٔ کنترل‌شده + تعمیر مکانیکی + رجیستری همیشه‌باز) — سپس A5 فقط با فرمان مستقل مالک",
};

// اعداد قطعی منشور §۱-۴ W3 (fail-closed — عین اسکریپت ترجمه W3)
const EXPECT = { fieldSegments: 2405, fieldChars: 128320, unique: 2304, uniqueChars: 123982 };
const EXPECT_NULL = { count: 0 };

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const fa2enDigits = (s) => String(s).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));

// ---------- population (R1..R3 — بازتولید عین اسکریپت ترجمه W3) ----------
const KEY_RE = /^u\d{2}\|(passage\.title|passage\.line\.\d{1,2}|ex\.[A-Z]+\.instruction|ex\.[A-Z]+\.item\.\d{1,3}|rc\.\d{1,2}\.question|rc\.\d{1,2}\.opt\.\d{1,2})$/;
const buildPopulation = () => {
  const segs = [];
  const nulls = [];
  const guard = (k) => { if (!KEY_RE.test(k)) throw new Error(`fail-closed: forbidden segment key ${k}`); };
  for (let i = 1; i <= 30; i++) {
    const nn = String(i).padStart(2, "0");
    const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${nn}.json`, "utf8"));
    if (u.passage) {
      if (u.passage.title == null) { guard(`u${nn}|passage.title`); nulls.push({ key: `u${nn}|passage.title` }); }
      else { const k = `u${nn}|passage.title`; guard(k); segs.push({ k, en: norm(u.passage.title), kind: "passage.title" }); }
      u.passage.lines.forEach((l, ii) => {
        const k = `u${nn}|passage.line.${ii + 1}`;
        if (l == null) { guard(k); nulls.push({ key: k }); return; }
        const d = norm(l);
        if (!d) throw new Error(`fail-closed: empty passage line ${k}`);
        guard(k);
        segs.push({ k, en: d, kind: "passage.line" });
      });
    }
    for (const ex of u.exercises || []) {
      const ik = `u${nn}|ex.${ex.label}.instruction`;
      if (ex.instruction == null) { guard(ik); nulls.push({ key: ik }); }
      else { guard(ik); segs.push({ k: ik, en: norm(ex.instruction), kind: "ex.instruction" }); }
      (ex.items || []).forEach((it, ii) => {
        const k = `u${nn}|ex.${ex.label}.item.${ii + 1}`;
        if (it == null) { guard(k); nulls.push({ key: k }); return; }
        const d = norm(it);
        if (!d) throw new Error(`fail-closed: empty item ${k}`);
        guard(k);
        segs.push({ k, en: d, kind: "ex.item" });
      });
    }
    for (const rc of u.readingComprehension || []) {
      const qk = `u${nn}|rc.${rc.n}.question`;
      if (rc.question == null) { guard(qk); nulls.push({ key: qk }); }
      else { guard(qk); segs.push({ k: qk, en: norm(rc.question), kind: "rc.question" }); }
      (rc.options || []).forEach((o, ii) => {
        const k = `u${nn}|rc.${rc.n}.opt.${ii + 1}`;
        if (o == null) { guard(k); nulls.push({ key: k }); return; }
        const d = norm(o);
        if (!d) throw new Error(`fail-closed: empty option ${k}`);
        guard(k);
        segs.push({ k, en: d, kind: "rc.opt" });
      });
    }
  }
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");
  assertEq(nulls.length, EXPECT_NULL.count, "nulls");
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

// ---------- شمارسش مکانیکی (عین تابع sweep اسکریپت ترجمه W3 — byte-consistent) ----------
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
  const r10 = {
    boldPairMismatch: [], boldPairsChecked: 0, boldPairTotalEn: 0, boldPairTotalFa: 0,
    blankMismatch: [], blanksChecked: 0,
    numberPrefixMismatch: [], numberPrefixChecked: 0,
    letterDotMismatch: [], letterDotChecked: 0,
    checkboxMismatch: [], checkboxChecked: 0,
    qmarkLost: 0, qmarkChecked: 0,
  };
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
    const blanksEn = (en.match(/_{3,}/g) || []).length;
    const blanksFa = (fa.match(/_{3,}/g) || []).length;
    if (blanksEn > 0) {
      r10.blanksChecked++;
      if (blanksFa !== blanksEn) r10.blankMismatch.push({ h: g.h, field: fieldKey, enBlanks: blanksEn, faBlanks: blanksFa, en: en.slice(0, 60), fa: fa.slice(0, 60) });
    }
    const mEn = en.match(/^(\d+)\s*([.)])/);
    if (mEn) {
      r10.numberPrefixChecked++;
      const mFa = fa2enDigits(fa).match(/^(\d+)\s*([.)])/);
      if (!mFa || mFa[1] !== mEn[1] || mFa[2] !== mEn[2])
        r10.numberPrefixMismatch.push({ h: g.h, field: fieldKey, enPrefix: `${mEn[1]}${mEn[2]}`, faPrefix: mFa ? `${mFa[1]}${mFa[2]}` : null, en: en.slice(0, 50), fa: fa.slice(0, 50) });
    }
    const ldEn = (en.match(/\b[abcd]\./g) || []).length;
    if (ldEn >= 2) {
      r10.letterDotChecked++;
      const ldFa = (fa2enDigits(fa).match(/\b[abcd]\./g) || []).length;
      if (ldFa !== ldEn) r10.letterDotMismatch.push({ h: g.h, field: fieldKey, en: ldEn, fa: ldFa, en: en.slice(0, 60), fa: fa.slice(0, 60) });
    }
    const cbEn = (en.match(/☐/g) || []).length;
    if (cbEn > 0) {
      r10.checkboxChecked++;
      const cbFa = (fa.match(/☐/g) || []).length;
      if (cbFa !== cbEn) r10.checkboxMismatch.push({ h: g.h, field: fieldKey, en: cbEn, fa: cbFa, en: en.slice(0, 60), fa: fa.slice(0, 60) });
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

// ---------- اعتبارسنجی ساختاری قطعه‌های بازترجمه‌شده ----------
const FOREIGN_RE = /[\u0400-\u04FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0370-\u03FF\u0E00-\u0E7F\u0900-\u097F\u0590-\u05FF\u0530-\u058F\u10A0-\u10FF\uFF01-\uFF60]/;
const validate = (en, fa, opts = {}) => {
  const errs = [];
  const f = norm(fa);
  if (!f) errs.push("empty");
  if (FOREIGN_RE.test(f)) errs.push("foreign-script");
  // fa≠en (خارج از مقادیر خالص-عددی) — برای verbatim-restore چک نمی‌شود (fa==en مصوب است)
  const PURE_NUM = /^[\d\s.,:;()\-–—+%°'"«»]+$/u;
  const qn = (s) => String(s).replace(/[\u2018\u2019\u02BC\u201C\u201D"'«»]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!opts.skipEcho && !PURE_NUM.test(en) && qn(f) === qn(en)) errs.push("still-echo");
  // پاریتهٔ bold
  const pEn = (en.match(/\*\*/g) || []).length, pFa = (f.match(/\*\*/g) || []).length;
  if (pEn % 2 !== 0 || pFa % 2 !== 0) errs.push("odd-bold-tokens");
  else if (pEn !== pFa) errs.push(`bold-parity ${pEn / 2}≠${pFa / 2}`);
  // شمار رد زیرخط
  const bEn = (en.match(/_{3,}/g) || []).length, bFa = (f.match(/_{3,}/g) || []).length;
  if (bEn !== bFa) errs.push(`blank-count ${bEn}≠${bFa}`);
  // ☐
  const cEn = (en.match(/☐/g) || []).length, cFa = (f.match(/☐/g) || []).length;
  if (cEn !== cFa) errs.push(`checkbox ${cEn}≠${cFa}`);
  // پیشوند چاپی لاتین (R10-③) — اگر مبدأ با N. یا a. شروع شود، ترجمه هم با همان پیشوند لاتین
  const pfxEn = en.match(/^(\d{1,2})\s*([.)])\s/);
  const pfxLatFa = fa2enDigits(f).match(/^(\d{1,2})\s*([.)])\s/);
  if (pfxEn && (!pfxLatFa || pfxLatFa[1] !== pfxEn[1])) errs.push(`num-prefix ${pfxEn[1]} missing/altered`);
  const ltEn = en.match(/^([a-e])\.\s/);
  const ltFa = f.match(/^([a-e])\.\s/);
  if (ltEn && !ltFa) errs.push(`letter-prefix ${ltEn[1]} missing`);
  return errs;
};
// fallback قطعی مستند برای تخطی پیشوند (عین گرامر «جایگزین قطعی مستند» موج اصلاح W1)
const prefixFallback = (en, fa) => {
  let out = norm(fa);
  const pfxEn = en.match(/^(\d{1,2})\s*([.)])\s/);
  if (pfxEn) {
    const mFa = fa2enDigits(out).match(/^(\d{1,2})\s*([.)])\s*/);
    if (!mFa || mFa[1] !== pfxEn[1]) out = `${pfxEn[1]}${pfxEn[2]} ` + out.replace(/^([\u06F0-\u06F9\d]{1,2})\s*([.)])?\s*/, "");
  }
  const ltEn = en.match(/^([a-e])\.\s/);
  if (ltEn && !/^([a-e])\.\s/.test(out)) out = `${ltEn[1]}. ` + out.replace(/^(الف|ب|پ|ت|ج|د)\.\s*/, "");
  return out;
};

// ---------- فراخوانی GLM (R8 — عین الگوی اسکریپت ترجمه W3 با مسیرهای نجات اعلان‌شده) ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SYSTEM = `تو مصحح و مترجم حرفه‌ای محتوای آموزشی کتاب «4000 Essential English Words — Book 1 — Second Edition» (Paul Nation — Compass Publishing؛ سطح CEFR A2) هستی و قطعه‌های معیوب ترجمهٔ فارسی را برای موج اصلاح مصوب بازترجمه می‌کنی.
قواعد الزامی:
۱) فقط JSON معتبر برگردان؛ هیچ توضیح، متن اضافه یا بک‌تیک نباشد.
۲) نشانه‌گذاری bold مبدأ (**واژه یا عبارت**) را حفظ کن: معادل فارسیِ همان واژه/عبارت با **...** نشانه‌گذاری شود؛ تعداد جفت‌های bold دقیقاً برابر مبدأ.
۳) خط جای‌خالی چاپی (ردِ زیرخط مثل ____________) را عیناً با همان تعداد رد و همان طول حفظ کن — هیچ‌گاه جای خالی را پر نکن و bold نکن.
۴) اگر قطعه با شمارهٔ آیتم (مثل 1. یا 12.) یا حرف گزینهٔ چاپی (مثل a. یا b.) شروع می‌شود، ترجمه هم دقیقاً با همان شماره/حرف و همان قالب لاتین شروع شود؛ هرگز حرف گزینه را به «الف./ب.» تبدیل نکن؛ اعداد داخل متن طبیعی فارسی بنویس.
۵) نماد چک‌باکس ☐ را با همان تعداد حفظ کن.
۶) متن را به فارسی طبیعی، روان و هم‌ترازِ مبدأ برگردان؛ هیچ چیزی اضافه یا کم نکن.
۷) علامت ‹[؟]› یا [؟] را بدون تغییر حفظ کن.
۸) نام‌های خاص را با معادل رایج فارسی بنویس و اگر معادل رایج ندارد همان لاتین را نگه دار؛ هرگز از حروف یونانی/CJK/سیریلیک استفاده نکن.
۹) سرتیترهای جدول‌واژه: DOWN را «عمودی» و ACROSS را «افقی» بنویس.
۱۰) علائم سؤال/تعجب با نشانه‌گذاری طبیعی فارسی (؟ برای سؤال).
۱۱) اگر قطعه کادرِ حروف پازل جدول‌واژه انگلیسی دارد (مثل «___ ___ e ___ ___ ___»)، آن کادر را عیناً و بدون تغییر انگلیسی در انتهای ترجمه کپی کن.`;

const translateOne = async (zai, batch, customUser = null) => {
  const payload = batch.map((g) => ({ k: g.h, en: g.en }));
  const user = customUser ?? `این قطعه‌های معیوب از ترجمهٔ فارسی متن‌ها و تمرین‌های یک کتاب آموزش واژگان انگلیسی (سطح A2) است و باید بازترجمهٔ کنترل‌شده شوند: برای هر قطعه fa (ترجمهٔ فارسی روان مطابق قواعد — به‌ویژه حفظ پیشوند چاپی لاتین، حفظ ردهای زیرخط بدون پر کردن، حفظ شمار جفت bold، حفظ ☐، و کپی verbatim کادر حروف انگلیسی) بنویس. فقط و فقط JSON آرایه برگردان:\n${JSON.stringify(payload, null, 0)}`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      const raw = completion.choices[0]?.message?.content ?? "";
      const cleaned = raw.replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
      let arr = null;
      try { arr = JSON.parse(cleaned); } catch {
        const s = cleaned.indexOf("["), e = cleaned.lastIndexOf("]");
        if (s >= 0 && e > s) { try { arr = JSON.parse(cleaned.slice(s, e + 1)); } catch { arr = null; } }
        if (!Array.isArray(arr)) {
          const objs = [];
          for (const m of cleaned.match(/\{[^{}]*\}/g) || []) {
            try { const o = JSON.parse(m); if (o && typeof o.k === "string" && typeof o.fa === "string") objs.push(o); } catch { /* skip */ }
          }
          if (objs.length) arr = objs;
        }
      }
      if (!Array.isArray(arr)) throw new Error("non-array response");
      const map = new Map();
      for (const it of arr) {
        if (!it || typeof it.k !== "string" || typeof it.fa !== "string") continue;
        if (!it.fa.trim()) continue;
        map.set(it.k, norm(it.fa));
      }
      if (map.size === 0) throw new Error("empty valid response");
      const got = [], missing = [];
      for (const g of batch) (map.has(g.h) ? got : missing).push(g);
      return { got: got.map((g) => ({ h: g.h, fa: map.get(g.h) })), missing };
    } catch (e) {
      lastErr = e;
      console.error(`  batch attempt ${attempt}/5 failed: ${String(e.message || "").slice(0, 140)}`);
      if (attempt < 5) await sleep(String(e.message || "").includes("429") ? 45000 * attempt : 5000 * attempt);
    }
  }
  throw new Error(`batch failed after 5 attempts: ${lastErr?.message}`);
};

// repairBatch — resume-safe: نتایج معتبر پس از هر راند در RESUME ذخیره می‌شود (R6 — عین گرامر اسکریپت ترجمه) —
// قطعه‌های نامحلول جمع می‌شوند (بدون FATAL اولین) تا فهرست کامل شکست‌ها در یک گذر گزارش شود
const loadResume = () => { try { return JSON.parse(readFileSync(RESUME, "utf8")); } catch { return { done: {} }; } };
const saveResume = (done) => writeFileSync(RESUME, JSON.stringify({ done }, null, 1));
const repairBatch = async (zai, batch, enMap, depth = 0, done = null) => {
  const results = [];
  let todo = batch;
  const unresolved = [];
  for (let round = 1; round <= 3 && todo.length; round++) {
    const { got, missing } = await translateOne(zai, todo);
    const ok = [], bad = [];
    for (const r of got) {
      const errs = validate(enMap.get(r.h), r.fa);
      (errs.length ? bad : ok).push({ ...r, errs });
    }
    for (const r of ok) { results.push(r); if (done) { done[r.h] = { fa: r.fa, fallback: r.fallback ?? null }; saveResume(done); } }
    todo = [...missing.map((g) => ({ h: g.h, en: g.en })), ...bad.map((r) => ({ h: r.h, en: enMap.get(r.h) }))];
    if (!todo.length) return { results, unresolved };
    console.error(`  round ${round}: ${ok.length} ok / ${todo.length} retry (${bad.length} invalid + ${missing.length} missing)`);
  }
  if (todo.length > 1) {
    console.error(`  splitting remaining (n=${todo.length}, depth=${depth})`);
    const mid = Math.ceil(todo.length / 2);
    const a = await repairBatch(zai, todo.slice(0, mid), enMap, depth + 1, done);
    await sleep(1500);
    const b = await repairBatch(zai, todo.slice(mid), enMap, depth + 1, done);
    return { results: [...results, ...a.results, ...b.results], unresolved: [...a.unresolved, ...b.unresolved] };
  }
  const g = todo[0];
  console.error(`  single-piece stubborn retry: ${g.h}`);
  const enStr = enMap.get(g.h);
  const blanksEn = (enStr.match(/_{3,}/g) || []).length;
  const focused = blanksEn > 0
    ? `یک قطعهٔ تمرین انگلیسی و ترجمهٔ فعلی آن را می‌دهم. در ترجمهٔ فعلی ردِ زیرخطِ جای‌خالی حذف شده است. ترجمهٔ فعلی را با درج عینِ رد زیرخط انگلیسی (همان نویسه‌ها — هیچ تغییر نده) در جای درست معنایی داخل جمله برگردان. برای هر قطعه فقط fa لازم است. فقط و فقط JSON آرایه برگردان:\n${JSON.stringify([{ k: g.h, en: enStr }], null, 0)}`
    : null;
  for (let a = 1; a <= 6; a++) {
    try {
      const out = await translateOne(zai, [g], focused);
      const cand = out.got.find((x) => x.h === g.h);
      if (cand && validate(enStr, cand.fa).length === 0) { results.push(cand); if (done) { done[g.h] = { fa: cand.fa, fallback: null }; saveResume(done); } return { results, unresolved }; }
      if (out.got[0]) {
        const fb = prefixFallback(enStr, out.got[0].fa);
        const errs = validate(enStr, fb);
        if (errs.length === 0) { results.push({ h: g.h, fa: fb, fallback: "prefix-normalized" }); if (done) { done[g.h] = { fa: fb, fallback: "prefix-normalized" }; saveResume(done); } return { results, unresolved }; }
      }
    } catch (e) {
      console.error(`  stubborn attempt ${a}/6 failed: ${String(e.message || "").slice(0, 100)}`);
    }
    await sleep(30000 * a);
  }
  console.error(`  UNRESOLVED (collected): ${g.h}`);
  unresolved.push(g.h);
  return { results, unresolved };
};

const packBatches = (goals) => {
  const batches = [];
  let cur = [], curChars = 0;
  for (const g of goals) {
    if (cur.length && curChars + g.en.length > CHAR_BUDGET) { batches.push(cur); cur = []; curChars = 0; }
    cur.push(g); curChars += g.en.length;
  }
  if (cur.length) batches.push(cur);
  return batches;
};

// ---------- سرشماری یافته‌های نو-مشاهده (خارج ۳۲۴ — ثبت بدون تعمیر) ----------
const newlyObserved = (pop, uniq) => {
  // ۱) کادر حروف تخریب‌شده در تمرین‌های «similar in meaning» (کلاس نامرئی برای sweep — ردهای ۲-زیرخط)
  const insOf = new Map();
  for (const s of pop.segs) {
    const m = s.k.match(/^(u\d{2})\|ex\.([A-Z]+)\.item\.\d+$/);
    if (m) insOf.set(s.k, norm(JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-${m[1]}.json`, "utf8")).exercises.find((e) => e.label === m[2])?.instruction || ""));
  }
  const corruptedGrids = [];
  for (const g of uniq.values()) {
    if (g.kind !== "ex.item") continue;
    const ins = insOf.get(g.fields[0]) || "";
    if (!ins.includes("similar in meaning")) continue;
    const fences = [...g.en.matchAll(/__(?!_)[^_]+?(?<!_)__(?!_)/g)];
    let grid = null;
    for (const m of g.en.matchAll(/_{2,}/g)) {
      if (!fences.length || m.index > fences[fences.length - 1].index + fences[fences.length - 1][0].length) { grid = g.en.slice(m.index).trim(); break; }
    }
    if (grid && !g.fa.includes(grid)) corruptedGrids.push({ h: g.h, fields: g.fields, en: g.en.slice(0, 70), fa: (g.fa || "").slice(0, 70) });
  }
  // ۲) پیشوند شمارهٔ فارسی‌شده روی قطعه‌های واژه-سر (خارج ۳۲۴ — fa≠en)
  const persianizedPrefix = [];
  for (const g of uniq.values()) {
    if (g.kind !== "ex.item") continue;
    if (/^\d{1,2}\.\s/.test(g.en) && /^[\u06F0-\u06F9]/.test(g.fa || "") && !/^\d/.test(g.fa || "")) persianizedPrefix.push(g.h);
  }
  // ۳) غلط املای «عنکبووت»
  const typoAnkaboot = [...uniq.values()].filter((g) => (g.fa || "").includes("عنکبووت")).map((g) => g.h);
  // ۴) واریانت □(U+25A1)⇒○(U+25CB) — خارج سنجهٔ ☐
  const checkboxVariantDrift = [...uniq.values()].filter((g) => g.en.includes("□") && (g.fa || "").startsWith("○")).map((g) => g.h);
  return { corruptedGrids, persianizedPrefix, typoAnkaboot, checkboxVariantDrift };
};

// ---------- main ----------
const main = async () => {
  const t0 = Date.now();
  const plan = JSON.parse(readFileSync(PLAN_FILE, "utf8"));
  if (plan.counts.unionTotal !== 324) throw new Error("fail-closed: plan unionTotal ≠ 324");
  const pop = buildPopulation();
  const store = JSON.parse(readFileSync(FA, "utf8"));
  if (store.status !== "A4-FA-NEW-w3-complete") throw new Error(`fail-closed: cache status ${store.status} ≠ A4-FA-NEW-w3-complete`);
  const generatedAtOriginal = store.meta?.generatedAt ?? null;
  const preSweepFile = JSON.parse(readFileSync(SWEEP_PRE, "utf8"));

  for (const g of pop.uniq.values()) {
    const c = store.uniqueStrings[g.h];
    if (!c) throw new Error(`fail-closed: cache missing ${g.h}`);
    if (c.en !== g.en) throw new Error(`fail-closed: EN drift ${g.h}`);
    if (c.kind !== g.kind) throw new Error(`fail-closed: kind drift ${g.h}`);
    if (JSON.stringify(c.fields) !== JSON.stringify(g.fields)) throw new Error(`fail-closed: fields drift ${g.h}`);
    g.fa = c.fa;
    if (!g.fa) throw new Error(`fail-closed: untranslated piece ${g.h}`);
  }

  // فاز ۰ — بازتولید sweep پیشا-موج == sweep-W3 ثبت‌شده (پیشا هر دست‌کاری)
  const pre = sweep(pop.uniq);
  const preCounts = {
    untranslated: pre.untranslated.length, foreignScript: pre.foreignScript.length,
    mixedRatio: pre.mixedRatio.length, intraWordLatin: pre.intraWordLatin.length,
    boldPairMismatch: pre.r10.boldPairMismatch.length, boldPairsChecked: pre.r10.boldPairsChecked,
    boldPairTotalEn: pre.r10.boldPairTotalEn, boldPairTotalFa: pre.r10.boldPairTotalFa,
    blankMismatch: pre.r10.blankMismatch.length, blanksChecked: pre.r10.blanksChecked,
    numberPrefixMismatch: pre.r10.numberPrefixMismatch.length, numberPrefixChecked: pre.r10.numberPrefixChecked,
    letterDotMismatch: pre.r10.letterDotMismatch.length, letterDotChecked: pre.r10.letterDotChecked,
    checkboxMismatch: pre.r10.checkboxMismatch.length, checkboxChecked: pre.r10.checkboxChecked,
    qmarkLost: pre.r10.qmarkLost, qmarkChecked: pre.r10.qmarkChecked,
  };
  const preFileCounts = {
    untranslated: preSweepFile.detectors.untranslated.length, foreignScript: preSweepFile.detectors.foreignScript.length,
    mixedRatio: preSweepFile.detectors.mixedRatio.length, intraWordLatin: preSweepFile.detectors.intraWordLatin.length,
    boldPairMismatch: preSweepFile.r10.boldPairMismatch.length, boldPairsChecked: preSweepFile.r10.boldPairsChecked,
    boldPairTotalEn: preSweepFile.r10.boldPairTotalEn, boldPairTotalFa: preSweepFile.r10.boldPairTotalFa,
    blankMismatch: preSweepFile.r10.blankMismatch.length, blanksChecked: preSweepFile.r10.blanksChecked,
    numberPrefixMismatch: preSweepFile.r10.numberPrefixMismatch.length, numberPrefixChecked: preSweepFile.r10.numberPrefixChecked,
    letterDotMismatch: preSweepFile.r10.letterDotMismatch.length, letterDotChecked: preSweepFile.r10.letterDotChecked,
    checkboxMismatch: preSweepFile.r10.checkboxMismatch.length, checkboxChecked: preSweepFile.r10.checkboxChecked,
    qmarkLost: preSweepFile.r10.qmarkLost, qmarkChecked: preSweepFile.r10.qmarkChecked,
  };
  console.log(`pre-wave sweep: ${JSON.stringify(preCounts)}`);
  if (JSON.stringify(preCounts) !== JSON.stringify(preFileCounts))
    throw new Error(`fail-closed: pre-wave sweep ≠ registered sweep-W3\n${JSON.stringify(preCounts)}\n${JSON.stringify(preFileCounts)}`);

  // اتحاد fail-closed سه کلاس پلن == دقیقاً یافته‌های sweep-W3
  const findingH = new Set([
    ...preSweepFile.detectors.untranslated.map((x) => x.h), ...preSweepFile.detectors.foreignScript.map((x) => x.h),
    ...preSweepFile.detectors.mixedRatio.map((x) => x.h), ...preSweepFile.detectors.intraWordLatin.map((x) => x.h),
    ...preSweepFile.r10.boldPairMismatch.map((x) => x.h), ...preSweepFile.r10.blankMismatch.map((x) => x.h),
    ...preSweepFile.r10.numberPrefixMismatch.map((x) => x.h), ...preSweepFile.r10.letterDotMismatch.map((x) => x.h),
    ...preSweepFile.r10.checkboxMismatch.map((x) => x.h),
  ]);
  const planMech = plan.mechanical.map((p) => p.h);
  const planApi = [...plan.apiEcho, ...plan.apiBlank, ...plan.apiHeavy];
  const planVerbatim = plan.verbatim;
  const planReg = [...plan.registryBoundary.letter, ...plan.registryBoundary.bold, ...plan.registryBoundary.underline];
  const allPlanH = new Set([...planMech, ...planApi, ...planVerbatim, ...planReg]);
  if (allPlanH.size !== 324 || findingH.size !== 324) throw new Error(`fail-closed: plan/finding size ${allPlanH.size}/${findingH.size} ≠ 324`);
  for (const h of findingH) if (!allPlanH.has(h)) throw new Error(`fail-closed: finding ${h} absent from plan`);
  for (const h of allPlanH) if (!findingH.has(h)) throw new Error(`fail-closed: plan ${h} not a registered finding`);
  console.log(`union check: 324/324 findings covered (mechanical ${planMech.length} + api ${planApi.length} + verbatim ${planVerbatim.length} + registry ${planReg.length})`);

  // فاز ۱ — تعمیرهای مکانیکی قطعی (قبل/بعد بایت‌به‌بیت fail-closed)
  const repairs = [];
  for (const p of plan.mechanical) {
    const g = pop.uniq.get(p.h);
    if (!g) throw new Error(`fail-closed: repair target missing ${p.h}`);
    if (g.fa !== p.before) throw new Error(`fail-closed: BEFORE mismatch ${p.h}\n  expected: ${JSON.stringify(p.before)}\n  actual:   ${JSON.stringify(g.fa)}`);
    // اعتبارسنجی ساختاری after (برای verbatim-restore چک echo فیلتر می‌شود — fa==en مصوب)
    const errs = validate(g.en, p.after, { skipEcho: p.type === "verbatim-restore" });
    if (errs.length) throw new Error(`fail-closed: AFTER invalid ${p.h}: ${errs.join(" · ")}\n  after: ${JSON.stringify(p.after)}`);
    if (p.type === "verbatim-restore" && p.after !== g.en) throw new Error(`fail-closed: verbatim-restore ≠ EN ${p.h}`);
    g.fa = p.after;
    store.uniqueStrings[p.h].fa = p.after;
    repairs.push({ h: p.h, type: p.type, method: p.type === "verbatim-restore" ? "mechanical-verbatim-restore" : "mechanical-definitive", before: p.before, after: p.after, note: p.note });
  }
  console.log(`mechanical repairs applied: ${repairs.length}/${plan.mechanical.length}`);

  // فاز ۲ — بازترجمهٔ کنترل‌شدهٔ API (۱۵۱ قطعه — اهداف تکراریِ تعمیرشدهٔ مکانیکی رد می‌شوند — fallback قطعی مستند عین گرامر W1)
  const mechSet = new Set(plan.mechanical.map((p) => p.h));
  const apiTargetsAll = [];
  for (const h of plan.apiEcho) apiTargetsAll.push({ h, cls: "echo" });
  for (const h of plan.apiBlank) apiTargetsAll.push({ h, cls: "blank" });
  for (const h of plan.apiHeavy) apiTargetsAll.push({ h, cls: "heavy" });
  const apiTargets = apiTargetsAll.filter((t) => !mechSet.has(t.h));
  const skippedMechanicalOverlap = apiTargetsAll.length - apiTargets.length;
  if (skippedMechanicalOverlap) console.log(`api targets: ${apiTargets.length}/${apiTargetsAll.length} — ${skippedMechanicalOverlap} مورد با تعمیر مکانیکی fallback-قطعی هم‌پوشان رد شد`);
  const enMap = new Map(apiTargets.map((t) => [t.h, pop.uniq.get(t.h).en]));
  const zai = await ZAI.create();
  // resume-safe (R6): نتایج معتبر قبلی از RESUME بازیابی می‌شوند — فقط اهداف باقی‌مانده فراخوانی می‌شوند
  const resumed = loadResume();
  const resumeEntries = Object.entries(resumed.done || {});
  const apiResults = [];
  const fallbacks = [];
  for (const [h, r] of resumeEntries) {
    if (!enMap.has(h)) continue;
    const errs = validate(enMap.get(h), r.fa);
    if (errs.length) { console.error(`resume invalid ${h}: ${errs.join("·")} — dropping`); continue; }
    const g = pop.uniq.get(h);
    g.fa = r.fa;
    store.uniqueStrings[h].fa = r.fa;
    apiResults.push({ h, cls: apiTargets.find((t) => t.h === h).cls, method: r.fallback ? "api-with-mechanical-prefix-fallback" : "api-controlled-retranslate", fallback: r.fallback ?? null });
    if (r.fallback) fallbacks.push(h);
  }
  console.log(`resume: ${apiResults.length}/${apiTargets.length} restored from ${RESUME}`);
  const pendingTargets = apiTargets.filter((t) => !apiResults.some((r) => r.h === t.h));
  const batches = packBatches(pendingTargets.map((t) => ({ h: t.h, en: enMap.get(t.h) })));
  console.log(`API retranslate: ${pendingTargets.length} pending / ${apiTargets.length} total in ${batches.length} batches`);
  const doneMap = resumed.done || {};
  const allUnresolved = [];
  for (let bi = 0; bi < batches.length; bi++) {
    const { results, unresolved } = await repairBatch(zai, batches[bi], enMap, 0, doneMap);
    allUnresolved.push(...unresolved);
    for (const r of results) {
      const g = pop.uniq.get(r.h);
      g.fa = r.fa;
      store.uniqueStrings[r.h].fa = r.fa;
      apiResults.push({ h: r.h, cls: apiTargets.find((t) => t.h === r.h).cls, method: r.fallback ? "api-with-mechanical-prefix-fallback" : "api-controlled-retranslate", fallback: r.fallback ?? null });
      if (r.fallback) fallbacks.push(r.h);
    }
    console.log(`api batch ${bi + 1}/${batches.length} ok (${results.length}/${batches[bi].length} pieces, pace ${PACE_MS}ms)`);
    if (bi < batches.length - 1) await sleep(PACE_MS);
  }
  if (allUnresolved.length) {
    writeFileSync("/tmp/4ew1-w3-repair-unresolved.json", JSON.stringify({ unresolved: allUnresolved, en: Object.fromEntries(allUnresolved.map((h) => [h, enMap.get(h)])), curFa: Object.fromEntries(allUnresolved.map((h) => [h, pop.uniq.get(h).fa])) }, null, 1));
    throw new Error(`fail-closed: ${allUnresolved.length} unresolvable pieces (فهرست: ${allUnresolved.join(", ")} — /tmp/4ew1-w3-repair-unresolved.json — بدون نوشتن کش — برای این موارد fallback قطعی مستند به پلن مکانیکی افزوده شود و اجرا تکرار گردد)`);
  }
  if (apiResults.length !== apiTargets.length) throw new Error(`fail-closed: api results ${apiResults.length} ≠ targets ${apiTargets.length}`);
  console.log(`api retranslations applied: ${apiResults.length}/${apiTargets.length} — fallbacks: ${fallbacks.length}`);

  // فاز ۳ — sweep پسا-موج + لیست مجاز verbatim + حکم صفرعيب
  const post = sweep(pop.uniq);
  const verbatimAllow = new Set([...planVerbatim, ...plan.mechanical.filter((p) => p.type === "verbatim-restore").map((p) => p.h)]);
  const letterAllow = new Set(plan.registryBoundary.letter);
  const boldAllow = new Set(plan.registryBoundary.bold);
  const underlineAllow = new Set(plan.registryBoundary.underline);
  const inH = (list) => list.map((x) => x.h);
  const postUntrDefect = post.untranslated.filter((x) => !verbatimAllow.has(x.h));
  const postForeignDefect = post.foreignScript;
  const postMixedDefect = post.mixedRatio.filter((x) => !verbatimAllow.has(x.h) && !underlineAllow.has(x.h));
  const postIwlDefect = post.intraWordLatin;
  const postBoldDefect = post.r10.boldPairMismatch.filter((x) => !boldAllow.has(x.h));
  const postBlankDefect = post.r10.blankMismatch;
  const postNumDefect = post.r10.numberPrefixMismatch;
  const postLetterDefect = post.r10.letterDotMismatch.filter((x) => !letterAllow.has(x.h));
  const postCbDefect = post.r10.checkboxMismatch;
  const defectCounts = {
    untranslated: postUntrDefect.length, foreignScript: postForeignDefect.length, mixedRatio: postMixedDefect.length,
    intraWordLatin: postIwlDefect.length, boldPairMismatch: postBoldDefect.length, blankMismatch: postBlankDefect.length,
    numberPrefixMismatch: postNumDefect.length, letterDotMismatch: postLetterDefect.length, checkboxMismatch: postCbDefect.length,
    qmarkLost: post.r10.qmarkLost,
  };
  const rawCounts = {
    untranslated: post.untranslated.length, foreignScript: post.foreignScript.length, mixedRatio: post.mixedRatio.length,
    intraWordLatin: post.intraWordLatin.length, boldPairMismatch: post.r10.boldPairMismatch.length,
    boldPairsChecked: post.r10.boldPairsChecked, boldPairTotalEn: post.r10.boldPairTotalEn, boldPairTotalFa: post.r10.boldPairTotalFa,
    blankMismatch: post.r10.blankMismatch.length, blanksChecked: post.r10.blanksChecked,
    numberPrefixMismatch: post.r10.numberPrefixMismatch.length, numberPrefixChecked: post.r10.numberPrefixChecked,
    letterDotMismatch: post.r10.letterDotMismatch.length, letterDotChecked: post.r10.letterDotChecked,
    checkboxMismatch: post.r10.checkboxMismatch.length, checkboxChecked: post.r10.checkboxChecked,
    qmarkLost: post.r10.qmarkLost, qmarkChecked: post.r10.qmarkChecked,
  };
  const allZero = Object.values(defectCounts).every((v) => v === 0);
  const parity = post.r10.boldPairTotalEn === post.r10.boldPairTotalFa;
  console.log(`post-wave raw: ${JSON.stringify(rawCounts)}`);
  console.log(`post-wave defects: ${JSON.stringify(defectCounts)} — ALL-ZERO: ${allZero} — parity ${post.r10.boldPairTotalEn}==${post.r10.boldPairTotalFa}: ${parity}`);
  if (!allZero) {
    console.error(JSON.stringify({ postUntrDefect, postForeignDefect, postMixedDefect, postIwlDefect, postBoldDefect, postBlankDefect, postNumDefect, postLetterDefect, postCbDefect }, null, 1));
    throw new Error("fail-closed: post-wave defects NOT all-zero");
  }
  if (!parity) throw new Error(`fail-closed: bold parity ${post.r10.boldPairTotalEn}≠${post.r10.boldPairTotalFa}`);

  // فاز ۴ — نوشتن کش به‌روزشده + sweep پسا-موج
  store.meta = {
    generator: "scripts/4ew1-a4-w3-translate.mjs (A4-W3) + scripts/4ew1-a4-w3-repair.mjs (موج اصلاح هدفمند)",
    generatedAt: generatedAtOriginal,
    generatedAtOriginalNote: "generatedAt اصلی موج W3 دست‌نخورده نگهداشت شد (عین الگوی W2)",
    repairedAt: new Date().toISOString(),
    population: EXPECT,
    translated: EXPECT.unique, missing: 0, missingKeys: [],
    repair: {
      authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-w3-decision-2026-12-24.md", planFile: PLAN_FILE,
      mechanicalDefinitive: plan.mechanical.length, apiControlledRetranslate: apiResults.length,
      apiFallbacks: fallbacks, verbatimAllowListed: verbatimAllow.size,
      postSweep: SWEEP_OUT, proof: PROOF_OUT, caseRegistry: REGISTRY_OUT,
      law: "کلاس پابرجا FA-NEW — پوشش ≠ صحت — FA-REVIEWED صفر — مرزها [الف./ب. · verbatim-مانندها · bold چندجمله‌ای] + مردودی‌های داوری در پروتکل موردی همیشه‌باز (بستن فقط با داوری انسانی مالک) — صفر نمونه‌گیری مجدد (گزینهٔ ② رأی داده نشد) — A5 فقط با فرمان مستقل مالک — UNWIRED پابرجا",
    },
    law: "پوشش ≠ صحت — کلاس FA-NEW (ترجمهٔ ماشینی GLM + موج اصلاح هدفمند مصوب G4-W3 ①)؛ FA-REVIEWED فقط با داوری انسانی مالک — A5 سیم‌کشی/seed/رجیستری فقط با فرمان صریح مالک — دامنهٔ OUT verbatim دست‌نخورده",
  };
  writeFileSync(FA, JSON.stringify(store, null, 1));
  writeFileSync(SWEEP_OUT, JSON.stringify({
    book: "4ew1", phase: "A4-W3-repair", contract: "4ew1-a4-fa-w3-v1", authority: VOTE,
    coverage: { fieldSegments: pop.segs.length, translated: EXPECT.unique, unique: EXPECT.unique },
    preWave: preCounts, postWave: { raw: rawCounts, defects: defectCounts }, allZero, boldParity: { en: post.r10.boldPairTotalEn, fa: post.r10.boldPairTotalFa, equal: parity },
    allowLists: {
      verbatimUntranslated: { count: verbatimAllow.size, justification: "بازطبقه‌بندی-پیشنهادی verbatim — گرامر headword/wordBank منشور §۱ (واژهٔ-سر تمرین/جفت واژه/خط گزینهٔ واژه‌ای/گروه واژه/سرنخ جدول‌واژه/پازل واژه) — بازداوری مالک باز — رجیستری", note: "اکوی fa==en برای این کلاس وضعیت صحیح مصوب است؛ عین گرامر UFO موج اصلاح W2" },
      letterDot: { count: letterAllow.size, justification: "مرز الف./ب. — داوری مالک بین نرمال‌سازی به قالب لاتین قرارداد یا پذیرش واریانت فارسی — رجیستری" },
      boldPair: { count: boldAllow.size, justification: "مرز bold: bold چندجمله‌ای مبدأ (standards. Prove) و فعل عبارتی دو-جفت (figure…out) — رجیستری" },
      mixedRatioUnderline: { count: underlineAllow.size, justification: "مصنوع آستانهٔ mixed-ratio روی حصار __underline__ — عین کنوانسیون verbatim-حصار ۵گانهٔ پیکره — رجیستری" },
    },
    defects: { untranslated: postUntrDefect, foreignScript: postForeignDefect, mixedRatio: postMixedDefect, intraWordLatin: postIwlDefect, boldPairMismatch: postBoldDefect, blankMismatch: postBlankDefect, numberPrefixMismatch: postNumDefect, letterDotMismatch: postLetterDefect, checkboxMismatch: postCbDefect },
    detectors: { untranslated: post.untranslated, foreignScript: post.foreignScript, mixedRatio: post.mixedRatio, intraWordLatin: post.intraWordLatin },
    r10: post.r10,
  }, null, 1));

  // فاز ۵ — رجیستری پروتکل موردی همیشه‌باز
  const sample = JSON.parse(readFileSync(SAMPLE, "utf8"));
  const fails = sample.sample.filter((x) => x.verdict && x.verdict !== "pass");
  if (fails.length !== 50) throw new Error(`fail-closed: sample fails ${fails.length} ≠ 50`);
  const sweepOverlapIds = new Map((sample.sweepOverlap?.sampledFlagged ?? []).map((x) => [x.gk, x]));
  const repairedH = new Map(repairs.map((r) => [r.h, r]));
  const apiH = new Map(apiResults.map((r) => [r.h, r]));
  const repairOf = (h) => repairedH.get(h) ? { method: repairedH.get(h).method, note: repairedH.get(h).note } : (apiH.has(h) ? { method: apiH.get(h).method, note: "بازترجمهٔ کنترل‌شدهٔ API (مصوب ①)" } : null);
  const cases = [];
  for (const f of fails) {
    const g = store.uniqueStrings[f.gk];
    if (!g) throw new Error(`fail-closed: registry target missing ${f.gk}`);
    const ov = sweepOverlapIds.get(f.gk);
    cases.push({
      caseId: `4EWCASE-${String(cases.length + 1).padStart(3, "0")}`,
      type: "judgment-machine", sampleId: f.id, gk: f.gk, fields: g.fields, fanout: g.fields.length,
      en: g.en, faJudged: f.fa, faCurrent: g.fa, judgeReason: f.reason,
      judgeLabel: "ماشینی (GLM — seed 20261224) — نه داوری انسانی",
      sweepOverlap: ov ? ov.flags : [], repairApplied: repairOf(f.gk), status: "OPEN",
    });
  }
  const pushCase = (type, gk, note, extra = {}) => {
    const g = store.uniqueStrings[gk];
    if (!g) throw new Error(`fail-closed: registry case missing ${gk}`);
    cases.push({ caseId: `4EWCASE-${String(cases.length + 1).padStart(3, "0")}`, type, gk, fields: g.fields, fanout: g.fields.length, en: g.en, faJudged: null, faCurrent: g.fa, judgeReason: note, judgeLabel: "یافتهٔ مکانیکی sweep-W3 / مواد G4-W3 §D — مرز مصوب رأی ①", status: "OPEN", ...extra });
  };
  for (const h of plan.registryBoundary.letter)
    pushCase("boundary-letter-fa-variant", h, "تبدیل حرف گزینهٔ لاتین به «الف./ب.» — دوخوانه: نقض R10-③ یا بازنویسی طبیعی فارسی — داوری مالک: نرمال‌سازی مکانیکی به قالب لاتین یا پذیرش واریانت فارسی — تعمیر آماده در صورت رأی به لاتین (جایگزینی پیشوند)", { ownerOptions: "normalize-latin | accept-persian-variant" });
  for (const h of plan.verbatim)
    pushCase("reclassification-proposed-verbatim", h, "اکوی fa==en پیشنهاد verbatim-مشروع: واژهٔ-سر تمرین/جفت واژه/خط گزینهٔ واژه‌ای/گروه واژه/سرنخ جدول‌واژه/پازل واژه — عین گرامر headword/wordBank منشور §۱ («واژهٔ هدف انگلیسی، مادهٔ یادگیری است — OUT») و قاعدهٔ ۱۱ SYSTEM (عدد/نشانهٔ خالص) — بازداوری مالک باز: در صورت رأی به ترجمه‌پذیری، بازترجمهٔ کنترل‌شده با رأی جدید انجام می‌شود", { ownerOptions: "accept-verbatim | order-retranslation" });
  for (const h of plan.registryBoundary.bold)
    pushCase("boundary-bold-source-markup", h, h === "fd4493b1" ? "bold چندجمله‌ای مبدأ «**standards. Prove**» با نقطهٔ میان‌جمله‌ای (مصنوع کپچر A2) — ترجمهٔ فعلی دو جفت مستقل دارد (۴ vs ۳) — پیشنهاد: پذیرش رندر فعلی به‌عنوان وفادارتر به هدف — بازداوری مالک" : "فعل عبارتی دو-جفت مبدأ «**figure** … **out**» که در فارسی تک‌واژهٔ «حل» شده (۳ vs ۲) — بازداوری مالک: پذیرش تک-جفت یا بازنویسی با معادل دو-بخشی");
  pushCase("threshold-artifact-underline", plan.registryBoundary.underline[0], "حصار __underline__ verbatim-حفظ‌شده عین کنوانسیون ۵گانهٔ پیکره — پرچم mixed-ratio صرفاً آستانه‌ای (طول کوتاه‌تر فارسی) — پیشنهاد: پذیرش وضعیت فعلی — بازداوری مالک", { ownerOptions: "accept-current | order-fence-localization" });
  for (const p of plan.mechanical.filter((x) => x.type === "verbatim-restore"))
    pushCase("mechanical-fixed-owner-reopenable", p.h, "خط گزینهٔ واژه‌ای انگلیسی که ترجمهٔ نادرست + حروف الف./ب. داشت — با رأی ① به verbatim انگلیسی بازگردانده شد (wordBank) — بازداوری مالک باز", { repairApplied: { method: "mechanical-verbatim-restore", note: p.note } });
  const newly = newlyObserved(pop, pop.uniq);
  writeFileSync(REGISTRY_OUT, JSON.stringify({
    materials: "4ew1-a4-w3-case-registry", date: "2026-12-24", jalali: "۱۴۰۵/۱۰/۳",
    protocol: "پروتکل موردی همیشه‌باز — عین الگوی رجیستری‌های W1 (۵۴ OPEN) و W2 (۳۲ OPEN) و iiu-adv — مصوب رأی G4-W3 گزینهٔ ①",
    authority: VOTE,
    gate: "هیچ موردی خودکار بسته نمی‌شود — بستن/گذار FA-REVIEWED هر مورد فقط با داوری انسانی مالک — این رجیستری همیشه‌باز است",
    sampling: { n: 329, seed: 20261224, failCount: 50, failRate: "15.2% زیر خط توقف ۲۵٪" },
    totalCases: cases.length,
    typeCounts: cases.reduce((a, c) => { a[c.type] = (a[c.type] || 0) + 1; return a; }, {}),
    statusCounts: { OPEN: cases.length },
    cases,
    newlyObserved: {
      note: "یافته‌های نو-مشاهدهٔ خارج از ۳۲۴ (سweep-نامرئی) — فقط ثبت، صفر تعمیر خارج از رأی — داوری مالک باز",
      corruptedGridsSimilarMeaning: { count: newly.corruptedGrids.length, repairedByThisWave: newly.corruptedGrids.filter((x) => repairedH.has(x.h) || apiH.has(x.h)).length, items: newly.corruptedGrids },
      persianizedNumberPrefixOnWordPrompts: { count: newly.persianizedPrefix.length, items: newly.persianizedPrefix },
      typoAnkaboot: { count: newly.typoAnkaboot.length, items: newly.typoAnkaboot, note: "غلط املای «عنکبوت» — سرشماری ماشینی؛ اصلاح فقط با رأی مالک (خارج ۳۲۴)" },
      checkboxVariantDrift: { count: newly.checkboxVariantDrift.length, items: newly.checkboxVariantDrift, note: "□(U+25A1 مبدأ)⇒○(U+25CB ترجمه) — خارج سنجهٔ ☐ — سرشماری ماشینی؛ اصلاح فقط با رأی مالک" },
      boldTargetMisplacement: { note: "جابه‌جایی هدف bold با شمار برابر (نمونهٔ ثبت‌شده: b9e2af0c «رقص» به‌جای «نوک»=tip · d7c8f0f0 «آفتاب» به‌جای «تولید»=produced) — سرشماری ماشینی ندارد (نیازمند داوری معنایی) — ثبت نمونه‌ای صادقانه", items: ["b9e2af0c", "d7c8f0f0"] },
    },
    law: "صفرتغییر رجیستری‌های همیشه‌باز W1 و W2 — داوری موردی فقط مالک — FA-REVIEWED صفر — A5 ⛔",
  }, null, 1));

  // فاز ۶ — اثبات
  const proof = {
    proof: "4ew1-a4-w3-repair", date: "2026-12-24", jalali: "۱۴۰۵/۱۰/۳",
    authority: VOTE, decisionDoc: "docs/qa/4ew1-g4-w3-decision-2026-12-24.md",
    contract: "4ew1-a4-fa-w3-v1", planFile: PLAN_FILE,
    phase0: { method: "بازتولید sweep پیشا-موج از کش == sweep-W3 ثبت‌شده (fail-closed بایت‌به‌بیت)", preCounts },
    unionCheck: { findings: findingH.size, plan: allPlanH.size, mechanical: planMech.length, api: planApi.length, verbatim: planVerbatim.length, registryBoundary: planReg.length },
    phase1: { mechanicalApplied: repairs.length, types: repairs.reduce((a, r) => { a[r.type] = (a[r.type] || 0) + 1; return a; }, {}), failClosed: "before==cache + validate(after) + verbatim==EN" },
    phase2: { apiApplied: apiResults.length, byClass: apiResults.reduce((a, r) => { a[r.cls] = (a[r.cls] || 0) + 1; return a; }, {}), fallbacks, method: "GLM backend SDK — batch 3k + pacing 20s + ۳ راند اعتبارسنجی + split + تلاش سرکش تک‌قطعه‌ای ۶گانه + fallback پیشوند (عین گرامر W1)", tokensPrinted: false },
    phase3: { postWave: rawCounts, defects: defectCounts, allZero, parity: { en: post.r10.boldPairTotalEn, fa: post.r10.boldPairTotalFa }, allowLists: { verbatim: verbatimAllow.size, letter: letterAllow.size, bold: boldAllow.size, underline: underlineAllow.size } },
    phase4: { cacheUpdated: FA, sweepOut: SWEEP_OUT, generatedAtPreserved: generatedAtOriginal },
    phase5: { registryOut: REGISTRY_OUT, totalCases: cases.length, newlyObserved: newly },
    law: "صفرتلفاتی — صفر تغییر src/data/4ew1 · کد محصول · API · Schema · db · UI · رجیستری قفسه — کش W3 فقط با تعمیرات مصوب ① — W1/W2 بایت‌به‌بیت — FA-REVIEWED صفر — A5 ⛔ فرمان مستقل مالک",
    durationMs: Date.now() - t0,
  };
  writeFileSync(PROOF_OUT, JSON.stringify(proof, null, 2));
  console.log(`proof written: ${PROOF_OUT}`);
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
