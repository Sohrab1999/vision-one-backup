# بستهٔ دروازهٔ G2 — ارائهٔ نمونهٔ پارس‌شده + رندر مقایسه‌ای — سری TYV

> **نوع سند:** بستهٔ ارائهٔ دروازهٔ G2 (گیت مالک پس از A2-S47..S50 — عین دفتر گام‌های کوچک 02 §۳ ردیف G2: «ارائهٔ نمونهٔ پارس‌شده + رندر مقایسه‌ای — **مالک**»)
> **فرمان مالک:** «گام بعدی رو شروع کن و نقشه راه رو آپدیت کن و در انتها [الزام حیاتی پایداری کامل — ۱۰بندی]» + نقل توقف گیت‌دار («گام بعدی مجاز: گیت G2 شما (نمونهٔ پارس‌شده + رندر مقایسه‌ای) — مواد آماده: ۴ نمونهٔ S46 کنار رندرهای نمایشی + ۴ پارس کامل این گام + آمار تقاطع») — trace `1a2376abd1241fdd` — channel `zai-web` — ۱۴۰۵/۹/۱۱ (۲۰۲۶-۱۲-۰۲)
> **وضعیت پیشا-گام:** نشست تمیز بدون ریست پنهان — HEAD پیشا-گام = `c891a5e` (ثبت اثبات §۱۰-۷ پسا-A2-S47..S50) == ریموت `backup/main` بایت‌به‌بیت (اثبات `git ls-remote`) — porcelain ۰/۰ — db/هوک دست‌خوردهٔ صفر — PDFهای منبع هر چهار کتاب == ثابت‌های intake (biz `296197b7…` · elem `bbe34425…` · pri `89a8cd2c…` · upp `e4014bdf…` — اثبات §C) — A1 = ۴۸۹/۴۸۹ روی دیسک — A2-S47..S50 CLOSED.
> **نکتهٔ شفافیت (عین الگوی گام پیشین):** این گام صفر تغییر کد محصول دارد (خط لولهٔ دادهٔ CLI + مستندات) — اعتبارسنجی تعاملی مرورگر برای آن موضوعیت ندارد — اثبات صحت این بسته = رندرهای واقعی `pdftoppm` با SHA ثبت‌شده (§C) + ارجاع به proof پاریتهٔ ۲۴/۲۴ با census (§D).

---

## §A تعریف گیت و پیش‌ثبت مواد

- گیت G2 طبق دفتر 02 §۳: **ارائهٔ نمونهٔ پارس‌شده + رندر مقایسه‌ای → رأی مالک**. این سند فقط مواد را ارائه می‌کند — هیچ رأیی اعمال نشده و هیچ داده‌ای تغییر نکرده است (صفر تغییر کپچر/پارس/اسکریپت/کد محصول).
- مواد رأی G2 پیش‌ثبت از گام A2-S46 — **§K سند `docs/qa/tyv-a2-s46-mapping-runtime-contract-2026-12-01.md`** — عین چهار بند:
  1. تأیید قرارداد `tyv-a2-v1` و قواعد §D (مکانیکی) و §E (CURATED) و الحاقات جدید.
  2. رأی §G — PRI «Tests 1–3» مرکب یا تجزیهٔ سه‌تایی.
  3. رأی‌های معلق G1 (②③④۵ — هیچ‌کدام اعمال نشد).
  4. سرنوشت رندر گرافیک (G3).
- مواد مرور آماده (طبق توقف گیت‌دار): **۴ نمونهٔ S46 کنار رندرهای نمایشی + ۴ پارس کامل S47..S50 + آمار تقاطع** — همگی در §B/§D همین سند نشانی و جدول‌سازی شده‌اند؛ §C **ده رندر مقایسه‌ای مکمل** برای انواع واحدیِ جدیدِ پارس کامل می‌افزاید (biz ST1 + pri Test8 + pri کلید + upp Test17 + upp کلید).

## §B مواد مرور per book — نمونهٔ S46 + پارس کامل S47..S50

