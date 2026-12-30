#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""گام ۲۲۴مین — ثبت بازیابی ۱۰۸ + رفع شکایت مالک «وب اپ کار نمیکنه چرا»
به‌روزرسانی docs/SNAPSHOT.md (سربرگ ۲۲۴مین) + worklog.md (ورود کامل)
صفر تغییر دیگر — عین قاعدهٔ الزام حیاتی مالک."""

import sys

SNAP = "/home/z/my-project/docs/SNAPSHOT.md"
WORK = "/home/z/my-project/worklog.md"

NEW_HEADER = "> **آخرین به‌روزرسانی: ۱۴۰۵/۱۰/۹ — ۲۰۲۶-۱۲-۳۰ (۲۲۴مین):** **بازیابی ۱۰۸ (ریست پنهان #۶۸ — FF-only صفرتلفاتی — پسا-انتشار سربرگ ۲۲۳مین) + تشخیص و رفع شکایت مالک «وب اپ کار نمیکنه چرا» (trace `345a57e2-28ad-460b-b867-3979731d372e`):** ① **ریشهٔ قطعی:** سندباکس پس از recycle به checkpoint پیشا-انتشار برگشته بود — HEAD آغاز `193269b` (لنگر O6 — ۲۰۲۶-۱۱-۰۸، عقب از ریموت `e3ac13c` سربرگ ۲۲۳مین) با درخت/ایندکس کهنه: `src/data/books/registry.ts` بدون export `BOOKS_DATA_VERSION` در برابر route تازه ⇒ `GET /api/book-data/4ew1` = 500 (عین شکایت مالک؛ home سالم 200) · db نوامبری `20df56a5…`/1,236,992B بجای `5a9a1ea1…`/7,282,688B · احیای `src/components/ui/form.tsx` مرده (ریموت در ۲۲۳مین حذفش کرده بود — فیکس TS2307 بیلد) · ۳٬۷۶۶ مسیر دسامبری غایب از ایندکس محلی ② **بازیابی صفرتلفاتی:** ANCESTOR-YES (HEAD ancestorِ ریموت — merge-base تأیید) ⇒ `git fetch backup` → `git reset backup/main` (mixed — FF-only — صفر بازنویسی تاریخچه) → `rm form.tsx` → `git checkout -- .` ⇒ porcelain ۰/۰ — درخت بایت‌به‌بیت == ریموت `e3ac13c` · db بایت‌به‌بیت == ریموت `5a9a1ea1…`/7,282,688B (دیسک نوامبری عیناً در تاریخ گیت `193269b` محفوظ — صفرتلفاتی واقعی) ③ **پسا-بازیابی سبز:** `GET /` = 200 · `GET /api/book-data/4ew1` = 200 [۱٬۳۷۲٬۲۰۹B] · سایت عمومی `https://vision-one-sudi.zai-ai.site` home=200+api=200 (استقرار ۲۲۳مین پابرجا) · ساید پنل dev:3000 زنده (hot-reload خودکار پس از بازیابی — server.log بدون خطا) ④ **BACKUP-OK دوم پیوسته (پس از سربرگ ۲۲۲مین):** `bun run db:backup` ⇒ `db/backups/custom-2026-12-30-121821.db · sha256=0b3ddc96… · 6,549,504B · integrity=ok · tables=19 · src-unchanged=true · removed=0 · log=db/backups/backup-log.json` ⑤ **وضعیت:** نقشهٔ 4ew1: A0..A5 ✅ · رأی نمایشی مالک ✅ · G5 ✅ PASS · A6 ⛔ (اپ عمومی + ساید پنل زنده — رأی پذیرش فقط با فرمان مستقل مالک) · G6 ⛔ — توکن هرگز چاپ نشد"

OLD_PREFIX = "**آخرین به‌روزرسانی: ۱۴۰۵/۱۰/۹ — ۲۰۲۶-۱۲-۳۰ (۲۲۳مین):**"
NEW_PREFIX = "**سابقهٔ نزدیک: ۱۴۰۵/۱۰/۹ — ۲۰۲۶-۱۲-۳۰ (۲۲۳مین):**"

WORKLOG_ENTRY = """
## گام سربرگ ۲۲۴مین — بازیابی ۱۰۸ (ریست پنهان #۶۸ — FF-only صفرتلفاتی) + رفع شکایت مالک «وب اپ کار نمیکنه چرا» — ۱۴۰۵/۱۰/۹ (۲۰۲۶-۱۲-۳۰)

**فرمان مالک:** «وب اپ کار نمیکنه چرا» (trace `345a57e2-28ad-460b-b867-3979731d372e`).

