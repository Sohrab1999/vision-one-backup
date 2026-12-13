// iiu-adv — فاز A4 موج اصلاح W2 (گزینهٔ ① مصوب رأی G4 مالک — trace 1a26f12801ed5549).
// عین الگوی rw1-a4-w2-repair.mjs (مسیر اثبات‌شدهٔ ۱۳٫۸٪ ⇒ ۳٫۶٪) — قرارداد iiu-adv-a4-fa-v1 پابرجا R1..R10.
//
// شش‌بندی گزینهٔ ① مصوب (سند رأی: docs/qa/iiu-adv-g4-decision-2026-12-13.md §B):
//   الف) بازترجمهٔ ساق‌های جای‌خالی آسیب‌دیده — قاعدهٔ صریح «گپ هرگز پر/جابه‌جا نمی‌شود؛ تعداد/الگوی نقاط حفظ»
//   ب) رجیستر واحد رسمی-آموزشی (صفر محاوره)
//   ج) جراحی CJK/سیریلیک/intra-word
//   د) اصلاح مکانیکی قطعی پایپ/حرف گزینه/bold/‹[؟]›
//   هـ) بازطبقه‌بندی بانک‌واژه/حرف-اول/عنوان-کتاب/نام‌خاص به کلاس verbatim مجاز (عین رأی ⑥ G3-TYV)
//   و) نمونه‌گیری مجدد seed جدید (اسکریپت sample با --seed 20261214 --step A4-W2 — جدا اجرا می‌شود)
//
// قواعد fail-closed: R3 (OUT verbatim) · R8 (فقط backend SDK) · R9 (صفر تغییر src/کد محصول/db) —
// اعتبارسنجی مکانیکی هر قطعهٔ بازترجمه‌شده — resume-safe با کش پیشرفت در /tmp — صفر قطعهٔ رهاشده
// (اگر پس از همهٔ تلاش‌ها قطعه‌ای نامعتبر ماند: exit 2 و status ناقص — عین صداقت W1).

import ZAI from "z-ai-web-dev-sdk";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";

const CACHE = "docs/qa/iiu-adv-a4-fa-2026-12-13.json";
const SWEEP_W1 = "docs/qa/iiu-adv-a4-sweep-2026-12-13.json";
const SAMPLE_W1 = "docs/qa/iiu-adv-a4-fa-sample-2026-12-13.json";
const SWEEP_W2 = "docs/qa/iiu-adv-a4-sweep-w2-2026-12-13.json";
const PROOF = "docs/qa/iiu-adv-a4-w2-proof-2026-12-13.json";
const PROGRESS = "/tmp/iiu-adv-a4-w2-progress.json";
const VOTE = { trace: "1a26f12801ed5549", vote: "موافقم — گزینهٔ ① موج اصلاح هدفمند W2 + فرمان شروع گام بعدی", decision: "docs/qa/iiu-adv-g4-decision-2026-12-13.md" };
const EXPECT = { fieldSegments: 3364, fieldChars: 301377, unique: 3061, uniqueChars: 293829 };

const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const MAX_SECONDS = Number(arg("max-seconds", "0")) || 0;
const DRY = argv.includes("--dry-run");

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- جمعیت (عین W1 — fail-closed) ----------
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