| کتاب | تست نمونهٔ S46 | صفحهٔ pdf (فوتر) | کپچر A1 | رندر نمایشی S46 | نمونهٔ JSON (tyv-a2-v1) | پارس کامل JSON | آمار پارس کامل |
|---|---|---|---|---|---|---|---|
| tyv-biz | Test 1 «Work and jobs» | 4 (7) | `docs/qa/tyv-capture-biz/a1/page-004.json` | `docs/qa/tyv-a2-sample-render/biz-test1-04.png` | `docs/qa/tyv-a2-sample-biz-2026-12-01.json` | `docs/qa/tyv-a2-parse-biz-2026-12-02.json` | **۷۰ واحد** = ۶۶ test + **۴ summary-test** — ST1 p20..p23 (۴ واریانت هدر) · ST2 p40..p43 · ST3 p63..p66 · ST4 p82..p85 — 424 تمرین/2,097 آیتم |
| tyv-elem | Test 1 «The family» | 8 (7) | `docs/qa/tyv-capture-elem/a1/page-008.json` | `docs/qa/tyv-a2-sample-render/elem-test1-08.png` | `docs/qa/tyv-a2-sample-elem-2026-12-01.json` | `docs/qa/tyv-a2-parse-elem-2026-12-02.json` | **۶۰ واحد** = ۶۰ test تک‌صفحه‌ای — 387 تمرین/2,773 آیتم |
| tyv-pri | Tests 1–3 «Learning and recording vocabulary» (واحد مرکب) | 7 (6 — انحراف فقط ثبت) | `docs/qa/tyv-capture-pri/a1/page-007.json` | `docs/qa/tyv-a2-sample-render/pri-tests1-3-007.png` | `docs/qa/tyv-a2-sample-pri-2026-12-01.json` | `docs/qa/tyv-a2-parse-pri-2026-12-02.json` | **۹۸ واحد** = ۹۷ test + **۱ test-group** (بنر TESTS + unitsRef «1–3») — Test 8 دوصفحه‌ای p12/p13 — 782 تمرین/4,501 آیتم |
| tyv-upp | Test 1 «Names of English language words» (➔ Unit 4) | 9 (6) | `docs/qa/tyv-capture-upp/a1/page-009.json` | `docs/qa/tyv-a2-sample-render/upp-test1-009.png` | `docs/qa/tyv-a2-sample-upp-2026-12-01.json` | `docs/qa/tyv-a2-parse-upp-2026-12-02.json` | **۹۰ واحد** = ۹۰ test (۴ تست دوصفحه‌ای: 17/18/19/46) — 697 تمرین/4,680 آیتم |

- proof نمونه‌ها (`docs/qa/tyv-a2-sample-parse-proof-2026-12-01.json`): `marksArithmeticAllPass=true` (۴/۴) · `uncertaintyAllZero=true` (صفر [؟] در نمونه‌ها) · `footerDeviationsRegisteredNotCorrected=[tyv-pri]`.
- الحاقات اعلان‌شدهٔ S47..S50 (قابل رأی در بند ①): **A1-scorePair** («Your score» + «/N» مجاور ⇒ `score.scoredTotal`) · **kind پیش‌فرض آیتم بدون کوریشن = «plain»** (عین نمونهٔ مصوب S46) · **numberLabel verbatim** (خط تیرهٔ خام «1-3» صفر نرمال‌سازی).
- اتصال باکس/تصویر به تمرین فقط از جدول CURATED §E سند S46 (۸ اتصال) — مابقی `curated:false/pendingCuration:true` — صفر حدس خاموش.

## §C رندرهای مقایسه‌ای این بسته (۱۰ رندر NEW — 110DPI grayscale)

رندرهای §B (چهار رندر نمایشی S46) نمونهٔ هر کتاب را پوشش می‌دهند؛ رندرهای زیر **مکمل مقایسه‌ای این گام** برای انواع واحدی‌اند که فقط در پارس کامل S47..S50 ظاهر شدند (summary-test چندصفحه‌ای · تست دوصفحه‌ای · ناحیهٔ کلید). همه با `pdftoppm -gray -r 110 -png` از PDF منبع tracked با **SHA == ثابت‌های intake** (biz `296197b7…` · pri `89a8cd2c…` · upp `e4014bdf…`) — رندر نمایشی جایگزین پروونانس 300DPI A1 نیست (لنگر: `renderSha256_DPI300_A1` داخل کپچرها).

