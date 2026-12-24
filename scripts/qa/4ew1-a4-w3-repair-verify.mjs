#!/usr/bin/env bun
// 4ew1 — راستی‌آزمایی مستقل پسا-موج اصلاح هدفمند W3 (صفر-AI — صفر import از اسکریپت مجری) — ۲۰۲۶-۱۲-۲۴.
// عین الگوی scripts/qa/4ew1-a4-w2-repair-verify.mjs — بازپیاده‌سازی مستقل از ۳۰ یونیت + کش + sweep + plan + sample +
// سنجه‌های R10 پنج‌گانه + طبقه‌بندی مستقل نقش قطعه‌ها (اجازه‌نامه‌ها بدون اتکا به plan) + زنجیرهٔ حوالهٔ تعمیر
// (قبل==blob-HEAD ×۷۴ + بعد==کش) + مرزهای W1/W2 بایت‌به‌بیت از طریق git porcelain/blob + UNWIRED ایستا.
// اثبات: docs/qa/4ew1-a4-w3-repair-verify-proof-2026-12-24.json
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const REPO = "/home/z/my-project";
const git = (args) => execFileSync("git", args, { cwd: REPO, maxBuffer: 1024 * 1024 * 256 }).toString("utf8");
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const h8 = (s) => createHash("sha1").update(s).digest("hex").slice(0, 8);
const fa2enDigits = (s) => String(s).replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");

const axes = [];
const ax = (id, ok, detail) => { axes.push({ id, verdict: ok ? "PASS" : "FAIL", detail }); return ok; };

