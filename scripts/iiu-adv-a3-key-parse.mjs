// iiu-adv A3 — پارس کلید/نمره — خواندن مکانیکی محض (صفر-AI) کلید چاپی درون‌کتابی → لایهٔ کلید UNWIRED
// ─────────────────────────────────────────────────────────────────────────────────────────
// مأموریت: عین §۴ نقشهٔ iiu-adv گام A3 — «خواندن مکانیکی کلید چاپی درون‌کتابی ۱۲۶–۱۶۰ +
//          نگاشت به آیتم‌های تمرین + آماده‌سازی مواد قراردادهای نمره‌دهی» — تا رأی مالک روی
//          قراردادهای نمره‌دهی (بستهٔ A3)، هیچ seed نمره‌دهی انجام نمی‌شود و دادهٔ کلید UNWIRED است.
//
// رأی مالک G2 (گیت بازکنندهٔ A3): «موافق پیشنهاداتت هستم ادامه بده / گام بعدی رو شروع کن و
//   نقشه راه رو آپدیت کن و در انتها + الزام حیاتی پایداری ۱۰بندی» — trace 1a26c6dfdcfb37e1 —
//   channel zai-web — پذیرش کلی بستهٔ ده‌ماده‌ای G2 با پیشنهادهای مجری (عین گرامر رأی G1
//   trace 1a26a91c895bf041 و رأی‌های مستند rw1) — ثبت رأی: docs/qa/iiu-adv-g2-decision-2026-12-12.md
//
// پیشا-گام نشست: بازیابی ۸۵ (ریست پنهان ۴۶م — صفرتلفاتی — ANCESTOR-YES — reset --hard به نوک
//   ریموت 8a2e15b عین پروتکل بازیابی ۸۳) — اثبات NEW: docs/qa/recovery85-proof-2026-12-12.json
//
// ورودی: docs/qa/iiu-adv-capture/a1/page-129..163.json (۳۵ صفحهٔ کلید — فقط‌خواندنی — صفر دست‌کاری)
//        src/data/iiu-adv/units/iiu-u01..60.json (قرارداد A2 — مبنای نگاشت/cross-check)
// خروجی: src/data/iiu-adv/key/iiu-u01..60.json (۶۰ lazy-chunk هم‌الگوی units — تولید مکانیکی)
//        docs/qa/iiu-adv-a3-key-parse-2026-12-12.json (گزارش پارس + census + انحرافات صادقانه)
//        src/data/iiu-adv/types.ts و index.ts = دستی-افزوده (عین الگوی دستی types.ts در A2 — اعلان صادقانه)
//
// اصول حاکم (عین اصول A2 همین کتاب):
//  1. متن verbatim بایت‌به‌بیت — صفر ادغام خاموش — صفر اصلاح خاموش — صفر حدس.
//  2. قرارداد فوتر مکشوف census: footer = pdf − 3 — assert سراسری روی صفحات کلید (همه non-null).
//  3. سرشماری A2 ملاک: ۲۶۳ بلوک answer همه در بازهٔ کلید · nonAnswerKindKeyLabels=[[50.2,table]]
//     · mergedUnitHeaderAnswerBlocks=۲۰ · answerOnlyLabels={Follow-up, 28.1 (possible answers)}.
//  4. fail-closed: هر assert شکسته ⇒ throw — خروجی ناتمام نوشته نمی‌شود (نوشتن فقط در پایان).
//  5. استخراج مشتقِ آیتم‌ها فقط با اعتبارسنجی سخت (column-fill) — هر شکست ⇒ scheme=verbatimOnly
//     + یادداشت صادقانه — هرگز آیتم ساختگی/بازچینش‌شده ساخته نمی‌شود.
//
// قواعد مکانیکی اعلان‌شدهٔ این گام (بازتولیدپذیر):
//  K1. صفحات کلید = PDF 129..163 (چاپی 126..160) — دقیقاً ۳۵ صفحه — pageKind=key (census A2: kindOk=35).
//  K2. رده‌بندی بلوک‌های صفحات کلید (هر بلوک باید در یکی از این رده‌ها بیفتد — assert پوشش کامل):
//      - key-header: kind=other title=«Key» (فقط PDF 129).
//      - unit-header — چهار ظاهر مشاهده‌شده (همه شمرده می‌شوند):
//        ① kind=section-heading با title=«Unit N» (با/بدون ** — با/بدون خط سرصفحه در lines)
//        ② kind=other با title=«Unit N» (فقط U1/U2 روی PDF 129)
//        ③ kind=answer با label=«Unit N» (۲۰ بلوک — ۶ تا با محتوای ادغامی + ۱۴ نشانگر خالص)
//        ④ title-carried: بلوک entry با title=«Unit N» (کشف این گام — Unit 17 در title بلوک 17.1)
//        ⇒ یونیت‌های بدون هرگونه سرصفحه = {3, 60} (کلاس census — هویت فقط از برچسب N.M)
//      - merged-block: بلوک ③ با خطوط محتوایی — گروه‌بندی مکانیکی با پیشوند درون‌خطی «N.M »
//        (خط بدون پیشوند ⇒ ادامهٔ گروه جاری).
//      - exercise-entry: kind=answer با label «N.M» (یا «N.M (suffix)» — پسوند حفظ می‌شود) یا
//        kind=table با label «50.2» (کلاس A2-H3). سبد یونیت = برچسب (مقتدر) نه currentUnit.
//      - follow-up: بلوک با label/title شروع‌شده با «Follow-up» (kind=answer یا note) یا بلوک
//        answer بدون برچسب که خط اولش با «Follow-up» آغاز می‌شود — اتصال به یونیت جاری (مکانیکی).
//      - continuation: بلوک answer بدون برچسب که خط اولش «Follow-up» نیست ⇒ ادامهٔ verbatim آخرین
//        entry تمرین (پیوست خطوط + صفحهٔ منبع).
//      - pending-note: kind=note بدون نشان Follow-up ⇒ اتصال به entry بعدی به‌عنوان precedingNotes
//        (verbatim)؛ یادداشت بی‌مقصد در پایان = انحراف ثبت‌شده (assert صفر).
//  K3. استخراج مشتق per-entry (مکانیکی — اعتبارسنجی سخت — صفر حدس) — مدل سه‌فازی:
//      فاز A: pipe-split + split بر «≥۲ فاصله + رقم» · فاز B: همان + برش درونی تک‌فاصله (توکن ۱..۲ رقم) ·
//      فاز C: فقط pipe + برش درونی. انتخاب: فاز معتبر با T بزرگ‌تر (T=بزرگ‌ترین شماره)؛ برابر ⇒ فاز مقدم‌تر.
//      اعتبارسنجی: صعودی اکید هر خط · هر شماره 1..T دقیقاً یک‌بار — هر شکست در همهٔ فازها ⇒
//      verbatimOnly با یادداشت صادقانه (صفر بازچینش/صفر آیتم ساختگی). ترتیب قواعد: numbered →
//      crossword (فقط اگر numbered شکست خورد) → spans (inlineMarked) → plain.
//      ردهٔ آیتم: letter (^([a-d])\)?(\s+(.*))?$) · trueFalse (^(True|False)\b\.?(.*)$) ·
//      marked (دارای **…** یا __…__ — فقط این دو نشانهٔ پاسخ‌اند؛ *…* ایتالیک نشانهٔ پاسخ نیست) ·
//      short (بقیهٔ متن).
//      scheme برچسب: letterChoice · trueFalse · shortAnswer · markedAnswer · mixed ·
//      inlineMarked (بدون شماره، دارای span) · crossword (across/down توالی‌دار یا فهرست خطی با
//      شماره‌گذاری غیرتوالی طبیعی شبکه) · plain (بدون شماره و بدون span) · verbatimOnly (شکست).
//  K4. cross-check با A2 (fail-closed):
//      - بلوک‌های kind=answer صفحات کلید == ۲۶۳ (census) — صفر بلوک answer بیرون بازه (حساب درجا).
//      - per-unit: مجموعهٔ برچسب‌های کلید == مجموعهٔ برچسب‌های تمرین units — ۶۰/۶۰ دقیق.
//      - merged-blockهای محتوادار == ۶ · نشانگرهای Unit N == ۵۸ · یونیت بی‌سرصفحه == {3,60} ·
//        Follow-up == ۹ (یکی title-carried ص ۱۴۹) · continuation == ۲ · nonAnswerKindKeyLabels == [[50.2, table]] ·
//        addendum «28.1 (possible answers)» == ۱ · key-header == ۱ · unclassified == ۰.
//      - itemCrossCheck گزارشی: تعداد آیتم‌های مشتق کلید در برابر قطعات شماره‌دار خطوط تمرین A2
//        (همان استخراجگر روی خطوط تمرین) — مغایرت‌ها فقط گزارش می‌شوند (قرارداد = رأی مالک).
//  K5. نوشتن فقط پس از عبور همهٔ assertها — key/iiu-u01..60.json + گزارش.
//
// بازتولید از Clone صرف (کپچرها + units tracked؛ نیازی به PDF نیست):
//   bun scripts/iiu-adv-a3-key-parse.mjs
// صفر فراخوان AI/VLM/API — صفر تغییر کد محصول/db/UI — صفر شبکه — صفر seed نمره‌دهی (پیشا-رأی).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const DATE = "2026-12-12";
const OWNER_VOTE_TRACE = "1a26c6dfdcfb37e1";
const CAPTURE_DIR = "docs/qa/iiu-adv-capture/a1";
const UNITS_DIR = "src/data/iiu-adv/units";
const KEY_DIR = "src/data/iiu-adv/key";
const REPORT_FILE = `docs/qa/iiu-adv-a3-key-parse-${DATE}.json`;
const KEY_PDF_FROM = 129;
const KEY_PDF_TO = 163;