// ---------- ساختار بلوک‌ها برای زمینهٔ بازترجمه ----------
const blockIndex = (() => {
  const m = new Map(); // fieldKey → { lines: [...en], idx, instruction?, allFields: [...fieldKeys same line domain] }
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

// ---------- آشکارسازهای مکانیکی (هم‌سنج با sweep-W1 + بهبود مرز واژه‌ای حرف گزینه) ----------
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
const dotRunsGE3 = (s) => [...String(s).matchAll(/\.{3,}/g)].map((m) => m[0].length);
const hasForeign = (fa) => Object.entries(SCRIPTS).find(([, re]) => re.test(fa));
const intraWordHit = (fa) => {
  const t = String(fa).replace(/https?:\/\/\S*/g, "");
  for (const m of t.matchAll(/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/gu)) {
    const around = t.slice(Math.max(0, m.index - 2), m.index + 3);
    if (!around.includes("،")) return true; // ویرگول فارسی پس از لاتین = فالس‌پوزیتیو مستند (§C-③′ مواد G4)
  }
  return false;
};
const mixedFlag = (fa) => {
  const lat = (fa.match(/[A-Za-z]/g) || []).length;
  const letters = (fa.match(/\p{L}/gu) || []).length;
  return letters > 0 && lat / letters > 0.5 && lat > 12;
};
const COMPL_INSTR = /complete each idiom|complete these idioms|complete the idioms|complete each of the idioms|which idioms do these pictures|which binominals do these pictures|complete the captions|complete each idiom with/i;
const fragOK = (line) => {
  const outside = String(line).split(/\.{3,}/).join(" ").replace(/\.{2,}/g, " ");
  const words = (outside.match(/[A-Za-z'’\-]+/g) || []).length;
  return /\.{3,}/.test(line) && words <= 9 && !/[.!?;,]/.test(outside);
};
const exFragmentStyle = (fk) => {
  const rec = blockIndex.get(fk);
  if (!rec || !rec.lines) return false;
  const gapped = rec.lines.filter((l) => /\.{3,}/.test(l));
  if (!gapped.length) return false;
  return gapped.every(fragOK);
};
const isVerbatimCandidate = (g) => {
  const e = String(g.en).trim();
  if (/English Idioms in Use Advanced/i.test(e) && e.length < 70) return "book-title";
  if (/^\*[^*]+\*$/.test(e) && e.length <= 27 && !/[.!?：:]/.test(e.slice(1, -1))) return "proper-noun";
  if (g.kind !== "ex.line") return null;
  const segs = e.split("|").map((s) => s.trim());
  if (segs.length >= 3 && segs.every((s) => /^[\dA-Za-z'’\- ]{0,22}$/.test(s) && !/\.{3}/.test(s))) return "wordbank";
  if (/\.{3,}/.test(e) && COMPL_INSTR.test(blockIndex.get(g.fields[0])?.instr || "") && exFragmentStyle(g.fields[0])) return "gap-fragment";
  if (/^(?:\d\s+[A-Za-z'’\-]+\s+){2,}\d\s+[A-Za-z'’\-]+$/.test(e)) return "bare-words";
  if (/^\d\s+[A-Za-z]+\s*\|\s*[A-Za-z]+$/.test(e)) return "match-pair";
  return null;
};
// فهرست مورد-انتظار verbatim (fail-closed — طبقه‌بندی الگو-محور باید دقیقاً همین ۵۳ عضو را بدهد)
const VERB_EXPECTED = ["65293224", "72070640", "7b1886c9", "3c9f0d64", "6a60d745", "a9fe75a0", "0339f83d", "e7907654", "c3d2c232", "e56b961c", "e0dbbdff", "3831aae1", "9ebe1f5a", "4e2a3d00", "86c7541e", "21379aee", "23ba6f73", "285d050b", "5e8096c5", "0ea6f48e", "3fb8fb88", "2d3334aa", "f239fc95", "cf268609", "3b657970", "3f96cab9", "88a0c9e1", "1d6ff0a3", "79ae8704", "257160b8", "f3df8116", "4b98b02e", "72979d05", "25a3a59e", "8ac6dfe9", "16de3d3c", "0685c3ea", "8a794113", "2c9517f6", "1a43ea1f", "08b2126b", "728a15b9", "3cb99eb6", "0b10e9cf", "7dd99792", "11c654c9", "32c4480f", "f126d4a0", "5d93aeb3", "69bb69e2", "b3a5124e", "c321f197", "bac8e187"];

// ---------- polish مکانیکی (پس از هر پذیرش) ----------
const polish = (fa, en) => {
  let out = norm(fa);
  if (/\[\?\]/.test(en) && !out.includes("[?]")) out = out.replace(/\[(?:\?|؟)\]/g, "[?]");
  if (OPT_STRICT.test(en)) out = out.replace(/(^|(?<=[\s«"“(\[]))(الف|ب|ج|د)\)/g, (_m, pre, p) => `${pre}${{ "الف": "a", "ب": "b", "ج": "c", "د": "d" }[p]})`);
  // نرمال‌سازی طول دنباله‌های گپ به مبدأ (فقط وقتی شمار دنباله‌ها برابر است — قطعی)
  const er = [...en.matchAll(/\.{6,}/g)].map((m) => m[0].length);
  const fr = [...out.matchAll(/\.{6,}/g)].map((m) => m[0].length);
  if (er.length && er.length === fr.length) {
    let i = 0;
    out = out.replace(/\.{6,}/g, () => ".".repeat(er[i++]));
  }
  return out;
};

// ---------- اعتبارسنجی مکانیکی هر قطعهٔ بازترجمه‌شده (fail-closed) ----------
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

// ---------- طبقه‌بندی جراحی ----------
const classify = (pop, cache, w1sweep, w1sample) => {
  const us = pop.uniq;
  const verbatim = new Map();
  for (const [h, g] of us) { const c = isVerbatimCandidate(g); if (c) verbatim.set(h, c); }
  const verbDiff = (() => {
    const a = [...verbatim.keys()].sort(), b = [...VERB_EXPECTED].sort();
    return { missing: b.filter((x) => !a.includes(x)), extra: a.filter((x) => !b.includes(x)) };
  })();
  if (verbDiff.missing.length || verbDiff.extra.length)
    throw new Error(`fail-closed: verbatim reclassification mismatch — missing=${JSON.stringify(verbDiff.missing)} extra=${JSON.stringify(verbDiff.extra)}`);

  const det = w1sweep.detectors;
  const gapFilled = new Set(), gapCount = new Set();
  for (const [h, g] of us) {
    const er = dotsRuns(g.en), fr = dotsRuns(g.fa || "");
    if (er.length !== fr.length) gapFilled.add(h); // گپ پر/افتاده/یا نقطهٔ اضافه‌ساخته — بازترجمه
    else if (er.length && fr.length) {
      const after = [...(g.fa || "").matchAll(/\.{6,}/g)].map((m) => m[0].length);
      if (JSON.stringify(after) !== JSON.stringify(er)) gapCount.add(h);
    }
  }
  const untranslated = new Set(det.untranslated.map((x) => x.h));
  const foreign = new Set(det.foreignScript.map((x) => x.h));
  const mixed = new Set(det.mixedRatio.map((x) => x.h));
  const intra = new Set(det.intraWordLatin.map((x) => x.h));
  // bold-partial: شمار جفت bold فا کمتر از مبدأ ولی ≥۲ — آشکارساز سخت‌گیرانه‌تر W۲ (در W۱ پوشش داده نمی‌شد)
  const boldPartial = new Set();
  for (const [h, g] of us) {
    const be = (g.en.match(/\*\*/g) || []).length, bf = ((g.fa || "").match(/\*\*/g) || []).length;
    if (be >= 2 && bf < be && bf >= 2) boldPartial.add(h);
  }
  const intraFP = new Set([...intra].filter((h) => !intraWordHit(us.get(h).fa || "")));
  const pipes = new Set(w1sweep.r10.pipeMismatch.map((x) => x.h));
  const optsAll = new Set(w1sweep.r10.optionLetterMismatch.map((x) => x.h));
  const optsReal = new Set([...optsAll].filter((h) => OPT_STRICT.test(us.get(h).en)));
  const optsFP = new Set([...optsAll].filter((h) => !OPT_STRICT.test(us.get(h).en)));
  const bold = new Set(w1sweep.r10.markupBoldMissing.map((x) => x.h));
  const qmarkLost = new Set(us.entries().filter(([h, g]) => /\[\?\]/.test(g.en) && !(g.fa || "").includes("[?]") && !(g.fa || "").includes("[؟]")).map(([h]) => h));
  const qmarkFa = new Set(us.entries().filter(([h, g]) => /\[\?\]/.test(g.en) && !(g.fa || "").includes("[?]") && (g.fa || "").includes("[؟]")).map(([h]) => h));
  const fails = new Set(w1sample.results.failsDetail.map((x) => x.gk));

  const api = new Set([...untranslated, ...foreign, ...mixed, ...intra, ...gapFilled, ...pipes, ...bold, ...boldPartial, ...qmarkLost, ...fails].filter((h) => !verbatim.has(h)));
  api.delete("34992bd2"); // bold — اصلاح قطعی مستند بدون API
  const mechOnly = new Set([...gapCount, ...qmarkFa, ...optsReal].filter((h) => !api.has(h) && !verbatim.has(h)));
  return { verbatim, gapFilled, gapCount, untranslated, foreign, mixed, intra, intraFP, pipes, optsAll, optsReal, optsFP, bold, boldPartial, qmarkLost, qmarkFa, fails, api, mechOnly };
};

// ---------- بازترجمهٔ API ----------
const SYSTEM = `تو ویراستار ارشد ترجمهٔ فارسی محتوای آموزشی کتاب «English Idioms in Use — Advanced» (Cambridge 2010) هستی و در موج اصلاح W2 نسخهٔ اول ترجمهٔ ماشینی قطعه‌های معیوب را بازنویسی می‌کنی.
قواعد الزامی W2 (هیچ استثنایی نیست):
۱) خروجی فقط فارسی روان و رسمی-آموزشی است؛ برگرداندن انگلیسی به‌جای ترجمه ممنوع، به‌جز نام‌خاص/برند (عین مبدأ یا معادل رایج) و در صورت لزوم اصطلاح انگلیسی در پرانتز برای روشن‌سازی.
۲) رجیستر معیار کتاب درسی: هیچ واژهٔ محاوره‌ای (براش، کنه، دیگه، می‌کنه، بزنم و مانند آن) ممنوع؛ فعل و ضمیر به شکل رسمی (برایش، آن‌که، دیگر، می‌کند، بزنم→بزنم نیست؛ بگو «چند زدن» به‌جای محاوره).
۳) جای‌خالی مقدس است: هر دنبالهٔ نقطه (.....) عیناً با تعداد و الگوی همان نقطه‌ها حفظ می‌شود؛ گپ هرگز پر، جابه‌جا، خلاصه یا حذف نمی‌شود؛ اگر قطعه مادهٔ تمرین جای‌خالی است (حرف/واژهٔ اول بیرون گپ)، آن واژهٔ انگلیسی عیناً می‌ماند و بقیهٔ جملهٔ معیوب فارسی می‌شود.
۴) پایپ‌های جدول/تطبیق: تعداد پایپ‌ها دقیقاً مثل مبدأ؛ هر سمتِ پایپ جداگانه و کامل ترجمه می‌شود؛ هرگز دو سمت را ادغام نکن و جفت‌سازی تازه‌ای میان سطرها نساز.
۵) هر **...** مبدأ باید در ترجمه هم روی معادل فارسیِ همان عبارت **...** باشد (اصطلاح هدف یادگیری)؛ *italic* و __underline__ همان‌جا حفظ شوند.
۶) حروف گزینهٔ چاپی a) b) c) و شماره‌های آیتم عیناً حفظ شوند؛ ارجاع «Unit 9» → «یونیت ۹».
۷) نشانگر [؟] عیناً حفظ شود؛ پانویس‌ها (¹ ² ³) همان‌جا بمانند؛ براکت‌های راهنمای تمرین مثل [TOP] عیناً حفظ شوند.
۸) هیچ نویسهٔ اسکریپت بیگانه (چینی/ژاپنی/کره‌ای/سیریلیک/یونانی/تایلندی و ...) در خروجی مجاز نیست؛ اعداد را با ارقام فارسی یا لاتین یکدست بنویس.
۹) «ctx» فقط زمینه است تا جملهٔ بریده‌شده را درست بفهمی — فقط ترجمهٔ «قطعهٔ هدف» (k) را برگردان؛ ترجمهٔ شما باید با جملات مجاور انسجام داشته باشد ولی هیچ واژه‌ای از ctx را به خروجی نکش.
۱۰) معنا دقیقاً مطابق مبدأ؛ طول ترجمه هم‌تراز مبدأ؛ صفر اضافه‌نویسی.
۱۱) فقط JSON معتبر برگردان؛ هیچ توضیح یا بک‌تیک نباشد.`;

const translateOne = async (zai, batch) => {
  const rows = batch.map((g) => {
    const ctx = g.ctx;
    return { k: g.h, en: g.en, ...(ctx ? { ctx: ctx.lines, ...(ctx.instr ? { instr: ctx.instr } : {}) } : {}) };
  });
  const user = `قطعه‌های معیوب زیر را طبق قواعد W2 بازنویسی/بازترجمه کن. فقط و فقط JSON آرایهٔ [{"k":"…","fa":"…"}] برگردان:\n${JSON.stringify(rows)}`;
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
      console.error(`  w2-batch attempt ${attempt}/5 failed: ${String(e.message).slice(0, 120)}`);
      if (attempt < 5) await sleep(String(e.message).includes("429") ? 45000 * attempt : 6000 * attempt);
    }
  }
  throw new Error(`w2 batch failed: ${lastErr?.message}`);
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

// ---------- بازداوری مردودهای W1 ----------
const JUDGE_SYSTEM = `تو داور کیفیت ترجمهٔ ماشینی (فارسی) برای محتوای آموزشی کتاب اصطلاح «English Idioms in Use — Advanced» هستی.
هر مورد را با چهار معیار ثابت داوری کن:
۱) وفاداری معنایی به متن مبدأ انگلیسی — انحراف معنایی جدی = خطا
۲) حفظ ساختار مکانیکی: نشانه‌گذاری **bold** اصطلاح/نکته، پایپ‌های جدول، شماره‌های آیتم، حروف گزینه، ‹[؟]›، جای‌خالی‌های نقطه‌دار (گپ باید بماند نه پر شود)، نام‌های خاص — فقدانش خطا دارد
۳) طبیعی‌بودن فارسی و صفر غلط تایپی/نگارشی — رجیستر رسمی-آموزشی؛ محاوره (براش/کنه/می‌کنه) خطاست
۴) مردود قطعی: ترجمهٔ بی‌ارتباط، متن خراب یا گمراه‌کنندهٔ جدی
سنتز دامنه‌محور (اعلان‌شده + مصوب G4 ۲۰۲۶-۱۲-۱۳ گزینهٔ ①-هـ):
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

// ---------- sweep پسا-موج W2 ----------
const sweepW2 = (pop, verbatim) => {
  const res = { untranslated: [], foreignScript: [], mixedRatio: [], intraWordLatin: [], commaFalsePositive: [], gapDamageFilled: [], gapDamageCount: [], verbatimAllowed: [...verbatim.entries()].map(([h, c]) => ({ h, class: c })), r10: { pipeMismatch: [], optionLetterMismatch: [], optionLetterFalsePositive: [], itemNumberMissing: [], markupBoldMissing: [], qmarkLost: 0, pipeChecked: 0, optsChecked: 0, boldChecked: 0, qmarkChecked: 0 } };
  for (const [h, g] of pop.uniq) {
    const fa = g.fa ?? "";
    if (!fa) continue;
    if (verbatim.has(h)) continue; // کلاس verbatim مجاز — از آشکارسازهای ترجمه معاف (گزارش جدا)
    if (!PURE_NUM.test(g.en) && quoteNorm(fa) === quoteNorm(g.en)) res.untranslated.push({ h, kind: g.kind });
    const fg = hasForeign(fa); if (fg) res.foreignScript.push({ h, script: fg[0] });
    if (mixedFlag(fa)) res.mixedRatio.push({ h, kind: g.kind });
    if (intraWordHit(fa)) res.intraWordLatin.push({ h }); else {
      const t = String(fa).replace(/https?:\/\/\S*/g, "");
      if (/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/u.test(t)) res.commaFalsePositive.push({ h });
    }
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
    if (oe > 0) {
      res.r10.optsChecked++;
      if (of < oe) {
        (OPT_STRICT.test(en) ? res.r10.optionLetterMismatch : res.r10.optionLetterFalsePositive).push({ h: g.h, field: fk, en: oe, fa: of });
      }
    }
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
  if (cache.status !== "A4-FA-NEW-w1-complete" && cache.status !== "A4-FA-NEW-w2-in-progress" && cache.status !== "A4-FA-NEW-w2-complete")
    throw new Error(`fail-closed: unexpected cache status ${cache.status}`);
  let restored = 0;
  for (const g of pop.uniq.values()) { const v = cache.uniqueStrings[g.h]; if (v?.fa) { g.fa = v.fa; restored++; } }
  if (restored !== EXPECT.unique) throw new Error(`fail-closed: cache coverage ${restored} ≠ ${EXPECT.unique}`);
  for (const [h, g] of pop.uniq) if (h !== h8(g.en)) throw new Error(`fail-closed: gk mismatch ${h}`);
  const w1sweep = JSON.parse(readFileSync(SWEEP_W1, "utf8"));
  const w1sample = JSON.parse(readFileSync(SAMPLE_W1, "utf8"));
  const cls = classify(pop, cache, w1sweep, w1sample);
  const counts = {
    verbatim: cls.verbatim.size, untranslatedReal: cls.untranslated.size, foreign: cls.foreign.size,
    mixedReal: cls.mixed.size, intraReal: cls.intra.size, intraFP: cls.intraFP.size,
    gapFilled: cls.gapFilled.size, gapCount: cls.gapCount.size, pipesReal: cls.pipes.size,
    optsReal: cls.optsReal.size, optsFP: cls.optsFP.size, bold: cls.bold.size,
    qmarkLost: cls.qmarkLost.size, qmarkFa: cls.qmarkFa.size, failsW1: cls.fails.size, boldPartial: cls.boldPartial.size,
    apiTargets: cls.api.size, mechOnly: cls.mechOnly.size,
  };
  console.log("W2 classification:", JSON.stringify(counts));
  if (DRY) { console.log("dry-run — no changes"); return; }

  let progress = {};
  try { progress = JSON.parse(readFileSync(PROGRESS, "utf8")); } catch { /* fresh */ }
  progress.apiDone ??= {}; progress.rejudgeDone ??= {};
  progress.mechDone ??= [];

  const wave2 = cache.wave2 && cache.wave2.vote?.trace === VOTE.trace ? cache.wave2 : {
    vote: VOTE, contract: "iiu-adv-a4-fa-v1 (پابرجا R1..R10)", plan: "docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md §۳",
    policy: { gapRule: "گپ هرگز پر/جابه‌جا نمی‌شود؛ تعداد/الگوی نقطه‌ها حفظ", register: "رسمی-آموزشی", foreignScript: "صفر", verbatimAllowed: "بانک‌واژه/حرف-اول/عنوان-کتاب/نام‌خاص — عین رأی ⑥ G3-TYV" },
    classification: counts, verbatimAllowed: [], mechanical: [], applied: {}, unresolved: [],
  };
  cache.wave2 = wave2;

  // ---- مرحلهٔ ۱: مکانیکی قطعی (اکumulativ — سوابق پاس‌های قبلی حفظ می‌شود) ----
  const mechDetails = [];
  const applyMech = (h, fix, newFa) => {
    const g = pop.uniq.get(h);
    if (norm(g.fa) === norm(newFa)) return;
    mechDetails.push({ gk: h, fix, before: g.fa, after: newFa });
    g.fa = newFa;
    cache.uniqueStrings[h].fa = newFa;
    wave2.applied[h] = { class: `mechanical:${fix}`, after: newFa };
  };
  for (const [h, c] of cls.verbatim) applyMech(h, `verbatim-reclass:${c}`, pop.uniq.get(h).en);
  for (const h of cls.gapCount) { if (!cls.api.has(h)) applyMech(h, "gap-dots-normalize", polish(pop.uniq.get(h).fa, pop.uniq.get(h).en)); }
  for (const h of cls.qmarkFa) applyMech(h, "qmark-restore", polish(pop.uniq.get(h).fa, pop.uniq.get(h).en));
  for (const h of cls.optsReal) applyMech(h, "option-letters-restore", polish(pop.uniq.get(h).fa, pop.uniq.get(h).en));
  { // bold باز-افزایی قطعی مستند — 34992bd2
    const h = "34992bd2", g = pop.uniq.get(h);
    const fixed = norm(g.fa).replace("ده اشتباه را در این پاراگراف", "**ده اشتباه اصطلاحی** را در این پاراگراف");
    applyMech(h, "bold-readd-targeted", fixed);
  }
  wave2.mechanical = [...(Array.isArray(wave2.mechanical) ? wave2.mechanical : []).filter((m) => !mechDetails.some((d) => d.gk === m.gk)), ...mechDetails];
  cache.status = "A4-FA-NEW-w2-in-progress";
  cache.meta = { ...cache.meta, generator: "scripts/iiu-adv-a4-w2-repair.mjs (A4-W2)", generatedAt: new Date().toISOString(), wave: "W2 (گزینهٔ ① مصوب G4 — trace 1a26f12801ed5549)" };
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  console.log(`mechanical fixes applied: ${mechDetails.length} (verbatim ${cls.verbatim.size} + dots/qmark/opts/bold)`);

  // ---- مرحلهٔ ۲: بازترجمهٔ API ----
  const goals = [...cls.api].map((h) => {
    const g = pop.uniq.get(h);
    const fk = g.fields[0];
    return { ...g, ctx: buildContext(fk) };
  });
  if (progress.apiDone && Object.keys(progress.apiDone).length)
    for (const g of goals) if (progress.apiDone[g.h]) g.fa = progress.apiDone[g.h];
  const pending = goals.filter((g) => !(progress.apiDone[g.h]));
  console.log(`api retranslation: ${pending.length}/${goals.length} pending (resume ${goals.length - pending.length})`);
  const zai = await ZAI.create();
  let incidents = 0;
  if (pending.length) {
    const batches = [];
    let cur = [], curChars = 0;
    for (const g of pending) {
      const w = g.en.length + (g.ctx ? g.ctx.lines.join(" ").length : 0);
      if ((curChars + w > 3800 || cur.length >= 15) && cur.length) { batches.push(cur); cur = []; curChars = 0; }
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
        wave2.applied[g.h] = { class: "w2-retranslate", after: cand };
      };
      let bad = 0;
      try { bad = await retranslateBatch(zai, batch, onAccept); } catch (e) { incidents++; console.error(`batch ${bi} fatal: ${e.message}`); }
      for (const g of batch) if (progress.apiDone[g.h] && !wave2.applied[g.h]) wave2.applied[g.h] = { class: "w2-retranslate", after: progress.apiDone[g.h] };
      writeFileSync(PROGRESS, JSON.stringify(progress));
      wave2.unresolved = [...cls.api].filter((h) => !progress.apiDone[h]);
      writeFileSync(CACHE, JSON.stringify(cache, null, 1));
      console.log(`batch ${bi + 1}/${batches.length} done (unresolved in batch: ${bad})`);
      if (bi < batches.length - 1) await sleep(12000);
    }
  }
  const unresolved = [...cls.api].filter((h) => !progress.apiDone[h]);
  console.log(`api done: ${cls.api.size - unresolved.length}/${cls.api.size} — unresolved: ${unresolved.length}`);

  // ---- مرحلهٔ ۳: sweep پسا-موج + بستن وضعیت ----
  const sw2 = sweepW2(pop, cls.verbatim);
  writeFileSync(SWEEP_W2, JSON.stringify({
    book: "iiu-adv", phase: "A4-W2", contract: "iiu-adv-a4-fa-v1", vote: VOTE,
    coverage: { translated: EXPECT.unique, unique: EXPECT.unique },
    policy: { verbatimAllowed: cls.verbatim.size, classes: [...cls.verbatim.values()].reduce((a, c) => { a[c] = (a[c] || 0) + 1; return a; }, {}), note: "بانک‌واژه/حرف-اول/عنوان-کتاب/نام‌خاص به verbatim مجاز بازطبقه‌بندی شدند — عین رأی ⑥ G3-TYV و گزینهٔ ①-هـ رأی G4" },
    detectors: { untranslated: sw2.untranslated, foreignScript: sw2.foreignScript, mixedRatio: sw2.mixedRatio, intraWordLatin: sw2.intraWordLatin, commaFalsePositive: sw2.commaFalsePositive },
    gapDamage: { filled: sw2.gapDamageFilled, countMismatch: sw2.gapDamageCount },
    r10: sw2.r10,
    detectorNote: "آشکارساز حرف گزینه با مرز واژه‌ای (?<![A-Za-z]) بازنویسی شد — فالس‌پوزیتیوهای W1 (music)) جدا گزارش می‌شوند",
  }, null, 1));
  const sweepZero = sw2.untranslated.length === 0 && sw2.foreignScript.length === 0 && sw2.mixedRatio.length === 0 && sw2.intraWordLatin.length === 0 && sw2.gapDamageFilled.length === 0 && sw2.gapDamageCount.length === 0 && sw2.r10.pipeMismatch.length === 0 && sw2.r10.optionLetterMismatch.length === 0 && sw2.r10.markupBoldMissing.length === 0 && sw2.r10.qmarkLost === 0;
  console.log(`sweep-w2: un=${sw2.untranslated.length} foreign=${sw2.foreignScript.length} mixed=${sw2.mixedRatio.length} intra=${sw2.intraWordLatin.length} gapFilled=${sw2.gapDamageFilled.length} gapCount=${sw2.gapDamageCount.length} r10: pipes=${sw2.r10.pipeMismatch.length} opts=${sw2.r10.optionLetterMismatch.length} bold=${sw2.r10.markupBoldMissing.length} qmarkLost=${sw2.r10.qmarkLost}`);

  // ---- مرحلهٔ ۴: بازداوری مردودهای W1 ----
  const rejudgeRows = [...cls.fails].filter((h) => !cls.verbatim.has(h)).map((h) => { const g = pop.uniq.get(h); return { gk: h, en: g.en, fa: g.fa || "", kind: g.kind }; });
  const rejudge = { total: cls.fails.size, verbatimPolicy: cls.fails.size - rejudgeRows.length, judged: 0, pass: 0, fail: 0, failsDetail: [] };
  if (rejudgeRows.length && !unresolved.length) {
    const jb = [];
    let cur = [], curLen = 0;
    for (const x of rejudgeRows) {
      const w = x.en.length + x.fa.length;
      if ((curLen + w > 9000 || cur.length >= 20) && cur.length) { jb.push(cur); cur = []; curLen = 0; }
      cur.push(x); curLen += w;
    }
    if (cur.length) jb.push(cur);
    console.log(`rejudge W1-fails batches: ${jb.length}`);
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
    for (const [gk, v] of Object.entries(progress.rejudgeDone)) {
      if (!cls.fails.has(gk)) continue;
      rejudge.judged++;
      if (v.verdict === "fail") { rejudge.fail++; rejudge.failsDetail.push({ gk, reason: v.reason }); } else rejudge.pass++;
    }
    rejudge.pending = rejudgeRows.length - rejudge.judged;
  }
  console.log(`rejudge W1-fails: pass=${rejudge.pass} fail=${rejudge.fail} judged=${rejudge.judged}/${rejudgeRows.length}`);

  // ---- اثبات + وضعیت نهایی ----
  const w1SweepCounts = { untranslated: w1sweep.detectors.untranslated.length, foreignScript: w1sweep.detectors.foreignScript.length, mixedRatio: w1sweep.detectors.mixedRatio.length, intraWordLatin: w1sweep.detectors.intraWordLatin.length, pipeMismatch: w1sweep.r10.pipeMismatch.length, optionLetterMismatch: w1sweep.r10.optionLetterMismatch.length, markupBoldMissing: w1sweep.r10.markupBoldMissing.length, qmarkLost: w1sweep.r10.qmarkLost };
  const w2Counts = { untranslated: sw2.untranslated.length, foreignScript: sw2.foreignScript.length, mixedRatio: sw2.mixedRatio.length, intraWordLatin: sw2.intraWordLatin.length, pipeMismatch: sw2.r10.pipeMismatch.length, optionLetterMismatch: sw2.r10.optionLetterMismatch.length, markupBoldMissing: sw2.r10.markupBoldMissing.length, qmarkLost: sw2.r10.qmarkLost };
  const complete = unresolved.length === 0 && sweepZero && rejudge.pending === 0;
  cache.status = complete ? "A4-FA-NEW-w2-complete" : "A4-FA-NEW-w2-in-progress";
  cache.faNew = EXPECT.unique;
  cache.faReviewed = 0;
  wave2.sweep = { file: SWEEP_W2, w1: w1SweepCounts, w2: w2Counts, zero: sweepZero };
  wave2.completedAt = complete ? new Date().toISOString() : null;
  wave2.rejudge = rejudge;
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));

  // بازسازی سوابق مکانیکی + دفتر جراحی قطعی (تفاوت بایت‌به‌بایت با HEAD گیت — ground truth)
  let headCache = null;
  try { headCache = JSON.parse(execSync("git show HEAD:docs/qa/iiu-adv-a4-fa-2026-12-13.json", { encoding: "utf8", maxBuffer: 1024 * 1024 * 64 })); } catch (e) { console.error(`git HEAD cache parse failed: ${String(e.message).slice(0, 100)}`); }
  const mechGks = new Set(wave2.mechanical.map((m) => m.gk));
  const missingMech = Object.entries(wave2.applied || {}).filter(([h, v]) => (v.class || "").startsWith("mechanical:") && !mechGks.has(h));
  if (missingMech.length && headCache) {
    for (const [h, v] of missingMech) {
      const before = headCache.uniqueStrings?.[h]?.fa ?? null;
      wave2.mechanical.push({ gk: h, fix: v.class.replace("mechanical:", ""), before, after: cache.uniqueStrings[h].fa });
    }
  }
  // دفتر قطعی جراحی: هر گکی که fa آن نسبت به HEAD تغییر کرده (با کلاس applied یا verbatim)
  const changedFromHead = [];
  if (headCache) {
    for (const [h, g] of pop.uniq) {
      const before = headCache.uniqueStrings?.[h]?.fa ?? null;
      if (norm(before ?? "") !== norm(g.fa || ""))
        changedFromHead.push({ gk: h, class: wave2.applied[h]?.class ?? (cls.verbatim.has(h) ? "mechanical:verbatim-reclass" : "w2-retranslate"), before, after: g.fa });
    }
  }
  wave2.changedFromHeadCount = changedFromHead.length;
  writeFileSync(CACHE, JSON.stringify(cache, null, 1)); // نوشتن مجدد با سوابق بازسازی‌شده

  const proof = {
    book: "iiu-adv", step: "A4-W2", date: "2026-12-13", jalali: "۱۴۰۵/۹/۲۲",
    session: "web-db5d9cf8-c8eb-44ee-996c-ef41ac30f574", channel: "zai-web", trace: VOTE.trace,
    vote: VOTE, contract: "iiu-adv-a4-fa-v1 (پابرجا R1..R10)", plan: "docs/qa/iiu-adv-a4-translation-plan-2026-12-13.md §۳ (موج اصلاح فقط پس از رأی G4)",
    decisionDoc: "docs/qa/iiu-adv-g4-decision-2026-12-13.md",
    script: "scripts/iiu-adv-a4-w2-repair.mjs (tracked)", cls: "FA-NEW — پوشش ≠ صحت — FA-REVIEWED = صفر",
    preflight: { population: EXPECT, cacheCoverage: `${restored}/${EXPECT.unique}`, gkHashCheck: "PASS", verbatimAssert: "PASS (۵۳ عضو == الگو-طبقه‌بندی)" },
    classification: { ...counts, apiTargets: cls.api.size },
    mechanical: { count: wave2.mechanical.length, details: wave2.mechanical },
    directFixes: wave2.directFixes ?? [],
    changedFromHead: { count: changedFromHead.length, note: "دفتر قطعی جراحی — تفاوت fa نسبت به HEAD گیت (a990860) — شامل همهٔ بازترجمه‌ها/مکانیکی/verbatim با کلاس applied", entries: changedFromHead },
    apiRetranslation: { targets: cls.api.size, accepted: cls.api.size - unresolved.length, unresolved, incidents, note: "resume-safe — اعتبارسنجی مکانیکی هر قطعه (اسکریپت بیگانه/پایپ/گزینه/bold/italic/underline/گپ/شماره/طول/رفت) — نرمال‌سازی قطعی طول دنبالهٔ گپ به مبدأ" },
    sweep: { file: SWEEP_W2, w1: w1SweepCounts, w2: w2Counts, zero: sweepZero, commaFalsePositive: sw2.commaFalsePositive.length, verbatimAllowed: cls.verbatim.size },
    rejudgeW1Fails: rejudge,
    gates: { a5: "⛔ unwired تا فرمان صریح مالک", faReviewed: 0, outDomain: "verbatim دست‌خوردهٔ صفر", shelfRegistry: "دست‌خوردهٔ صفر (۲۰کتابه)", standing: "G3 ③⑥ · O2 · U1 refund ⛔ · R13/R6/R8/R9 ⛔ · rw1 دست‌خورده (گام بعدی مجاز آن: G5)" },
    status: cache.status,
  };
  writeFileSync(PROOF, JSON.stringify(proof, null, 1));
  console.log(`proof written: ${PROOF} — status=${cache.status} complete=${complete}`);
  if (!complete) process.exitCode = 2;
};

main().catch((e) => { console.error("FATAL:", e.message); process.exit(1); });