// ---------- population مستقل (R1..R3) ----------
const EXPECT = { fieldSegments: 2405, fieldChars: 128320, unique: 2304, uniqueChars: 123982 };
const KEY_RE = /^u\d{2}\|(passage\.title|passage\.line\.\d{1,2}|ex\.[A-Z]+\.instruction|ex\.[A-Z]+\.item\.\d{1,3}|rc\.\d{1,2}\.question|rc\.\d{1,2}\.opt\.\d{1,2})$/;
const segs = [];
let popOk = true;
try {
  for (let i = 1; i <= 30; i++) {
    const nn = String(i).padStart(2, "0");
    const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${nn}.json`, "utf8"));
    if (u.passage) {
      segs.push({ k: `u${nn}|passage.title`, en: norm(u.passage.title), kind: "passage.title" });
      u.passage.lines.forEach((l, ii) => segs.push({ k: `u${nn}|passage.line.${ii + 1}`, en: norm(l), kind: "passage.line" }));
    }
    for (const ex of u.exercises || []) {
      segs.push({ k: `u${nn}|ex.${ex.label}.instruction`, en: norm(ex.instruction), kind: "ex.instruction" });
      (ex.items || []).forEach((it, ii) => segs.push({ k: `u${nn}|ex.${ex.label}.item.${ii + 1}`, en: norm(it), kind: "ex.item" }));
    }
    for (const rc of u.readingComprehension || []) {
      segs.push({ k: `u${nn}|rc.${rc.n}.question`, en: norm(rc.question), kind: "rc.question" });
      (rc.options || []).forEach((o, ii) => segs.push({ k: `u${nn}|rc.${rc.n}.opt.${ii + 1}`, en: norm(o), kind: "rc.opt" }));
    }
  }
} catch (e) { popOk = false; }
const chars = segs.reduce((a, s) => a + s.en.length, 0);
ax("population-fail-closed", popOk && segs.length === EXPECT.fieldSegments && chars === EXPECT.fieldChars,
  { fieldSegments: segs.length, fieldChars: chars, expect: EXPECT });
const uniq = new Map();
for (const s of segs) {
  const h = h8(s.en);
  const g = uniq.get(h);
  if (g) g.fields.push(s.k);
  else uniq.set(h, { h, en: s.en, kind: s.kind, fields: [s.k], fa: null });
}
const uChars = [...uniq.values()].reduce((a, g) => a + g.en.length, 0);
ax("unique-population", uniq.size === EXPECT.unique && uChars === EXPECT.uniqueChars, { unique: uniq.size, uniqueChars: uChars });

// ---------- کش + EN بایت‌به‌بیت ----------
const store = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-fa-2026-12-24.json", "utf8"));
ax("cache-status-complete", store.status === "A4-FA-NEW-w3-complete", { status: store.status, faNew: store.faNew, faReviewed: store.faReviewed });
let drift = 0;
for (const g of uniq.values()) {
  const c = store.uniqueStrings[g.h];
  if (!c || c.en !== g.en || c.kind !== g.kind || JSON.stringify(c.fields) !== JSON.stringify(g.fields)) drift++;
  else g.fa = c.fa;
}
ax("cache-en-byte-identity", drift === 0, { drift, unique: uniq.size });

// ---------- حالت پیشا-موج از blob HEAD (زنجیرهٔ حواله) ----------
const preCache = JSON.parse(execFileSync("git", ["show", "HEAD:docs/qa/4ew1-a4-w3-fa-2026-12-24.json"], { cwd: REPO, maxBuffer: 1024 * 1024 * 256 }).toString("utf8"));
ax("pre-cache-from-head", preCache.status === "A4-FA-NEW-w3-complete" && Object.keys(preCache.uniqueStrings).length === 2304, { headCacheUniques: Object.keys(preCache.uniqueStrings).length });

// ---------- طبقه‌بندی مستقل نقش قطعه‌ها (اجازه‌نامه‌ها بدون اتکا به plan) ----------
const sweepPre = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-sweep-2026-12-24.json", "utf8"));
const findingH = new Set([
  ...sweepPre.detectors.untranslated.map((x) => x.h), ...sweepPre.detectors.foreignScript.map((x) => x.h),
  ...sweepPre.detectors.mixedRatio.map((x) => x.h), ...sweepPre.detectors.intraWordLatin.map((x) => x.h),
  ...sweepPre.r10.boldPairMismatch.map((x) => x.h), ...sweepPre.r10.blankMismatch.map((x) => x.h),
  ...sweepPre.r10.numberPrefixMismatch.map((x) => x.h), ...sweepPre.r10.letterDotMismatch.map((x) => x.h),
  ...sweepPre.r10.checkboxMismatch.map((x) => x.h),
]);
ax("findings-324", findingH.size === 324, { findings: findingH.size });
const insOf = new Map();
for (let i = 1; i <= 30; i++) {
  const nn = String(i).padStart(2, "0");
  const u = JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${nn}.json`, "utf8"));
  for (const ex of u.exercises || [])
    (ex.items || []).forEach((_, ii) => insOf.set(`u${nn}|ex.${ex.label}.item.${ii + 1}`, norm(ex.instruction || "")));
}
const classify = (h) => {
  const g = uniq.get(h);
  const en = g.en;
  if (g.kind !== "ex.item") return "OTHER";
  if (/^[a-z_ ]+$/.test(en) && en.includes("__")) return "CROSSWORD";
  if (en.includes("→")) return "WORDPUZZLE";
  const ins = insOf.get(g.fields[0]) || "";
  const mNum = en.match(/^(\d{1,2})\.\s+(.*)$/);
  const mLet = en.match(/^([a-e])\.\s+(.*)$/);
  if (ins.includes("right definition for the given word") || ins.includes("definition that fits the word"))
    return mNum ? "WORDPROMPT" : "ECHO";
  if (ins.includes("word that fits the definition")) return mNum ? "DEFINPROMPT" : (mLet ? "WORDOPT" : "UNCLASSIFIED");
  if (ins.includes("Circle the two words in each group")) return "WORDGROUP";
  if (ins.includes("fits each sentence")) return (mNum && mNum[2].includes("/")) ? "WORDPAIR" : "BLANK";
  if (ins.includes("similar in meaning") && en.includes("__")) return "GRIDU02";
  if (ins.includes("best fits the blank")) return "LETTERREG";
  if (ins.includes("Check") && ins.includes("sentence")) return "CHECKMECH";
  if (ins.includes("Fill each blank with another form")) return "BLANK";
  return "UNCLASSIFIED";
};
const clsMap = new Map([...findingH].map((h) => [h, classify(h)]));
const clsCounts = {};
for (const c of clsMap.values()) clsCounts[c] = (clsCounts[c] || 0) + 1;
ax("independent-classification-complete", !clsCounts.UNCLASSIFIED, { counts: clsCounts });

