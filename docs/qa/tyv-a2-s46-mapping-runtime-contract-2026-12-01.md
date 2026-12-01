# A2-S46 — طرح نگاشت کپچر⇒قرارداد runtime (tyv-a2-v1) + نمونهٔ پارس‌شدهٔ یک تست per book — سری TYV

> **نوع سند:** مادهٔ اجرایی گام A2-S46 (عین دفتر گام‌های کوچک 02 §۳ ردیف اول) — پذیرش گام: «نمونه کنار رندر PDF برای مالک»
> **فرمان مالک:** «گام بعدی مجاز A2-S46 خواهد بود (عین دفتر 02 §۳). گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری]» — trace `1a23278108f3ecb1` — channel `zai-web` — ۱۴۰۵/۹/۱۰ (۲۰۲۶-۱۲-۰۱)
> **پیش‌شرط این گام:** رأی ① مالک در دروازهٔ G1 (پذیرش A1 ۴۸۹/۴۸۹ + مجوز آغاز A2) — همین فرمان مالک رأی ① را اعطا کرد؛ رأی‌های ②③④⑤ گزارش G1 (§F) مصوب نشده‌اند و در این گام هیچ‌کدام اعمال نشدند (فقط ثبت).
> **وضعیت پیشا-گام:** بازیابی ۵۷ (ریست پنهان ۵۷م — الگوی ۳۱..۵۶ — HEAD بازگشته `193269b` دورهٔ O6 درحالی‌که ریموت = `a940322` پسا-بستهٔ G1 — صفرتلفاتی با اثبات `docs/qa/recovery57-proof-2026-12-01.json` — HEAD پسا-بازیابی = ریموت بایت‌به‌بیت) — درخت پاک ۰/۰ — db `67bd7e93…`/2,588,672B == ریموت — ۴ PDF == ثابت‌های intake — A1 = ۴۸۹/۴۸۹ روی دیسک.

---

## §A قرارداد خروجی tyv-a2-v1 (اسکیمای runtime)

پارس A2 خروجی JSON per book می‌سازد (`docs/qa/tyv-a2-parse-<book>-<date>.json` در A2-S47..S50) با این موجودیت‌ها — فقط ساختارِ چاپ‌شده، صفر ساختارِ ساخته‌شده (عین اصل O3=S2 در سطح ساختار):

| موجودیت | تعریف | منبع کپچر | قاعده |
|---|---|---|---|
| `test` | یک تست چاپی با هدر صریح («1 / Work and jobs» یا badge «Test 1») | `transcription.testNumber/testTitle` | `numberLabel` = عین هدر چاپی؛ `kind:"test"` |
| `test-group` | واحد مرکب چندتستی روی یک صفحه (PRI «TESTS 1–3») | `testNumber:"1-3"` + بنر `TESTS` | یک واحد با یک فضای شناسهٔ تمرین (`1–3.N`) — §G |
| `summary-test` | Summary Testها (biz ×4 — واحدهای چندصفحه‌ای مرکب) | هدر «Summary Test N» (p22/p43/p64) + صفحات بی‌هدر با ادامهٔ ids | `kind:"summary-test"`؛ `numberLabel` از `testTitle` (مکانیکی)؛ ids خام حفظ — §H |
| `exercise` | تمرین چاپی با شمارهٔ چاپی + نمره + دستور | `exercises[]` (id/marks/instruction) | `printedId` verbatim؛ `marksValue` مکانیکی از «N marks» |
| `item` | آیتم/سطر تمرین | `exercises[].items[]` | `text` همیشه verbatim (حتی با شمارهٔ چاپی)؛ `n` مشتق مکانیکی (شمارهٔ چاپی یا `E` برای Example یا null)؛ `gaps` = شمار توالی‌های نقطه‌ای ≥۳ |
| `box` | باکس/بانک واژه/یادداشت | `boxesAndLists[]` | `kind:"word-bank"|"note"` — CURATED با استناد رندر (§E)؛ نوار امتیازِ کپچرشده در باکس‌ها مکانیکی به score جابه‌جا می‌شود |
| `picture` | توصیف VLM جدول/شبکهٔ صلیب‌واژه/تصویر | `pictures[]` | `role:"table"|"crossword-grid"|"illustration"`؛ اتصال به تمرین CURATED (§E)؛ رندر گرافیک در وب‌اپ = رأی G3 (عین دفتر 02 §۴) |
| `banner` | بنر «TEST/TESTS» | `unclassified` (توکن دقیق) | مکانیکی |
| `unit-crossref` | جعبهٔ «➔ Unit 4» (UPP) | `unclassified` | مکانیکی — پیوند تست↔واحد VIU |
| `units-ref` | جملهٔ «This first page tests vocabulary from Units 1–3…» (PRI) | `unclassified` | مکانیکی با regex Units X–Y |
| `score` | «Total 22 / Target 16+» + «Your score /N» | `unclassified` (+ جابه‌جایی از باکس‌ها) | مکانیکی؛ `marksArithmetic.pass` = (جمع نمرات تمرین‌ها == baseline چاپی) |
| `page` + `footer` | صفحهٔ PDF + فوتر چاپی + قرارداد per book | `provenance` + `transcription.footer` | انحراف فقط ثبت می‌شود (§F) |
| `uncertainty` | برچسب [؟] خام A1 | داخل متن آیتم‌ها | حفظ برچسب — رأی ④ در انتظار؛ صفر ادغام خاموش |

