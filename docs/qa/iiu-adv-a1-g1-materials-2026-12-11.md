# 📋 سند مواد دروازهٔ G1 — پایان فاز A1-iiu-adv — کپچر VLM 300DPI + پروب لنگری + block-sweep ۶۰ یونیت (کتاب ۲۱م قفسه)

> **دروازهٔ مالک: رأی G1** — عین الگوی G1 سری TYV (`docs/qa/tyv-a1-g1-gate-report-2026-12-01.md`) و مواد G1-rw1.
> این سند فقط **گزارش و رأی‌خواهی** است — صفر تغییر در کپچرها/کد محصول/Schema/db/رجیستری — هیچ ادغام یا تصحیح خاموشی انجام نشده است (کپچر pass-1 بایت‌به‌بیت همان خروجی اسکریپت است).
> تاریخ: ۱۴۰۵/۹/۲۰ — ۲۰۲۶-۱۲-۱۱ · **فرمان مالک (گیت صریح A1):** «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها + الزام پایداری ۱۰بندی» — trace `1a266d6170602199` (بازارسال trace `1a266e1c443b4399`) — پیام مالک بلافاصله زیر گزارشی ارسال شد که تنها گام بعدی ممکن را صریحاً «A1» نام‌برده بود — عین گرامر گشایش A1 سری TYV (trace `1a22ff4ca48f3625`) و A1-rw1 (trace `1a25afba7c33ec4d`).
> نقشه راه: `نقشه راه ها/نقشه-راه-استخراج-باکیفیت-English-Idioms-in-Use-Advanced-2026-12-11.md` §۴ گام A1 · §۲ (شمارسش مکانیکی ۶۰ یونیت × بلوک‌ها در A1) · §۳ (تثبیت نهایی آفست با لنگرهای اضافه).

---

## §A شناسنامهٔ گیت

| قلم | مقدار |
|---|---|
| محدودهٔ گیت | فاز A1 کامل کتاب ۲۱م (`iiu-adv`) — **۱۸۹/۱۸۹ صفحهٔ PDF کپچر، همهٔ status=ok، صفر missing** |
| خط لوله | `pdftoppm` 300DPI grayscale → `z-ai vision` (رونویسی verbatim ساختارمند — promptVersion `iiu-adv-a1-v1`) → JSON per-page با پروونانس کامل (SHA صفحهٔ رندر · DPI · مدل · نسخهٔ پرامپت · ownerCommand · attempts · timestamp) |
| خروجی کپچر | `docs/qa/iiu-adv-capture/a1/page-001..189.json` (۱۸۹ فایل — 8.9MB) + `a1-index.json` |
| اسکریپت کپچر | `scripts/iiu-adv-a1-vlm-capture.mjs` (tracked — checkpoint/resume · بازه‌ای/all · SHA-gate PDF) |
| اسکریپت census | `scripts/iiu-adv-a1-census.mjs` (tracked — فقط-خواندنی) — خروجی: `docs/qa/iiu-adv-a1-census-2026-12-11.json` |
| اسکریپت verify2 | `scripts/iiu-adv-a1-vlm-verify2.mjs` (tracked) — خروجی: `docs/qa/iiu-adv-a1-verify2-2026-12-11.json` + `docs/qa/iiu-adv-capture/a1-verify2/pass2-page-*.json` (۱۲ فایل) |
| اثبات آفست | `docs/qa/iiu-adv-a1-offset-proof-2026-12-11.json` (NEW) |
| وضعیت گیت پسا-سند | A1 ✅ کامل (census + verify2 + اثبات آفست + این سند) ⇒ **در انتظار رأی مالک G1** — A2 باز نشده (UNWIRED ⛔) |

---

## §B نتیجهٔ census سراسری مکانیکی (۱۸۹ JSON)

