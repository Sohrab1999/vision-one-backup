#!/usr/bin/env bun
// A3-4ew1 — کلید مشتق صفر-AI (الگوی rw1-a3-derived-key — کلید چاپی در PDF موجود نیست).
// Trigger: owner command trace 1a29f5e305e49251 — G2 vote delegated («رأی شما G2 … بهترین تصمیم رو
// انتخاب کن و ادامه بده») ⇒ G2 CLOSED (docs/qa/4ew1-g2-decision-2026-12-22.md) ⇒ A3 authorized.
// Architecture (fail-closed):
//   ① decisive taxonomy — task families by normalized printed instruction (per G2 vote ⑤: hints were
//      non-authoritative; the decisive taxonomy is the printed instruction itself)
//   ② mechanical slot parsing — unified option scanner (multi-option lines / ☐ boxes / tabs / slashes),
//      pair groups (single- or multi-line), crossword DOWN/ACROSS clues, matchPos halves,
//      pair-header write groups, numbered write sentences, two cloze variants
//   ③ mechanical pre-selection — token-Jaccard rank of options vs unit definitions (provenance aid)
//   ④ executor-derived answers — scripts/qa/4ew1-a3-derived-answers.mjs (DERIVED + RC_DERIVED)
//   ⑤ mechanical validation — letters ∈ parsed options; words ∈ unit words / word bank (inflected
//      forms accepted for write families when the printed letter-pattern demands, recorded honestly);
//      pairs ⊂ group; matchPos = unique head×tail perfect matching; cloze answers == bank exactly-once;
//      MCQ letter ∈ options, lineRefs within passage — any violation ⇒ throw (fail-closed)
//   ⑥ outputs: docs/qa/4ew1-a3-derived-key-2026-12-22.json
// Zero AI/VLM service calls. UNWIRED (no src/data writes — arbitration package in docs/qa only).
import { readFileSync, writeFileSync } from 'node:fs';
import { DERIVED, RC_DERIVED } from './qa/4ew1-a3-derived-answers.mjs';

// ---------- load ----------
const units = [];
for (let i = 1; i <= 30; i++) {
  units.push(JSON.parse(readFileSync(`src/data/4ew1/units/4ew1-u${String(i).padStart(2, '0')}.json`, 'utf8')));
}

// ---------- ① decisive taxonomy ----------
const fam = (instr) => {
  const n = (instr || '').replace(/\s+/g, ' ').replace(/✔/g, '✓').replace(/\*\*bold word\*\*/g, 'bold word').trim();
  if (n === 'Circle the right definition for the given word.') return 'circleDefinition';
  if (n === 'Circle the word that fits the definition.') return 'circleWordForDef';
  if (n === 'Circle the definition that fits the word.') return 'circleDefinition';
  if (n === 'Circle the word that best fits the given definition.') return 'circleWordForDef';
  if (n === 'Circle the right word for the given definition.') return 'circleWordForDef';
  if (n === 'Circle the word that is opposite in meaning to the given word.') return 'circleOpposite';
  if (n === 'Check ( ✓ ) the one that best fits the blank.' || n === 'Check (✓) the one that best fits the blank.') return 'checkBestFit';
  if (n === 'Write the word that best fits each sentence.') return 'writeBestFit';
  if (n === 'Check ( ✓ ) the sentence that makes the most sense according to the bold word.' || n === 'Check (✓) the sentence that makes the most sense according to the bold word.') return 'checkBoldSense';
  if (n === 'Write a word that is similar in meaning to the underlined word(s).' || n === 'Write a word that is similar in meaning to the underlined part.') return 'writeSimilar';
  if (n === 'Check ( ✓ ) the better response to each question.' || n === 'Check (✓ ) the better response to each question.') return 'checkBetterResponse';
  if (n === 'Circle the answer that best fits the question.') return 'circleAnswerFits';
  if (n === 'Write the word from the word bank that best fits each sentence.') return 'wordBankFill';
  if (n === 'Circle the one that is similar in meaning to the given word.') return 'circleSimilar';
  if (n === 'Complete the puzzle with the word that is similar in meaning to the bolded part.') return 'crossword';
  if (n === 'Circle the two words in each group that are most closely related.') return 'circleRelated';
  if (n === 'Circle the two words in each group that are opposites.') return 'circleOpposites';
  if (n === 'Match to complete the words. Then write the part of speech.') return 'matchPos';
  if (n === 'Fill each blank with another form of a word from the same sentence.') return 'wordFormFill';
  if (n === 'Write the phrase that best fits each sentence.') return 'writePhrase';
  throw new Error(`UNMAPPED instruction: «${n}»`);
};
const FOUR_OPT = new Set(['circleDefinition', 'circleWordForDef', 'circleOpposite', 'circleSimilar', 'circleAnswerFits']);

