#!/usr/bin/env python3
"""Recovery 107 — classify working-tree divergence vs backup/main (FF-only).
Categories per M file:
  SAME_AS_REMOTE   disk blob == remote tip blob (checkout is a no-op)
  IN_REPO_HISTORY  disk blob exists in local object store (historical version — recoverable, safe)
  UNIQUE_DELTA     disk blob not in object store (must be preserved/insured)
  MISSING_ON_DISK  tracked in remote tip, absent on disk (checkout restores it)
"""
import subprocess, json, sys

def sh(*args):
    r = subprocess.run(args, capture_output=True, text=True)
    return r.returncode, r.stdout.strip()

status = sh("git", "status", "--porcelain")[1]
m_files, untracked = [], []
for line in status.splitlines():
    if line.startswith("??"):
        untracked.append(line[3:].strip())
    else:
        p = line[3:].strip()
        if p:
            m_files.append(p)

result = {"same_as_remote": [], "in_repo_history": [], "unique_delta": [],
          "missing_on_disk": [], "untracked_count": len(untracked)}

remote_files = set(sh("git", "ls-tree", "-r", "--name-only", "backup/main")[1].splitlines())

for f in m_files:
    if f.endswith("/"):
        continue
    exists = sh("test", "-e", f)[0] == 0
    if f not in remote_files:
        result["unique_delta"].append(f)  # tracked locally, not in remote tree
        continue
    if not exists:
        result["missing_on_disk"].append(f)
        continue
    disk_hash = sh("git", "hash-object", f)[1]
    remote_hash = sh("git", "rev-parse", f"backup/main:{f}")[1]
    if disk_hash == remote_hash:
        result["same_as_remote"].append(f)
        continue
    in_obj = sh("git", "cat-file", "-e", disk_hash)[0] == 0
    (result["in_repo_history"] if in_obj else result["unique_delta"]).append(f)

# files tracked in remote but missing from disk (not shown as M if index restored;
# porcelain may show them as D — also detect via ls-tree vs disk)
for f in remote_files:
    if not sh("test", "-e", f)[0] == 0:
        if f not in result["missing_on_disk"] and f not in m_files:
            result["missing_on_disk"].append(f)

print(json.dumps({
    "same_as_remote": len(result["same_as_remote"]),
    "in_repo_history": len(result["in_repo_history"]) ,
    "in_repo_history_files": result["in_repo_history"][:20],
    "unique_delta": result["unique_delta"],
    "missing_on_disk_count": len(result["missing_on_disk"]),
    "missing_on_disk_sample": result["missing_on_disk"][:15],
    "untracked_evidence": len(untracked),
}, ensure_ascii=False, indent=1))

with open("docs/qa/recovery107-classify-2026-12-30.json", "w") as fh:
    json.dump(result, fh, ensure_ascii=False, indent=1)
print("saved: docs/qa/recovery107-classify-2026-12-30.json")