قواعد ثابت قرارداد:
1. **متن verbatim** — هر `text` عین رشتهٔ کپچر A1 است؛ مشتقات (`n`/`gaps`/`marksValue`) جداگانه و مکانیکی‌اند.
2. **صفر ادغام خاموش** — هیچ مقدار از دو منبع ترکیب نمی‌شود؛ هر جابه‌جایی (مثل نوار امتیاز در باکس) در `reclassifications[]` ثبت است.
3. **provenance** — هر فایل پارس: `captureSource` (مسیر کپچر + `renderSha256` 300DPI A1 + DPI + مدل + promptVersion) + `viewRender` (رندر نمایشی 110DPI برای مالک — SHA خودش).
4. **gated votes** — رأی‌های ②③④⑤ گزارش G1 در فیلد `pendingVotes` هر خروجی A2 منعکس می‌شود تا هیچ‌گاه به‌عنوان مصوب خوانده نشوند.

## §C جدول نگاشت کپچر⇒قرارداد (عناصر هفت‌گانهٔ دفتر 02 §۳)

| عنصر دفتر 02 | در کپچر A1 | در tyv-a2-v1 | وضعیت در نمونه‌ها |
|---|---|---|---|
| تست | `testNumber:"1"` + `testTitle` | `identity.kind:"test"` + `numberLabel` | biz/elem/upp Test 1 ✅ |
| تمرین | `exercises[]` | `exercises[].printedId/marks/instruction` | biz 4 · elem 3 · pri 6 · upp 4 ✅ |
| آیتم | `exercises[].items[]` | `items[].text/n/kind/gaps` | biz 20 · elem 28 · pri 46 · upp 31 ✅ |
| باکس | `boxesAndLists[]` | `boxes[].kind/text/bindTo` (CURATED) | biz 2 · upp 2 (هر دو `note`) · pri 0 (نوار امتیاز → score) ✅ |
| تصویر | `pictures[]` | `pictures[].role/description/bindTo` (CURATED) | biz 1 جدول · elem 1 صلیب‌واژه · pri 1 جدول · upp 0 ✅ |
| Summary Test | هدر «Summary Test N» + صفحات مرکب | `kind:"summary-test"` (§H) | خارج از نمونه‌ها — قاعده ثبت شد (biz ×4) |
| Banner Tests 1–3 | بنر `TESTS` + `testNumber:"1-3"` + `units-ref` | `kind:"test-group"` + `banner` + `unitsRef` (§G) | pri p7 ✅ — انحراف برآورد نقشه‌راه ثبت شد |