// ---------- ② unified parsing ----------
const normWord = (s) => String(s || '').toLowerCase().replace(/\*\*/g, '').replace(/[^a-z']/g, '');
const unitWords = (u) => new Set(u.words.map((w) => normWord(w.word)));

// split a line into [stem, options[]] — boundaries: start / tab / slash / ☐ box / any whitespace
// (single-space-separated option lines like «1. a. laboratory b. experiment c. shout d. smell» are
// attested in u2-A/u24-C — the strict abcd-order assertion below makes false splits fail-closed)
function splitOptions(line) {
  const re = /(?:^|\t|\/|☐\s*|\s)([a-d])\.\s*/g;
  const marks = [...line.matchAll(re)];
  if (marks.length === 0) return { stem: line.trim(), opts: [] };
  const opts = [];
  for (let i = 0; i < marks.length; i++) {
    const text = line.slice(marks[i].index + marks[i][0].length, i + 1 < marks.length ? marks[i + 1].index : line.length);
    opts.push({ letter: marks[i][1], text: text.replace(/\s+/g, ' ').trim() });
  }
  let stem = line.slice(0, marks[0].index).replace(/\s+/g, ' ').trim().replace(/\/\s*$/, '').replace(/☐\s*$/, '').trim();
  return { stem, opts };
}

function stripNum(s) {
  const m = s.match(/^(\d+)\.\s*(.*)$/);
  return m ? { n: parseInt(m[1], 10), rest: m[2].trim() } : null;
}

// option-choice questions (stateful across lines)
function parseOptionItems(items, perQ) {
  const questions = [];
  let cur = null;
  for (const raw of items) {
    const { stem, opts } = splitOptions(raw);
    const num = stripNum(stem);
    if (num) { if (cur) questions.push(cur); cur = { n: num.n, stem: num.rest, options: [], letters: [] }; }
    else if (!cur) { if (stem) throw new Error(`stem before first question: ${raw.slice(0, 50)}`); continue; }
    else if (stem && opts.length === 0) cur.stem += ' ' + stem;
    for (const o of opts) { cur.options.push(o.text); cur.letters.push(o.letter); }
  }
  if (cur) questions.push(cur);
  for (const q of questions) {
    if (q.options.length !== perQ) throw new Error(`question ${q.n} «${q.stem.slice(0, 40)}»: ${q.options.length} options ≠ ${perQ}`);
    const want = 'abcdefgh'.slice(0, perQ).split('');
    if (q.letters.join('') !== want.join('')) throw new Error(`question ${q.n}: letters ${q.letters.join(',')} ≠ ${want.join(',')}`);
  }
  return questions;
}

// pair groups (single- or multi-line) — 4 letters per group
function parsePairItems(items) {
  const groups = [];
  let cur = null;
  for (const raw of items) {
    const { stem, opts } = splitOptions(raw);
    const num = stripNum(stem);
    if (num) { if (cur) groups.push(cur); cur = { n: num.n, words: {} }; }
    else if (!cur) throw new Error(`pair letters before first group: ${raw.slice(0, 50)}`);
    for (const o of opts) {
      if (cur.words[o.letter]) throw new Error(`pair group ${cur.n}: duplicate letter ${o.letter}`);
      cur.words[o.letter] = o.text;
    }
  }
  if (cur) groups.push(cur);
  for (const g of groups) {
    if (Object.keys(g.words).length !== 4) throw new Error(`pair group ${g.n}: ${Object.keys(g.words).length} letters ≠ 4`);
    if (Object.keys(g.words).join('') !== 'abcd') throw new Error(`pair group ${g.n}: letters ≠ abcd`);
  }
  return groups;
}

// crossword: DOWN / ACROSS sections with numbered clues — keyed «d1»/«a3»
function parseCrossword(items) {
  const clues = [];
  let sec = null;
  for (const raw of items) {
    const t = raw.trim();
    if (t === 'DOWN' || t === 'ACROSS') { sec = t === 'DOWN' ? 'd' : 'a'; continue; }
    const m = t.match(/^(\d+)\.\s*(.*)$/);
    if (m && sec) clues.push({ key: `${sec}${m[1]}`, section: sec, n: parseInt(m[1], 10), clue: m[2].trim() });
  }
  return clues;
}

// matchPos: '1. spr • • tent → ______' — head+tail of (generally) different words; unique perfect matching
function parseMatchItems(items) {
  const out = [];
  for (const raw of items) {
    const m = raw.match(/^(\d+)\.\s*(.+?)\s*[•·]\s*[•·]\s*(.+?)\s*→/);
    if (!m) throw new Error(`match line unparsed: ${raw.slice(0, 50)}`);
    out.push({ n: parseInt(m[1], 10), head: m[2].trim(), tail: m[3].trim() });
  }
  return out;
}

// pair-header write groups: '1. ever / describe' + 2 unnumbered sentences
function parsePairWriteItems(items) {
  const groups = [];
  let cur = null;
  for (const raw of items) {
    const m = raw.match(/^(\d+)\.\s*([A-Za-z]+)\s*\/\s*([A-Za-z]+)\s*$/);
    if (m) { if (cur) groups.push(cur); cur = { n: parseInt(m[1], 10), pair: [m[2], m[3]], sentences: [] }; continue; }
    if (!cur) throw new Error(`sentence before pair header: ${raw.slice(0, 40)}`);
    cur.sentences.push(raw.trim());
  }
  if (cur) groups.push(cur);
  for (const g of groups) {
    if (g.sentences.length < 1 || g.sentences.length > 2) throw new Error(`pair group ${g.n}: ${g.sentences.length} sentences ∉ 1..2`);
    // a single-sentence group carries both blanks in one line (u27-C g1)
    if (g.sentences.length === 1 && (g.sentences[0].match(/_{3,}/g) || []).length < 2)
      throw new Error(`pair group ${g.n}: 1 sentence but <2 blank runs`);
  }
  return groups;
}

// numbered write sentences (unnumbered continuation lines = printed letter-pattern hints — appended)
function parseWriteItems(items) {
  const out = [];
  for (const raw of items) {
    const m = raw.match(/^(\d+)\.\s*(.*)$/);
    if (m) out.push({ n: parseInt(m[1], 10), stem: m[2].trim() });
    else if (out.length > 0) out[out.length - 1].stem += ' ' + raw.trim();
    else throw new Error(`write continuation before first item: ${raw.slice(0, 40)}`);
  }
  return out;
}

// cloze markers: bold «**1.**» and plain «1. ______» embedded mid-sentence
function parseClozeMarkers(items) {
  const keys = [];
  for (const raw of items) {
    for (const m of raw.matchAll(/\*\*(\d+)\.\*\*/g)) keys.push(parseInt(m[1], 10));
  }
  if (keys.length > 0) return keys;
  for (const raw of items) {
    const inner = raw.replace(/^(\d+)\.\s*/, ''); // a leading item number is not a blank marker
    for (const m of inner.matchAll(/(?:^|\s)(\d+)\.\s*_{3,}/g)) keys.push(parseInt(m[1], 10));
  }
  return keys;
}

// ---------- ③ mechanical pre-selection (provenance aid) ----------
const tokenize = (s) => (s || '').toLowerCase().replace(/\*\*/g, '').replace(/[^a-z\s']/g, ' ').split(/\s+/).filter((t) => t.length > 2);
const jac = (a, b) => { const A = new Set(a), B = new Set(b); let inter = 0; for (const t of A) if (B.has(t)) inter++; return inter / Math.max(1, A.size + B.size - inter); };
const defRank = (unit, text) => {
  const scored = unit.words.map((w) => ({ word: w.word, score: jac(tokenize(text), tokenize(w.definition)) }));
  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, 2);
};

// ---------- ④⑤ merge executor answers + validate ----------
const blocks = [], rcOut = [];
let totalQuestions = 0;
for (const u of units) {
  const U = String(u.unit).padStart(2, '0');
  const D = DERIVED['u' + U];
  if (!D) throw new Error(`missing DERIVED for u${U}`);

  for (const ex of u.exercises) {
    const family = fam(ex.instruction);
    const key = `${u.unit}-${ex.label}`;
    const A = D[key];
    if (!A) throw new Error(`missing derived answers for u${U} ${key} (family ${family})`);
    const rec = { unit: u.unit, label: ex.label, family, instruction: ex.instruction, sourcePdfPage: ex.sourcePdfPage, items: ex.itemsCount };
    const LINES = ex.items.flatMap((it) => String(it).split('\n')).map((s) => s.trim()).filter(Boolean);
    let blockKeyed = 0;

    if (FOUR_OPT.has(family) || family === 'checkBestFit' || family === 'checkBoldSense' || family === 'checkBetterResponse') {
      const qs = parseOptionItems(LINES, FOUR_OPT.has(family) ? 4 : 2);
      totalQuestions += qs.length;
      rec.questions = qs.map((q) => {
        const a = A[String(q.n)];
        if (!a) throw new Error(`u${U} ${key} q${q.n}: no answer`);
        if (!q.letters.includes(a.key)) throw new Error(`u${U} ${key} q${q.n}: letter ${a.key} ∉ [${q.letters.join(',')}]`);
        blockKeyed++;
        const optText = q.options[q.letters.indexOf(a.key)];
        const isDefCircle = family === 'circleDefinition' || family === 'circleWordForDef';
        const probe = isDefCircle ? defRank(u, family === 'circleDefinition' ? optText : q.stem) : undefined;
        return { n: q.n, stem: q.stem, options: q.options.map((o, i) => ({ letter: q.letters[i], text: o })), key: a.key, keyText: optText, basis: a.basis, confidence: a.confidence, defRankTop1: probe ? probe[0] : undefined };
      });
    } else if (family === 'circleRelated' || family === 'circleOpposites') {
      const gs = parsePairItems(LINES);
      rec.questions = gs.map((g) => {
        const a = A[String(g.n)];
        if (!a) throw new Error(`u${U} ${key} g${g.n}: no answer`);
        const pair = String(a.key).split('+').map((s) => s.trim());
        if (pair.length !== 2) throw new Error(`u${U} ${key} g${g.n}: pair must be 2 letters`);
        for (const L of pair) if (!g.words[L]) throw new Error(`u${U} ${key} g${g.n}: letter ${L} ∉ group`);
        blockKeyed++;
        return { n: g.n, group: Object.entries(g.words).map(([l, w]) => ({ letter: l, word: w })), key: pair.sort().join('+'), keyWords: pair.map((L) => g.words[L]), basis: a.basis, confidence: a.confidence };
      });
    } else if (family === 'crossword') {
      const clues = parseCrossword(LINES);
      rec.questions = clues.map((c) => {
        const a = A[c.key];
        if (!a) throw new Error(`u${U} ${key} clue ${c.key}: no answer`);
        const k = normWord(a.key);
        if (!unitWords(u).has(k) && ![...unitWords(u)].some((w) => w.startsWith(k.slice(0, -1)) && k.length > w.length)) {
          // allow inflected crossword answers (e.g. observed/divided) when base word exists
          const base = [...unitWords(u)].find((w) => k.startsWith(w));
          if (!base) throw new Error(`u${U} ${key} clue ${c.key}: answer «${a.key}» ∉ unit words (or inflection of one)`);
        }
        blockKeyed++;
        return { n: c.n, section: c.section, key: c.key, clue: c.clue, keyWord: a.key, basis: a.basis, confidence: a.confidence };
      });
    } else if (family === 'matchPos') {
      const ms = parseMatchItems(LINES);
      const UW = unitWords(u);
      // bipartite matching: heads×tails across ALL lines; edge = assembly ∈ unit words; must be unique perfect
      const edges = [];
      for (const m of ms) {
        for (const m2 of ms) {
          const w = normWord(m.head) + normWord(m2.tail);
          if (UW.has(w)) edges.push({ head: m.head, tail: m2.tail, word: u.words.find((x) => normWord(x.word) === w) });
        }
      }
      const headCount = new Map(), tailCount = new Map();
      for (const e of edges) { headCount.set(e.head, (headCount.get(e.head) || 0) + 1); tailCount.set(e.tail, (tailCount.get(e.tail) || 0) + 1); }
      for (const m of ms) if (headCount.get(m.head) !== 1) throw new Error(`u${U} ${key}: head «${m.head}» has ${headCount.get(m.head)} valid assemblies ≠ 1`);
      for (const m of ms) if (tailCount.get(m.tail) !== 1) throw new Error(`u${U} ${key}: tail «${m.tail}» has ${tailCount.get(m.tail)} valid assemblies ≠ 1`);
      if (edges.length !== ms.length) throw new Error(`u${U} ${key}: matching edges ${edges.length} ≠ lines ${ms.length}`);
      const wordOfHead = new Map(edges.map((e) => [e.head, e.word]));
      const wordOfTail = new Map(edges.map((e) => [e.tail, e.word]));
      rec.questions = ms.map((m) => {
        const a = A[String(m.n)];
        if (!a) throw new Error(`u${U} ${key} m${m.n}: no answer`);
        const hw = wordOfHead.get(m.head), tw = wordOfTail.get(m.tail);
        if (normWord(a.key) !== normWord(hw.word)) throw new Error(`u${U} ${key} m${m.n}: answer «${a.key}» ≠ mechanical head-word «${hw.word}»`);
        if (a.pos !== hw.pos) throw new Error(`u${U} ${key} m${m.n}: pos ${a.pos} ≠ data pos ${hw.pos}`);
        blockKeyed++;
        return { n: m.n, halves: [m.head, m.tail], key: a.key, pos: a.pos, tailWord: tw.word, tailPos: tw.pos, basis: 'mechanical-matching (head×tail assembly ∈ unit words — unique perfect matching)', confidence: 'high' };
      });
    } else if (family === 'wordBankFill' || family === 'writeBestFit' || family === 'writeSimilar' || family === 'wordFormFill' || family === 'writePhrase') {
      const isPairHeader = /^\d+\.\s*[A-Za-z]+\s*\/\s*[A-Za-z]+\s*$/.test(LINES[0] || '');
      const clozeMarkers = !(family === 'wordBankFill' && LINES.every((it) => /^\d+\.\s/.test(it))) ? parseClozeMarkers(LINES) : [];
      if (family === 'wordBankFill' && clozeMarkers.length > 0) {
        if (clozeMarkers.length !== ex.wordBank.length) throw new Error(`u${U} ${key}: cloze markers ${clozeMarkers.length} ≠ word bank ${ex.wordBank.length}`);
        rec.questions = clozeMarkers.map((n) => {
          const a = A[String(n)];
          if (!a) throw new Error(`u${U} ${key} cloze ${n}: no answer`);
          if (!ex.wordBank.map(normWord).includes(normWord(a.key))) throw new Error(`u${U} ${key} cloze ${n}: answer «${a.key}» ∉ word bank`);
          return { n, key: a.key, basis: a.basis, confidence: a.confidence };
        });
        const used = rec.questions.map((q) => normWord(q.key)).sort().join('|');
        const bankSorted = ex.wordBank.map(normWord).sort().join('|');
        if (used !== bankSorted) throw new Error(`u${U} ${key}: cloze answers ≠ word bank exactly-once`);
        blockKeyed += clozeMarkers.length;
      } else if (isPairHeader) {
        const gs = parsePairWriteItems(ex.items);
        rec.questions = gs.map((g) => {
          const a = A[String(g.n)];
          if (!a || !Array.isArray(a.keys)) throw new Error(`u${U} ${key} g${g.n}: no pair answers`);
          if (a.keys.length !== 2) throw new Error(`u${U} ${key} g${g.n}: pair answers ≠ 2`);
          const pairSet = g.pair.map(normWord).sort().join('|');
          const ansSet = a.keys.map(normWord).sort().join('|');
          if (pairSet !== ansSet) throw new Error(`u${U} ${key} g${g.n}: answers [${a.keys}] ≠ pair [${g.pair}]`);
          // NOTE: header words are authoritative (may be inflected, e.g. «rested» u10-B-g3 / «dropped» u26-C-g3)
          blockKeyed += 2;
          return { n: g.n, pair: g.pair, sentences: g.sentences, keys: a.keys, basis: a.basis, confidence: a.confidence };
        });
      } else {
        const ws = parseWriteItems(LINES);
        rec.questions = ws.map((w) => {
          const a = A[String(w.n)];
          if (!a) throw new Error(`u${U} ${key} w${w.n}: no answer`);
          if (family === 'wordBankFill' || family === 'writePhrase') {
            const allowed = ex.wordBank.map(normWord);
            if (!allowed.includes(normWord(a.key))) throw new Error(`u${U} ${key} w${w.n}: answer «${a.key}» ∉ word bank`);
          } else if (family === 'wordFormFill') {
            // another form of a word FROM THE SAME SENTENCE: shared prefix ≥5 with some content word
            const words = tokenize(w.stem).map((t) => t.replace(/['’]s$/, ''));
            const k = normWord(a.key);
            const ok = words.some((s) => s.length >= 4 && (k.startsWith(s.slice(0, 5)) || s.startsWith(k.slice(0, 5))));
            if (!ok) throw new Error(`u${U} ${key} w${w.n}: form «${a.key}» shares no ≥5 prefix with a sentence word`);
          } else {
            // writeBestFit / writeSimilar: unit word, or inflected form whose base is a unit word
            const k = normWord(a.key);
            if (!unitWords(u).has(k)) {
              const base = [...unitWords(u)].find((b) => k.startsWith(b));
              if (!base) throw new Error(`u${U} ${key} w${w.n}: answer «${a.key}» ∉ unit words (or inflection of one)`);
            }
          }
          blockKeyed++;
          return { n: w.n, stem: w.stem, key: a.key, basis: a.basis, confidence: a.confidence };
        });
      }
    } else throw new Error(`unhandled family ${family}`);
    rec.keyedCount = blockKeyed;
    blocks.push(rec);
  }

  // RC MCQs (4 per unit; written q5 stays keyless)
  const R = RC_DERIVED['u' + U];
  if (!R) throw new Error(`missing RC_DERIVED for u${U}`);
  const passage = u.passage.lines;
  u.readingComprehension.filter((q) => !q.writtenResponse).forEach((q) => {
    const a = R[String(q.n)];
    if (!a) throw new Error(`u${U} RC q${q.n}: no answer`);
    if (!['a', 'b', 'c', 'd'].includes(a.key)) throw new Error(`u${U} RC q${q.n}: invalid letter`);
    const idx = q.options.findIndex((o) => o.toLowerCase().startsWith(a.key));
    if (idx < 0) throw new Error(`u${U} RC q${q.n}: letter ${a.key} not found among options`);
    for (const L of a.lines) if (!(L >= 1 && L <= passage.length)) throw new Error(`u${U} RC q${q.n}: line ${L} ∉ 1..${passage.length}`);
    rcOut.push({ unit: u.unit, n: q.n, question: q.question, options: q.options, key: a.key, keyText: q.options[idx], lines: a.lines, quote: a.quote, basis: a.basis || 'passage-lines', confidence: a.confidence });
    totalQuestions++;
  });
}

// ---------- coverage checks ----------
if (blocks.length !== 91) throw new Error(`blocks ${blocks.length} ≠ 91`);
const rawItemTotal = units.reduce((s, u) => s + u.exercises.reduce((t, e) => t + e.items.length, 0), 0);
if (rawItemTotal !== 1432) throw new Error(`raw items ${rawItemTotal} ≠ 1432 (G2-locked census)`);
// raw items decompose into question slots + structural headers + multi-line continuations
// (option lines / pattern-hint lines / sentence lines); every SLOT is keyed below.
let crosswordHeaders = 0, pairHeaders = 0;
for (const b of blocks) if (b.family === 'crossword') crosswordHeaders += 2; // DOWN + ACROSS
for (const b of blocks) if (b.questions?.[0]?.pair && (b.family === 'writeBestFit' || b.family === 'writePhrase')) pairHeaders += b.questions.length;
if (crosswordHeaders !== 12) throw new Error(`crossword headers ${crosswordHeaders} ≠ 12 (6 blocks)`);
if (pairHeaders !== 42) throw new Error(`pair headers ${pairHeaders} ≠ 42`);
const exerciseQuestions = blocks.reduce((s, b) => s + (b.questions?.length || 0), 0);
// keyed blanks: option/pair/write/crossword/matchPos = 1 per question; pairWrite = 2 per group; cloze = N
let keyedBlanks = 0;
for (const b of blocks) {
  for (const q of b.questions) {
    if (Array.isArray(q.keys)) keyedBlanks += q.keys.length;
    else if (typeof q.n === 'number' && (b.family === 'wordBankFill') && q.stem === undefined && q.key && !q.clue) {
      // cloze marker questions (no stem, no clue) — 1 key each (already counted below as 1)
      keyedBlanks += 1;
    } else keyedBlanks += 1;
  }
}
const totalKeyedCount = keyedBlanks + rcOut.length;

const famCounts = {};
for (const b of blocks) { famCounts[b.family] = famCounts[b.family] || { blocks: 0, questions: 0 }; famCounts[b.family].blocks++; famCounts[b.family].questions += b.questions.length; }

const conf = { high: 0, medium: 0 };
for (const b of blocks) for (const q of b.questions) conf[q.confidence]++;
for (const q of rcOut) conf[q.confidence]++;
if (conf.low) throw new Error('confidence low exists — forbidden by rw1 pattern');

const out = {
  doc: 'بستهٔ داوری A3-4ew1 — کلید مشتق صفر-AI (الگوی rw1-a3-derived-key — کلید چاپی در PDF موجود نیست) — UNWIRED — تا رأی مالک هیچ seed نمره‌دهی',
  date: '2026-12-22',
  trigger: 'owner command trace 1a29f5e305e49251 — G2 vote delegated → G2 CLOSED (docs/qa/4ew1-g2-decision-2026-12-22.md) → A3 authorized',
  honestLabel: 'هر کلید «مشتق مجری — در انتظار داوری مالک» است — داوری مالک = مبدأ حقیقت نهایی؛ تا آن زمان هیچ مصداق نمره‌دهی قطعی نیست',
  contracts: {
    decisiveTaxonomy: famCounts,
    keyForms: 'optionChoice(letter) · pair(a+c) · word(∈ 20 واژهٔ یونیت یا بانک‌واژه یا صرف مشتق اعلان‌شده) · matchPos(word+pos مکانیکی head×tail) · crossword(بخش‌دار d/a) · cloze(بانک exactly-once) · rcMcq(letter+lineRefs+quote)',
    confidence: 'high = تصریح def/example/passage یا مکانیکی محض · medium = استنتاج معنایی ملایم · low = ممنوع (assert)',
    openItems: '۳۰ پرسش باز RC (n=5 هر یونیت) عمداً بدون کلید — خودسنجی — هرگز نمرهٔ قطعی (عین rw1)',
    zeroAiCalls: true,
    unwired: true,
  },
  stats: { blocks: blocks.length, rawExerciseItems: rawItemTotal, crosswordHeaders, pairWriteHeaders: pairHeaders, exerciseQuestions, keyedExerciseBlanks: keyedBlanks, rcMcq: rcOut.length, rcWrittenOpen: 30, totalKeyed: totalKeyedCount, confidence: conf },
  blocks, rc: rcOut,
};
writeFileSync('docs/qa/4ew1-a3-derived-key-2026-12-22.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify({ stats: out.stats, confidence: conf, famCounts }, null, 1));
console.log('A3-DERIVED-KEY-WRITTEN: docs/qa/4ew1-a3-derived-key-2026-12-22.json');