const sha256 = (s) => createHash("sha256").update(s).digest("hex");
const pad3 = (n) => String(n).padStart(3, "0");
const pad2 = (n) => String(n).padStart(2, "0");

const fail = (msg) => { throw new Error(`FAIL-CLOSED: ${msg}`); };
const assertEq = (name, expected, actual) => {
  const e = typeof expected === "object" ? JSON.stringify(expected) : String(expected);
  const a = typeof actual === "object" ? JSON.stringify(actual) : String(actual);
  if (e !== a) fail(`${name} — expected ${e} · actual ${a}`);
};

const stripBold = (s) => s.replace(/^\*\*(.*)\*\*$/, "$1").trim();

// ── K3: استخراج سه‌فازی آیتم‌های شماره‌دار (مکانیکی — اعتبارسنجی سخت — صفر حدس) ──
// فاز A: pipe-split + split بر «≥۲ فاصله + رقم آغازین قطعه»
// فاز B: همان A + برش درونی تک‌فاصله روی کاندیدهای «توکن ۱..۲ رقمی محصور در فاصله/انتها»
// فاز C: فقط pipe-split + برش درونی تک‌فاصله
// انتخاب: میان فازهای معتبر، فاز با T بزرگ‌تر (T = بزرگ‌ترین شماره)؛ برابر ⇒ فاز مقدم‌تر (فرض کمتر).
// اعتبارسنجی: صعودی اکید هر خط · هر شماره 1..T دقیقاً یک‌بار.
const pipeSplit = (line) => line.split(/\s*\|\s*/).map((x) => x.trim()).filter((x) => x !== "");