انواع آیتم (CURATED per تمرین — هرکدام با مستند رندر): `gap-fill` · `dialogue-gap-fill` · `tick-table` (options FT/PT/P/T) · `yes-no` (options YES/NO) · `crossword-clues` · `slash-choice` · `match` (+ `match.leftCount` CURATED) · `table` · `find-in-text` · `word-list` · `open-question` · `example` (مکانیکی از پیشوند «Example:»).

## §D قواعد مکانیکی (regex اعلان‌شده — بازتولیدپذیر)

| قاعده | الگو | مقصد |
|---|---|---|
| Total | `^Total (\d+)$` | `score.total` |
| Target | `^Target (.+)$` | `score.target` |
| Your score | `^Your score\s*/\s*(\d+)$` | `score.scoredTotal` |
| بنر | توکن دقیق `TEST`/`TESTS` | `identity.banner` |
| crossref واحد | `^➔\s*Unit (\d+)$` | `identity.unitCrossref` |
| بازهٔ واحدها | `^This first page tests vocabulary from Units (\d+)[–-](\d+)` | `identity.unitsRef` |
| نوار کتاب | `^Test (Your\|your) English Vocabulary in Use` | `identity.footerBand` |
| شمارهٔ آیتم | `^(\d+)\s+` / پیشوند `Example:` | `item.n` (`E` برای مثال) |
| جای خالی | `/\.{3,}/g` | `item.gaps` |
| نمره | `(\d+)\s*marks?` | `exercise.marksValue` |
| نوار امتیاز در باکس | `/Your score/i` در `boxesAndLists` | جابه‌جایی مکانیکی به score + ثبت در `reclassifications[]` (رخ داد: pri p7) |

## §E اتصال‌های CURATED اعلان‌شده (باکس/تصویر→تمرین — با استناد رندر)

اتصال باکس/تصویر به تمرین از رندر PDF استخراج می‌شود و به‌صورت جدول اعلان‌شده در اسکریپت tracked ثبت است (نه حدس خاموش):

| کتاب/صفحه | اتصال | استناد |
|---|---|---|
| biz p4 | باکس `deal/responsible/work/job/manage/under/of/responsibility` → تمرین 1.1 (باکس سمت‌راست) | رندر `biz-test1-04.png` |
| biz p4 | باکس `at for in of off on get to` → تمرین 1.3 (درون‌خطی زیر دستور) | رندر `biz-test1-04.png` |
| biz p4 | جدول FT/PT/P/T → تمرین 1.2 | رندر `biz-test1-04.png` |
| elem p8 | شبکهٔ صلیب‌واژه → تمرین 1.2 (سرنوشت رندر گرافیک = رأی G3) | رندر `elem-test1-08.png` |
| pri p7 | جدول Verb|Noun → تمرین 1-3.5 | رندر `pri-tests1-3-007.png` |
| pri p7 | تمرین 1-3.3 match — leftCount=4 (فعل‌های 1..4 چپ + ۸ اسم بی‌شماره راست) | رندر `pri-tests1-3-007.png` |
| upp p9 | باکس «The aim of this book…» → تمرین 1.1 (`kind:"note"` — بانک واژه نیست) | رندر `upp-test1-009.png` |
| upp p9 | باکس «English has a very large vocabulary…» → تمرین 1.4 (درون آیتم‌ها میان 6 و 7) | رندر `upp-test1-009.png` |

## §F قرارداد فوتر per book + سیاست انحراف (رأی ② اعمال نشد)

قرارداد مکشوف census (G1-S43 — ملاک حاکم): **BIZ pdf+3 · ELEM pdf−1 · PRI pdf−2 · UPP pdf−3**.