**قطعیت پروونانس (آزمایش کنترلی بازتولید):** رندر مجدد 300DPI صفحهٔ ۴ biz با همان روش کپچر ⇒ SHA `a0733674…` == لنگر کپچر بایت‌به‌بیت ⇒ قطعیت ابزار؛ فایل «…-Intermediate.pdf» روی دیسک (`7410acee…` — عین رکورد A0 «۵/۵») واریانت inter-dup است و منبع هیچ کپچری نیست — رندر upp از PDF صحیح tracked «…-Upper Intermediate.pdf» ساخته شد.

| فایل (docs/qa/tyv-a2-g2-render/) | کتاب/صفحه | هدف مرور | SHA256 |
|---|---|---|---|
| `biz-st1-20.png` | biz p20 | هدر واریانت ۱ «Units 1–16 Summary Test 1» + tn خام «1» (منشأ برخورد خام با Test 1) | `ed3bbc55c99397bb9acb0bc1a06d937e61d85c71930d7e307f9a56f38392d9db` |
| `biz-st1-21.png` | biz p21 | صفحهٔ ادامهٔ بی‌هدر — عین قرارداد چندصفحه‌ای A1 | `74f2ade63a07a0ab8ee700312890b1bdcb08dd128f7dc9d334a2b78359735676` |
| `biz-st1-22.png` | biz p22 | هدر واریانت ۲ «Summary Test 1» (منبع `numberLabel` مکانیکی §H سند S46) | `68253e3d712e62e814698b2dcb9f995d4d325f2080310bf53f36a73dafeaec71` |
| `biz-st1-23.png` | biz p23 | پایان واحد + توکن‌های «Your score» + «/75» (الحاق A1-scorePair) + tn نویزی «10» (segNote قاعدهٔ R5) | `56cf36e1c72d4c2363617537a366f21a44401e1edcd101fe0f4c50a5a342ba57` |
| `pri-test8-012.png` | pri p12 | Test 8 دوصفحه‌ای + double-feed شناخته‌شدهٔ G1-S44 + [؟]×۱ + «Your score /30» | `13c18e96677134442ae760d4bdbef43ab33815da16d645b4892fdd9eb07a2dab` |
| `pri-test8-013.png` | pri p13 | ادامهٔ Test 8 + انحراف فوتر ثبت‌شده (۱۷ در برابر انتظار قرارداد ۱۱ — رأی G1-②) + [؟]×۱ | `b0e6ba4750e523de330751c3e2ee61ea902a9d106a4a63d311c0a9306c2758f3` |
| `pri-key-106.png` | pri p106 | بلوک کلید چاپی «1–3.1..1–3.6» در یک واحد — مادهٔ مستقیم رأی ② (§G) | `2b576bf6e01d66f88ec7472f176977633b2fc4e92da01ea59ed9cf30ff5f0da6` |
| `upp-test17-025.png` | upp p25 | آغاز Test 17 دوصفحه‌ای + بنر TEST + crossref ➔ Unit 26 | `563458d3b336696d3c579991a5184507723b45f1977e2987cb42d06dc7cabb11` |
| `upp-test17-026.png` | upp p26 | ادامهٔ Test 17 + آیتم‌های فرعی (a)/(b) + «Your score / 40» | `d7dcb40f84646a5fb7efb36476fda4d94799cb71f3f277f4250ac29afc9e6dd4` |
| `upp-key-125.png` | upp p125 | صفحهٔ کلید با فوتر null — شاهد رأی G1-③ (footer-absent-on-scan) | `b0236e498270a0374ec9c1cb19a7942376f71632b4a05dba897d11c6dd36e7ff` |

## §D آمار تقاطع با census (proof `docs/qa/tyv-a2-parse-proof-2026-12-02.json`)