**تشخیص ریشه‌ای (فقط‌خواندنی — پیش از هر تغییر):** سندباکس پس از recycle به checkpoint پیشا-انتشار سربرگ ۲۲۳مین برگشته بود: HEAD آغاز `193269b` (لنگر O6 — ۲۰۲۶-۱۱-۰۸) عقب از ریموت `e3ac13c` [ANCESTOR-YES — صفر کامیت محلی-یگانه] · `git diff backup/main` = ۳٬۸۴۱ مسیر [۱ A / ۳٬۷۶۶ D / ۷۴ M] · علامت بالینی عین شکایت مالک: `GET /api/book-data/4ew1` = 500 — `Export BOOKS_DATA_VERSION doesn't exist in target module` (`registry.ts` کهنهٔ بدون export در برابر route دسامبری) · db نوامبری `20df56a5…`/1,236,992B (mtime نوامبر) بجای `5a9a1ea1…`/7,282,688B · `form.tsx` مردهٔ shadcn احیاشده بود.

**بازیابی صفرتلفاتی (عین الگوی rc28/بازیابی‌های ۷۶..۱۰۷ — FF-only):** `git fetch backup` → تأیید `git merge-base --is-ancestor HEAD backup/main` ⇒ safe fast-forward → `git reset backup/main` (mixed — صفر بازنویسی تاریخچه، صفر reset --hard) → `rm src/components/ui/form.tsx` (حذف عمدی ریموت — فیکس TS2307 بیلد ۲۲۳مین) → `git checkout -- .` ⇒ **porcelain ۰/۰ — درخت بایت‌به‌بیت == ریموت `e3ac13c`** · db بایت‌به‌بیت == ریموت `5a9a1ea1…`/7,282,688B — دیسک نوامبری عیناً در تاریخ گیت (`193269b` در زنجیرهٔ تاریخ) محفوظ ⇒ صفرتلفاتی واقعی.

**پسا-بازیابی سبز (شواهد):** `registry.ts:243` = `export const BOOKS_DATA_VERSION = 4` · `GET /` = 200 · `GET /api/book-data/4ew1` = 200 [۱٬۳۷۲٬۲۰۹B — عین استقرار ۲۲۳مین] · سایت عمومی `https://vision-one-sudi.zai-ai.site` home=200 + api=200 [استقرار ابری ۲۲۳مین در طول حادثه پابرجا بود — صفر قطعی سرویس عمومی] · ساید پنل dev:3000 زنده (hot-reload خودکار — بدون ری‌استارت دستی).

**BACKUP-OK دوم پیوسته:** `bun run db:backup` ⇒ `BACKUP-OK: db/backups/custom-2026-12-30-121821.db · sha256=0b3ddc96… · 6549504B · integrity=ok · tables=19 · src-unchanged=true · removed=0 · log=db/backups/backup-log.json` — زنجیرهٔ R15 پس از سربرگ ۲۲۲مین پابرجا.

**مرزها (دست‌خوردهٔ صفر):** صفر تغییر منطقی seed/Schema/رجیستری قفسه/هوک/WAVE2 — صفر فراخوان AI — صفر بازنویسی تاریخچه (FF-only) — کامیت محتوایی ۲۲۳مین (`87c6adb`) و ثبت-اثبات آن (`e3ac13c`) عیناً پابرجا — ۲۲ کتاب قفسه دست‌خوردهٔ صفر — کلاس‌های FA-NEW پابرجا.

**وضعیت:** **نقشهٔ 4ew1: A0..A5 ✅ · رأی نمایشی مالک ✅ · G5 ✅ PASS · A6 ⛔ [اپ عمومی `https://vision-one-sudi.zai-ai.site` + ساید پنل زندهٔ سندباکس — رأی پذیرش فقط با فرمان مستقل مالک] · G6 ⛔ — توکن هرگز چاپ نشد.**
"""


def main():
    # --- SNAPSHOT.md ---
    with open(SNAP, encoding="utf-8") as f:
        lines = f.read().split("\n")

    idx = None
    for i, ln in enumerate(lines):
        if ln.startswith("> ") and OLD_PREFIX in ln and "آخرین به‌روزرسانی" in ln:
            idx = i
            break
    if idx is None:
        print("FATAL: ۲۲۳مین header line not found"); sys.exit(1)

    lines[idx] = lines[idx].replace(OLD_PREFIX, NEW_PREFIX, 1)
    lines.insert(idx, NEW_HEADER)

    with open(SNAP, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"SNAPSHOT: header 224 inserted at line {idx + 1}, 223rd demoted")

    # --- worklog.md ---
    with open(WORK, encoding="utf-8") as f:
        content = f.read()
    if "گام سربرگ ۲۲۴مین" in content:
        print("FATAL: 224th entry already exists"); sys.exit(1)
    with open(WORK, "a", encoding="utf-8") as f:
        f.write(WORKLOG_ENTRY)
    print("worklog: 224th entry appended")


if __name__ == "__main__":
    main()