در نمونهٔ PRI (pdf7) فوتر کپچرشده = **6** درحالی‌که قرارداد ⇒ **5** — انحراف فقط ثبت شد (`pages[0].footerDeviation` با policy «فقط ثبت — صفر تصحیح — منوط به رأی ② مالک — گزارش G1 §D-۲»). صفحات افتتاحیهٔ PRI و سرنوشت p13/p141 در A2-S47 (پارس کامل pri) با همان سیاست ثبت می‌شوند تا رأی ② صادر شود.

## §G انحراف نقشه‌راه ثبت‌شده: PRI «Tests 1–3» — مادهٔ رأی G2

**برآورد نقشه‌راه مادر (§۵ بند ۸):** «banner «Tests 1–3» در A2 باید به سه تست تجزیه شود».

**واقعیت چاپی اندازه‌گیری‌شده (A1 + رندر + کلید):**
1. صفحهٔ pdf7 یک واحد مرکب است: بنر «TESTS 1–3» + عنوان «Learning and recording vocabulary» + جملهٔ «This first page tests vocabulary from Units 1–3 of English Vocabulary in Use.»
2. تمرین‌ها با شناسهٔ چاپی **1–3.1..1–3.6** (یک فضای شماره‌گذاری واحد؛ نمرات 5+5+4+5+5+6=30 با یک نوار امتیاز «Your score /30»).
3. کلید چاپی نیز همین قالب ترکیبی را دارد: `pri p106` شامل ids **«1–3.1»..«1–3.6»** در یک بلوک واحد پیش از Test 4.
4. هیچ هدر چاپی «Test 1/2/3» یا مرز چاپی برای تفکیک سه تست روی صفحه وجود ندارد.

**تصمیم canonical این گام:** پارس به‌صورت واحد مرکب `kind:"test-group"` (عین چاپ) — تجزیهٔ سه‌تایی بدون شواهد چاپی = القای ساختار (خلاف اصل صفر ساختارِ ساخته‌شده). این انحرافِ برآورد-نقشه‌راه-از-واقعیت-چاپی عین الگوی تصحیح census در G1 (سربرگ ۱۶۰مین: «census ملاک حاکم») است و در `roadmapDeviations[]` نمونهٔ pri ثبت شد — **مالک در G2 می‌تواند تجزیهٔ سه‌تایی با قاعدهٔ تعیین مرز را فرمان دهد یا وضعیت مرکب را تأیید کند.**

## §H Summary Test و واحدهای مرکب (قواعد برای A2-S47..S50)

- biz ×4 Summary Test — واحدهای چندصفحه‌ای با هدر فقط روی صفحهٔ صریح (p22 «Summary Test 1» — p43 — p64 «Summary Test 3» — بازهٔ «63-66, Summary Test 4») — عین قرارداد چندصفحه‌ای A1 («testTitle فقط صفحهٔ هدر صریح»).
- قاعدهٔ A2: `kind:"summary-test"`؛ `numberLabel` مکانیکی از `testTitle` («Summary Test N»)؛ مقدار خام `testNumber` کپچر (حتی ناهمخوان مثل «3» در p63) بدون دست‌کاری در `rawTestNumber` حفظ می‌شود؛ `pages[]` همهٔ صفحات واحد؛ ids تمرین عین خام (p21: «4","5","6» · p22: «7","8","9»).

## §I سیاست [؟]×۸۰ (رأی ④ در انتظار)

برچسب [؟] خام A1 (۸۰ مورد سراسری — 0.569%) حفظ می‌شود به‌صورت برچسب بازبینی — صفر ادغام خاموش، صفر گذر سوم خودکار. در چهار نمونهٔ این گام: **صفر مورد [؟]** (`uncertainty.foundInSample=0` — بررسی مکانیکی).

## §J نمونه‌ها کنار رندر PDF (پذیرش گام — برای مالک)