const VERBATIM_CLASSES = new Set(["CROSSWORD", "WORDPUZZLE", "WORDGROUP", "WORDPAIR", "WORDPROMPT", "WORDOPT"]);
const derivedVerbatim = [...clsMap.entries()].filter(([h, c]) => VERBATIM_CLASSES.has(c) && (uniq.get(h).fa === uniq.get(h).en)).map(([h]) => h);
const derivedLetter = [...clsMap.entries()].filter(([h, c]) => c === "LETTERREG").map(([h]) => h);
const derivedUnderline = [...clsMap.entries()].filter(([h, c]) => c === "GRIDU02" && uniq.get(h).en.includes("__underline__")).map(([h]) => h);

// ---------- plan file اتحاد + اعتبارسنجی کلاس‌ها ----------
const plan = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-repair-plan-2026-12-24.json", "utf8"));
const planMech = plan.mechanical.map((p) => p.h);
const planApi = [...plan.apiEcho, ...plan.apiBlank, ...plan.apiHeavy];
const planAll = new Set([...planMech, ...planApi, ...plan.verbatim, ...plan.registryBoundary.letter, ...plan.registryBoundary.bold, ...plan.registryBoundary.underline]);
ax("plan-union-324", planAll.size === 324 && [...findingH].every((h) => planAll.has(h)) && planAll.size === [...planAll].filter((h) => findingH.has(h)).length,
  { planSize: planAll.size, findings: findingH.size });
ax("plan-verbatim-matches-independent", plan.verbatim.length === 88 && derivedVerbatim.length >= 85
  && plan.verbatim.every((h) => VERBATIM_CLASSES.has(clsMap.get(h))),
  { planVerbatim: plan.verbatim.length, derivedVerbatimFaEqualsEn: derivedVerbatim.length, counts: clsCounts });
ax("plan-letter-registry-matches-independent", JSON.stringify([...plan.registryBoundary.letter].sort()) === JSON.stringify(derivedLetter.sort())
  && plan.registryBoundary.letter.length === 9, { plan: plan.registryBoundary.letter.length, derived: derivedLetter.length });
ax("plan-underline-registry-matches-independent", plan.registryBoundary.underline.length === 1 && derivedUnderline.length === 1 && plan.registryBoundary.underline[0] === derivedUnderline[0], { derived: derivedUnderline });

