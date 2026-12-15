// iiu-adv — فاز A4 موج اصلاح W3 (گزینهٔ ① مصوب رأی مالک پسا-W2 — trace 1a2788a6ed72a171).
// عین الگوی w2-repair.mjs (قرارداد iiu-adv-a4-fa-v1 پابرجا R1..R10) — مسیر اثبات‌شدهٔ rw1 (موج‌بندی).
//
// سه‌بندی گزینهٔ ① مصوب پسا-W2 (مواد: docs/qa/iiu-adv-a4-w2-post-materials-2026-12-13.md §B):
//   ① جراحی فقط عیب‌های واقعیِ مردودهای نمونهٔ W2 — شمارش آیتم‌به‌آیتم مجری: ۶۴ یکتا (بیشتر از تخمین ~۳۰
//      مواد — ثبت صادقانه) + ۲۴ مردود کلاس «سخت‌گیری داور» دست‌نخورده (مجموع ۸۸ — assert fail-closed)
//   ② بازداوری همان ۸۸ با سنتز ثابت‌شدهٔ W2 (همان ۴ معیار + سنتز بسط‌یافته — صفر تغییر سنجه)
//   ③ نمونه‌گیری مجدد seed جدید — اسکریپت sample جدا با --seed 20261215 --step A4-W3 اجرا می‌شود
//
// قواعد fail-closed: R3 (OUT verbatim) · R8 (فقط backend SDK) · R9 (صفر تغییر src/کد محصول/db) —
// اعتبارسنجی مکانیکی هر قطعهٔ بازترجمه‌شده — resume-safe با کش پیشرفت در /tmp —
// اگر پس از همهٔ تلاش‌ها قطعه‌ای نامعتبر ماند: exit 2 و status ناقص (عین صداقت W1/W2).

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";

const CACHE = "docs/qa/iiu-adv-a4-fa-2026-12-13.json";
const SAMPLE_W2 = "docs/qa/iiu-adv-a4-fa-sample-w2-2026-12-13.json";
const SWEEP_W2 = "docs/qa/iiu-adv-a4-sweep-w2-2026-12-13.json";
const SWEEP_W3 = "docs/qa/iiu-adv-a4-sweep-w3-2026-12-15.json";
const PROOF = "docs/qa/iiu-adv-a4-w3-proof-2026-12-15.json";
const PROGRESS = "/tmp/iiu-adv-a4-w3-progress.json";
const VOTE = { trace: "1a2788a6ed72a171", vote: "گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری — ۱۰بندی] — رأی پسا-W2 = گزینهٔ ① موج W3 هدفمند", decision: "docs/qa/iiu-adv-w2-post-decision-2026-12-15.md" };
const EXPECT = { fieldSegments: 3364, fieldChars: 301377, unique: 3061, uniqueChars: 293829 };

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MAX_SECONDS = Number(arg("max-seconds", "0")) || 0;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- جمعیت (عین W1/W2 — fail-closed) ----------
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
  }
  const chars = segs.reduce((a, s) => a + s.en.length, 0);
  const assertEq = (a, b, m) => { if (a !== b) throw new Error(`fail-closed: ${m} = ${a} ≠ ${b}`); };
  assertEq(segs.length, EXPECT.fieldSegments, "fieldSegments");
  assertEq(chars, EXPECT.fieldChars, "fieldChars");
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

// ---------- ساختار بلوک‌ها برای زمینهٔ بازترجمه (عین W2) ----------
const blockIndex = (() => {
  const m = new Map();
  for (let i = 1; i <= 60; i++) {
    const id = `u${String(i).padStart(2, "0")}`;
    const u = JSON.parse(readFileSync(`src/data/iiu-adv/units/iiu-u${String(i).padStart(2, "0")}.json`, "utf8"));
    u.presentationBlocks.forEach((b, bi) => {
      (b.lines || []).forEach((ln, li) => m.set(`${id}|pres.${bi}.${b.kind}.line.${li}`, { lines: b.lines, idx: li, title: b.title || null, instr: null }));
      if (b.title) m.set(`${id}|pres.${bi}.${b.kind}.title`, { lines: b.lines, idx: -1, title: b.title, instr: null });
    });
    (u.exercises || []).forEach((ex) => {
      (ex.lines || []).forEach((ln, li) => m.set(`${id}|ex.${ex.label}.line.${li}`, { lines: ex.lines, idx: li, title: null, instr: ex.instruction || null }));
      if (ex.instruction) m.set(`${id}|ex.${ex.label}.instruction`, { lines: ex.lines, idx: -1, title: null, instr: ex.instruction });
    });
    (u.exercisesExtraBlocks || []).forEach((b, bi) => {
      (b.lines || []).forEach((ln, li) => m.set(`${id}|extra.${bi}.${b.kind}.line.${li}`, { lines: b.lines, idx: li, title: b.title || null, instr: null }));
      if (b.title) m.set(`${id}|extra.${bi}.${b.kind}.title`, { lines: b.lines, idx: -1, title: b.title, instr: null });
    });
  }
  return m;
})();

const buildContext = (fieldKey) => {
  const b = blockIndex.get(fieldKey);
  if (!b || b.idx < 0) return null;
  const lo = Math.max(0, b.idx - 2), hi = Math.min(b.lines.length - 1, b.idx + 2);
  const parts = [];
  for (let i = lo; i <= hi; i++) parts.push(i === b.idx ? `⟦هدف⟧ ${b.lines[i]}` : b.lines[i]);
  return { lines: parts, instr: b.instr };
};

