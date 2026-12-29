#!/usr/bin/env python3
# recovery106-classify.py — طبقه‌بندی صفرتلفاتی وضعیت درخت کار در برابر backup/main (bbfc193) — نسخهٔ دسته‌ای (سریع)
import subprocess, os, json

ROOT = "/home/z/my-project"
os.chdir(ROOT)

def git_bytes(*args):
    return subprocess.run(["git", *args], capture_output=True)

out = git_bytes("rev-parse", "HEAD")
HEAD = out.stdout.decode().strip()
REMOTE_TIP = git_bytes("rev-parse", "backup/main").stdout.decode().strip()
mb = git_bytes("merge-base", HEAD, "backup/main").stdout.decode().strip()
print(f"HEAD={HEAD[:8]}  REMOTE={REMOTE_TIP[:8]}  merge-base={mb[:8]}")

# همهٔ blob های ریموت و HEAD یک‌جا
def ls_tree(ref):
    r = git_bytes("ls-tree", "-r", "-z", ref)
    blobs = {}
    for row in r.stdout.decode("utf-8", "replace").split("\0"):
        if not row:
            continue
        meta, path = row.split("\t", 1)
        mode, typ, sha = meta.split(" ")
        blobs[path] = sha
    return blobs

remote_blobs = ls_tree("backup/main")
head_blobs = ls_tree("HEAD")

# name-status با -z
raw = subprocess.run(["git", "diff", "backup/main", "--name-status", "-z"], capture_output=True).stdout.decode("utf-8", "replace")
entries = []
parts = raw.split("\0")
i = 0
while i < len(parts):
    tok = parts[i]
    if not tok:
        i += 1; continue
    st = tok[0]
    path = parts[i + 1]
    entries.append((st, path))
    i += 2

# hash-object دسته‌ای برای همهٔ مسیرهای موجود روی دیسک
all_paths = [p for st, p in entries if st in ("M", "D")]
existing = [p for p in all_paths if os.path.exists(p)]
disk_blobs = {}
BATCH = 300
for s in range(0, len(existing), BATCH):
    chunk = existing[s:s + BATCH]
    r = subprocess.run(["git", "hash-object", "--stdin-paths", "-z", "--"], input=("\0".join(chunk) + "\0").encode("utf-8"), capture_output=True)
    shas = r.stdout.decode().split()
    for p, sha in zip(chunk, shas):
        disk_blobs[p] = sha

cats = {"M_equal_remote": [], "M_equal_head": [], "M_unique_local": [],
        "D_missing_disk": [], "D_equal_remote": [], "D_differs_local": []}
for st, path in entries:
    rb = remote_blobs.get(path)
    hb = head_blobs.get(path)
    lb = disk_blobs.get(path)
    if st == "M":
        if lb == rb:
            cats["M_equal_remote"].append(path)
        elif hb is not None and lb == hb:
            cats["M_equal_head"].append(path)
        else:
            cats["M_unique_local"].append(path)
    else:
        if lb is None:
            cats["D_missing_disk"].append(path)
        elif lb == rb:
            cats["D_equal_remote"].append(path)
        else:
            cats["D_differs_local"].append(path)

# untracked واقعاً جدید
raw2 = subprocess.run(["git", "status", "--porcelain", "-z", "--untracked-files=all"], capture_output=True).stdout.decode("utf-8", "replace")
p2 = raw2.split("\0")
new_untracked = [t[3:] for t in p2 if t.startswith("?? ")]
genuinely_new = [p for p in new_untracked if p not in remote_blobs]

print("\n== شمارش‌ها ==")
for k, v in cats.items():
    print(f"{k:16s}: {len(v)}")
print(f"genuinely_new   : {len(genuinely_new)}")

print("\n== M_unique_local (کار دسامبری Pushنشده — نگه‌داشتنی) ==")
for p in cats["M_unique_local"]:
    print("  ", p)
print("\n== M_equal_head (stale — مرمت از ریموت) ==")
for p in cats["M_equal_head"]:
    print("  ", p)
print("\n== D_missing_disk — ۴۵ نمونه ==")
for p in cats["D_missing_disk"][:45]:
    print("  ", p)
print("\n== D_differs_local — ۶۰ نمونه ==")
for p in cats["D_differs_local"][:60]:
    print("  ", p)
print("\n== genuinely_new — ۴۰ نمونه ==")
for p in genuinely_new[:40]:
    print("  ", p)

outj = {"head": HEAD, "remote": REMOTE_TIP,
        "counts": {k: len(v) for k, v in cats.items()},
        "M_unique_local": cats["M_unique_local"], "M_equal_head": cats["M_equal_head"],
        "D_missing_disk": cats["D_missing_disk"], "D_differs_local": cats["D_differs_local"],
        "genuinely_new": genuinely_new}
with open("docs/qa/recovery106-classify-2026-12-29.json", "w", encoding="utf-8") as f:
    json.dump(outj, f, ensure_ascii=False, indent=1)
print("\nثبت شد: docs/qa/recovery106-classify-2026-12-29.json")