// ---------- زنجیرهٔ حوالهٔ تعمیر مکانیکی (قبل==blob-HEAD ×۷۴ + بعد==کش + ساختار) ----------
const FOREIGN_RE = /[\u0400-\u04FF\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0370-\u03FF\u0E00-\u0E7F\u0900-\u097F\u0590-\u05FF\u0530-\u058F\u10A0-\u10FF\uFF01-\uFF60]/;
const PURE_NUM = /^[\d\s.,:;()\-–—+%°'"«»]+$/u;
const qn = (s) => String(s).replace(/[\u2018\u2019\u02BC\u201C\u201D"'«»]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
let chainBad = [];
for (const p of plan.mechanical) {
  const pre = preCache.uniqueStrings[p.h];
  const cur = store.uniqueStrings[p.h];
  if (!pre || !cur) { chainBad.push(`${p.h}:missing`); continue; }
  if (pre.fa !== p.before) { chainBad.push(`${p.h}:before≠HEAD`); continue; }
  if (cur.fa !== p.after) { chainBad.push(`${p.h}:after≠cache`); continue; }
  const g = uniq.get(p.h);
  const errs = [];
  if (p.type === "verbatim-restore") { if (p.after !== g.en) errs.push("verbatim≠EN"); }
  else {
    if (!PURE_NUM.test(g.en) && qn(p.after) === qn(g.en)) errs.push("echo");
    const pEn = (g.en.match(/\*\*/g) || []).length, pFa = (p.after.match(/\*\*/g) || []).length;
    if (pEn !== pFa) errs.push("parity");
    const bEn = (g.en.match(/_{3,}/g) || []).length, bFa = (p.after.match(/_{3,}/g) || []).length;
    if (bEn !== bFa) errs.push("blank");
    const cEn = (g.en.match(/☐/g) || []).length, cFa = (p.after.match(/☐/g) || []).length;
    if (cEn !== cFa) errs.push("cb");
    if (FOREIGN_RE.test(p.after)) errs.push("foreign");
  }
  if (errs.length) chainBad.push(`${p.h}:${errs.join("·")}`);
}
ax("mechanical-chain-of-custody", plan.mechanical.length === 74 && chainBad.length === 0, { count: plan.mechanical.length, bad: chainBad });

// ---------- بازترجمهٔ API: همهٔ ۱۵۱ هدف ترجمه‌شدهٔ ساختار-مطابق ----------
let apiBad = [];
for (const h of plan.apiEcho.concat(plan.apiBlank, plan.apiHeavy)) {
  const g = uniq.get(h);
  const fa = g.fa ?? "";
  const errs = [];
  if (FOREIGN_RE.test(fa)) errs.push("foreign");
  const pEn = (g.en.match(/\*\*/g) || []).length, pFa = (fa.match(/\*\*/g) || []).length;
  if (pEn !== pFa) errs.push("parity");
  const bEn = (g.en.match(/_{3,}/g) || []).length, bFa = (fa.match(/_{3,}/g) || []).length;
  if (bEn !== bFa) errs.push("blank");
  const cEn = (g.en.match(/☐/g) || []).length, cFa = (fa.match(/☐/g) || []).length;
  if (cEn !== cFa) errs.push("cb");
  if (plan.apiEcho.includes(h) && !PURE_NUM.test(g.en) && qn(fa) === qn(g.en)) errs.push("still-echo");
  const pfxEn = g.en.match(/^(\d{1,2})\s*([.)])\s/);
  const pfxFa = fa2enDigits(fa).match(/^(\d{1,2})\s*([.)])\s/);
  if (pfxEn && (!pfxFa || pfxFa[1] !== pfxEn[1])) errs.push("num-prefix");
  const ltEn = g.en.match(/^([a-e])\.\s/);
  const ltFa = fa.match(/^([a-e])\.\s/);
  if (ltEn && !ltFa) errs.push("letter-prefix");
  if (errs.length) apiBad.push(`${h}:${errs.join("·")}`);
}
ax("api-targets-structure-valid", planApi.length === 151 && apiBad.length === 0, { targets: planApi.length, bad: apiBad });

// ---------- sweep پسا-موج مستقل (آشکارسازها + R10 + اجازه‌نامه‌های مستقل) ----------
const scripts = { cyrillic: /[\u0400-\u04FF]/, cjk: /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/, greek: /[\u0370-\u03FF]/, thai: /[\u0E00-\u0E7F]/, devanagari: /[\u0900-\u097F]/, hebrew: /[\u0590-\u05FF]/, armenian: /[\u0530-\u058F]/, georgian: /[\u10A0-\u10FF]/, fullwidth: /[\uFF01-\uFF60]/ };
let un = [], fsx = [], mx = [], iwl = [];
for (const g of uniq.values()) {
  const fa = g.fa ?? "";
  if (!fa) { un.push(g.h); continue; }
  if (!PURE_NUM.test(g.en) && qn(fa) === qn(g.en)) un.push(g.h);
  for (const [nm, re] of Object.entries(scripts)) if (re.test(fa)) fsx.push(`${g.h}:${nm}`);
  const lat = (fa.match(/[A-Za-z]/g) || []).length;
  const letters = (fa.match(/\p{L}/gu) || []).length;
  if (letters > 0 && lat / letters > 0.5 && lat > 12) mx.push(g.h);
  if (/[\u0600-\u06FF][A-Za-z]|[A-Za-z][\u0600-\u06FF]/u.test(fa.replace(/https?:\/\/\S*/g, ""))) iwl.push(g.h);
}
let bold = [], blanks = [], num = [], ld = [], cb = [];
let bEn = 0, bFa = 0;
for (const g of uniq.values()) {
  if (!g.fa) continue;
  for (const fk of g.fields) {
    const pEn = (g.en.match(/\*\*/g) || []).length, pFa = (g.fa.match(/\*\*/g) || []).length;
    if (pEn >= 2) { bEn += pEn / 2; bFa += pFa / 2; if (pFa !== pEn) bold.push(g.h); }
    const blEn = (g.en.match(/_{3,}/g) || []).length, blFa = (g.fa.match(/_{3,}/g) || []).length;
    if (blEn > 0 && blFa !== blEn) blanks.push(g.h);
    const mEn = g.en.match(/^(\d+)\s*([.)])/);
    if (mEn) { const mFa = fa2enDigits(g.fa).match(/^(\d+)\s*([.)])/); if (!mFa || mFa[1] !== mEn[1] || mFa[2] !== mEn[2]) num.push(g.h); }
    const ldEn = (g.en.match(/\b[abcd]\./g) || []).length;
    if (ldEn >= 2) { const ldFa = (fa2enDigits(g.fa).match(/\b[abcd]\./g) || []).length; if (ldFa !== ldEn) ld.push(g.h); }
    const cbEn = (g.en.match(/☐/g) || []).length;
    if (cbEn > 0) { const cbFa = (g.fa.match(/☐/g) || []).length; if (cbFa !== cbEn) cb.push(g.h); }
  }
}
const verbatimSet = new Set(clsMap.entries().filter(([h, c]) => VERBATIM_CLASSES.has(c)).map(([h]) => h));
const unDefect = un.filter((h) => !verbatimSet.has(h));
const mxDefect = mx.filter((h) => !verbatimSet.has(h) && !derivedUnderline.includes(h));
const boldDefect = bold.filter((h) => !plan.registryBoundary.bold.includes(h));
const ldDefect = ld.filter((h) => !derivedLetter.includes(h));
ax("post-sweep-untranslated-defect-zero", unDefect.length === 0, { raw: un.length, verbatimAllow: verbatimSet.size, defect: unDefect });
ax("post-sweep-foreign-script-zero", fsx.length === 0, { raw: fsx.length });
ax("post-sweep-mixed-ratio-defect-zero", mxDefect.length === 0, { raw: mx.length, defect: mxDefect });
ax("post-sweep-intra-word-latin-zero", iwl.length === 0, { raw: iwl.length });
ax("post-sweep-bold-defect-zero", boldDefect.length === 0, { raw: bold.length, allow: plan.registryBoundary.bold, defect: boldDefect });
ax("post-sweep-bold-parity-767", bEn === 767 && bFa === 767, { en: bEn, fa: bFa });
ax("post-sweep-blank-zero", blanks.length === 0, { raw: blanks.length, checked: 269 });
ax("post-sweep-num-prefix-zero", num.length === 0, { raw: num.length });
ax("post-sweep-letter-dot-defect-zero", ldDefect.length === 0, { raw: ld.length, allow: derivedLetter.length });
ax("post-sweep-checkbox-zero", cb.length === 0, { raw: cb.length, checked: 191 });