**پاریتهٔ کامل ۴/۴ کتاب — ۶ سنجه × ۴ = ۲۴/۲۴ equal + فوتر ok/null/mismatch == census بایت‌به‌بیت:**

| سنجه | biz | elem | pri | upp | جمع |
|---|---|---|---|---|---|
| تمرین | 424=424 ✅ | 387=387 ✅ | 782=782 ✅ | 697=697 ✅ | 2,290 |
| آیتم | 2,097=2,097 ✅ | 2,773=2,773 ✅ | 4,501=4,501 ✅ | 4,680=4,680 ✅ | 14,051 |
| باکس | 232=232 ✅ | 151=151 ✅ | 106=106 ✅ | 171=171 ✅ | 660 |
| تصویر | 95=95 ✅ | 192=192 ✅ | 133=133 ✅ | 113=113 ✅ | 533 |
| unc | 512=512 ✅ | 370=370 ✅ | 671=671 ✅ | 814=814 ✅ | 2,367 |
| [؟] | 11=11 ✅ | 19=19 ✅ | 47=47 ✅ | 3=3 ✅ | 80 |
| فوتر ok/null/mismatch | 95/3/0 ✅ | 92/4/0 ✅ | 125/9/0 ✅ (انحراف‌ها فقط ثبت — رأی G1-②) | 148/5/0 ✅ | — |

**حساب نمرات مکانیکی (marksArithmetic — بدون تصحیح):** checked 290 · pass 265 · **fail 25** (biz 5 · elem 2 · pri 15 · upp 3) · nullBaseline **28** (biz 7 · elem 2 · pri 15 · upp 4) — جمع 318 واحد ✓ — نمونهٔ شاخص: `pri-u006` (Test 8 — جمع ۶۰ ≠ /30 — دو-فید p12/p13 گزارش G1-S44 — رندر §C) — فهرست کامل با pages/sum/baseline/exerciseMarks در proof.

**بازهٔ کلید تثبیت‌شده برای A3-S51:** biz p86..p98 (13 صفحه) · elem p68..p93 (26) · pri p106..p139 (34) · upp p103..p151 (49).

## §E یافته‌های ثبت‌شدهٔ صفر-تصحیح (برای اطلاع رأی — هیچ‌کدام اعمال نشد)

1. **برخورد شناسهٔ خام ×5** — biz ×4 (خام «1»..«4» Summary Test == خام تست واحد هم‌شماره) · pri ×1 (خام «34» نویزی p89 با عنوان چاپی «War and peace» متعلق به Test 84 چاپی) — policy: مقدار خام هر واحد حفظ شده — صفر تصحیح.
2. **segNotes ×1** — biz p23 قاعدهٔ R5 (توالی Summary — tn نویزی «10»).
3. **pendingCuration** — ۵۲۵ باکس/۴۷۷ تصویر خارج جدول CURATED §E — در انتظار کوریشن/رأی مالک.
4. **۲۸ واحد بدون baseline چاپی** (`score.marksArithmetic.baseline=null`).
5. **pendingVotes G1 ②③④⑤** در فیلد `pendingVotes` هر ۴ خروجی منعکس — اعمال نشدند.

## §F مواد رأی G2 (عین پیش‌ثبت §K سند S46 — رأی مالک)

- **① قرارداد:** تأیید قرارداد `tyv-a2-v1` و قواعد §D (مکانیکی) و §E (CURATED) و الحاقات اعلان‌شدهٔ S47..S50 (A1-scorePair · kind پیش‌فرض plain · numberLabel verbatim) — مواد: §B/§D این سند + سند S46.
- **② رأی §G — PRI «Tests 1–3»:** (الف) تأیید وضعیت مرکب `kind:"test-group"` [پیشنهاد ثبت‌شده — عین چاپ: بنر TESTS + ids چاپی 1–3.1..1–3.6 + کلید چاپی 1–3.N در p106 + یک نوار امتیاز /30 — رندرها: `pri-tests1-3-007.png` + `pri-key-106.png`] **یا** (ب) فرمان تجزیهٔ سه‌تایی با قاعدهٔ تعیین مرز (القای ساختار — نیازمند رأی صریح مالک).
- **③ رأی‌های معلق G1 ②③④⑤** (گزارش `docs/qa/tyv-a1-g1-gate-report-2026-12-01.md` §D/§F — هیچ‌کدام اعمال نشد): ② جدول تصحیح فوترهای PRI (۸ مورد) · ③ upp p125 footer-absent-on-scan · ④ سرنوشت [؟]×۸۰ · ⑤ دوگذر pass-1 کانونی.
- **④ سرنوشت رندر گرافیک صلیب‌واژه/جدول‌ها در وب‌اپ** — موکول به G3 (عین دفتر 02 §۴) — تأیید موکول یا تصمیم زودتر.

