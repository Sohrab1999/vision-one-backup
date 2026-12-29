#!/usr/bin/env python3
# recovery106-db-compare.py — مقایسهٔ منطقی db دیسک (a9a23179) با blob ریموت (bbfc193:db/custom.db)
import subprocess, sqlite3, os, sys

os.chdir("/home/z/my-project")
remote_sha = subprocess.run(["git", "rev-parse", "backup/main:db/custom.db"], capture_output=True, text=True).stdout.strip()
print(f"remote db blob = {remote_sha[:10]}")
subprocess.run(["git", "cat-file", "blob", remote_sha], stdout=open("/tmp/db-remote-blob.db", "wb"), check=True)

def tables(path):
    con = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    cur = con.cursor()
    tabs = [r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
    counts = {}
    for t in tabs:
        try:
            counts[t] = cur.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0]
        except Exception as e:
            counts[t] = f"ERR:{e}"
    con.close()
    return counts

a = tables("db/custom.db")
b = tables("/tmp/db-remote-blob.db")
same = a == b
print(f"tables: disk={len(a)} remote={len(b)} · منطقاً برابر: {same}")
if not same:
    keys = sorted(set(a) | set(b))
    for t in keys:
        if a.get(t) != b.get(t):
            print(f"  DIFF {t}: disk={a.get(t)} remote={b.get(t)}")
print("نمونه شمارش‌ها:", {k: a[k] for k in sorted(a)[:6]})
sys.exit(0 if same else 1)