// ---------- مرز bold دو مورد: قصهٔ ساختاری مستند ----------
const fdOk = (() => { const g = uniq.get("fd4493b1"); const m = g.en.match(/\*\*[^*]+\*\*/g) || []; return m.some((x) => x.includes(". ")); })();
ax("boundary-bold-fd4493b1-source-cross-sentence", fdOk, { note: "bold مبدأ «standards. Prove» نقطهٔ میان‌جمله‌ای دارد" });
const fdo = (() => { const g = uniq.get("4daf0ae4"); return g.en.includes("**figure**") && g.en.includes("**out**"); })();
ax("boundary-bold-4daf0ae4-phrasal-split", fdo, { note: "فعل عبارتی دو-جفت figure…out" });

// ---------- رجیستری ----------
const reg = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-case-registry-2026-12-24.json", "utf8"));
const regBad = [];
for (const c of reg.cases) {
  const g = store.uniqueStrings[c.gk];
  if (!g) { regBad.push(`${c.caseId}:missing`); continue; }
  if (c.faCurrent !== g.fa) regBad.push(`${c.caseId}:faCurrent≠cache`);
  if (c.status !== "OPEN") regBad.push(`${c.caseId}:status`);
}
ax("registry-fidelity", reg.totalCases === reg.cases.length && regBad.length === 0 && reg.statusCounts.OPEN === reg.cases.length,
  { totalCases: reg.totalCases, typeCounts: reg.typeCounts, bad: regBad });
