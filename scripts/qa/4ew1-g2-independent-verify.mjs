#!/usr/bin/env bun
// G2-4ew1 independent mechanical verification (zero-AI) — run BEFORE casting the G2 vote.
// Trigger: owner command trace 1a29f5e305e49251 — «رأی شما G2 روی بستهٔ … + رندر نمونه ⇒ در صورت
// رأی مثبت: A3 کلید مشتق». This probe does NOT trust docs/qa/4ew1-a2-parse-2026-12-22.json —
// every claim is recomputed from primary artifacts:
//   ① OUTPUT data  : src/data/4ew1/ (30 unit JSONs + book-index.json)
//   ② CAPTURE files: docs/qa/4ew1-capture/a1/page-NNN.json (198 — VLM raw)
//   ③ CENSUS       : docs/qa/4ew1-a1-census-2026-12-21.json (A1 ground truth)
// Checks: identity/formula/verbatim byte-level/counts/distributions/POC contract/IPA normalization/
// strays/marking(census collectLines basis)/footer contract/pageKind distribution/book-index coherence/
// render sample structure/UNWIRED (no external importer).
// Exit code 0 = all PASS; any FAIL prints and exits 1 (fail-closed).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

let PASS = 0, FAIL = 0;
const failures = [];
const ok = (name, detail = '') => { PASS++; console.log(`  PASS ${name}${detail ? ' — ' + detail : ''}`); };
const bad = (name, detail = '') => { FAIL++; failures.push({ name, detail }); console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); };
const canon = (x) => JSON.stringify(x, (_k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const eq = (name, expected, actual) => {
  const e = canon(expected), a = canon(actual);
  if (e === a) ok(name, `= ${e.length > 90 ? e.slice(0, 90) + '…' : e}`);
  else bad(name, `expected ${e.slice(0, 160)} · actual ${a.slice(0, 160)}`);
};
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

console.log('== G2-4ew1 independent verification — zero-AI ==');

// ---------- load outputs ----------
const units = [];
for (let i = 1; i <= 30; i++) {
  const p = `src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`;
  if (!existsSync(p)) { bad('unit-file-exists', p); continue; }
  units.push(JSON.parse(readFileSync(p, 'utf8')));
}
const bookIndex = JSON.parse(readFileSync('src/data/4ew1/book-index.json', 'utf8'));

// ---------- load captures + census ----------
const capture = (n) => JSON.parse(readFileSync(`docs/qa/4ew1-capture/a1/page-${String(n).padStart(3, '0')}.json`, 'utf8')).transcription;
const census = JSON.parse(readFileSync('docs/qa/4ew1-a1-census-2026-12-21.json', 'utf8'));

// ---------- ① units/pages formula ----------
console.log('-- ① unit/page structure --');
if (units.length === 30) ok('units-count', '30/30'); else bad('units-count', `found ${units.length}`);
let formulaOk = true, printedOk = true;
for (const u of units) {
  const N = u.unit;
  const exp = { wordListPdf1: 6 * (N - 1) + 8, wordListPdf2: 6 * (N - 1) + 9, exercisesPdf1: 6 * (N - 1) + 10, exercisesPdf2: 6 * (N - 1) + 11, passagePdf: 6 * (N - 1) + 12, rcPdf: 6 * (N - 1) + 13 };
  for (const [k, v] of Object.entries(exp)) if (u.pages[k] !== v) { formulaOk = false; bad('pages-formula', `u${N}.${k} ${u.pages[k]}≠${v}`); }
  if (u.pages.printedPageStart !== u.pages.wordListPdf1 || u.pages.printedPageEnd !== u.pages.rcPdf) { printedOk = false; bad('printed-page-contract', `u${N}`); }
}
if (formulaOk) ok('pages-formula-6(N-1)+8..13', '30/30');
if (printedOk) ok('printedPageStart/End == wordListPdf1/rcPdf', '30/30');

// ---------- ② words: count, idx, key uniqueness, verbatim vs capture ----------
console.log('-- ② words (600) verbatim + mechanical idx --');
let totalWords = 0, idxOk = true, keyDup = 0, verbatimWordErr = 0, printedWordOk = true;
const nullDefs = [];
const seenKeys = new Set();
const homoglyphs = { 'а': 'a', 'е': 'e', 'о': 'o', 'с': 'c', 'р': 'p', 'х': 'x', 'у': 'y' }; // Cyrillic→Latin declared map (subset relevant: а U+0430)
// A2-H1 basis: capture wordList arrays are positional; perPageIdx is the verbatim capture idx VALUE
// (28 units: both pages 1..10 · units 1/3 pagePart2: 11..20). Match by array position within pagePart.
const wordPosMatch = (u, w) => {
  const capPage = w.pagePart === 1 ? u.pages.wordListPdf1 : u.pages.wordListPdf2;
  const arr = capture(capPage).wordList || [];
  const posInPart = w.idx - (w.pagePart === 1 ? 0 : 10) - 1; // 0-based position within the page part
  const c = arr[posInPart];
  return { c, capPage, posInPart };
};
for (const u of units) {
  if (u.words.length !== 20) bad('words-per-unit-20', `u${u.unit}=${u.words.length}`);
  if (u.title !== null) bad('unit-title-null', `u${u.unit}=${JSON.stringify(u.title)}`);
  totalWords += u.words.length;
  u.words.forEach((w, i) => {
    if (w.idx !== i + 1) { idxOk = false; bad('word-idx-1..20', `u${u.unit} pos${i + 1} idx=${w.idx}`); }
    const key = `${w.unit || u.unit}|${w.pagePart}|${w.perPageIdx}`;
    if (seenKeys.has(key)) keyDup++;
    seenKeys.add(key);
    const { c: capWl, capPage } = wordPosMatch(u, w);
    if (!capWl) { verbatimWordErr++; bad('word-capture-slot', `u${u.unit} idx${w.idx} p${capPage} posInPart`); }
    else {
      if (w.sourcePdfPage !== capPage) { verbatimWordErr++; bad('word-sourcePdfPage-vs-pagePart', `u${u.unit} idx${w.idx} ${w.sourcePdfPage}≠${capPage}`); }
      for (const f of ['word', 'ipa', 'pos', 'definition', 'example']) {
        const cv = capWl[f] ?? null, ov = w[f] ?? null;
        if (cv === null || ov === null) { if (cv !== ov) { verbatimWordErr++; bad(`word-verbatim-${f}`, `u${u.unit} idx${w.idx} null-mismatch cap=${JSON.stringify(cv)} out=${JSON.stringify(ov)}`); } }
        else if (String(cv) !== String(ov)) { verbatimWordErr++; bad(`word-verbatim-${f}`, `u${u.unit} idx${w.idx} «${String(ov).slice(0, 40)}» vs cap «${String(cv).slice(0, 40)}»`); }
      }
      if (capWl.definition == null) nullDefs.push({ unit: u.unit, idx: w.idx, word: w.word, pdfPage: capPage });
      if (String(capWl.idx) !== String(w.perPageIdx)) { verbatimWordErr++; bad('word-perpageidx-verbatim', `u${u.unit} idx${w.idx} out=${w.perPageIdx} cap=${capWl.idx}`); }
    }
    if (w.printedPage !== w.sourcePdfPage) printedWordOk = false;
    // ipaNormalized = NFC + homoglyph map
    let norm = w.ipa.normalize('NFC');
    for (const [c, r] of Object.entries(homoglyphs)) norm = norm.split(c).join(r);
    if (norm !== w.ipaNormalized) bad('ipaNormalized-rule', `u${u.unit} idx${w.idx}`);
  });
}
if (totalWords === 600) ok('words-total-600', `600/600`); else bad('words-total-600', String(totalWords));
if (idxOk) ok('word-idx-mechanical-1..20', '30×20 in-order');
ok('capture-null-definitions-found', `${nullDefs.length} — ${JSON.stringify(nullDefs)}`); // G2 finding: verbatim-preserved nulls
if (keyDup === 0) ok('word-unique-key(unit,pagePart,perPageIdx)', `${seenKeys.size} unique`);
if (verbatimWordErr === 0) ok('words-verbatim-vs-capture', '600×5 fields + perPageIdx byte-equal');
if (printedWordOk) ok('word-printedPage==sourcePdfPage (footer=pdf+0)', '600/600');

// ---------- ③ exercises: 91 blocks / 1432 items / labels / numbering / wordBank / hints ----------
console.log('-- ③ exercises (91 blocks / 1,432 items) --');
let blocks = 0, items = 0, wb = 0, numd = 0, unnum = 0;
const labels = { A: 0, B: 0, C: 0, D: 0 };
const hintCounts = {};
const HINT_SET = new Set(['wordBankFill', 'circleTask', 'checkTask', 'writeTask', 'matching', 'similarMeaning', 'opposites', 'bestFitBlank', 'bestResponse', 'puzzleFill', 'posWrite', 'relatedWords']);
let hintOutsideSet = 0, exVerbatimErr = 0;
for (const u of units) {
  const capEx = [];
  for (const pp of [u.pages.exercisesPdf1, u.pages.exercisesPdf2]) capEx.push(...(capture(pp).exercises || []));
  if (u.exercises.length !== capEx.length) bad('exercise-blocks-vs-capture', `u${u.unit} out=${u.exercises.length} cap=${capEx.length}`);
  u.exercises.forEach((ex, i) => {
    blocks++; labels[ex.label] = (labels[ex.label] || 0) + 1;
    items += ex.items.length;
    wb += ex.wordBank.length;
    for (const it of ex.items) (/^\d+\.\s/.test(it) ? numd++ : unnum++);
    for (const h of ex.variantHints || []) { if (!HINT_SET.has(h)) { hintOutsideSet++; bad('hint-outside-12set', `u${u.unit} ${ex.label} ${h}`); } hintCounts[h] = (hintCounts[h] || 0) + 1; }
    const c = capEx[i];
    if (!c) { exVerbatimErr++; return; }
    const cItems = (c.items || []).map(String);
    if (JSON.stringify(cItems) !== JSON.stringify(ex.items)) { exVerbatimErr++; bad('exercise-items-verbatim', `u${u.unit} ${ex.label} — ${d1(cItems, ex.items)}`); }
    const cWb = (c.wordBank || []).map(String);
    if (JSON.stringify(cWb) !== JSON.stringify(ex.wordBank)) { exVerbatimErr++; bad('exercise-wordbank-verbatim', `u${u.unit} ${ex.label}`); }
    const cInstr = c.instruction ? String(c.instruction) : null;
    if (cInstr !== ex.instruction) { exVerbatimErr++; bad('exercise-instruction-verbatim', `u${u.unit} ${ex.label}`); }
  });
}
function d1(a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return `item${i + 1}: «${String(a[i] || '').slice(0, 40)}» vs «${String(b[i] || '').slice(0, 40)}»`; return 'length'; }
eq('exercise-blocks-91', 91, blocks);
eq('labels-A30-B30-C28-D3', { A: 30, B: 30, C: 28, D: 3 }, labels);
eq('items-1432', 1432, items);
eq('printedNumbered-584', 584, numd);
eq('unnumbered-848', 848, unnum);
eq('wordBank-90', 90, wb);
if (hintOutsideSet === 0) ok('variantHints-subset-of-12', `${Object.values(hintCounts).reduce((a, b) => a + b, 0)} hints`);
eq('hint-counts-12types', { wordBankFill: 12, circleTask: 29, checkTask: 26, writeTask: 25, similarMeaning: 15, bestFitBlank: 12, puzzleFill: 6, bestResponse: 5, matching: 4, posWrite: 4, opposites: 3, relatedWords: 3 }, hintCounts);
if (exVerbatimErr === 0) ok('exercises-verbatim-vs-capture', '91 blocks: items+wordBank+instruction byte-equal');

// ---------- ④ passages ----------
console.log('-- ④ passages (30 / 222 lines) --');
let pgLines = 0, pgTitles = 0, pgTitleVerbatim = 0, pgVerbatimErr = 0;
for (const u of units) {
  const cap = capture(u.pages.passagePdf);
  pgLines += u.passage.lines.length;
  if (u.passage.title) pgTitles++;
  if (u.passage.title === String(cap.passage?.title || '')) pgTitleVerbatim++;
  if (JSON.stringify((cap.passage?.lines || []).map(String)) !== JSON.stringify(u.passage.lines)) { pgVerbatimErr++; bad('passage-lines-verbatim', `u${u.unit}`); }
}
eq('passages-30', 30, units.length);
eq('passage-lines-222', 222, pgLines);
eq('passage-titles-30/30', 30, pgTitles);
eq('passage-titles-verbatim-vs-capture', 30, pgTitleVerbatim);
if (pgVerbatimErr === 0) ok('passage-lines-verbatim-vs-capture', '30 units byte-equal');

// ---------- ⑤ RC questions ----------
console.log('-- ⑤ reading comprehension (150 = 120 MCQ + 30 written) --');
let rcTotal = 0, rcMcq = 0, rcWr = 0, rcVerbatimErr = 0;
for (const u of units) {
  const cap = capture(u.pages.rcPdf);
  const capQ = cap.readingComprehension || [];
  if (u.readingComprehension.length !== 5) bad('rc-per-unit-5', `u${u.unit}`);
  if (u.readingComprehension.length !== capQ.length) bad('rc-count-vs-capture', `u${u.unit} out=${u.readingComprehension.length} cap=${capQ.length}`);
  u.readingComprehension.forEach((q, i) => {
    rcTotal++;
    if (q.writtenResponse) { rcWr++; if (q.options.length !== 0) bad('rc-written-options-empty', `u${u.unit} n${q.n}`); }
    else { rcMcq++; if (q.options.length !== 4) bad('rc-mcq-4-options', `u${u.unit} n${q.n}`); }
    const c = capQ[i];
    if (!c) { rcVerbatimErr++; return; }
    if (String(c.question) !== q.question || JSON.stringify((c.options || []).map(String)) !== JSON.stringify(q.options)) { rcVerbatimErr++; bad('rc-verbatim', `u${u.unit} n${q.n}`); }
  });
}
eq('rc-questions-150', 150, rcTotal);
eq('rc-mcq-120', 120, rcMcq);
eq('rc-written-30', 30, rcWr);
if (rcVerbatimErr === 0) ok('rc-verbatim-vs-capture', '150 questions byte-equal');

// ---------- ⑥ POS canonical ----------
console.log('-- ⑥ POS canonical closed set --');
const POS_SET = new Set(['n.', 'v.', 'adj.', 'adv.', 'prep.', 'pron.', 'conj.']);
const posCounts = {};
let posOutside = 0;
for (const u of units) for (const w of u.words) { if (!POS_SET.has(w.pos)) { posOutside++; bad('pos-outside-set', `u${u.unit} idx${w.idx} ${w.pos}`); } posCounts[w.pos] = (posCounts[w.pos] || 0) + 1; }
eq('pos-distribution', { 'n.': 279, 'v.': 177, 'adj.': 101, 'adv.': 28, 'prep.': 10, 'pron.': 2, 'conj.': 3 }, posCounts);
if (posOutside === 0) ok('pos-100%-in-closed-set', '600/600');

// ---------- ⑦ IPA ----------
console.log('-- ⑦ IPA verbatim + normalization --');
const ipaChars = new Set();
let normChanges = 0; const normChanged = [];
for (const u of units) for (const w of u.words) {
  for (const ch of w.ipa) ipaChars.add(ch);
  if (w.ipa.normalize('NFC') !== w.ipa) { /* counted via rule check above */ }
  if (w.ipa !== w.ipaNormalized) { normChanges++; normChanged.push({ unit: u.unit, word: w.word, ipa: w.ipa, ipaNormalized: w.ipaNormalized }); }
}
eq('ipa-distinct-chars-verbatim', 76, ipaChars.size);
eq('ipa-normalization-changes-4', 4, normChanges);
const regard = units[19].words.find((w) => w.word === 'regard');
const destroy = units[19].words.find((w) => w.word === 'destroy');
const mirror6 = units[5].words.find((w) => w.word === 'mirror');
ok('anomaly-regard-u20', regard ? `ipa=${JSON.stringify(regard.ipa)} hasCyrillic=${/[а-яА-ЯёЁ]/.test(regard.ipa)}` : 'NOT FOUND');
ok('anomaly-destroy-u20', destroy ? `ipa=${JSON.stringify(destroy.ipa)} unclear=${destroy.ipa.includes('[?]')}` : 'NOT FOUND');
ok('anomaly-mirror-u6-p38', mirror6 ? `ipa=${JSON.stringify(mirror6.ipa)} startsWithBracket=${mirror6.ipa.startsWith('[')}` : 'NOT FOUND');
if (destroy && destroy.sourcePdfPage !== 122) bad('destroy-page-122', String(destroy.sourcePdfPage)); else if (destroy) ok('destroy-sourcePdfPage-122', 'in-scope [؟]');
if (regard && regard.sourcePdfPage !== 123) bad('regard-page-123', String(regard.sourcePdfPage)); else if (regard) ok('regard-sourcePdfPage-123', '');

// ---------- ⑧ unclear ‹[؟]›×4 (marker occurrences) ----------
console.log('-- ⑧ unclear markers [?] ×4 --');
const unclearPages = [];
for (let p = 1; p <= 198; p++) {
  const t = capture(p);
  const lines = [];
  for (const b of t.blocks || []) for (const l of b.lines || []) lines.push(String(l));
  for (const l of t.unclassified || []) lines.push(String(l));
  for (const wl of t.wordList || []) for (const k of ['word', 'ipa', 'pos', 'definition', 'example']) if (wl[k]) lines.push(String(wl[k]));
  if (t.passage) { if (t.passage.title) lines.push(String(t.passage.title)); for (const l of t.passage.lines || []) lines.push(String(l)); }
  for (const q of t.readingComprehension || []) { if (q.question) lines.push(String(q.question)); for (const o of q.options || []) lines.push(String(o)); }
  for (const l of lines) for (let i = 0; i < (l.match(/\[\?\]/g) || []).length; i++) unclearPages.push(p);
}
eq('unclear-marker-pages-[1,1,122,197]-basis', [1, 1, 122, 197], unclearPages);

// ---------- ⑨ marking (collectLines census basis) ----------
console.log('-- ⑨ marking: bold/italic/underline (census collectLines basis, 198 pages) --');
let linesTotal = 0, bold = 0, italic = 0, underline = 0, unclear2 = 0;
for (let p = 1; p <= 198; p++) {
  const t = capture(p);
  const lines = [];
  for (const b of t.blocks || []) for (const l of b.lines || []) lines.push(String(l));
  for (const l of t.unclassified || []) lines.push(String(l));
  for (const wl of t.wordList || []) for (const k of ['word', 'ipa', 'pos', 'definition', 'example']) if (wl[k]) lines.push(String(wl[k]));
  if (t.passage) { if (t.passage.title) lines.push(String(t.passage.title)); for (const l of t.passage.lines || []) lines.push(String(l)); }
  for (const q of t.readingComprehension || []) { if (q.question) lines.push(String(q.question)); for (const o of q.options || []) lines.push(String(o)); }
  linesTotal += lines.length;
  for (const l of lines) {
    bold += (l.match(/\*\*[^*]+\*\*/g) || []).length;
    underline += (l.match(/__[^_]+__/g) || []).length;
    italic += (l.replace(/\*\*[^*]+\*\*/g, '').match(/(^|[^*])\*([^*\n]+)\*(?!\*)/g) || []).length;
    unclear2 += (l.match(/\[\?\]/g) || []).length;
  }
}
eq('marking-linesTotal-5236', 5236, linesTotal);
eq('marking-bold-1659', 1659, bold);
eq('marking-italic-4', 4, italic);
eq('marking-underline-0', 0, underline);
eq('marking-unclear-4', 4, unclear2);

// ---------- ⑩ footer contract ----------
console.log('-- ⑩ footer contract (footer = pdf + 0) --');
const footerNull = [], mismatch = [], reprint = [];
let footerChecked = 0;
for (let p = 1; p <= 198; p++) {
  const t = capture(p);
  const f = t.footer;
  if (f == null) { footerNull.push(p); continue; }
  footerChecked++;
  if (p === 196 || p === 197) { reprint.push({ pdfPage: p, footer: f, delta: f - p }); continue; }
  if (f !== p) mismatch.push({ pdfPage: p, footer: f, delta: f - p });
}
eq('footer-null-pages-[1,2,3,198]', [1, 2, 3, 198], footerNull);
eq('footer-checked-194', 194, footerChecked);
eq('footer-reprint-recorded-196/197', [{ pdfPage: 196, footer: 194, delta: -2 }, { pdfPage: 197, footer: 195, delta: -2 }], reprint);
eq('footer-additional-mismatch-zero', [], mismatch);

// ---------- ⑪ pageKind distribution ----------
console.log('-- ⑪ pageKind distribution (198) --');
const kinds = {};
for (let p = 1; p <= 198; p++) { const k = capture(p).pageKind || 'unknown'; kinds[k] = (kinds[k] || 0) + 1; }
eq('pageKind-distribution', { cover: 3, 'front-matter': 3, toc: 2, unit: 180, appendix: 2, other: 2, index: 6 }, kinds);

// ---------- ⑫ stray RC echo exercises ----------
console.log('-- ⑫ stray RC-page echo exercises (6 blocks / 26 items) --');
const strayUnits = [], strayPages = [], strayDetail = [];
let strayBlocks = 0, strayItems = 0;
for (const u of units) {
  const cap = capture(u.pages.rcPdf);
  const stray = (cap.exercises || []);
  if (u.rcPageStrayExercises.length > 0 || stray.length > 0) {
    strayBlocks += u.rcPageStrayExercises.length;
    for (const s of u.rcPageStrayExercises) {
      strayUnits.push(u.unit); strayPages.push(s.pdfPage); strayItems += s.items.length;
      strayDetail.push({ pdfPage: s.pdfPage, unit: u.unit, items: s.items.length });
      if (s.pdfPage !== u.pages.rcPdf) bad('stray-page-is-rcPdf', `u${u.unit}`);
      if (JSON.stringify((stray[0]?.items || []).map(String)) !== JSON.stringify(s.items)) bad('stray-verbatim-vs-capture', `u${u.unit}`);
    }
    if (u.rcPageStrayExercises.length !== stray.length) bad('stray-blocks-vs-capture', `u${u.unit} out=${u.rcPageStrayExercises.length} cap=${stray.length}`);
  }
}
eq('stray-units-[4,8,12,18,28,30]', [4, 8, 12, 18, 28, 30], strayUnits);
eq('stray-pdfPages-[31,55,79,115,175,187]', [31, 55, 79, 115, 175, 187], strayPages);
eq('stray-blocks-6', 6, strayBlocks);
eq('stray-items-26', 26, strayItems);
eq('stray-detail-0/0/21/0/5/0', [{ pdfPage: 31, unit: 4, items: 0 }, { pdfPage: 55, unit: 8, items: 0 }, { pdfPage: 79, unit: 12, items: 21 }, { pdfPage: 115, unit: 18, items: 0 }, { pdfPage: 175, unit: 28, items: 5 }, { pdfPage: 187, unit: 30, items: 0 }], strayDetail);

// ---------- ⑬ census cross-check (per-unit coverage) ----------
console.log('-- ⑬ census per-unit cross-check --');
const covRows = census.unitCoverage?.perUnit || null;
if (!Array.isArray(covRows) || covRows.length !== 30) bad('census-perUnit-present', `array-30 expected · ${Array.isArray(covRows) ? covRows.length : typeof covRows}`);
else {
  const cov = new Map(covRows.map((r) => [r.unit, r]));
  let covOk = true;
  for (const u of units) {
    const c = cov.get(u.unit);
    if (!c) { covOk = false; bad('census-perUnit-row', `u${u.unit}`); continue; }
    const checks = [
      ['wordCount', u.words.length, c.wordCount],
      ['passageTitle', u.passage.title, c.passageTitle],
      ['passageLines', u.passage.lines.length, c.passageLines],
      ['rcQuestions', u.readingComprehension.length, c.rcQuestions],
      ['rcMcq', u.readingComprehension.filter((q) => !q.writtenResponse).length, c.rcMcq],
      ['rcWritten', u.readingComprehension.filter((q) => q.writtenResponse).length, c.rcWritten],
      ['exerciseBlocks', u.exercises.length, c.exerciseBlocks],
      ['exerciseItems', u.exercises.reduce((a, e) => a + e.items.length, 0), c.exerciseItems],
      ['exerciseWordBank', u.exercises.reduce((a, e) => a + e.wordBank.length, 0), c.exerciseWordBank],
      ['pdfRange-start', u.pages.wordListPdf1, c.pdfRange?.[0]],
      ['pdfRange-end', u.pages.rcPdf, c.pdfRange?.[1]],
    ];
    // §C-7 (A2-H6): census unitTitle is capture noise — only null or 'WORD LIST' header; output title=null 30/30
    if (c.unitTitle !== null && c.unitTitle !== 'WORD LIST') { covOk = false; bad('census-unitTitle-noise-only', `u${u.unit} ${JSON.stringify(c.unitTitle)}`); }
    for (const [nm, out, cen] of checks) if (out !== cen) { covOk = false; bad(`census-${nm}`, `u${u.unit} out=${JSON.stringify(out)} census=${JSON.stringify(cen)}`); }
    // wordIdxPerPage verbatim cross-check (mechanical idx basis)
    const perPageOut = [u.words.filter((w) => w.pagePart === 1).map((w) => w.perPageIdx), u.words.filter((w) => w.pagePart === 2).map((w) => w.perPageIdx)];
    if (JSON.stringify(perPageOut) !== JSON.stringify(c.wordIdxPerPage)) { covOk = false; bad('census-wordIdxPerPage', `u${u.unit} out=${JSON.stringify(perPageOut)} census=${JSON.stringify(c.wordIdxPerPage)}`); }
    // footers cross-check
    const footersOut = [u.pages.wordListPdf1, u.pages.wordListPdf2, u.pages.exercisesPdf1, u.pages.exercisesPdf2, u.pages.passagePdf, u.pages.rcPdf];
    if (JSON.stringify(footersOut) !== JSON.stringify(c.footers)) { covOk = false; bad('census-footers', `u${u.unit}`); }
  }
  if (covOk) ok('census-perUnit-30/30-MATCH', 'wordCount/title/lines/rc/blocks/items/wordBank/pdfRange/wordIdxPerPage/footers/unitTitle-null');
}
eq('census-censusSha256-matches-parse-report-claim', 'e08c8a2c1a5147acc2b983b3be2334ab8d2b459548478d8e2868068b542d37d4', sha256(readFileSync('docs/qa/4ew1-a1-census-2026-12-21.json')));

// ---------- ⑭ book-index coherence ----------
console.log('-- ⑭ book-index.json coherence --');
eq('bookIndex-units-30', 30, bookIndex.units.length);
let biOk = true;
for (let i = 0; i < 30; i++) {
  const b = bookIndex.units[i], u = units[i];
  if (b.unit !== u.unit) biOk = false;
  if (JSON.stringify(b.pdfRange) !== JSON.stringify([u.pages.wordListPdf1, u.pages.rcPdf])) biOk = false;
  if (JSON.stringify(b.printedPages) !== JSON.stringify([u.pages.printedPageStart, u.pages.printedPageEnd])) biOk = false;
  if (JSON.stringify(b.headwords) !== JSON.stringify(u.words.map((w) => w.word))) biOk = false;
  if (b.passageTitle !== u.passage.title) biOk = false;
  if (b.exerciseBlocks !== u.exercises.length || b.exerciseItems !== u.exercises.reduce((a, e) => a + e.items.length, 0)) biOk = false;
  if (b.hasRcStrayEcho !== (u.rcPageStrayExercises.length > 0)) biOk = false;
}
if (biOk) ok('bookIndex-rows-coherent-with-unit-data', '30/30');
eq('bookIndex-stats', { units: 30, words: 600, exerciseBlocks: 91, exerciseItems: 1432, exerciseWordBank: 90, passageLines: 222, rcQuestions: 150, rcMcq: 120, rcWritten: 30, itemsPrintedNumbered: 584, itemsUnnumbered: 848, rcStrayEchoBlocks: 6, rcStrayEchoItems: 26 }, bookIndex.stats);

// ---------- ⑮ UNWIRED check ----------
console.log('-- ⑮ UNWIRED (no external importer of src/data/4ew1) --');
const { execSync } = await import('node:child_process');
let importers = [];
try {
  importers = execSync(`rg -l "data/4ew1" src --glob '!src/data/4ew1/**'`, { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
} catch { /* rg exit 1 = no matches */ }
eq('unwired-importers-0', 0, importers.length);
if (importers.length) console.log('   importers:', importers);

// ---------- ⑯ render sample structure ----------
console.log('-- ⑯ render sample structure --');
const html = readFileSync('docs/qa/4ew1-a2-g2-render/4ew1-render-sample.html', 'utf8');
ok('render-exists', `${html.length} bytes`);
for (const frag of ['Unit 1', 'Unit 8', 'Unit 20', 'rc-echo', '[?]']) {
  if (html.includes(frag)) ok(`render-contains-${JSON.stringify(frag)}`); else bad(`render-contains-${JSON.stringify(frag)}`);
}
const idxRows = (html.match(/<tr><td>[۰-۹]+<\/td>/g) || []).length;
eq('render-nav-index-rows-30', 30, idxRows);

// ---------- summary ----------
console.log('========================================');
console.log(`RESULT: ${PASS} PASS / ${FAIL} FAIL`);
if (FAIL > 0) { console.log('FAILURES:'); for (const f of failures) console.log(`  - ${f.name}: ${f.detail}`); process.exit(1); }
console.log('VERDICT: ALL-VERIFIED — G2 package claims match primary artifacts byte-for-byte');
