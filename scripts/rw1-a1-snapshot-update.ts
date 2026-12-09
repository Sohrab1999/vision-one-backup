/**
 * به‌روزرسانی SNAPSHOT سربرگ ۱۸۷مین + فهرست-مستندات (بازیابی ۷۸ + گام A1-rw1 CLOSED)
 * الگوی تثبیت‌شده: پیش‌گذاشتن بلاک جدید در سربرگ + §۲/§۳/§۴/§۵ — صفر بازنویسی بلاک‌های تاریخی
 */
import { readFileSync, writeFileSync } from "node:fs";

const SNAP = "docs/SNAPSHOT.md";
const IDX = "نقشه راه ها/فهرست-مستندات.md";

const H187 =
  "> **آخرین به‌روزرسانی: ۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹ (۱۸۷مین):** **بازیابی ۷۸ (ریست پنهان ۳۹م پلتفرمی — stale .git لنگر O6 عقب ۳۲۸ کامیت از ریموت سربرگ ۱۸۶مین + کامیت خودکار پلتفرمی `13030cc` پیام-UUID بالای لنگر با احیای همان ۳۱ ورودی stale بازیابی ۷۶/۷۷ + ۱ تغییر mode-only [صفر دلتای محتوا] — بازیابی صفرتلفاتی reset ff-معادل [الگوی rc28/۷۶/۷۷] + پشتیبان بایت‌به‌بیت `/home/z/recovery78-stale-backup-2026-12-09/` [cmp ۳۱/۳۱] + ممیزی tsc=۰ + `docs/qa/recovery78-proof-2026-12-09.json`) + گام A1-rw1 CLOSED (استخراج مکانیکی «Reading for the Real World 1» — نخستین گام اجرایی نقشهٔ کتاب بیستم — فرمان مالک «خب همین کتاب رو استخراج کنیم» trace `1a25afba7c33ec4d`): ① کپچر pdftotext ۱۴۸ صفحه → **۱۴۸ JSON خام** `docs/qa/rw1-capture/pages/page-001..148.json` + rw1-full.txt + capture-manifest — **۳۸٬۶۴۰ واژه عین A0 · ۲۲۷٬۳۰۵ کاراکتر · صفر صفحهٔ خالی** · صفر AI در کپچر ② **آفست تثبیت‌شده = ۰** (۳ لنگر ۵==۵ · ۱۱==۱۱ · ۱۴۳==۱۴۳ + ۸ فوتر چاپی == شمارهٔ PDF — معمای A0 حل شد: PDF p.5 هم‌زمان یونیت-اپنر و میزبان تیتر R1+Pre-Reading+Vocab-Preview؛ خطای پروب قبلی = شکست دو-سطری تیتر در grep) ③ سرشمارسش بلوک‌ها: **هر ۷ بلوک دقیقاً ۲۴× استندالون** + Track 1..48 (تصحیح صادقانهٔ برآورد A0 «2..47») + ۲۴ Reading-Time + ۲۴ word-count + «answer key»=صفر (تأیید مجدد A0 ⇒ گرهٔ A3 پابرجا) ④ VLM نمونه‌گیری ۵ صفحهٔ لنگری (p.5/6/8/143/147 — pdftoppm خارج از مخزن + createVision — پوشش ≈۱۰۰٪ واقعی؛ گپ‌ها فقط آرتیفکت فاصله‌حرفی نه افت متن — `vlm-sample-report.json` + یادداشت صریح برای نرمال‌ساز A2) ⑤ سند مواد G1 با **فهرست ۹ انحراف**: `docs/qa/rw1-a1-mechanical-extraction-2026-12-09.md` — صفر تغییر کد/db/UI · صفر نوشتن سروری — **نقشهٔ rw1: A0 ✅ · A1 ✅ — گام بعدی مجاز: G1 مالک (بازبینی مواد A1 و رأی به A2)** · نقشهٔ لانچ پایدار: P2 ۳/۶ — R21 بدون ⛔ — مستندات NEW: `scripts/rw1-a1-capture.ts` · `scripts/rw1-a1-vlm-sample.ts` · `docs/qa/recovery78-proof-2026-12-09.json` · `docs/qa/rw1-capture/` (۱۴۸ JSON + ۴ گزارش) · `docs/qa/rw1-a1-mechanical-extraction-2026-12-09.md`**";