- **پوشش:** ۱۸۹/۱۸۹ فایل · status {ok:189, parse-failed:0, vision-failed:0} · missing صفر.
- **خطوط رونویسی:** ۷٬۱۴۵ خط verbatim در ۱٬۲۰۶ بلوک.
- **نشانه‌گذاری معنایی حفظ‌شده (ریسک ۲ نقشه):** `**bold**` = ۱٬۵۱۸ رخداد · `*italic*` = ۳۹۹ · `__underline__` = ۴۱۵ — bold اصطلاح‌ها در بدنهٔ ارائه/تمرین‌ها و underline در کلید inline صریح ثبت شدند.
- **ابهام رونویسی `[?]`:** ۴ در ۷٬۱۴۵ خط = **۰.۰۵۶٪** (بهداشت رونویسی عین بهترین دامنهٔ TYV: ۰.۰۶–۱.۰٪).
- **توزیع pageKind:** cover ۲ (PDF 1–2) · front-matter ۲ (PDF 3 کپی‌رایت · PDF 6 Acknowledgements فوتر ۳) · toc ۲ (PDF 4–5 · PDF 5 فوتر ۲) · using-this-book ۲ (PDF 7–8 فوتر 4–5) + ۱ برچسب انحرافی (§D-۱) · **unit ۱۱۹** · **key ۳۵** · phonemic ۱ (PDF 164) · **index ۲۴** · back-cover ۱ (PDF 189).
- **پوشش ۶۰ یونیت:** **۶۰/۶۰ کامل** — هر یونیت N: چپ PDF 7+2N (unit==N · side=presentation · unitTitle حاضر) و راست PDF 8+2N (unit==N · side=exercises) — **صفر گپ، صفر ناهم‌خوانی unit/side** — فرمول یونیت A0 دقیقاً اثبات شد.
- **تمرین‌ها:** ۲۴۸ بلوک تمرین با ۱٬۶۲۸ آیتم خطی در صفحات side=exercises (میانگین ~۴.۱ تمرین/یونیت — سازگار با مشاهدهٔ A0: ۴ تمرین در یونیت ۱ با ۸ واریانت).
- **Key چاپی:** ۳۵/۳۵ صفحه (PDF 129..163 — چاپی ۱۲۶..۱۶۰) همه kind=key — پاسخ‌های inline با بلوک answer + برچسب تمرین (۱.۱..۶۰.۴) + برچسب‌های Unit N — عین ساختار مشاهدهٔ A0 (پرانتز نوع + underline).
- **Index:** ۲۴ صفحهٔ kind=index (PDF 165..188 — چاپی ۱۶۲..۱۸۵) با **۲٬۵۲۱ خط ورودی** verbatim (فرمت «اصطلاح … شمارهٔ یونیت» — سربرگ Index «Unit numbers not page numbers» رونویسی شد) + PDF 189 جلد عقب.
- **phonemic:** PDF 164 (فوتر ۱۶۱) — List of phonemic symbols.

### §B-۱ فهرست کامل ۶۰ عنوان یونیت (استخراج verbatim از کپچر چپ‌صفحه‌ها)

Learning about idioms: 1 What are idioms? · 2 When and how are idioms used? · 3 Using reference resources · 4 Common metaphors in idioms · 5 Using idioms accurately · 6 Playing with idioms · 7 Idioms from other varieties of English · 8 New idioms — Types of idiom: 9 Similes · 10 Binomials · 11 Proverbs · 12 Euphemisms · 13 Clichés and fixed statements · 14 Other languages — Topic areas: 15 Sailing · 16 War and conflict · 17 Transport · 18 Animals · 19 Parts of the body · 20 Games and sport · 21 Ancient myths and history · 22 Shakespeare · 23 Literature · 24 Science and technology — Talk about: 25 Films, plays and books · 26 Relationships – friends and family · 27 People – character and behaviour · 28 People – appearance · 29 Crime and punishment · 30 Work · 31 Business news · 32 Business meetings · 33 Money · 34 Society · 35 Daily life · 36 Positive feelings · 37 Negative feelings · 38 Problems — Used in: 39 Journalism · 40 Advertising · 41 Formal writing — Conversation: 42 Advising and warning · 43 Telling stories · 44 Responding to what people say · 45 Agreeing and disagreeing · 46 Expressing success and failure · 47 Emphasising — Keywords: 48 Play and game · 49 Half · 50 Two · 51 All · 52 No · 53 Hand · 54 Heart · 55 Life and live · 56 Dead and death · 57 Mind · 58 Hard · 59 Fall · 60 Own.

- **مطابقت با پیش‌بینی §۱ نقشه:** هفت بخش دقیقاً ۱–۸ · ۹–۱۴ · ۱۵–۲۴ · ۲۵–۳۸ · ۳۹–۴۱ · ۴۲–۴۷ · ۴۸–۶۰ با کلیدواژه‌های Play/Half/Two/All/No/Hand/Heart/Life/Dead/Mind/Hard/Fall/Own — عین TOC چاپی؛ انحراف صفر.