| کتاب | تست نمونه | صفحهٔ pdf (footer) | کپچر A1 | رندر نمایشی 110DPI | نمونهٔ پارس tyv-a2-v1 | آمار |
|---|---|---|---|---|---|---|
| tyv-biz | Test 1 «Work and jobs» | 4 (7) | `docs/qa/tyv-capture-biz/a1/page-004.json` | `docs/qa/tyv-a2-sample-render/biz-test1-04.png` | `docs/qa/tyv-a2-sample-biz-2026-12-01.json` | 4 تمرین · 20 آیتم · 2 باکس · 1 جدول · 22/22 نمره ✅ |
| tyv-elem | Test 1 «The family» | 8 (7) | `docs/qa/tyv-capture-elem/a1/page-008.json` | `docs/qa/tyv-a2-sample-render/elem-test1-08.png` | `docs/qa/tyv-a2-sample-elem-2026-12-01.json` | 3 تمرین · 28 آیتم · 1 صلیب‌واژه · 30/30 نمره ✅ |
| tyv-pri | Tests 1–3 «Learning and recording vocabulary» (واحد مرکب) | 7 (6 — انحراف ثبت‌شده از 5) | `docs/qa/tyv-capture-pri/a1/page-007.json` | `docs/qa/tyv-a2-sample-render/pri-tests1-3-007.png` | `docs/qa/tyv-a2-sample-pri-2026-12-01.json` | 6 تمرین · 46 آیتم · 1 جدول · 30/30 نمره ✅ |
| tyv-upp | Test 1 «Names of English language words» (➔ Unit 4) | 9 (6) | `docs/qa/tyv-capture-upp/a1/page-009.json` | `docs/qa/tyv-a2-sample-render/upp-test1-009.png` | `docs/qa/tyv-a2-sample-upp-2026-12-01.json` | 4 تمرین · 31 آیتم · 2 باکس یادداشت · 40/40 نمره ✅ |

اثبات مکانیکی (`docs/qa/tyv-a2-sample-parse-proof-2026-12-01.json`): `marksArithmeticAllPass=true` (4/4) · `uncertaintyAllZero=true` · `footerDeviationsRegisteredNotCorrected=[tyv-pri]` · صفر نوشتن در کپچرها.

## §K مواد رأی G2 (پس از A2-S47..S50) — پیش‌ثبت از این گام

1. تأیید قرارداد tyv-a2-v1 و قواعد §D (مکانیکی) و §E (CURATED).
2. رأی §G — PRI «Tests 1–3»: وضعیت مرکب (پیشنهاد GLM) یا تجزیهٔ سه‌تایی با قاعدهٔ مرز.
3. رأی‌های معلق G1 (②③④⑤) — در هر نقطهٔ A2 قابل اعمال پس از صدور.
4. سرنوشت رندر گرافیک صلیب‌واژه/جدول‌ها در وب‌اپ (به G3 موکول — عین دفتر 02 §۴).

## §L بازتولید از Clone صرف

```
bun scripts/tyv-a2-sample-parse.mjs        # هر ۴ نمونه + proof (کپچرها و رندرها tracked)
bun scripts/tyv-a2-sample-parse.mjs pri    # تک‌کتاب (سوئیچ نرم‌افزاری داخل اسکریپت: حلقهٔ books)
```

رندرهای نمایشی از PDFهای نزد مالک (SHA256 == ثابت‌های intake): `pdftoppm -gray -r 110 -f <page> -l <page> <pdf> docs/qa/tyv-a2-sample-render/<book>-test1`.

---

**وضعیت پایان گام:** A2-S46 کامل شد — گام بعدی طبق دفتر 02 §۳ = A2-S47..S50 (پارس کامل هر کتاب — یک پرامپت per book) — **گیت G2 مالک پس از آن** — گیت‌های A3..A6 و ایستنده‌های R3-e/FA-REVIEWED/G5 دست‌نخورده — توقف گیت‌دار.