const extractSpans = (s) => {
  const spans = [];
  for (const m of s.matchAll(/\*\*([^*]+)\*\*/g)) spans.push({ mark: "bold", text: m[1] });
  for (const m of s.matchAll(/__([^_]+)__/g)) spans.push({ mark: "underline", text: m[1] });
  return spans;
};

// رده‌بندی متن یک قطعهٔ آیتم
const classifyItemText = (text) => {
  const mLetter = text.match(/^([a-d])\)\s*(.*)$/);
  if (mLetter) return { kind: "letter", letter: mLetter[1], answer: mLetter[2] || null };
  if (/^[a-d]$/.test(text)) return { kind: "letter", letter: text, answer: null };
  const mTF = text.match(/^(True|False)\b\.?(.*)$/);
  if (mTF) return { kind: "trueFalse", verdict: mTF[1], explanation: mTF[2].trim() || null };
  const spans = extractSpans(text);
  if (spans.length > 0) return { kind: "marked", spans, answer: text };
  return { kind: "short", answer: text };
};

// برش درونی یک متن بر کاندیدهای «توکن ۱..۲ رقمی» — هر part بعدی باید با شماره آغاز شود، وگرنه بی‌برش
const splitInternal = (text) => {
  const cands = [];
  for (const m of text.matchAll(/(?:^|\s)(\d{1,2})(?=\s|$)/g)) {
    const digitPos = m.index + (m[0][0] === " " ? 1 : 0);
    if (digitPos === 0) continue;
    cands.push(digitPos);
  }
  if (cands.length === 0) return [text];
  const parts = [];
  let prev = 0;
  for (const pos of cands) { parts.push(text.slice(prev, pos).trim()); prev = pos; }
  parts.push(text.slice(prev).trim());
  for (let i = 1; i < parts.length; i++) if (!/^\d{1,2}\s/.test(parts[i])) return [text];
  return parts;
};

// یک فاز استخراج — segMode: "space" (pipe + ≥۲ فاصله) یا "pipe" (فقط pipe)
const buildPhase = (lines, segMode, allowInternal) => {
  const perLine = [];
  let unnumberedLines = 0;
  for (const line of lines) {
    let segs = pipeSplit(line);
    if (segMode === "space") {
      const refined = [];
      for (const seg of segs) refined.push(...seg.split(/\s{2,}(?=\d{1,2}\s)/).map((x) => x.trim()).filter((x) => x !== ""));
      segs = refined;
    }
    const linePairs = [];
    for (const seg of segs) {
      const lead = seg.match(/^(\d{1,2})\s+(.*)$/s);
      if (!lead) continue;
      const pairs = [{ no: parseInt(lead[1], 10), text: lead[2], raw: seg }];
      if (allowInternal && lead[2].length > 0) {
        const parts = splitInternal(lead[2]);
        if (parts.length > 1) {
          pairs[0].text = parts[0];
          let ok = true;
          for (const part of parts.slice(1)) {
            const m = part.match(/^(\d{1,2})\s+(.*)$/s);
            if (!m) { ok = false; break; }
            pairs.push({ no: parseInt(m[1], 10), text: m[2], raw: part });
          }
          if (!ok) { pairs.length = 1; pairs[0].text = lead[2]; }
        }
      }
      linePairs.push(...pairs);
    }
    if (linePairs.length === 0) unnumberedLines++;
    perLine.push(linePairs);
  }
  return { perLine, unnumberedLines };
};

