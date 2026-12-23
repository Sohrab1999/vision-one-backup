#!/usr/bin/env bun
// Recovery 97 proof — hidden reset #57 recovery (17th return to anchor O6 193269b).
// Mirrors recovery 83..96 protocol exactly. Two phases:
//   phase1 = BEFORE `git reset --hard backup/main` (captures divergence honestly)
//   phase2 = AFTER  reset (captures zero-loss verification: HEAD==remote, db==remote)
// Read-only on worktree + remote tree. Uses -z output for Unicode/quoted paths.
// Trigger: owner command trace 1a2a209a1f4b4c31 («گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها
// [الزام حیاتی — ۱۰بندی]» = A4 FA-NEW-4ew1 waves W1→W2→W3 start) — pre-step per recovery 83..96 protocol.
// Discovery: sandbox .git metadata rewound AGAIN to O6 anchor 193269b (reflog empty after Nov 8)
// while remote backup/main = 4b5b3db (ثبت-اثبات SNAPSHOT header #212 on top of 295cefa = A3 contract-vote
// step, gate CLOSED) — 382 remote-only / 0 local-only commits ⇒ ANCESTOR-YES ⇒ fast-forward safe.
// THIS TIME db did NOT survive: worktree db/custom.db rolled back to old 068c2b6c/1,253,376B
// (same state as pre-recovery93) — flagged independently by the R15 nightly backup (cron, trace
// 1a25240db8a8c489-cron-agent-loop-202612230800: BACKUP-OK c245e5ee/1,216,512B/18 tables ≠ baseline
// 1e5b8b6e/6,303,744B/19 tables). Remote blob 078ec6ec (6,303,744B) restores after reset --hard.
// Insurance copies taken BEFORE phase 1:
//   - db/backups/pre-recovery97-db-2026-12-23.db (068c2b6c / 1,253,376B)
//   - db/backups/custom-2026-12-23-000013.db     (c245e5ee / 1,216,512B — R15 cron backup)
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync } from 'node:fs';

const phase = process.argv[2] === '2' ? '2' : '1';
const sh = (c) => execSync(c, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });

const remote = 'backup/main';
const remoteTip = sh(`git rev-parse ${remote}`).trim();
const localHead = sh('git rev-parse HEAD').trim();
const anchor = '193269b';
const remoteOnly = parseInt(sh(`git rev-list --count ${anchor}..${remote}`).trim(), 10);
const localOnly = parseInt(sh(`git rev-list --count ${remote}..HEAD`).trim(), 10);

const wtFiles = sh('git ls-files -coz --exclude-standard').split('\0').filter(Boolean);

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
    let mtime = null, bytes = null;
    try { const st = statSync(f); mtime = st.mtime.toISOString(); bytes = st.size; } catch {}
    diffs.push({ path: f, wt: wtHash.slice(0, 8), remote: r.sha.slice(0, 8), mode: r.mode, bytes, mtime });
  }
}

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
    const wtSha256 = createHash('sha256').update(buf).digest('hex');
    const rBlob = remoteBlobs.get('db/custom.db')?.sha || 'ABSENT';
    return {
      wtSha256_8: wtSha256.slice(0, 8), bytes: buf.length,
      remoteBlob8: rBlob.slice(0, 8),
      equalRemote: blobHash('db/custom.db') === rBlob,
    };
  } catch (e) { return { error: String(e) }; }
})();

const insurance = (() => {
  const out = [];
  for (const f of ['db/backups/pre-recovery97-db-2026-12-23.db', 'db/backups/custom-2026-12-23-000013.db']) {
    try {
      const buf = readFileSync(f);
      out.push({ file: f, sha256_8: createHash('sha256').update(buf).digest('hex').slice(0, 8), bytes: buf.length });
    } catch (e) { out.push({ file: f, error: String(e).slice(0, 80) }); }
  }
  return out;
})();

const headEqualsRemote = localHead === remoteTip;

const proof = {
  protocol: `recovery-97 (hidden reset #57, 17th return to O6 anchor) — phase ${phase}`,
  date: new Date().toISOString().slice(0, 10),
  trigger: 'owner command trace 1a2a209a1f4b4c31 (A4 FA-NEW-4ew1 waves W1→W2→W3 start + roadmap update + 10-item persistence mandate) — pre-step per recovery 83..96 protocol',
  localHeadBefore: localHead,
  remoteTip: remoteTip,
  anchor,
  ancestorCheck: { remoteOnlyCommits: remoteOnly, localOnlyCommits: localOnly, verdict: localOnly === 0 ? 'ANCESTOR-YES' : 'ANCESTOR-NO' },
  headEqualsRemote,
  stashEmpty: sh('git stash list').trim() === '',
  hookLiveSha256_8: createHash('sha256').update(readFileSync('.git/hooks/post-commit')).digest('hex').slice(0, 8),
  hookTrackedSha256_8: createHash('sha256').update(execSync('git show backup/main:scripts/git-hooks/post-commit', { maxBuffer: 1024 * 1024 * 1024 })).digest('hex').slice(0, 8),
  hashToHash: { worktreeFiles: wtFiles.length, SAME, DIFF, READERR, NOTINREMOTE, missingFromWorktree: MISSING },
  diffs, notInRemote, missing, readErrs,
  db: dbStat,
  insuranceDbCopies: insurance,
};

const outFile = `docs/qa/recovery97-proof-phase${phase}-2026-12-23.json`;
writeFileSync(outFile, JSON.stringify(proof, null, 2));
console.log(JSON.stringify({
  phase, localHeadBefore: localHead.slice(0, 8), remoteTip: remoteTip.slice(0, 8),
  ancestorCheck: proof.ancestorCheck, headEqualsRemote,
  hashToHash: proof.hashToHash,
  diffs: diffs.slice(0, 60), missing: missing.slice(0, 20), readErrs,
  db: dbStat, insurance, hook: [proof.hookLiveSha256_8, proof.hookTrackedSha256_8],
}, null, 1));
console.log(`PROOF-WRITTEN: ${outFile}`);
