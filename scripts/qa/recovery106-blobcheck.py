#!/usr/bin/env python3
# recovery106-blobcheck.py — آیا نسخهٔ محلیِ فایل‌های M در تاریخچهٔ گیت موجود است؟
# اگر blob محلی ∈ موجودی آبجکت‌های مخزن ⇒ آن نسخه تاریخی/حفظ‌شده است (ریست به ریموت صفرتلفات)
# اگر ∉ ⇒ محتوای یگانهٔ محلی — باید دستی داوری شود
import subprocess, os, json

os.chdir("/home/z/my-project")
cls = json.load(open("docs/qa/recovery106-classify-2026-12-29.json"))
m_files = cls["M_unique_local"]

# موجودی کامل blob های مخزن (یک فراخوان)
r = subprocess.run(["git", "cat-file", "--batch-check", "--batch-all-objects"], capture_output=True, text=True)
known = set()
for line in r.stdout.splitlines():
    parts = line.split()
    if len(parts) >= 2 and parts[1] == "blob":
        known.add(parts[0])

# hash محلی فایل‌ها
res = {}
for p in m_files:
    h = subprocess.run(["git", "hash-object", "--", p], capture_output=True, text=True).stdout.strip()
    res[p] = {"blob": h[:10], "in_repo": h in known}

uniq = [p for p, v in res.items() if not v["in_repo"]]
hist = [p for p, v in res.items() if v["in_repo"]]
print(f"M files: {len(m_files)} · blob در مخزن موجود (تاریخی — ریموت می‌برد): {len(hist)} · یگانهٔ محلی (داوری): {len(uniq)}")
print("\n== یگانه‌های محلی ==")
for p in uniq:
    print("  ", p, res[p]["blob"])
json.dump(res, open("docs/qa/recovery106-blobcheck-2026-12-29.json", "w"), ensure_ascii=False, indent=1)
print("\nثبت شد: docs/qa/recovery106-blobcheck-2026-12-29.json")