const validateNumbering = (perLine) => {
  const seen = new Set();
  let T = 0;
  for (const lp of perLine) {
    for (let i = 0; i < lp.length; i++) {
      if (i > 0 && lp[i].no <= lp[i - 1].no) return { ok: false, why: `کاهش شماره در خط: ${lp[i - 1].no}→${lp[i].no}` };
      if (seen.has(lp[i].no)) return { ok: false, why: `تکرار شمارهٔ ${lp[i].no}` };
      seen.add(lp[i].no);
      if (lp[i].no > T) T = lp[i].no;
    }
  }
  if (T === 0) return { ok: false, why: "بدون شماره" };
  if (seen.size !== T) return { ok: false, why: "اندازهٔ مجموعه ≠ T" };
  for (let i = 1; i <= T; i++) if (!seen.has(i)) return { ok: false, why: `کمبود شمارهٔ ${i}` };
  return { ok: true, T };
};

const finalizeItems = (perLine) => {
  const items = [];
  for (const lp of perLine) for (const p of lp) items.push({ no: p.no, ...classifyItemText(p.text), raw: `${p.no} ${p.text}` });
  return items;
};

const extractNumberedItems = (lines) => {
  const phases = [
    { name: "A", segMode: "space", allowInternal: false },
    { name: "B", segMode: "space", allowInternal: true },
    { name: "C", segMode: "pipe", allowInternal: true },
  ];
  let best = null;
  let firstWhy = null;
  let unnumbered = 0;
  for (const ph of phases) {
    const b = buildPhase(lines, ph.segMode, ph.allowInternal);
    if (b.perLine.every((lp) => lp.length === 0)) {
      if (!firstWhy) firstWhy = "هیچ قطعهٔ شماره‌داری در خطوط نیست";
      unnumbered = b.unnumberedLines;
      continue;
    }
    const v = validateNumbering(b.perLine);
    if (!v.ok) { if (!firstWhy) firstWhy = v.why; unnumbered = b.unnumberedLines; continue; }
    if (!best || v.T > best.T) best = { ...b, T: v.T, phase: ph.name };
    if (!firstWhy) firstWhy = null;
  }
  if (!best) return { items: null, why: firstWhy ?? "هیچ فاز معتبری", unnumberedLines: unnumbered };
  return { items: finalizeItems(best.perLine), phase: best.phase, unnumberedLines: best.unnumberedLines };
};