// ---------- آشکارسازهای مکانیکی (عین W2 — صفر تغییر سنجه) ----------
const SCRIPTS = {
  cyrillic: /[\u0400-\u04FF]/, cjk: /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/,
  greek: /[\u0370-\u03FF]/, thai: /[\u0E00-\u0E7F]/, devanagari: /[\u0900-\u097F]/,
  hebrew: /[\u0590-\u05FF]/, armenian: /[\u0530-\u058F]/, georgian: /[\u10A0-\u10FF]/,
  fullwidth: /[\uFF01-\uFF60]/,
};
const quoteNorm = (s) => String(s).replace(/[\u2018\u2019\u02BC\u201C\u201D"'«»]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const PURE_NUM = /^[\d\s.,:;()\-–—+%°'"«»]+$/u;
const OPT_STRICT = /(?<![A-Za-z])(?<!\bor )(?<!\bor\u200c )[abcd]\)/;
const OPT_FA = /(?:^|(?<=[\s«"“(\[]))(الف|ب|ج|د)\)/g;
const dotsRuns = (s) => [...String(s).matchAll(/\.{6,}/g)].map((m) => m[0].length);
const hasForeign = (fa) => Object.entries(SCRIPTS).find(([, re]) => re.test(fa));
const intraWordHit = (fa) => {
  const t = String(fa).replace(/https?:\/\/\S*/g, "");
  for (const m of t.matchAll(/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/gu)) {
    const around = t.slice(Math.max(0, m.index - 2), m.index + 3);
    if (!around.includes("،")) return true;
  }
  return false;
};
const mixedFlag = (fa) => {
  const lat = (fa.match(/[A-Za-z]/g) || []).length;
  const letters = (fa.match(/\p{L}/gu) || []).length;
  return letters > 0 && lat / letters > 0.5 && lat > 12;
};
const polish = (fa, en) => {
  let out = norm(fa);
  if (/\[\?\]/.test(en) && !out.includes("[?]")) out = out.replace(/\[(?:\?|؟)\]/g, "[?]");
  if (OPT_STRICT.test(en)) out = out.replace(/(^|(?<=[\s«"“(\[]))(الف|ب|ج|د)\)/g, (_m, pre, p) => `${pre}${{ "الف": "a", "ب": "b", "ج": "c", "د": "d" }[p]})`);
  const er = [...en.matchAll(/\.{6,}/g)].map((m) => m[0].length);
  const fr = [...out.matchAll(/\.{6,}/g)].map((m) => m[0].length);
  if (er.length && er.length === fr.length) {
    let i = 0;
    out = out.replace(/\.{6,}/g, () => ".".repeat(er[i++]));
  }
  return out;
};

const validate = (en, fa, kind) => {
  const errs = [];
  const f = String(fa ?? "").trim();
  if (!f) return ["empty"];
  if (quoteNorm(f) === quoteNorm(en) && !PURE_NUM.test(en)) errs.push("fa==en");
  const fg = hasForeign(f); if (fg) errs.push(`foreign:${fg[0]}`);
  if (intraWordHit(f)) errs.push("intra-word");
  if (mixedFlag(f)) errs.push("mixed-ratio");
  const pe = (en.match(/\|/g) || []).length, pf = (f.match(/\|/g) || []).length;
  if (pe !== pf) errs.push(`pipe ${pe}->${pf}`);
  const oe = (en.match(OPT_STRICT) || []).length, of = (f.match(OPT_STRICT) || []).length;
  if (oe > of) errs.push(`opt ${oe}->${of}`);
  const be = (en.match(/\*\*/g) || []).length, bf = (f.match(/\*\*/g) || []).length;
  if (be >= 2 && bf < be) errs.push(`bold ${be}->${bf}`);
  const ie = (en.match(/(?<!\*)\*(?!\*)/g) || []).length, ifa = (f.match(/(?<!\*)\*(?!\*)/g) || []).length;
  if (ie > 0 && ifa < ie) errs.push(`italic ${ie}->${ifa}`);
  const ue = (en.match(/__/g) || []).length, uf = (f.match(/__/g) || []).length;
  if (ue > 0 && uf < ue) errs.push(`underline ${ue}->${uf}`);
  const er = dotsRuns(en), fr = dotsRuns(f);
  if (er.length !== fr.length) errs.push(`gap-runs ${er.length}->${fr.length}`);
  else if (er.length && er.length === fr.length) {
    const after = [...f.matchAll(/\.{6,}/g)].map((m) => m[0].length);
    if (JSON.stringify(after) !== JSON.stringify(er)) errs.push("gap-len-mismatch");
  }
  if (/\[\?\]/.test(en) && !f.includes("[?]")) errs.push("qmark-lost");
  const faAscii = f.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  const ne = en.match(/^\s*(\d+)/), nf = faAscii.match(/^\s*(\d+)/);
  if (ne && (!nf || nf[1] !== ne[1])) errs.push("item-number");
  if (norm(f) === norm(en) && !PURE_NUM.test(en)) errs.push("fa==en-2");
  const L = en.length;
  if (f.length < Math.max(4, 0.3 * L) || f.length > 2.8 * L + 20) errs.push(`length ${f.length} vs ${L}`);
  return errs;
};

// ---------- کوهورت جراحی W3 (شمارش آیتم‌به‌آیتم مجری روی ۸۸ مردود نمونهٔ W2 — ثبت صادقانه) ----------
const W3_REAL = [
  { gk: "b3e18b66", id: "IIUA4S-001", class: "hallucination", reason: "دیالوگ «ب: نمی‌دانم...» از خود ساخته شده — مبدأ تک‌سطر است" },
  { gk: "feb12fea", id: "IIUA4S-004", class: "hallucination+drop", reason: "«my spurs in my new job» افتاده و «اما الان روی آنم» ساخته شده + bold کاذب" },
  { gk: "626d43c3", id: "IIUA4S-006", class: "drop", reason: "«all day» افتاده — قاب جمله ناقص" },
  { gk: "dfe54de5", id: "IIUA4S-007", class: "structure+drop", reason: "شمارهٔ (6) به (3) خراب شده؛ محتوای مبدأ افتاده/جابه‌جا" },
  { gk: "ac6a06b8", id: "IIUA4S-013", class: "structure+register", reason: "bold کاذب + «یه» محاوره + افتاب‌ساخت «سر خوش‌تر»" },
  { gk: "555af4ab", id: "IIUA4S-016", class: "structure", reason: "گپ جابه‌جا شده؛ ساقهٔ «joined-» گم شده" },
  { gk: "e3679d4b", id: "IIUA4S-017", class: "meaning+hallucination", reason: "«life and limb»⇒«جان و مال» نادرست + «در آن ترافیک» ساخته + bold کاذب" },
  { gk: "84ae5de3", id: "IIUA4S-028", class: "hallucination", reason: "«خانه را ترک می‌کنند» از خود ساخته" },
  { gk: "1c040930", id: "IIUA4S-030", class: "structure", reason: "__underline__ به **bold** تبدیل شده + ترتیب نابرابر" },
  { gk: "7ceb5d8b", id: "IIUA4S-035", class: "structure+meaning", reason: "__⇒** + «towards»⇒«در باره» نادرست" },
  { gk: "a23eb452", id: "IIUA4S-043", class: "hallucination", reason: "«مطمئن هستیم دولت مجبور خواهد شد» از خود ساخته" },
  { gk: "c3293fbe", id: "IIUA4S-058", class: "hallucination+structure", reason: "محتوای اعتصاب ساخته + bold کاذب + نقل‌قول سرگردان" },
  { gk: "89477715", id: "IIUA4S-064", class: "structure", reason: "bold کاذب روی «زیبا نیست» — مبدأ بدون bold" },
  { gk: "12e0a42e", id: "IIUA4S-066", class: "hallucination", reason: "«و پدران» ساخته شده — مبدأ فقط «between sons»" },
  { gk: "533583e6", id: "IIUA4S-071", class: "spelling", reason: "«sue» کوچک + «پیسازی» غلط املایی" },
  { gk: "955f58c2", id: "IIUA4S-075", class: "structure", reason: "گزینه‌های a)/b) درون سؤال ادغام + bold کاذب" },
  { gk: "2cfbcffb", id: "IIUA4S-076", class: "drop+spelling", reason: "براکت گزینهٔ [change/tighten/trim] کلاً افتاده + «سایه‌بان» نادرست + bold کاذب" },
  { gk: "09c46752", id: "IIUA4S-078", class: "structure", reason: "__underline__ به **bold** تبدیل شده" },
  { gk: "8bdc716a", id: "IIUA4S-082", class: "spelling", reason: "«هالیوادو» غلط املایی (دوبار)" },
  { gk: "235d521b", id: "IIUA4S-087", class: "hallucination+structure", reason: "معنای جعلی برای مادهٔ بریده + bold کاذب دوبار" },
  { gk: "fc810f85", id: "IIUA4S-089", class: "structure", reason: "گزینهٔ a) درون ساقهٔ سؤال تکرار شده — ساختار MCQ خراب" },
  { gk: "b2e1fe85", id: "IIUA4S-091", class: "meaning+structure", reason: "«stole [the show]»⇒«نقش اول» نادرست + bold کاذب" },
  { gk: "95a42858", id: "IIUA4S-094", class: "drop", reason: "فعل «missed» افتاده؛ «مثل آب گرم» بی‌فعل" },
  { gk: "bdd2ecd0", id: "IIUA4S-098", class: "structure", reason: "underline خالی ____ و محتوا بیرون آن افتاده" },
  { gk: "bf63311c", id: "IIUA4S-104", class: "register", reason: "«خودخواهه/باهامون/نمی‌کنه/اگه» محاوره — نقض ①ب پابرجا" },
  { gk: "7d94fb28", id: "IIUA4S-105", class: "spelling", reason: "«سوختم» به‌جای «سوپ» + «پاهای دست‌هایم» افتاب‌ساخت" },
  { gk: "c7532c66", id: "IIUA4S-109", class: "meaning", reason: "«eats to a turn»⇒«مثل یک خوک» — اصطلاح جعلی" },
  { gk: "73a7e8f0", id: "IIUA4S-111", class: "meaning+structure", reason: "«haywire»⇒«بی‌قابلیت» نادرست + bold کاذب" },
  { gk: "0b63d49a", id: "IIUA4S-112", class: "spelling", reason: "نام «Jaime»⇒«خائمه» افتاب‌ساخت" },
  { gk: "072e8e25", id: "IIUA4S-127", class: "meaning", reason: "توضیح جعلی «(آهو و آهو)» برای chalk and cheese" },
  { gk: "9ef11dd4", id: "IIUA4S-134", class: "register", reason: "«خوبت رو بپوش/برات/می‌خوام» محاوره — نقض ①ب" },
  { gk: "05fa8aba", id: "IIUA4S-137", class: "meaning", reason: "«play the fool»⇒«بازی خنده‌دار» نادرست" },
  { gk: "57c2bcbc", id: "IIUA4S-146", class: "structure+spelling", reason: "دامنهٔ __underline__ شامل «a new subject» شده + «گزیده بودن» افتاب‌ساخت" },
  { gk: "f4c39282", id: "IIUA4S-149", class: "register+structure", reason: "«یه» محاوره + __⇒**" },
  { gk: "3b506297", id: "IIUA4S-150", class: "register", reason: "«ذهنم رو به عقب برمی‌گردونم» محاوره — نقض ①ب" },
  { gk: "e8a15ede", id: "IIUA4S-152", class: "spelling+hallucination", reason: "«ضدّی‌ها» غلط + راهنمای تکراری افزوده" },
  { gk: "f79e35c3", id: "IIUA4S-153", class: "meaning", reason: "«slogged my guts out»⇒«خون‌مان را ریختیم» + شخص «من»⇒«ما»" },
  { gk: "e21258b6", id: "IIUA4S-157", class: "structure", reason: "«دنیای سگ‌ها همدیگر را می‌خورند است» — شکست دستوری" },
  { gk: "74743379", id: "IIUA4S-159", class: "structure", reason: "هیبرید شکسته «او shedding crocodile tears است»" },
  { gk: "42599e64", id: "IIUA4S-178", class: "spelling", reason: "«Metaphors»⇒«مجازات‌ها» — واژهٔ نادرست" },
  { gk: "02266539", id: "IIUA4S-184", class: "structure", reason: "گلولهٔ «•» کاذب به سرتیتر افزوده" },
  { gk: "995ef4f4", id: "IIUA4S-208", class: "meaning", reason: "«bored»⇒«گریه» — واژهٔ نادرست" },
  { gk: "f2d8e78a", id: "IIUA4S-210", class: "hallucination", reason: "«دیروز» ساخته شده — در مبدأ نیست" },
  { gk: "1fbf5d91", id: "IIUA4S-211", class: "structure+register", reason: "ترجمهٔ نامفهوم قطعهٔ بریده + «نمیارم» محاوره" },
  { gk: "e570b6ea", id: "IIUA4S-214", class: "hallucination", reason: "جملات کامل از خود ساخته با bold/پانویس جعلی" },
  { gk: "2d1c0ec8", id: "IIUA4S-215", class: "meaning", reason: "«fall on his sword»⇒«شمشیر را زمین بگذارد» — معنای نادرست اصطلاح" },
  { gk: "44654b5e", id: "IIUA4S-216", class: "meaning", reason: "«turn the other cheek»⇒«گوشه دیگر را بگردیم» — بی‌معنا" },
  { gk: "949cb613", id: "IIUA4S-233", class: "structure", reason: "نقل‌قول سرگردان ابتدای جمله" },
  { gk: "ed6720f6", id: "IIUA4S-239", class: "drop+structure", reason: "قطعهٔ «— wake» افتاده + bold کاذب" },
  { gk: "653b5551", id: "IIUA4S-258", class: "spelling+structure", reason: "«نکوهشگرایانه» واژهٔ ساخته + __⇒**" },
  { gk: "04ab0497", id: "IIUA4S-266", class: "hallucination+structure", reason: "تکمیل اصطلاح از دانش بیرونی + «چشم‌چشمک» + bold کاذب" },
  { gk: "8643e342", id: "IIUA4S-268", class: "spelling+register", reason: "نام «Paul»⇒«پول» + «می‌رسه» محاوره" },
  { gk: "06f470da", id: "IIUA4S-269", class: "meaning+register", reason: "وارونگی معنا (able⇒نتونستی) + محاوره" },
  { gk: "ebeada66", id: "IIUA4S-273", class: "meaning", reason: "«a storm in a teacup»⇒«دو سر سکه» — بی‌ربط" },
  { gk: "50cde0d3", id: "IIUA4S-277", class: "register", reason: "«اشاره داره/گپ‌زن» محاوره — نقض ①ب" },
  { gk: "abd27507", id: "IIUA4S-284", class: "meaning+spelling", reason: "«miserable»⇒«خوشحال» وارونگی + «امروزه» غلط" },
  { gk: "d0b4a283", id: "IIUA4S-285", class: "spelling", reason: "«مرگ‌باری» واژهٔ ساخته (تلهٔ مرگ)" },
  { gk: "8127b09c", id: "IIUA4S-287", class: "meaning", reason: "«half a mind»⇒«نیم‌ذهن» تحت‌اللفظی بی‌معنا" },
  { gk: "976220e8", id: "IIUA4S-296", class: "register", reason: "«نمی‌تونستم» محاوره — نقض ①ب" },
  { gk: "5de6c258", id: "IIUA4S-311", class: "hallucination", reason: "گزارهٔ دوم «تسهیل کرده است» افزوده — ساختار دوبل" },
  { gk: "72a78154", id: "IIUA4S-317", class: "spelling+register", reason: "«tricking»⇒«فریاد» نادرست + «رو» محاوره" },
  { gk: "c914f075", id: "IIUA4S-338", class: "meaning", reason: "«come clean»⇒«رویاهایتان را فاش کردن» — بی‌ربط" },
  { gk: "375033ed", id: "IIUA4S-339", class: "register", reason: "آمیزهٔ محاوره/رسمی در یک سطر تعریف (می‌تونی/اون/هستن)" },
  { gk: "4342fa35", id: "IIUA4S-340", class: "structure", reason: "ساختار شماره‌ها خراب: ②③⑤ درهم با ۴۶" },
];
const W3_STRICT = [
  { gk: "6562be7c", id: "IIUA4S-010", reason: "قطعهٔ بریده دوستونی وفادار ترجمه/حفظ شده — سخت‌گیری داور" },
  { gk: "09751ac0", id: "IIUA4S-025", reason: "«کاری آسوده نبود» بازگویی قابل‌دفاعِ no picnic" },
  { gk: "e0b7f6cf", id: "IIUA4S-031", reason: "قطعهٔ بریده؛ ترجمهٔ تحت‌اللفظی وفادار" },
  { gk: "9283d492", id: "IIUA4S-053", reason: "قطعهٔ بریده؛ ترجمهٔ تحت‌اللفظی وفادار" },
  { gk: "c1d11b7c", id: "IIUA4S-107", reason: "قاب گپ درست؛ داوری سخت‌گیر" },
  { gk: "fb730ca3", id: "IIUA4S-108", reason: "قاب گپ درست؛ لحن خشک اما وفادار" },
  { gk: "1cfb4a2f", id: "IIUA4S-114", reason: "قاب گپ درست؛ «مزاحمت» برای trouble قابل‌دفاع" },
  { gk: "0823b85c", id: "IIUA4S-140", reason: "سطر بریدهٔ مبدأ آینه شده" },
  { gk: "e4a49633", id: "IIUA4S-143", reason: "ترجمهٔ اصطلاح به‌جای حفظ انگلیسی — انتخاب مشروع سنتز" },
  { gk: "dad2d8f6", id: "IIUA4S-151", reason: "«جای درستی برای همه بود» نیمه‌تحت‌اللفظی قابل‌دفاع" },
  { gk: "8fc93168", id: "IIUA4S-227", reason: "ماندن اصطلاح italic انگلیسی — مشروع سنتز (مادهٔ یادگیری)" },
  { gk: "d0828338", id: "IIUA4S-237", reason: "سطر شبه-بانک‌واژهٔ بی‌پایپ — کلاس سنتز" },
  { gk: "9b434616", id: "IIUA4S-245", reason: "قطعهٔ دوم بریده مادهٔ اصطلاحی است — ماندن EN مشروع" },
  { gk: "4c63fbc3", id: "IIUA4S-254", reason: "بومی‌سازی قابل‌دفاع makes me high" },
  { gk: "6128254b", id: "IIUA4S-278", reason: "مادهٔ تمرین ساخت واژه — کلاس شبه-بانک‌واژه" },
  { gk: "c87346d4", id: "IIUA4S-297", reason: "متکلم «می‌توانی» — عرف ترجمهٔ generic-you" },
  { gk: "45fa294e", id: "IIUA4S-298", reason: "«هیچ توهمی ندارد» معنا درست — فالس‌پوزیتیو داور" },
  { gk: "d9af22cf", id: "IIUA4S-304", reason: "«شگفت‌انگیزه!» — مثال مستند سخت‌گیری داور در گزارش W2" },
  { gk: "5b1b312d", id: "IIUA4S-305", reason: "ترجمهٔ اصطلاح با معنا درست؛ برچسب «B» جزئی" },
  { gk: "d74c51ba", id: "IIUA4S-312", reason: "علامت نقل‌قول عین مبدأ؛ غیرطبیعی‌بودن جزئی" },
  { gk: "db0443eb", id: "IIUA4S-325", reason: "«زیرخط‌کشیده» فهم‌پذیر؛ ساختار __ حفظ شده — فالس‌پوزیتیو داور" },
  { gk: "7a0f68c9", id: "IIUA4S-337", reason: "«مردان خاکستری (در کت و شلوار)» افتاب اما ستون تعریف درست" },
  { gk: "049b6575", id: "IIUA4S-008", reason: "افزودهٔ ملایم «به نظر می‌رسد» — ابهام‌زدایی، فریب‌نده نیست" },
  { gk: "c54e4c9e", id: "IIUA4S-051", reason: "افزودهٔ ملایم «خجالت» — هستهٔ خشم اصطلاح منتقل" },
];

// ---------- SYSTEM بازترجمهٔ W3 (قواعد W2 عیناً پابرجا + تأکیدهای سه‌کلاسهٔ W3) ----------
const SYSTEM = `تو ویراستار ارشد ترجمهٔ فارسی محتوای آموزشی کتاب «English Idioms in Use — Advanced» (Cambridge 2010) هستی و در موج اصلاح W3 قطعه‌های معیوب را بازنویسی می‌کنی. هدف این موج: رفع غلط املایی، معنای نادرست اصطلاح، خرابی ساختار، نقل‌قول سرگردان، افتادگی، اضافه‌نویس و رجیستر محاوره‌ای.
قواعد الزامی W3 (هیچ استثنایی نیست — عین قرارداد پابرجا W1/W2):
۱) خروجی فقط فارسی روان و رسمی-آموزشی است؛ برگرداندن انگلیسی به‌جای ترجمه ممنوع، به‌جز نام‌خاص/برند (عین مبدأ یا معادل رایج) و در صورت لزوم اصطلاح انگلیسی در پرانتز برای روشن‌سازی.
۲) رجیستر معیار کتاب درسی: هیچ واژهٔ محاوره‌ای (براش، کنه، دیگه، می‌کنه، یه، رو، باهامون و مانند آن) ممنوع؛ فعل و ضمیر رسمی.
۳) جای‌خالی مقدس است: هر دنبالهٔ نقطه (.....) عیناً با تعداد و الگوی همان نقطه‌ها حفظ می‌شود؛ گپ هرگز پر، جابه‌جا، خلاصه یا حذف نمی‌شود؛ اگر قطعه مادهٔ تمرین جای‌خالی است (حرف/واژهٔ اول بیرون گپ)، آن واژهٔ انگلیسی عیناً می‌ماند و بقیهٔ جمله فارسی می‌شود.
۴) پایپ‌های جدول/تطبیق: تعداد پایپ‌ها دقیقاً مثل مبدأ؛ هر سمت جداگانه و کامل ترجمه می‌شود؛ ادغام ممنوع.
۵) هر **...** مبدأ باید در ترجمه هم روی معادل فارسیِ همان عبارت **...** باشد؛ *italic* و __underline__ همان‌جا و با همان نوع نشانگر حفظ شوند — هرگز __ به ** یا برعکس تبدیل نشود؛ نشانگر اضافه‌ای که در مبدأ نیست نساز.
۶) حروف گزینهٔ چاپی a) b) c) و شماره‌های آیتم و شماره‌های داخل پرانتز عیناً و با همان مقدار حفظ شوند؛ ارجاع «Unit 9» → «یونیت ۹»؛ نام‌های خاص اشخاص را درست و یکدست بنویس.
۷) نشانگر [؟] عیناً حفظ شود؛ پانویس‌ها (¹ ² ³) همان‌جا بمانند؛ براکت‌های راهنمای تمرین مثل [TOP] عیناً حفظ شوند؛ براکت گزینهٔ [change / tighten / trim] عیناً حفظ شود.
۸) هیچ نویسهٔ اسکریپت بیگانه (چینی/ژاپنی/کره‌ای/سیریلیک/یونانی/تایلندی و ...) مجاز نیست؛ اعداد یکدست.
۹) «ctx» فقط زمینه است تا جملهٔ بریده‌شده را درست بفهمی — فقط ترجمهٔ «قطعهٔ هدف» (k) را برگردان؛ هیچ واژه‌ای از ctx به خروجی نکش.
۱۰) معنا دقیقاً مطابق مبدأ: صفر اضافه‌نویس (هیچ جمله/واژه/توضیحی که در مبدأ نیست)، صفر افتادگی (هیچ واژه/قطعه‌ای از مبدأ حذف نشود)، صفر نقل‌قول اضافه، صفر تکمیل از دانش بیرونی؛ طول ترجمه هم‌تراز مبدأ.
۱۱) املای فارسی بی‌نقص: هر واژه باید شکل استاندارد داشته باشد (نه «هالیوادو»، نه واژهٔ ساخته).
۱۲) فقط JSON معتبر برگردان؛ هیچ توضیح یا بک‌تیک نباشد.`;

const translateOne = async (zai, batch) => {
  const rows = batch.map((g) => {
    const ctx = g.ctx;
    return { k: g.h, en: g.en, ...(ctx ? { ctx: ctx.lines, ...(ctx.instr ? { instr: ctx.instr } : {}) } : {}) };
  });
  const user = `قطعه‌های معیوب زیر را طبق قواعد W3 بازنویسی/بازترجمه کن. فقط و فقط JSON آرایهٔ [{"k":"…","fa":"…"}] برگردان:\n${JSON.stringify(rows)}`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const completion = await zai.chat.completions.create({
        messages: [{ role: "assistant", content: SYSTEM }, { role: "user", content: user }],
        thinking: { type: "disabled" },
      });
      const raw = (completion.choices[0]?.message?.content ?? "").replace(/^```(?:json)?\s*/m, "").replace(/```\s*$/m, "").trim();
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) throw new Error("non-array");
      const map = new Map();
      for (const it of arr) if (it && typeof it.k === "string" && typeof it.fa === "string" && it.fa.trim()) map.set(it.k, it.fa);
      if (!map.size) throw new Error("empty");
      return map;
    } catch (e) {
      lastErr = e;
      console.error(`  w3-batch attempt ${attempt}/5 failed: ${String(e.message).slice(0, 120)}`);
      if (attempt < 5) await sleep(String(e.message).includes("429") ? 45000 * attempt : 6000 * attempt);
    }
  }
  throw new Error(`w3 batch failed: ${lastErr?.message}`);
};

const retranslateBatch = async (zai, batch, onAccept, depth = 0) => {
  let todo = batch;
  for (let round = 1; round <= 3 && todo.length; round++) {
    const map = await translateOne(zai, todo);
    const still = [];
    for (const g of todo) {
      if (!map.has(g.h)) { still.push(g); continue; }
      const cand = polish(map.get(g.h), g.en);
      const errs = validate(g.en, cand, g.kind);
      if (!errs.length) onAccept(g, cand);
      else { g.tries = (g.tries || 0) + 1; g.lastErrors = errs; still.push(g); }
    }
    todo = still;
    if (!todo.length) return 0;
    console.error(`  round ${round}: accepted, ${todo.length} still invalid — retrying (${todo.slice(0, 3).map((x) => x.h + ":" + (x.lastErrors || []).join("+")).join(" | ")})`);
  }
  if (todo.length > 1 && depth < 2) {
    const mid = Math.ceil(todo.length / 2);
    let bad = await retranslateBatch(zai, todo.slice(0, mid), onAccept, depth + 1);
    await sleep(1500);
    bad += await retranslateBatch(zai, todo.slice(mid), onAccept, depth + 1);
    return bad;
  }
  for (const g of todo) {
    console.error(`  stubborn single-piece: ${g.h} (${(g.tries || 0)} tries)`);
    let ok = false;
    for (let a = 1; a <= 6 && !ok; a++) {
      try {
        const map = await translateOne(zai, [g]);
        if (map.has(g.h)) {
          const cand = polish(map.get(g.h), g.en);
          const errs = validate(g.en, cand, g.kind);
          if (!errs.length) { onAccept(g, cand); ok = true; }
          else { g.lastErrors = errs; console.error(`   single try ${a} invalid: ${errs.join(", ")} | cand=${cand.slice(0, 90)}`); }
        }
      } catch (e) { console.error(`   single try ${a}: ${String(e.message).slice(0, 100)}`); await sleep(8000 * a); }
      if (!ok) await sleep(4000);
    }
    if (!ok) return 1;
  }
  return 0;
};

// ---------- بازداوری (سنتز ثابت‌شدهٔ W2 — صفر تغییر سنجه) ----------
const JUDGE_SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای محتوای آموزشی کتاب اصطلاح «English Idioms in Use — Advanced» هستی.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: نشانه‌گذاری **bold** اصطلاح/نکته، پایپ‌های جدول، شماره‌های آیتم، حروف گزینه، ‹[؟]›، جای‌خالی‌های نقطه‌دار (گپ باید بماند نه پر شود)، نام‌های خاص — فقدانش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی — رجیستر رسمی-آموزشی؛ محاوره (براش/کنه/می‌کنه) خطاست
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
سنتز دامنه‌محور (اعلان‌شده + مصوب G4 ۲۰۲۶-۱۲-۱۳ گزینهٔ ①-هـ — ثابت‌شده، صفر تغییر در W3):
- در خطوط بانک‌واژه/فهرست واژه‌های تمرین تطبیقی (پایپ‌جدا)، خطوط حرف-اول/واژه-اولِ جای‌خالی، واژه‌های برهنهٔ شماره‌دار، عنوان کتاب/سرصفحهٔ جاری و نام‌خاص بولد، ماندن انگلیسی مشروع است (مادهٔ تمرین انگلیسی است) — فقط خرابی ساختار پایپ/شماره/حرف گزینه خطاست.
- در جملات مکالمه/مثال، اصطلاح bold باید معادل فارسی داشته باشد؛ ماندن اصطلاح انگلیسی در پرانتز برای روشن‌سازی مشروع است.
قواعد خروجی: فقط JSON معتبر؛ برای هر مورد فقط {"id":"…","verdict":"pass"|"fail","reason":"…"} — reason فقط برای fail — بدون بک‌تیک.`;

const judgeBatch = async (zai, rows, round = 1) => {
  const payload = rows.map((x) => ({ id: x.gk, en: x.en, fa: x.fa, kind: x.kind }));
  const user = `موارد زیر را داوری کن. خروجی: هر خط دقیقاً یک شیء JSON مستقل به شکل {"id":"…","verdict":"pass"|"fail","reason":"…"} — reason فقط برای fail — بدون بک‌تیک و متن دیگر.\nموارد:\n${JSON.stringify(payload)}`;
  let raw = "";
  for (let t = 1; t <= 6; t++) {
    try {
      const c = await zai.chat.completions.create({ messages: [{ role: "assistant", content: JUDGE_SYSTEM }, { role: "user", content: user }], thinking: { type: "disabled" } });
      raw = c.choices[0]?.message?.content ?? "";
      break;
    } catch (e) { if (!/429|5\d\d|timeout|ECONN/i.test(String(e.message)) || t === 6) throw e; await sleep(30000 * t); }
  }
  const map = new Map();
  for (const line of raw.split(/\n+/)) {
    const t = line.trim().replace(/^,+|,+$/g, "");
    if (!t.startsWith("{")) continue;
    try { const v = JSON.parse(t); if (v && typeof v.id === "string") map.set(v.id, { verdict: v.verdict === "fail" ? "fail" : "pass", reason: String(v.reason ?? "") }); } catch { /* skip */ }
  }
  const missing = rows.filter((x) => !map.has(x.gk));
  if (missing.length && round < 3) { const more = await judgeBatch(zai, missing, round + 1); for (const [id, v] of more) map.set(id, v); }
  return map;
};

// ---------- sweep پسا-موج W3 (عین W2 — کلاس verbatim همان ۵۳تا) ----------
const sweepW3 = (pop, verbatim) => {
  const res = { untranslated: [], foreignScript: [], mixedRatio: [], intraWordLatin: [], commaFalsePositive: [], gapDamageFilled: [], gapDamageCount: [], r10: { pipeMismatch: [], optionLetterMismatch: [], itemNumberMissing: [], markupBoldMissing: [], qmarkLost: 0, pipeChecked: 0, optsChecked: 0, boldChecked: 0, qmarkChecked: 0 } };
  for (const [h, g] of pop.uniq) {
    const fa = g.fa ?? "";
    if (!fa) continue;
    if (verbatim.has(h)) continue;
    if (!PURE_NUM.test(g.en) && quoteNorm(fa) === quoteNorm(g.en)) res.untranslated.push({ h, kind: g.kind });
    const fg = hasForeign(fa); if (fg) res.foreignScript.push({ h, script: fg[0] });
    if (mixedFlag(fa)) res.mixedRatio.push({ h, kind: g.kind });
    if (intraWordHit(fa)) res.intraWordLatin.push({ h });
    const er = dotsRuns(g.en), fr = dotsRuns(fa);
    if (er.length !== fr.length) res.gapDamageFilled.push({ h, enRuns: er.length, faRuns: fr.length });
    else if (er.length && fr.length) {
      const after = [...fa.matchAll(/\.{6,}/g)].map((m) => m[0].length);
      if (JSON.stringify(after) !== JSON.stringify(er)) res.gapDamageCount.push({ h, enRuns: er.length, faRuns: fr.length });
    }
  }
  const fanout = (g, fk, res) => {
    const en = g.en, fa = g.fa ?? "";
    const pe = (en.match(/\|/g) || []).length, pf = (fa.match(/\|/g) || []).length;
    if (pe > 0) { res.r10.pipeChecked++; if (pf !== pe) res.r10.pipeMismatch.push({ h: g.h, field: fk, en: pe, fa: pf }); }
    const oe = (en.match(OPT_STRICT) || []).length, of = (fa.match(OPT_STRICT) || []).length;
    if (oe > 0) { res.r10.optsChecked++; if (of < oe) res.r10.optionLetterMismatch.push({ h: g.h, field: fk, en: oe, fa: of }); }
    const be = (en.match(/\*\*/g) || []).length, bf = (fa.match(/\*\*/g) || []).length;
    if (be >= 2) { res.r10.boldChecked++; if (bf < be) res.r10.markupBoldMissing.push({ h: g.h, field: fk, en: be, fa: bf }); }
    if (/\[\?\]/.test(en)) { res.r10.qmarkChecked++; if (!/\[\?\]/.test(fa)) res.r10.qmarkLost++; }
  };
  for (const g of pop.uniq.values()) if (g.fa) for (const fk of g.fields) fanout(g, fk, res);
  return res;
};

// ---------- main ----------
const main = async () => {
  const t0 = Date.now();
  const pop = buildPopulation();
  const cache = JSON.parse(readFileSync(CACHE, "utf8"));
  if (cache.status !== "A4-FA-NEW-w2-complete" && cache.status !== "A4-FA-NEW-w3-in-progress" && cache.status !== "A4-FA-NEW-w3-complete")
    throw new Error(`fail-closed: unexpected cache status ${cache.status}`);
  let restored = 0;
  for (const g of pop.uniq.values()) { const v = cache.uniqueStrings[g.h]; if (v?.fa) { g.fa = v.fa; restored++; } }
  if (restored !== EXPECT.unique) throw new Error(`fail-closed: cache coverage ${restored} ≠ ${EXPECT.unique}`);
  for (const [h, g] of pop.uniq) if (h !== h8(g.en)) throw new Error(`fail-closed: gk mismatch ${h}`);

  // ---- نمونهٔ W2 + کوهورت fail-closed ----
  const sampleW2 = JSON.parse(readFileSync(SAMPLE_W2, "utf8"));
  const fails88 = sampleW2.sample.filter((x) => x.verdict === "fail");
  if (fails88.length !== 88) throw new Error(`fail-closed: W2 sample fails = ${fails88.length} ≠ 88`);
  const failGks = new Set(fails88.map((x) => x.gk));
  const realGks = W3_REAL.map((x) => x.gk), strictGks = W3_STRICT.map((x) => x.gk);
  if (new Set(realGks).size !== W3_REAL.length) throw new Error("fail-closed: duplicate gk in W3_REAL");
  if (new Set(strictGks).size !== W3_STRICT.length) throw new Error("fail-closed: duplicate gk in W3_STRICT");
  for (const h of [...realGks, ...strictGks]) if (!failGks.has(h)) throw new Error(`fail-closed: cohort gk ${h} not in W2 fails`);
  const union = new Set([...realGks, ...strictGks]);
  if (union.size !== 88) throw new Error(`fail-closed: cohort union ${union.size} ≠ 88`);
  for (const h of failGks) if (!union.has(h)) throw new Error(`fail-closed: W2 fail ${h} missing from cohort accounting`);
  for (const h of realGks) if (!pop.uniq.has(h)) throw new Error(`fail-closed: cohort gk ${h} not in population`);
  // ورباتیم مجاز باید همان ۵۳ عضو مصوب بماند (صفر تغییر کلاس در W3)
  const VERB_EXPECTED = ["65293224", "72070640", "7b1886c9", "3c9f0d64", "6a60d745", "a9fe75a0", "0339f83d", "e7907654", "c3d2c232", "e56b961c", "e0dbbdff", "3831aae1", "9ebe1f5a", "4e2a3d00", "86c7541e", "21379aee", "23ba6f73", "285d050b", "5e8096c5", "0ea6f48e", "3fb8fb88", "2d3334aa", "f239fc95", "cf268609", "3b657970", "3f96cab9", "88a0c9e1", "1d6ff0a3", "79ae8704", "257160b8", "f3df8116", "4b98b02e", "72979d05", "25a3a59e", "8ac6dfe9", "16de3d3c", "0685c3ea", "8a794113", "2c9517f6", "1a43ea1f", "08b2126b", "728a15b9", "3cb99eb6", "0b10e9cf", "7dd99792", "11c654c9", "32c4480f", "f126d4a0", "5d93aeb3", "69bb69e2", "b3a5124e", "c321f197", "bac8e187"];
  const verbatim = new Map(VERB_EXPECTED.map((h) => [h, "w2-approved"]));
  console.log(`cohort: real=${W3_REAL.length} strict=${W3_STRICT.length} total=88 — verbatim=${verbatim.size} (assert PASS)`);

  const wave3 = cache.wave3 && cache.wave3.vote?.trace === VOTE.trace ? cache.wave3 : {
    vote: VOTE, contract: "iiu-adv-a4-fa-v1 (پابرجا R1..R10)",
    materials: "docs/qa/iiu-adv-a4-w2-post-materials-2026-12-13.md §B ①",
    policy: { gapRule: "گپ هرگز پر/جابه‌جا نمی‌شود", register: "رسمی-آموزشی (صفر محاوره)", foreignScript: "صفر", markers: "نوع نشانگر عین مبدأ — صفر تبدیل __⇒**، صفر نشانگر کاذب", additions: "صفر اضافه‌نویس/تکمیل بیرونی", drops: "صفر افتادگی" },
    cohort: { realCount: W3_REAL.length, strictCount: W3_STRICT.length, recountNote: "شمارش آیتم‌به‌آیتم مجری روی ۸۸ مردود: ۶۴ عیب واقعی (۷۲٫۷٪) — بیشتر از تخمین ~۳۰-۴۰٪ مواد پسا-W2؛ ثبت صادقانه + فهرست کامل با دلیل در proof", real: W3_REAL, strict: W3_STRICT },
    applied: {}, unresolved: [],
  };
  cache.wave3 = wave3;

  // ---- بازترجمهٔ API کوهورت ۶۴تایی ----
  const goals = W3_REAL.map((c) => {
    const g = pop.uniq.get(c.gk);
    const fk = g.fields[0];
    return { ...g, class: c.class, reason: c.reason, sampleId: c.id, ctx: buildContext(fk) };
  });
  let progress = {};
  try { progress = JSON.parse(readFileSync(PROGRESS, "utf8")); } catch { /* fresh */ }
  progress.apiDone ??= {}; progress.rejudgeDone ??= {};
  for (const g of goals) if (progress.apiDone[g.h]) g.fa = progress.apiDone[g.h];
  const pending = goals.filter((g) => !progress.apiDone[g.h]);
  console.log(`api retranslation: ${pending.length}/${goals.length} pending (resume ${goals.length - pending.length})`);
  const zai = await ZAI.create();
  let incidents = 0;
  if (pending.length) {
    const batches = [];
    let cur = [], curChars = 0;
    for (const g of pending) {
      const w = g.en.length + (g.ctx ? g.ctx.lines.join(" ").length : 0);
      if ((curChars + w > 3800 || cur.length >= 12) && cur.length) { batches.push(cur); cur = []; curChars = 0; }
      cur.push(g); curChars += w;
    }
    if (cur.length) batches.push(cur);
    console.log(`api batches: ${batches.length}`);
    for (let bi = 0; bi < batches.length; bi++) {
      if (MAX_SECONDS && (Date.now() - t0) / 1000 > MAX_SECONDS) { console.log("time budget reached — resume next invocation"); break; }
      const batch = batches[bi];
      const onAccept = (g, cand) => {
        progress.apiDone[g.h] = cand;
        const gg = pop.uniq.get(g.h);
        gg.fa = cand;
        cache.uniqueStrings[g.h].fa = cand;
        wave3.applied[g.h] = { class: `w3-retranslate:${g.class}`, sampleId: g.sampleId, reason: g.reason, after: cand };
      };
      let bad = 0;
      try { bad = await retranslateBatch(zai, batch, onAccept); } catch (e) { incidents++; console.error(`batch ${bi} fatal: ${e.message}`); }
      for (const g of batch) if (progress.apiDone[g.h] && !wave3.applied[g.h]) wave3.applied[g.h] = { class: `w3-retranslate:${g.class}`, sampleId: g.sampleId, reason: g.reason, after: progress.apiDone[g.h] };
      writeFileSync(PROGRESS, JSON.stringify(progress));
      wave3.unresolved = goals.map((g) => g.h).filter((h) => !progress.apiDone[h]);
      cache.status = "A4-FA-NEW-w3-in-progress";
      cache.meta = { ...cache.meta, generator: "scripts/iiu-adv-a4-w3-repair.mjs (A4-W3)", generatedAt: new Date().toISOString(), wave: "W3 (گزینهٔ ① مصوب پسا-W2 — trace 1a2788a6ed72a171)" };
      writeFileSync(CACHE, JSON.stringify(cache, null, 1));
      console.log(`batch ${bi + 1}/${batches.length} done (unresolved in batch: ${bad})`);
      if (bi < batches.length - 1) await sleep(12000);
    }
  }
  const unresolved = goals.map((g) => g.h).filter((h) => !progress.apiDone[h]);
  console.log(`api done: ${goals.length - unresolved.length}/${goals.length} — unresolved: ${unresolved.length}`);

  // ---- sweep پسا-موج W3 ----
  const sw3 = sweepW3(pop, verbatim);
  const sw2File = JSON.parse(readFileSync(SWEEP_W2, "utf8"));
  writeFileSync(SWEEP_W3, JSON.stringify({
    book: "iiu-adv", phase: "A4-W3", contract: "iiu-adv-a4-fa-v1", vote: VOTE,
    coverage: { translated: EXPECT.unique, unique: EXPECT.unique },
    policy: { verbatimAllowed: verbatim.size, note: "کلاس verbatim مجاز همان ۵۳ عضو مصوب W2 — صفر تغییر" },
    detectors: { untranslated: sw3.untranslated, foreignScript: sw3.foreignScript, mixedRatio: sw3.mixedRatio, intraWordLatin: sw3.intraWordLatin, commaFalsePositive: sw3.commaFalsePositive },
    gapDamage: { filled: sw3.gapDamageFilled, countMismatch: sw3.gapDamageCount },
    r10: sw3.r10,
  }, null, 1));
  const w2Counts = { untranslated: sw2File.detectors.untranslated.length, foreignScript: sw2File.detectors.foreignScript.length, mixedRatio: sw2File.detectors.mixedRatio.length, intraWordLatin: sw2File.detectors.intraWordLatin.length, pipeMismatch: sw2File.r10.pipeMismatch.length, optionLetterMismatch: sw2File.r10.optionLetterMismatch.length, markupBoldMissing: sw2File.r10.markupBoldMissing.length, qmarkLost: sw2File.r10.qmarkLost };
  const w3Counts = { untranslated: sw3.untranslated.length, foreignScript: sw3.foreignScript.length, mixedRatio: sw3.mixedRatio.length, intraWordLatin: sw3.intraWordLatin.length, pipeMismatch: sw3.r10.pipeMismatch.length, optionLetterMismatch: sw3.r10.optionLetterMismatch.length, markupBoldMissing: sw3.r10.markupBoldMissing.length, qmarkLost: sw3.r10.qmarkLost };
  const sweepZero = Object.values(w3Counts).every((v) => v === 0);
  console.log(`sweep-w3: ${JSON.stringify(w3Counts)} — zero=${sweepZero}`);

  // ---- بازداوری همان ۸۸ با سنتز ثابت‌شده ----
  const rejudgeRows = fails88.map((x) => { const g = pop.uniq.get(x.gk); return { gk: x.gk, en: g.en, fa: g.fa || "", kind: g.kind, sampleId: x.id }; });
  const rejudge = { total: 88, judge: "۴ معیار ثابت + سنتز ثابت‌شدهٔ W2 — صفر تغییر سنجه", judged: 0, pass: 0, fail: 0, repairedPass: 0, repairedFail: 0, strictStillFail: 0, failsDetail: [] };
  if (!unresolved.length) {
    const jb = [];
    let cur = [], curLen = 0;
    for (const x of rejudgeRows) {
      const w = x.en.length + x.fa.length;
      if ((curLen + w > 9000 || cur.length >= 20) && cur.length) { jb.push(cur); cur = []; curLen = 0; }
      cur.push(x); curLen += w;
    }
    if (cur.length) jb.push(cur);
    console.log(`rejudge-88 batches: ${jb.length}`);
    const repairedSet = new Set(realGks);
    for (let bi = 0; bi < jb.length; bi++) {
      if (MAX_SECONDS && (Date.now() - t0) / 1000 > MAX_SECONDS) { console.log("time budget reached in rejudge — resume next invocation"); break; }
      const todo = jb[bi].filter((x) => !progress.rejudgeDone[x.gk]);
      if (!todo.length) continue;
      try {
        const map = await judgeBatch(zai, todo);
        for (const x of todo) if (map.has(x.gk)) progress.rejudgeDone[x.gk] = map.get(x.gk);
        writeFileSync(PROGRESS, JSON.stringify(progress));
      } catch (e) { incidents++; console.error(`rejudge batch ${bi} failed: ${e.message}`); }
      await sleep(10000);
    }
    for (const x of rejudgeRows) {
      const v = progress.rejudgeDone[x.gk];
      if (!v) continue;
      rejudge.judged++;
      if (v.verdict === "fail") {
        rejudge.fail++; rejudge.failsDetail.push({ gk: x.gk, sampleId: x.sampleId, cohort: repairedSet.has(x.gk) ? "real-repaired" : "strict-untouched", reason: v.reason });
        if (repairedSet.has(x.gk)) rejudge.repairedFail++; else rejudge.strictStillFail++;
      } else {
        rejudge.pass++;
        if (repairedSet.has(x.gk)) rejudge.repairedPass++;
      }
    }
    rejudge.pending = 88 - rejudge.judged;
  } else rejudge.pending = 88;
  console.log(`rejudge-88: pass=${rejudge.pass} fail=${rejudge.fail} (repaired pass ${rejudge.repairedPass}/${W3_REAL.length}, strict still-fail ${rejudge.strictStillFail}/${W3_STRICT.length}) — pending=${rejudge.pending}`);

  // ---- دفتر قطعی جراحی نسبت به HEAD گیت ----
  let headCache = null;
  try { headCache = JSON.parse(execSync("git show HEAD:docs/qa/iiu-adv-a4-fa-2026-12-13.json", { encoding: "utf8", maxBuffer: 1024 * 1024 * 64 })); } catch (e) { console.error(`git HEAD cache parse failed: ${String(e.message).slice(0, 100)}`); }
  const changedFromHead = [];
  if (headCache) {
    for (const g of goals) {
      const before = headCache.uniqueStrings?.[g.h]?.fa ?? null;
      const after = pop.uniq.get(g.h).fa || "";
      if (norm(before ?? "") !== norm(after)) changedFromHead.push({ gk: g.h, sampleId: g.sampleId, class: g.class, before, after });
    }
  }
  wave3.changedFromHeadCount = changedFromHead.length;

  const complete = unresolved.length === 0 && rejudge.pending === 0;
  cache.status = complete ? "A4-FA-NEW-w3-complete" : "A4-FA-NEW-w3-in-progress";
  cache.faNew = EXPECT.unique;
  cache.faReviewed = 0;
  wave3.sweep = { file: SWEEP_W3, w2: w2Counts, w3: w3Counts, zero: sweepZero };
  wave3.rejudge = rejudge;
  wave3.completedAt = complete ? new Date().toISOString() : null;
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));

  const proof = {
    book: "iiu-adv", step: "A4-W3", date: "2026-12-15", jalali: "۱۴۰۵/۹/۲۴",
    session: "web-db5d9cf8-c8eb-44ee-996c-ef41ac30f574", channel: "zai-web", trace: VOTE.trace,
    vote: VOTE, contract: "iiu-adv-a4-fa-v1 (پابرجا R1..R10)",
    materials: "docs/qa/iiu-adv-a4-w2-post-materials-2026-12-13.md §B ①",
    decisionDoc: "docs/qa/iiu-adv-w2-post-decision-2026-12-15.md",
    script: "scripts/iiu-adv-a4-w3-repair.mjs (tracked)", cls: "FA-NEW — پوشش ≠ صحت — FA-REVIEWED = صفر",
    preflight: { population: EXPECT, cacheCoverage: `${restored}/${EXPECT.unique}`, gkHashCheck: "PASS", cohortAssert: `PASS (${W3_REAL.length}+${W3_STRICT.length}=88)`, verbatimAssert: `PASS (${verbatim.size} عضو ثابت)` },
    cohort: { real: W3_REAL, strict: W3_STRICT, recountNote: wave3.cohort.recountNote },
    apiRetranslation: { targets: goals.length, accepted: goals.length - unresolved.length, unresolved, incidents, note: "resume-safe — اعتبارسنجی مکانیکی هر قطعه (اسکریپت بیگانه/پایپ/گزینه/bold/italic/underline/گپ/شماره/طول/رفت) — نرمال‌سازی قطعی طول دنبالهٔ گپ به مبدأ" },
    changedFromHead: { count: changedFromHead.length, note: "دفتر قطعی جراحی — تفاوت fa نسبت به HEAD گیت — فقط کوهورت ۶۴تایی", entries: changedFromHead },
    sweep: { file: SWEEP_W3, w2: w2Counts, w3: w3Counts, zero: sweepZero },
    rejudge88: rejudge,
    gates: { a5: "⛔ unwired تا فرمان صریح مالک", faReviewed: 0, outDomain: "verbatim دست‌خوردهٔ صفر", shelfRegistry: "دست‌خوردهٔ صفر (۲۰کتابه)", standing: "G3 ③⑥ · O2 · U1 refund ⛔ · R13/R6/R8/R9 ⛔ · rw1 دست‌خورده (گام بعدی مجاز آن: G5)" },
    status: cache.status,
  };
  writeFileSync(PROOF, JSON.stringify(proof, null, 1));
  console.log(`proof written: ${PROOF} — status=${cache.status} complete=${complete}`);
  if (!complete) process.exitCode = 2;
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