const S2 =
  '**لحظه‎ٔ اسنپ‌شات «بازیابی ۷۸ + گام A1-rw1 استخراج مکانیکی — سربرگ ۱۸۷مین — ۱۴۰۵/۹/۱۸ (۲۰۲۶-۱۲-۰۹)»**: HEAD پیشا-گام = `13030cc4563a3820761e8418fa67f76dadb701d8` (کامیت خودکار پلتفرمی پیام-UUID بالای لنگر `193269b` O6 Nov-8 — عقب ۳۲۸ کامیت از ریموت سربرگ ۱۸۶مین `60660cd`) — divergence ۱/۳۲۸ · merge-base == لنگر — diff ریموت↔محلی = دقیقاً ۳۱ A + ۱ M(mode-only) · صفر M محتوایی/D ⇒ SNAPSHOT/worklog/db بایت‌به‌بیت == ریموت — بازیابی: پشتیبان ۳۱/۳۱ + `git reset backup/main` (mixed — ff-معادل) + حذف دقیق ۳۱ شبح + tsc=۰ ⇒ HEAD=`60660cd` == ls-remote (SYNC-OK) · porcelain ۰ — سپس گام A1-rw1 (مکانیکی محض): runner NEW `scripts/rw1-a1-capture.ts` → ۱۴۸ JSON خام + آفست=۰ + شمارسش ۷×۲۴ + VLM ۵ صفحه (`scripts/rw1-a1-vlm-sample.ts`) + سند مواد G1 — db بایت‌به‌بیت پیشا=پسا (صفر نوشتن سروری) · صفر تغییر کد/db/UI — گیت‌ها: G5 باز · FA-REVIEWED · A6/G6 · G3 ③⑥ · U1 · A3-rw1 ⛔ · A5-rw1 ⛔ — گام بعدی مجاز: G1 مالک.';

const S3 =
  '**گام تکمیل‌شده — بازیابی ۷۸ + گام A1-rw1 (استخراج مکانیکی Reading for the Real World 1 — کتاب بیستم قفسه · خارج از سری TYV · لایهٔ متنی واقعی) — سربرگ ۱۸۷مین (۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹):** فرمان مالک «خب همین کتاب رو استخراج کنیم» trace `1a25afba7c33ec4d` — پیشا-گام: بازیابی ۷۸ (ریست پنهان ۳۹م — `docs/qa/recovery78-proof-2026-12-09.json` — SYNC-OK به `60660cd` سربرگ ۱۸۶مین) — هستهٔ گام: ① کپچر per-page ۱۴۸ JSON (۳۸٬۶۴۰ واژه · صفر صفحهٔ خالی) ② آفست=۰ ③ ۷ بلوک × ۲۴ استندالون + Track 1..48 ④ VLM ۵ صفحه — صفر افت متن واقعی ⑤ مواد G1 + ۹ انحراف — خروجی‌ها: `docs/qa/rw1-capture/` [pages/ · rw1-full.txt · capture-manifest.json · offset-probe.json · block-sweep.json · vlm-sample-report.json] + `docs/qa/rw1-a1-mechanical-extraction-2026-12-09.md` — نقشهٔ rw1 §۴/§۶ به‌روز: A1 ✅ CLOSED — گام بعدی مجاز: G1 مالک (بدون رأی G1، A2 اجرا نمی‌شود).';

const S4 =
  '**وضعیت پس از سربرگ ۱۸۷مین (۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹):** در حال اجرا: هیچ — گام A1-rw1 CLOSED (استخراج مکانیکی rw1: کپچر ۱۴۸ صفحه JSON خام + آفست تثبیت‌شده ۰ + شمارسش ۷ بلوک × ۲۴ + VLM ۵ صفحه + سند مواد G1 با ۹ انحراف — صفر تغییر کد/db/UI) + پیشا-گام بازیابی ۷۸ (ریست پنهان ۳۹م — ff-معادل — SYNC-OK) — گام بعدی مجاز: **G1 مالک (rw1)** — بازبینی مواد `docs/qa/rw1-a1-mechanical-extraction-2026-12-09.md` و رأی به ادامهٔ A2؛ موازی: R21 نقشهٔ لانچ بدون ⛔ — A2-rw1 فقط پس از رأی G1 · A3-rw1 ⛔ (صفر کلید چاپی — سه گزینهٔ رأی مالک) · A5-rw1 ⛔ (فقط فرمان صریح).';

const S5 =
  '**NBA پسا-۱۸۷مین (۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹):** توقف گیت‌دار کامل — گام A1-rw1 CLOSED (نخستین گام اجرایی کتاب بیستم: استخراج مکانیکی صفر-AI — ۱۴۸ JSON خام · آفست ۰ · ۷×۲۴ بلوک · VLM ۵ صفحه · ۹ انحراف مستند) + بازیابی ۷۸ (ریست پنهان ۳۹م — صفرتلفاتی) — **دو مسیر باز موازی: (۱) نقشهٔ rw1 → G1 مالک**: بازبینی مواد A1 (آفست ۰ + ۹ انحراف) و رأی به A2 پارس ساختاری — بدون رأی، A2 اجرا نمی‌شود؛ (۲) نقشهٔ لانچ پایدار → R21 بدون ⛔ (استراتژی state رسمی — TanStack Query برای server-state یا سند نگه‌داشت الگوی فعلی با نسخه‌بندی کلیدهای localStorage) — R22/R23 مطابق نقشه · R13 ⛔ و R6/R8/R9 ⛔ فقط فرمان مالک · A3-rw1 ⛔ (صفر کلید چاپی) · A5-rw1 ⛔ (ورود به قفسه فقط فرمان صریح) · بند refund ⛔ ایستاده U1 · دروازهٔ G5 پابرجا و باز · FA-REVIEWED · A6/G6 · گیت‌های G3 ③⑥ دست‌خوردهٔ صفر.';