// الگوی جدول کلمات متقاطع — «N WORD (across|down)»
const extractCrossword = (lines) => {
  const joined = lines.join(" ");
  const items = [];
  for (const m of joined.matchAll(/(\d+)\s+([A-Za-z'’\u2019\- ]+?)\s*\((across|down)\)/g)) {
    items.push({ no: parseInt(m[1], 10), kind: "crossword", answer: m[2].trim(), direction: m[3], raw: m[0] });
  }
  if (items.length > 0) {
    let seqOk = true;
    for (let i = 0; i < items.length; i++) if (items[i].no !== i + 1) seqOk = false;
    if (seqOk) return { scheme: "crossword", items, notes: [], spans: null };
  }
  // واریانت فهرست خطی جدول (54.4): خطوط «N WORD» با شماره‌گذاری غیرتوالی طبیعی جدول
  const listItems = [];
  let descriptorLines = 0;
  for (const l of lines) {
    if (/^\[?crossword/i.test(l.trim())) { descriptorLines++; continue; }
    const m = l.match(/^(\d{1,2})\s+([A-Za-z'’\u2019\-]+)\s*$/);
    if (m) listItems.push({ no: parseInt(m[1], 10), kind: "crossword", answer: m[2], direction: null, raw: l });
  }
  if (listItems.length > 0 && descriptorLines > 0 && listItems.length + descriptorLines === lines.length) {
    const nos = listItems.map((i) => i.no);
    if (new Set(nos).size === nos.length)
      return { scheme: "crossword", items: listItems, notes: ["شماره‌گذاری غیرتوالی — طبیعی شبکهٔ جدول کلمات متقاطع"], spans: null };
  }
  return {
    scheme: "verbatimOnly",
    items: null,
    notes: ["توصیف شبکهٔ جدول کلمات متقاطع بدون الگوی استخراج‌پذیر پاک — verbatim"],
    spans: null,
  };
};

// استخراج مشتق یک entry تمرین (خطوط verbatim) — ترتیب: numbered → crossword → spans/plain
const deriveEntry = (lines) => {
  const notes = [];
  const numbered = extractNumberedItems(lines);
  if (numbered.items) {
    if (numbered.unnumberedLines > 0) notes.push(`${numbered.unnumberedLines} خط/قطعهٔ بدون شماره در گروه شماره‌دار (verbatim در lines حفظ شده)`);
    if (numbered.phase && numbered.phase !== "A") notes.push(`استخراج با فاز ${numbered.phase} (برش درونی تک‌فاصله — چیدمان چاپی)`);
    const kinds = new Set(numbered.items.map((i) => i.kind));
    const scheme =
      kinds.size === 1
        ? { letter: "letterChoice", trueFalse: "trueFalse", short: "shortAnswer", marked: "markedAnswer", crossword: "crossword" }[[...kinds][0]]
        : "mixed";
    return { scheme, items: numbered.items, notes, spans: null };
  }
  if (numbered.why) notes.push(numbered.why);
  const allText = lines.join("\n");
  if (/crossword/i.test(allText)) {
    const cw = extractCrossword(lines);
    return { ...cw, notes: [...notes, ...cw.notes] };
  }
  const spans = extractSpans(allText);
  if (spans.length > 0) return { scheme: "inlineMarked", items: null, spans, notes };
  return { scheme: "plain", items: null, spans: null, notes };
};

function main() {
  // ── خواندن units قرارداد A2 (مبنای cross-check) ──
  const units = [];
  for (let n = 1; n <= 60; n++) {
    const f = `${UNITS_DIR}/iiu-u${pad2(n)}.json`;
    if (!existsSync(f)) fail(`یونیت A2 یافت نشد: ${f}`);
    units.push(JSON.parse(readFileSync(f, "utf8")));
  }
  const unitExerciseLabels = new Map();
  for (const u of units) unitExerciseLabels.set(u.unit, new Set(u.exercises.map((e) => e.label)));

  // ── خواندن صفحات کلید (K1 + قرارداد فوتر) ──
  const keyPages = [];
  for (let p = KEY_PDF_FROM; p <= KEY_PDF_TO; p++) {
    const f = `${CAPTURE_DIR}/page-${pad3(p)}.json`;
    if (!existsSync(f)) fail(`کپچر صفحهٔ کلید ${p} موجود نیست`);
    const rec = JSON.parse(readFileSync(f, "utf8"));
    if (rec.status !== "ok") fail(`صفحهٔ کلید ${p} status=${rec.status}`);
    if (rec.transcription.pageKind !== "key") fail(`صفحهٔ ${p} pageKind=${rec.transcription.pageKind} ≠ key`);
    const footer = rec.transcription.footer;
    if (footer === null || footer === undefined) fail(`صفحهٔ کلید ${p} فوتر null — نقض census`);
    if (footer !== p - 3) fail(`فوتر صفحهٔ ${p} = ${footer} ≠ قرارداد pdf−3`);
    keyPages.push({ pdfPage: p, t: rec.transcription });
  }
  assertEq("تعداد صفحات کلید", 35, keyPages.length);

  // ── پارس بلوک‌ها (K2) ──
  const perUnit = new Map();
  for (let n = 1; n <= 60; n++) perUnit.set(n, { entries: [], followUps: [] });
  let currentUnit = null;
  let lastEntry = null;
  let pendingNotes = [];
  let answerKindBlocks = 0;
  let keyHeaderBlocks = 0;
  const unitHeaderBlocks = [];
  const mergedUnitBlocks = [];
  const followUps = [];
  const continuations = [];
  const nonAnswerKindKeyLabels = [];
  const addendumLabels = [];
  const staleCurrentUnitLabels = [];
  const unclassified = [];
  const footerLines = [];

  const unitBucket = (n) => {
    const b = perUnit.get(n);
    if (!b) fail(`یونیت خارج از بازهٔ ۱..۶۰: ${n}`);
    return b;
  };

  for (const { pdfPage, t } of keyPages) {
    footerLines.push(...(t.unclassified || []).map((l) => ({ pdfPage, line: l })));
    for (const b of t.blocks || []) {
      const kind = b.kind;
      const label = typeof b.label === "string" ? b.label : null;
      const title = typeof b.title === "string" ? b.title : null;
      const lines = (b.lines || []).slice(); // verbatim

      if (kind === "answer") answerKindBlocks++;

      // ۱) key-header
      if (kind === "other" && title === "Key") { keyHeaderBlocks++; continue; }

      // ۲) unit-header — ظاهرهای ①②
      const titleUnitM = title ? stripBold(title).match(/^Unit (\d+)$/) : null;
      if (titleUnitM && (kind === "section-heading" || kind === "other")) {
        currentUnit = parseInt(titleUnitM[1], 10);
        unitHeaderBlocks.push({ pdfPage, appearance: kind, unit: currentUnit, lines });
        unitBucket(currentUnit);
        continue;
      }
      // ظاهر ③ — answer با label=Unit N
      const labelUnitM = label ? label.match(/^Unit (\d+)$/) : null;
      if (kind === "answer" && labelUnitM) {
        currentUnit = parseInt(labelUnitM[1], 10);
        unitHeaderBlocks.push({ pdfPage, appearance: "answer-label", unit: currentUnit, lines: [] });
        const headerOnly = lines.length === 0 || lines.every((l) => stripBold(l).match(/^Unit \d+$/));
        if (headerOnly) continue;
        // بلوک ادغامی — گروه‌بندی با پیشوند درون‌خطی N.M
        const inline = [];
        for (const l of lines) { const m = l.match(/^(\d+\.\d+)\s/); if (m) inline.push(m[1]); }
        mergedUnitBlocks.push({ pdfPage, label, inlineLabels: inline });
        let group = null;
        for (const l of lines) {
          const m = l.match(/^(\d+\.\d+)\s+(.*)$/);
          if (m) {
            const lab = m[1];
            const [unitPart] = lab.split(".");
            if (parseInt(unitPart, 10) !== currentUnit)
              staleCurrentUnitLabels.push({ pdfPage, blockLabel: label, linePrefix: lab });
            const bucket = unitBucket(currentUnit);
            group = {
              exercise: lab,
              labelRaw: lab,
              labelSuffix: null,
              captureKind: "answer",
              mergedOrigin: { pdfPage, blockLabel: label },
              sourcePdfPages: [pdfPage],
              precedingNotes: pendingNotes,
              titleRaw: null,
              lines: [m[2]],
            };
            pendingNotes = [];
            bucket.entries.push(group);
            lastEntry = group;
          } else if (group) {
            group.lines.push(l);
          } else {
            unclassified.push({ pdfPage, kind, label, title, line: l, reason: "خط بدون پیشوند در بلوک ادغامی بدون گروه" });
          }
        }
        continue;
      }

      // ۳) exercise-entry — answer با label N.M یا N.M (suffix)
      const exM = label ? label.match(/^(\d+\.\d+)(?:\s*\((.+)\))?$/) : null;
      if (kind === "answer" && exM) {
        const lab = exM[1];
        const suffix = exM[2] ? `(${exM[2]})` : null;
        const [unitPart] = lab.split(".");
        const u = parseInt(unitPart, 10);
        // ظاهر ④ — title-carried header
        if (titleUnitM) {
          currentUnit = parseInt(titleUnitM[1], 10);
          unitHeaderBlocks.push({ pdfPage, appearance: "title-carried", unit: currentUnit, lines: [] });
        }
        if (currentUnit !== null && u !== currentUnit)
          staleCurrentUnitLabels.push({ pdfPage, blockLabel: label, linePrefix: lab, note: "برچسب مستقیم با currentUnit ناهمر — هویت از برچسب" });
        const bucket = unitBucket(u);
        const entry = {
          exercise: lab,
          labelRaw: label,
          labelSuffix: suffix,
          captureKind: "answer",
          mergedOrigin: null,
          sourcePdfPages: [pdfPage],
          precedingNotes: pendingNotes,
          titleRaw: title,
          lines,
        };
        pendingNotes = [];
        bucket.entries.push(entry);
        lastEntry = entry;
        if (suffix) addendumLabels.push({ pdfPage, labelRaw: label });
        continue;
      }

      // ۴) جدول حامل برچسب تمرین (کلاس A2-H3 — ۵۰.۲)
      if (kind === "table" && exM) {
        const lab = exM[1];
        const [unitPart] = lab.split(".");
        const u = parseInt(unitPart, 10);
        nonAnswerKindKeyLabels.push([lab, kind]);
        const bucket = unitBucket(u);
        const entry = {
          exercise: lab,
          labelRaw: label,
          labelSuffix: null,
          captureKind: "table",
          mergedOrigin: null,
          sourcePdfPages: [pdfPage],
          precedingNotes: pendingNotes,
          titleRaw: title,
          lines,
        };
        pendingNotes = [];
        bucket.entries.push(entry);
        lastEntry = entry;
        continue;
      }

      // ۵) follow-up — برچسب/عنوان Follow-up (هر kind) یا بلوک answer بی‌برچسب با آغاز Follow-up
      const fuByLabel = label ? /^Follow-up/.test(label) : false;
      const fuByTitle = title ? /^Follow-up/.test(title) : false;
      const fuByFirstLine = kind === "answer" && !label && lines.length > 0 && /^Follow-up/.test(lines[0]);
      if (fuByLabel || fuByTitle || fuByFirstLine) {
        if (currentUnit === null) fail(`Follow-up پیش از هر یونیت — PDF ${pdfPage}`);
        followUps.push({ pdfPage, unit: currentUnit, kind, label, title });
        unitBucket(currentUnit).followUps.push({
          unit: currentUnit,
          labelRaw: label ?? (fuByTitle ? title : "Follow-up"),
          captureKind: kind,
          titleRaw: title,
          sourcePdfPages: [pdfPage],
          lines,
        });
        continue;
      }

      // ۶) continuation — بلوک answer بدون برچسب (ادامهٔ entry قبلی)
      if (kind === "answer" && !label) {
        if (!lastEntry) fail(`continuation بدون entry باز — PDF ${pdfPage}`);
        lastEntry.lines.push(...lines);
        if (!lastEntry.sourcePdfPages.includes(pdfPage)) lastEntry.sourcePdfPages.push(pdfPage);
        continuations.push({ pdfPage, attachedTo: lastEntry.exercise, lines: lines.length });
        continue;
      }

      // ۷) pending-note — kind=note بدون نشان Follow-up
      if (kind === "note") {
        pendingNotes.push(...lines);
        continue;
      }

      // ۸) هر چیز دیگر — unclassified (باید صفر باشد)
      unclassified.push({ pdfPage, kind, label, title, lines: lines.length });
    }
  }

  const danglingNotes = pendingNotes.slice();

  // ── K4: cross-checkها ──
  assertEq("بلوک‌های kind=answer صفحات کلید (همهٔ ۲۶۳ بلوک answer کتاب)", 263, answerKindBlocks);
  assertEq("بلوک key-header", 1, keyHeaderBlocks);
  assertEq("نشانگرهای Unit N (هر سه ظاهر ①②③)", 58 - 1, unitHeaderBlocks.filter((h) => h.appearance !== "title-carried").length);
  assertEq("سرصفحه‌های title-carried (ظاهر ④)", 1, unitHeaderBlocks.filter((h) => h.appearance === "title-carried").length);
  assertEq("بلوک‌های ادغامی محتوادار", 6, mergedUnitBlocks.length);
  assertEq("Follow-up entries (۹ بلوک — از جمله p149 با عنوان title-carried)", 9, followUps.length);
  assertEq("بلوک‌های continuation", 2, continuations.length);
  assertEq("nonAnswerKindKeyLabels", [["50.2", "table"]], nonAnswerKindKeyLabels);
  assertEq("addendum برچسب‌پسوندی", 1, addendumLabels.length);
  assertEq("بلوک unclassified", 0, unclassified.length);
  assertEq("یادداشت بی‌مقصد", 0, danglingNotes.length);
  // یونیت‌های بدون هرگونه سرصفحه = {3, 60} — کلاس census (هویت فقط از برچسب N.M)
  const headeredUnits = new Set(unitHeaderBlocks.map((h) => h.unit));
  const headerlessUnits = [];
  for (let n = 1; n <= 60; n++) if (!headeredUnits.has(n)) headerlessUnits.push(n);
  assertEq("یونیت‌های بدون سرصفحه", [3, 60], headerlessUnits);
  // برچسب‌های با currentUnit کهنه — فقط مجاز به یونیت‌های بی‌سرصفحه
  for (const s of staleCurrentUnitLabels) {
    const [unitPart] = s.linePrefix.split(".");
    if (!headerlessUnits.includes(parseInt(unitPart, 10)))
      fail(`برچسب با currentUnit کهنه خارج از کلاس {3,60}: ${JSON.stringify(s)}`);
  }

  // per-unit: مجموعهٔ برچسب‌های کلید == مجموعهٔ برچسب‌های تمرین
  const missing = [];
  const orphan = [];
  for (let n = 1; n <= 60; n++) {
    const bucket = perUnit.get(n);
    const keyLabels = new Set(bucket.entries.map((e) => e.exercise));
    const want = unitExerciseLabels.get(n);
    for (const l of want) if (!keyLabels.has(l)) missing.push({ unit: n, label: l });
    for (const l of keyLabels) if (!want.has(l)) orphan.push({ unit: n, label: l });
  }
  assertEq("تمرین بدون کلید", 0, missing.length);
  assertEq("کلید بدون تمرین", 0, orphan.length);

  // ── derive مشتق هر entry + سرشماری itemCrossCheck ──
  const schemeCount = {};
  let itemsTotal = 0;
  let entriesWithItems = 0;
  const verbatimOnlyEntries = [];
  const itemMismatch = [];
  for (let n = 1; n <= 60; n++) {
    const bucket = perUnit.get(n);
    for (const e of bucket.entries) {
      const d = deriveEntry(e.lines);
      e.derived = { scheme: d.scheme, items: d.items ?? null, spans: d.spans ?? null, notes: d.notes ?? [] };
      schemeCount[d.scheme] = (schemeCount[d.scheme] || 0) + 1;
      if (d.items) { entriesWithItems++; itemsTotal += d.items.length; }
      if (d.scheme === "verbatimOnly") verbatimOnlyEntries.push({ unit: n, exercise: e.exercise, notes: d.notes });
      if (d.items) {
        const unit = units.find((u) => u.unit === n);
        const ex = unit.exercises.find((x) => x.label === e.exercise);
        const exNumbered = extractNumberedItems(ex.lines);
        if (exNumbered.items && exNumbered.items.length !== d.items.length)
          itemMismatch.push({ unit: n, exercise: e.exercise, keyItems: d.items.length, exerciseItems: exNumbered.items.length });
      }
    }
  }

  // ── نوشتن خروجی‌ها (فقط پس از عبور همهٔ assertها — fail-closed) ──
  mkdirSync(KEY_DIR, { recursive: true });
  const outputs = [];
  const writeOut = (path, content) => {
    writeFileSync(path, content);
    outputs.push({ path, bytes: Buffer.byteLength(content), sha256: sha256(content) });
  };

  for (let n = 1; n <= 60; n++) {
    const bucket = perUnit.get(n);
    const stats = {
      entries: bucket.entries.length,
      followUps: bucket.followUps.length,
      itemsTotal: bucket.entries.reduce((s, e) => s + (e.derived?.items?.length ?? 0), 0),
      schemes: bucket.entries.reduce((acc, e) => {
        const s = e.derived?.scheme;
        if (s) acc[s] = (acc[s] || 0) + 1;
        return acc;
      }, {}),
    };
    const doc = {
      book: "iiu-adv",
      note: "لایهٔ کلید A3 — پارس مکانیکی محض صفر-AI از کپچر VLM A1 (کلید چاپی 126..160) — UNWIRED (A5 ⛔) — قراردادهای نمره‌دهی = رأی مالک روی بستهٔ A3 — تا رأی هیچ seed نمره‌دهی",
      unit: n,
      entries: bucket.entries,
      followUps: bucket.followUps,
      stats,
    };
    writeOut(`${KEY_DIR}/iiu-u${pad2(n)}.json`, JSON.stringify(doc, null, 2) + "\n");
  }

  const report = {
    doc: "گزارش پارس A3-iiu-adv — کلید/نمره (مکانیکی محض صفر-AI — لایهٔ کلید UNWIRED)",
    date: DATE,
    ownerVoteG2: {
      trace: OWNER_VOTE_TRACE,
      text: "«موافق پیشنهاداتت هستم ادامه بده / گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام حیاتی پایداری ۱۰بندی» — پذیرش کلی بستهٔ ده‌ماده‌ای G2 با پیشنهادهای مجری — ثبت: docs/qa/iiu-adv-g2-decision-2026-12-12.md",
    },
    unwired: true,
    aiCalls: 0,
    scoringSeed: "صفر — تا رأی مالک روی قراردادهای نمره‌دهی (بستهٔ A3) هیچ seed نمره‌دهی انجام نمی‌شود",
    inputs: { capturePages: [129, 163], unitsContract: "src/data/iiu-adv/units/iiu-u01..60.json (A2)" },
    outputs,
    parseRules: "K1..K5 اعلان‌شده در سربرگ scripts/iiu-adv-a3-key-parse.mjs",
    census: {
      keyPages: 35,
      answerKindBlocks,
      keyHeaderBlocks,
      unitHeaderBlocks,
      headerlessUnits,
      mergedUnitBlocks,
      followUps,
      continuations,
      nonAnswerKindKeyLabels,
      addendumLabels,
      staleCurrentUnitLabels,
      unclassifiedBlocks: unclassified,
      danglingNotes,
      footerLines,
      perUnitLabelMatch: { missing, orphan, exactUnits: 60 },
    },
    derivedCensus: { schemeCount, entriesWithItems, itemsTotal, verbatimOnlyEntries },
    itemCrossCheck: {
      note: "مقایسهٔ گزارشی تعداد آیتم‌های مشتق کلید با قطعات شماره‌دار خطوط تمرین A2 — قرارداد تفسیر مغایرت = رأی مالک",
      mismatches: itemMismatch,
    },
    failClosed: "همهٔ assertها گذرانده شدند — خروجی‌ها فقط پس از عبور کامل نوشته شدند",
  };
  writeOut(REPORT_FILE, JSON.stringify(report, null, 2) + "\n");

  const followUpUnits = [...new Set(followUps.map((f) => f.unit))].sort((a, b) => a - b);
  console.log(
    `A3-KEY-PARSE-OK: 35 key pages · ${answerKindBlocks} answer blocks · 60/60 units label-exact · ` +
      `unit-headers 58+1(title-carried) · headerless {3,60} · ${mergedUnitBlocks.length} merged blocks · ` +
      `${followUps.length} follow-ups (units ${followUpUnits.join(",")}) · ${continuations.length} continuations · ` +
      `${entriesWithItems} entries with ${itemsTotal} derived items · schemes=${JSON.stringify(schemeCount)} · ` +
      `outputs=${outputs.length} · census cross-checks ALL PASS · صفر AI · UNWIRED`
  );
}

main();