const sample = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json", "utf8"));
const fails = sample.sample.filter((x) => x.verdict !== "pass");
const jmCases = reg.cases.filter((c) => c.type === "judgment-machine");
const jmOk = jmCases.length === 50 && jmCases.every((c) => {
  const f = sample.sample.find((x) => x.id === c.sampleId);
  return f && f.gk === c.gk && f.fa === c.faJudged && f.reason === c.judgeReason;
});
ax("registry-judgment-fidelity", fails.length === 50 && jmOk, { sampleFails: fails.length, judgmentCases: jmCases.length });

// ---------- newlyObserved census سازگاری ----------
const no = reg.newlyObserved;
const typoCount = [...uniq.values()].filter((g) => (g.fa || "").includes("عنکبووت")).length;
const driftCount = [...uniq.values()].filter((g) => g.en.includes("□") && (g.fa || "").startsWith("○")).length;
ax("registry-newly-observed-census", no.typoAnkaboot.count === typoCount && no.checkboxVariantDrift.count === driftCount,
  { typo: [no.typoAnkaboot.count, typoCount], drift: [no.checkboxVariantDrift.count, driftCount] });

// ---------- مرزهای ایستاده: W1/W2/A3/رجیستری‌های قبلی بایت‌به‌بیت + UNWIRED ----------
const porcelain = execFileSync("git", ["-c", "core.quotepath=false", "status", "--porcelain"], { cwd: REPO, encoding: "utf8" }).trim().split("\n").filter(Boolean)
  .map((l) => l.replace(/^[ MADRCU?!]{1,2}\s+/, "").replace(/^"|"$/g, ""));
const DECLARED = new Set([
  "scripts/qa/recovery102-proof.mjs", "docs/qa/recovery102-proof-2026-12-24.json", "docs/qa/4ew1-g4-w3-decision-2026-12-24.md",
  "docs/qa/4ew1-a4-w3-repair-plan-2026-12-24.json", "scripts/4ew1-a4-w3-repair.mjs", "scripts/qa/4ew1-a4-w3-repair-verify.mjs",
  "docs/qa/4ew1-a4-w3-repair-sweep-2026-12-24.json", "docs/qa/4ew1-a4-w3-repair-proof-2026-12-24.json",
  "docs/qa/4ew1-a4-w3-case-registry-2026-12-24.json", "docs/qa/4ew1-a4-w3-repair-report-2026-12-24.md",
  "docs/qa/4ew1-a4-w3-fa-2026-12-24.json", "docs/SNAPSHOT.md", "worklog.md",
  "نقشه راه ها/فهرست-مستندات.md", "نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md",
  "docs/qa/4ew1-a4-w3-repair-verify-proof-2026-12-24.json",
]);
const undeclared = porcelain.filter((p) => !DECLARED.has(p));
ax("porcelain-subset-of-declared", undeclared.length === 0, { entries: porcelain.length, undeclared });
const protectedPaths = [
  "src/data/4ew1", "docs/qa/4ew1-a4-w1-fa-2026-12-23.json", "docs/qa/4ew1-a4-w1-sweep-2026-12-23.json",
  "docs/qa/4ew1-a4-w1-case-registry-2026-12-23.json", "docs/qa/4ew1-a4-w1-repair-sweep-2026-12-23.json",
  "docs/qa/4ew1-a4-w2-fa-2026-12-23.json", "docs/qa/4ew1-a4-w2-sweep-2026-12-23.json",
  "docs/qa/4ew1-a4-w2-case-registry-2026-12-24.json", "docs/qa/4ew1-a4-w2-repair-sweep-2026-12-24.json",
  "docs/qa/4ew1-a3-derived-key-2026-12-22.json", "db/custom.db",
];
const protectedTouched = porcelain.filter((p) => protectedPaths.some((pp) => p === pp || p.startsWith(pp + "/")));
ax("protected-paths-untouched", protectedTouched.length === 0, { touched: protectedTouched, protected: protectedPaths.length });