---

## §C قرارداد فوتر مکشوف — تثبیت نهایی آفست (مادهٔ §۳ نقشه)

| قلم | مقدار |
|---|---|
| قرارداد مکشوف (مود تجربی ۱۸۳ صفحهٔ دارای فوتر) | **footer = pdf − 3** (معادل کاندید A0: «چاپی N = PDF N+3») |
| histogram دلتا | {−3: 183} — **صفر دلتای دیگر، صفر مغایرت** |
| footer=null (ساختاری — خارج از سنجه) | ۶ صفحه: PDF 1–2 (جلد) · PDF 3 (کپی‌رایت) · PDF 4 (بازکنندهٔ TOC — folio سرکوب‌شده) · PDF 174 (ادامهٔ Index — folio سرکوب‌شده) · PDF 189 (جلد عقب) |
| لنگرهای پروب A1 (پیشا-sweep) | PDF 9→6 · 10→7 · 67→64 (Unit 30 چپ «Work») · 129→126 (Key) · 131→128 (Key) · 164→161 (phonemic) · 165→162 (Index) · 186→183 · 187→184 · 188→185 — **۱۰/۱۰ سره** — اثبات: `docs/qa/iiu-adv-a1-offset-proof-2026-12-11.json` |
| دم کتاب (مادهٔ §۳ نقشه) | تثبیت شد: Index تا چاپی ۱۸۵ (PDF 188) ادامه دارد؛ PDF 189 جلد عقب بدون فوتر شماره‌دار — رفتار سه برگ پایانی منحل شد |
| Key/phonemic/Index boundary | Key = PDF 129..163 (۳۵ صفحه) · phonemic = PDF 164 · Index = PDF 165..188 (۲۴ صفحه) — دقیقاً عین پیش‌بینی §۱ نقشه |

---

## §D فهرست انحرافات خام (صفر اصلاح خاموش — همه در کپچر دست‌نخورده‌اند)

1. **PDF 13 برچسب pageKind=`using-this-book` (بجای `unit`)** — کشف مکانیکی census؛ اما `unit=3` · `side=presentation` · فوتر ۱۰ · عنوان «Using reference resources» همگی صحیح رونویسی شدند — علت قابل‌اتکا: عنوان یونیت ۳ با نام بخش پیشا-متن هم‌ریشه است و طبقه‌بند VLM را منحرف کرده — **صفر اثر داده‌ای** (A2 از فیلدهای unit/side استفاده می‌کند نه pageKind) — ثبت صادقانه.
2. **PDF 174 (Index) footer=null** در حالی‌که همسایه‌هایش فوتر دارند — الگوی folio-suppressed در صفحات ادامهٔ بخش (هم‌الگوی PDF 4 در TOC) — ساختاری، خارج از سنجهٔ دلتا، ثبت شد.
3. **`[?]` ×۴** — جاهای نامشخص رونویسی با برچسب قراردادی (نرخ ۰.۰۵۶٪) — محل‌ها در کپچر قابل‌بازبینی؛ رفع ابهام کاندید بازداوری G1/A2.
4. **گروه‌بندی بلوکی Index:** فقط ۳۷ بلوک kind=index-entry اما ۲٬۵۲۱ خط ورودی — VLM چند ورودی را در بلوک واحد گروه کرده؛ خطوط verbatim محفوظ‌اند — شکستن per-entry کار پارس A2 است (در دامنهٔ G2، نه A1).
5. **verify2 صفحهٔ ۲ FLAG** — شباهت واژه‌سطح ۰.۸۴ (زیر آستانهٔ ۰.۸۵ به میزان ۰.۰۱) — تنها تفاوت: pass-1 یک خط توصیف لوگو («Cambridge University Press logo with coat of arms») در خطوط آورد که pass-2 به pictures برد — **متن واقعی جلد بایت‌به‌بیت یکسان** — صفحهٔ بیرون-دامنهٔ A2 — ثبت صادقانه بدون رأی‌گیری خاموش.
6. **باگ مقایسهٔ فوتر-null در اسکریپت verify2 (یافت/اصلاح/ثبت):** نگارش اول fallbackهای متفاوت `"x"/"y"` داشت که صفحات footer=null را کاذب FLAG می‌کرد (PDF 189 قربانی آن بود) — اصلاح به fallback یکسان؛ هر دو حکم در JSON ثبت شد (`verdictInitial` در برابر `verdict`) — شفافیت کامل، صفر باز-رونویسی.
7. **حادثهٔ محیطی API (الگوی ثبت‌شدهٔ rw1-A4):** سقوط‌های متناوب z-ai vision در پنجره‌های ~۱ دقیقه‌ای — پاس اول ۳۰ صفحه ناموفق (۱۷٪) با ۳ کارگر هم‌زمان و backoff کوتاه؛ کنترل: کاهش هم‌زمانی به ۲ + ارتقای اسکریپت به ۵ تلاش/backoff تا ۱۵۰ث + دو دور بازپرداخت ⇒ **۱۸۹/۱۸۹ ok همگرا شد** — همهٔ تلاش‌ها/زمان‌ها در پروونانس هر صفحه ثبت است.
8. **دفاع مسیر کپچر:** اسکیمای پرامپت ۸ واریانت تمرین مشاهدهٔ A0 را پوشش داد (label-type داستانی در خطوط · underline · MCQ · headline · T/F · gap-fill · تطبیق معنی · تطبیق تعریف — همه به‌صورت بلوک exercise/answer + خطوط verbatim با نشانگرها) — واریانت تاکسونومی کامل در A2 نهایی می‌شود (مادهٔ §۲ نقشه).