## §G رویهٔ رأی و گام پسا-G2

- رأی مالک روی چهار بند ①..④ (الگوی G1: متن رأی + trace ثبت و سپس اعمال در گام مجاز بعدی می‌شود) — «ادامه بده» عمومی دروازه نیست.
- گام پسا-G2 (با رأی ① و (الف) بند ②): **A3-S51 رونویسی Answer key هر ۴ کتاب** — بازه‌ها تثبیت‌شده §D (biz 86..98 · elem 68..93 · pri 106..139 · upp 103..151) — عین دفتر 02 §۴.
- اگر رأی ② گزینهٔ (ب) تجزیهٔ سه‌تایی باشد: پیشا-A3، بازپارس pri با قاعدهٔ مرز اعلان‌شده لازم می‌شود (گام مجزای گیت‌دار).
- گیت‌های A3..A6 و ایستنده‌های R3-e/FA-REVIEWED/G5 دست‌نخورده — توقف گیت‌دار.

## §H بازتولید و پیوندها

```
bun scripts/tyv-a2-parse.mjs            # چهار پارس کامل + proof (کپچرها tracked — نیازی به PDF نیست)
bun scripts/tyv-a2-sample-parse.mjs     # چهار نمونهٔ S46 + proof
bun scripts/tyv-a1-census.mjs 2026-12-01  # census ملاک حاکم برای آمار تقاطع
# رندرهای §C (نیازمند PDFهای نزد مالک — SHA == ثابت‌های intake):
pdftoppm -gray -r 110 -f 20 -l 23 -png "upload/Test Your English Vocabulary in Use-Business.pdf" docs/qa/tyv-a2-g2-render/biz-st1
pdftoppm -gray -r 110 -f 12 -l 13 -png "upload/Test Your English Vocabulary in Use-Pre & Int.pdf" docs/qa/tyv-a2-g2-render/pri-test8
pdftoppm -gray -r 110 -f 106 -l 106 -png "upload/Test Your English Vocabulary in Use-Pre & Int.pdf" docs/qa/tyv-a2-g2-render/pri-key
pdftoppm -gray -r 110 -f 25 -l 26 -png "upload/Test Your English Vocabulary in Use-Upper Intermediate.pdf" docs/qa/tyv-a2-g2-render/upp-test17
pdftoppm -gray -r 110 -f 125 -l 125 -png "upload/Test Your English Vocabulary in Use-Upper Intermediate.pdf" docs/qa/tyv-a2-g2-render/upp-key
```

- پیوندها: سند طرح `docs/qa/tyv-a2-s46-mapping-runtime-contract-2026-12-01.md` (§A..§L) · گزارش G1 `docs/qa/tyv-a1-g1-gate-report-2026-12-01.md` · census `docs/qa/tyv-a1-census-2026-12-01.json` · proof پارس `docs/qa/tyv-a2-parse-proof-2026-12-02.json` · proof نمونه‌ها `docs/qa/tyv-a2-sample-parse-proof-2026-12-01.json` · دفتر 02 §۳/§۴.

---

**وضعیت پایان گام:** بستهٔ دروازهٔ G2 ارائه شد (صفر تغییر داده/کد — **۱۰ رندر NEW** + سند بسته) — **دروازهٔ مالک: در انتظار رأی G2 روی ①②③④** — گیت‌های A3..A6 و ایستنده‌های R3-e/FA-REVIEWED/G5 دست‌نخورده — توقف گیت‌دار.