const S2_MARK = "## ۲) وضعیت گیت (لحظهٔ اسنپ‌شات — ثبت دقیق طبق الزام پایداری مالک)\n";
const S3_MARK = "## ۳) آخرین گام تکمیل‌شدهٔ Roadmap\n";
const S4_MARK = "## ۴) گام در حال اجرا\n";
const S5_MARK = "## ۵) Next Best Action (پیشنهاد گام بعد)\n";
const HDR_MARK = "> **آخرین به‌روزرسانی: ۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹ (۱۸۶مین):**";

let snap = readFileSync(SNAP, "utf8");

// سربرگ: پیش‌گذاشتن ۱۸۷مین + تبدیل ۱۸۶مین به سابقهٔ نزدیک
if (!snap.includes(HDR_MARK)) throw new Error("header 186 mark not found");
snap = snap.replace(
  HDR_MARK,
  H187 + "\n> **سابقهٔ نزدیک: ۱۴۰۵/۹/۱۸ — ۲۰۲۶-۱۲-۰۹ (۱۸۶مین):**",
);

// بخش‌ها: درج بلاک جدید بلافاصله پس از عنوان بخش
const insertAfter = (mark: string, block: string, label: string) => {
  const i = snap.indexOf(mark);
  if (i < 0) throw new Error(`section mark not found: ${label}`);
  const pos = i + mark.length;
  snap = snap.slice(0, pos) + "\n\n" + block + "\n" + snap.slice(pos);
};
insertAfter(S2_MARK, S2, "§۲");
insertAfter(S3_MARK, S3, "§۳");
insertAfter(S4_MARK, S4, "§۴");
insertAfter(S5_MARK, S5, "§۵");

writeFileSync(SNAP, snap);
console.log("SNAPSHOT-187-OK");

// فهرست-مستندات — همان الگوی پیش‌گذاشتن
let idx = readFileSync(IDX, "utf8");
const IDX_MARK = "> **آخرین بازسازی:** ۲۰۲۶-۱۲-۰۹ (۱۴۰۵/۹/۱۸) — **سربرگ ۱۸۶مین";
if (!idx.includes(IDX_MARK)) throw new Error("idx header mark not found");
const IDX187 =
  "> **آخرین بازسازی:** ۲۰۲۶-۱۲-۰۹ (۱۴۰۵/۹/۱۸) — **سربرگ ۱۸۷مین — بازیابی ۷۸ (ریست پنهان ۳۹م — stale .git لنگر O6 عقب ۳۲۸ کامیت + کامیت خودکار پلتفرمی پیام-UUID با همان ۳۱ شبح — reset ff-معادل — recovery78 — `docs/qa/recovery78-proof-2026-12-09.json`) + گام A1-rw1 CLOSED (استخراج مکانیکی Reading for the Real World 1 — فرمان مالک trace `1a25afba7c33ec4d` — کپچر pdftotext ۱۴۸ صفحه → ۱۴۸ JSON خام + آفست تثبیت‌شده ۰ + شمارسش ۷ بلوک × ۲۴ + Track 1..48 + VLM ۵ صفحهٔ لنگری + سند مواد G1 با ۹ انحراف — صفر AI در کپچر · صفر تغییر کد/db/UI — نقشهٔ rw1: A0 ✅ · A1 ✅ — گام بعدی مجاز: G1 مالک) — مستندات NEW: `scripts/rw1-a1-capture.ts` · `scripts/rw1-a1-vlm-sample.ts` · `docs/qa/recovery78-proof-2026-12-09.json` · `docs/qa/rw1-a1-mechanical-extraction-2026-12-09.md` · `docs/qa/rw1-capture/` [pages/page-001..148.json · rw1-full.txt · capture-manifest.json · offset-probe.json · block-sweep.json · vlm-sample-report.json]**";
idx = idx.replace(IDX_MARK, IDX187 + "\n> **سابقهٔ نزدیک:** ۲۰۲۶-۱۲-۰۹ (۱۴۰۵/۹/۱۸) — **سربرگ ۱۸۶مین");
writeFileSync(IDX, idx);
console.log("INDEX-187-OK");