---

## §E نمونه‌گیری راستی‌آزمایی دومرحله‌ای (پوشش ≠ صحت — برچسب صادقانه)

- **نمونه:** ۱۲ صفحه ≈ ۶.۳٪ پراکنده بر همهٔ kinds — [2 · 5 · 9 · 12 · 45 · 56 · 78 · 100 · 140 · 155 · 172 · 189] — رونویسی مستقل دوم با همان پرامپت، بدون دسترسی به pass-1.
- **حکم پسا-اصلاح باگ §D-۶: PASS ۱۱/۱۲** — همهٔ صفحات فوتر/pageKind/unit/side برابر؛ شباهت واژه‌سطح (Jaccard نرمال‌شدهٔ بدون نشانه‌گذاری): میانه ≈ ۰.۹۵ (بازهٔ ۰.۸۴–۱.۰۰) — صفحات Key (۰.۸۵–۰.۸۶) پایین‌ترین‌اند (جمله‌های توضیح بلند کلید — واریانس ترتیب‌واژه‌ای طبیعی دو رونویسی).
- **FLAG باقی‌مانده ×۱:** صفحهٔ ۲ (§D-۵) — بی‌اثر برای downstream.
- **صادق‌گویی قراردادی:** pass-2 معیار طلایی نیست — خودش رونویسی VLM است؛ نتیجه = **سازگاری بین‌دوگذر**، نه اثبات صحت مطلق؛ صحت نهایی در A2 (پارس مکانیکی + رندر) و بازداوری G1/A2 سنجیده می‌شود. لایهٔ کپچر pass-1 بایت‌به‌بیت دست‌نخورده ماند — صفر ادغام خاموش (عین قاعدهٔ TYV G1-S44).

---

## §F گام بعدی مجاز

- **رأی مالک G1** روی این مواد ⇒ در صورت رأی مثبت: **A2 پارس ساختاری** (مکانیکی صفر-AI از کپچر A1 با اسکریپت بازتولیدپذیر fail-closed ⇒ قرارداد پیشنهادی `src/data/iiu-adv/` [types + units/iiu-u01..60.json lazy-chunk + index — **UNWIRED (A5 ⛔)**] + بستهٔ G2 با رأی‌های §D نقشه + رندر نمونه).
- گیت‌های ایستادهٔ پابرجا دست‌نخورده: **A5-iiu-adv ⛔ unwired تا فرمان صریح مالک** · رجیستری قفسهٔ ۲۰کتابه دست‌نخورده · `iiu-adv` در هیچ رجیستری/db/UI وارد نشده · FA-REVIEWED = صفر · G3 ③⑥ · O2 (صفر دانلود صوت/تصویر — کپچر فقط از PDF مالک) · U1 refund ⛔ · R13/R6/R8/R9 ⛔ · نقشهٔ rw1 دست‌نخورده (گام بعدی مجاز آن: G5).