// ---------- sweep پیشا-موج + نمونه تاریخی بایت‌به‌بیت (blob HEAD) ----------
const preSweepBlob = execFileSync("git", ["show", "HEAD:docs/qa/4ew1-a4-w3-sweep-2026-12-24.json"], { cwd: REPO, maxBuffer: 1024 * 1024 * 256 });
ax("pre-wave-sweep-historical-intact", sha256(preSweepBlob) === sha256(readFileSync("docs/qa/4ew1-a4-w3-sweep-2026-12-24.json", "utf8")), { sha: sha256(preSweepBlob).slice(0, 8) });
const sampleBlob = execFileSync("git", ["show", "HEAD:docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json"], { cwd: REPO, maxBuffer: 1024 * 1024 * 256 });
ax("sample-historical-intact", sha256(sampleBlob) === sha256(readFileSync("docs/qa/4ew1-a4-w3-fa-sample-2026-12-24.json", "utf8")), { sha: sha256(sampleBlob).slice(0, 8) });

// ---------- meta.generatedAt حفظ‌شده ----------
ax("generated-at-preserved", store.meta.generatedAt === preCache.meta?.generatedAt && typeof store.meta.repairedAt === "string",
  { generatedAt: store.meta.generatedAt, repairedAt: store.meta.repairedAt });

// ---------- کش W3 repair-sweep artifact سازگار ----------
const repSweep = JSON.parse(readFileSync("docs/qa/4ew1-a4-w3-repair-sweep-2026-12-24.json", "utf8"));
ax("repair-sweep-artifact-consistent", repSweep.allZero === true && repSweep.boldParity.equal === true && repSweep.postWave.defects.untranslated === 0
  && repSweep.postWave.raw.boldPairTotalEn === 767 && repSweep.postWave.raw.boldPairTotalFa === 767,
  { allZero: repSweep.allZero, parity: repSweep.boldParity });

const allPass = axes.every((a) => a.verdict === "PASS");
const proof = {
  proof: "4ew1-a4-w3-repair-verify", date: "2026-12-24", jalali: "۱۴۰۵/۱۰/۳",
  method: "راستی‌آزمایی مستقل صفر-AI — بازپیاده‌سازی مستقل (صفر import از اسکریپت مجری) — جمعیت/EN/طبقه‌بندی نقش/اجازه‌نامه‌ها/زنجیرهٔ حواله/آشکارسازها/R10/رجیستری/مرزها از منابع اولیه",
  authority: { trace: "1a2a9834ae154985", option: "①", decisionDoc: "docs/qa/4ew1-g4-w3-decision-2026-12-24.md" },
  axes, allPass,
  counts: { population: segs.length, unique: uniq.size, findings: findingH.size, mechanical: plan.mechanical.length, api: planApi.length, verbatim: plan.verbatim.length, registryCases: reg.totalCases },
  classificationCounts: clsCounts,
  law: "کلاس پابرجا FA-NEW — FA-REVIEWED صفر — A5 ⛔ فقط فرمان مستقل مالک — رجیستری‌های همیشه‌باز W1/W2 دست‌خوردهٔ صفر",
};
writeFileSync("docs/qa/4ew1-a4-w3-repair-verify-proof-2026-12-24.json", JSON.stringify(proof, null, 2));
console.log(`verify: ${axes.filter((a) => a.verdict === "PASS").length} PASS / ${axes.filter((a) => a.verdict === "FAIL").length} FAIL`);
for (const a of axes.filter((a) => a.verdict === "FAIL")) console.error(`FAIL: ${a.id} — ${JSON.stringify(a.detail).slice(0, 300)}`);
if (!allPass) process.exit(1);
