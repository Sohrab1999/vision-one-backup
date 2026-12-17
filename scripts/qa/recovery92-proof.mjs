#!/usr/bin/env bun
// Recovery 92 proof — hidden reset #52 detection + hash-to-hash full proof
// Mirrors recovery 83/85/86/87/88/89/90/91 protocol. Read-only on worktree + remote tree.
// Uses -z output to handle Unicode/quoted paths correctly.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const sh = (c) => execSync(c, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });

const remote = 'backup/main';
const remoteTip = sh(`git rev-parse ${remote}`).trim();
const localHead = sh('git rev-parse HEAD').trim();
const anchor = '193269b';
const remoteOnly = parseInt(sh(`git rev-list --count ${anchor}..${remote}`).trim(), 10);
const localOnly = parseInt(sh(`git rev-list --count ${remote}..HEAD`).trim(), 10);

// All non-ignored worktree files (tracked in HEAD + untracked), null-separated
const wtFiles = sh('git ls-files -coz --exclude-standard').split('\0').filter(Boolean);

// Remote tree blob map (null-separated)
const lsTree = sh(`git ls-tree -rz ${remote}`);
const remoteBlobs = new Map();
for (const entry of lsTree.split('\0')) {
  if (!entry) continue;
  const tabIdx = entry.indexOf('\t');
  const meta = entry.slice(0, tabIdx);
  const path = entry.slice(tabIdx + 1);
  const mode = meta.split(' ')[0];
  const sha = meta.split(' ')[2];
  remoteBlobs.set(path, { sha, mode });
}

function blobHash(path) {
  const buf = readFileSync(path);
  const h = createHash('sha1');
  h.update(`blob ${buf.length}\0`);
  h.update(buf);
  return h.digest('hex');
}

let SAME = 0, DIFF = 0, NOTINREMOTE = 0, READERR = 0;
const diffs = [], notInRemote = [], readErrs = [];

for (const f of wtFiles) {
  if (!remoteBlobs.has(f)) {
    NOTINREMOTE++;
    notInRemote.push(f);
    continue;
  }
  let wtHash;
  try { wtHash = blobHash(f); }
  catch (e) { READERR++; readErrs.push({ path: f, error: String(e).slice(0, 100) }); continue; }
  const r = remoteBlobs.get(f);
  if (wtHash === r.sha) { SAME++; }
  else {
    DIFF++;
    diffs.push({ path: f, wt: wtHash.slice(0, 8), remote: r.sha.slice(0, 8), mode: r.mode });
  }
}

// files in remote tree but missing from worktree (excluding ignored — approximate check)
let MISSING = 0;
const missing = [];
for (const p of remoteBlobs.keys()) {
  try { readFileSync(p); } catch {
    MISSING++;
    missing.push(p);
  }
}

const dbStat = (() => {
  try {
    const buf = readFileSync('db/custom.db');
    return { wtSha256_8: createHash('sha256').update(buf).digest('hex').slice(0, 8), bytes: buf.length, remoteBlob8: (remoteBlobs.get('db/custom.db')?.sha || 'ABSENT').slice(0, 8) };
  } catch (e) { return { error: String(e) }; }
})();

const insurance = (() => {
  try {
    const buf = readFileSync('db/backups/pre-recovery92-db-2026-12-17.db');
    return { sha256_8: createHash('sha256').update(buf).digest('hex').slice(0, 8), bytes: buf.length };
  } catch (e) { return { error: String(e) }; }
})();

const proof = {
  protocol: 'recovery-92 (hidden reset #53)',
  date: new Date().toISOString().slice(0, 10),
  localHeadBefore: localHead,
  remoteTip: remoteTip,
  anchor,
  ancestorCheck: { remoteOnlyCommits: remoteOnly, localOnlyCommits: localOnly, verdict: localOnly === 0 ? 'ANCESTOR-YES' : 'ANCESTOR-NO' },
  stashEmpty: sh('git stash list').trim() === '',
  hookLiveSha256: createHash('sha256').update(readFileSync('.git/hooks/post-commit')).digest('hex'),
  hookTrackedSha256: createHash('sha256').update(execSync('git show backup/main:scripts/git-hooks/post-commit', { maxBuffer: 1024 * 1024 * 1024 })).digest('hex'),
  hashToHash: { worktreeFiles: wtFiles.length, SAME, DIFF, READERR, NOTINREMOTE, missingFromWorktree: MISSING },
  diffs, notInRemote, missing, readErrs,
  db: dbStat,
  insuranceDbCopy: insurance,
};

console.log(JSON.stringify({
  localHeadBefore: localHead.slice(0, 8),
  remoteTip: remoteTip.slice(0, 8),
  ancestorCheck: proof.ancestorCheck,
  hashToHash: proof.hashToHash,
  diffs, notInRemote, missing, readErrs, db: dbStat, insurance,
}, null, 1));

writeFileSync('docs/qa/recovery92-proof-2026-12-17.json', JSON.stringify(proof, null, 2));
console.log('PROOF-WRITTEN: docs/qa/recovery92-proof-2026-12-17.json');
