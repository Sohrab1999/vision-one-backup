# 📦 بستهٔ داوری A3-4ew1 — کلید مشتق صفر-AI (الگوی rw1-a3-derived-key) — رأی قراردادهای نمره‌دهی (کتاب ۲۲م قفسه)

> **نوع سند:** بستهٔ داوری مالک برای گیت A3-4ew1 — عین الگوی `docs/qa/rw1-a3-derived-key-2026-12-10.md` (کلید چاپی در PDF موجود نیست ⇒ مشتق مجری) و بستهٔ A3 سری IIU-ADV
> تاریخ: ۱۴۰۵/۱/۱ — ۲۰۲۶-۱۲-۲۲ · **رأی G2 مجری-واگذار:** trace `1a29f5e305e49251` — سند ثبت: `docs/qa/4ew1-g2-decision-2026-12-22.md`
> نقشهٔ راه: `نقشه راه ها/نقشه-راه-استخراج-باکیفیت-4000-Essential-English-Words-Book-1-2026-12-21.md` §۴ گام A3
> **برچسب صادقانه:** هر ۷۶۱ کلید «مشتق مجری — در انتظار داوری مالک» است — داوری مالک = مبدأ حقیقت نهایی؛ تا آن زمان هیچ مصداق نمره‌دهی قطعی نیست. **۳۰ پرسش باز RC عمداً بدون کلید** — هرگز seed نمره‌دهی قطعی نمی‌شوند (عین rw1).
> صفر فراخوان سرویس AI/VLM · صفر تغییر در کپچرها/کد محصول/API/UI/Schema/db/رجیستری — لایهٔ کلید **UNWIRED** (فقط در docs/qa — صفر import خارجی).

## §A شناسنامهٔ گیت

| قلم | مقدار |
|---|---|
| اسکریپت کلید مشتق | `scripts/4ew1-a3-derived-key.mjs` (NEW tracked — fail-closed — بازتولیدپذیر از clone صرف — صفر شبکه/AI — `bun scripts/4ew1-a3-derived-key.mjs`) |
| دادهٔ پاسخ‌های مجری | `scripts/qa/4ew1-a3-derived-answers.mjs` (NEW tracked — DERIVED + RC_DERIVED با basis/confidence per کلید) |
| خروجی ماشین‌خوان | `docs/qa/4ew1-a3-derived-key-2026-12-22.json` (۶۵۳ اسلات ساختاری + ۷۶۱ کلید) |
| اثبات نمونه‌گیری | `docs/qa/4ew1-a3-derived-key-proof-2026-12-22.json` (نمونهٔ قطعی ۷۶/۷۶۱ = ۹٫۹۹٪ — گذر دوم مستقل: **۷۶ AGREE / ۰ DISAGREE**) |
| پیشا-گام | بازیابی ۹۶ (ریست پنهان ۵۶م — صفرتلفاتی — اثبات `docs/qa/recovery96-proof-phase1/2-2026-12-22.json`) |
| شمارش‌ها | ۹۱ بلوک تمرین · ۱٬۴۳۲ آیتم خام (== census قفل‌شدهٔ G2) · ۵۹۹ اسلات پرسش · ۱۲ سربرگ صلیب‌واژه · ۴۲ سربرگ جفت‌نویسی · ۷۶۱ کلید (۶۴۱ تمرین + ۱۲۰ MCQ) · ۳۰ باز بدون کلید |
| اطمینان | high = ۷۱۴ · medium = ۵ · low = ۰ (assert ممنوع) |

## §B تاکسونومی قاطع ۱۷خانواده‌ای (۱۶ ردیف جدول — ردیف ۱۵ دو خانوادهٔ circleRelated/circleOpposites را ادغام می‌کند؛ اصلاح محاسباتی §G — تکمیل‌کنندهٔ رأی G2-⑤ — بر پایهٔ دستور چاپیِ خود تمرین، نه سرنخ‌ها)

| # | خانواده (دستور چاپی نرمال‌شده) | بلوک | اسلات پرسش | شکل کلید |
|---|---|---|---|---|
| ۱ | circleDefinition — «Circle the right definition for the given word» / «Circle the definition that fits the word» | ۱۱ | ۸۰ | حرف a..d |
| ۲ | circleWordForDef — «Circle the word that fits the definition» / «…best fits the given definition» / «…right word for the given definition» | ۱۰ | ۵۵ | حرف a..d |
| ۳ | circleOpposite — «Circle the word that is opposite in meaning to the given word» | ۱ | ۵ | حرف a..d |
| ۴ | circleSimilar — «Circle the one that is similar in meaning to the given word» | ۱ | ۱۰ | حرف a..d |
| ۵ | circleAnswerFits — «Circle the answer that best fits the question» | ۲ | ۱۳ | حرف a..d |
| ۶ | checkBestFit — «Check (✓) the one that best fits the blank» | ۱۲ | ۸۰ | حرف a/b |
| ۷ | checkBoldSense — «Check (✓) the sentence that makes the most sense according to the bold word» | ۹ | ۶۸ | حرف a/b |
| ۸ | checkBetterResponse — «Check (✓) the better response to each question» | ۵ | ۳۵ | حرف a/b |
| ۹ | wordBankFill — «Write the word from the word bank…» (شامل دو واریانت بسته: u19-C ده‌جای‌خالی یک‌پارچه · u21-A پنج‌جای‌خالی دوآیتمی) | ۱۰ | ۷۵ | واژهٔ بانک (بستهٔ بانک exactly-once برای بسته‌ها) |
| ۱۰ | writeBestFit — «Write the word that best fits each sentence» (ساختار جفت‌سربرگ «N. word1 / word2» + دو جمله) | ۷ | ۴۲ | ۲ واژه per گروه — مجموعهٔ سربرگ authoritative |
| ۱۱ | writeSimilar — «Write a word that is similar in meaning to the underlined word(s)/part» | ۷ | ۵۴ | واژهٔ یونیت یا صرف اعلان‌شدهٔ آن (با الگوی حروف چاپی) |
| ۱۲ | wordFormFill — «Fill each blank with another form of a word from the same sentence» | ۱ | ۷ | صرف هم‌جمله (اعتبارسنجی پیشوند مشترک ≥۵) |
| ۱۳ | writePhrase — «Write the phrase that best fits each sentence» | ۱ | ۵ | عبارت بانک (verbatim) |
| ۱۴ | crossword — «Complete the puzzle… bolded part» (DOWN/ACROSS — کلید بخش‌دار d1/a3) | ۶ | ۳۰ (+۱۲ سربرگ) | واژهٔ یونیت یا صرف اعلان‌شده |
| ۱۵ | circleRelated / circleOpposites — «Circle the two words… most closely related / opposites» | ۴ | ۲۰ | جفت حروف a+d |
| ۱۶ | matchPos — «Match to complete the words. Then write the part of speech» | ۴ | ۲۰ | واژهٔ سر + POS (تطبیق کامل یکتای head×tail مکانیکی) |
| — | جمع تمرین | **۹۱** | **۵۹۹ اسلات (+۵۴ سربرگ)** | |
| — | RC-MCQ (۴ MCQ per یونیت — «از متن passage») | ۳۰ | ۱۲۰ | حرف + خط‌های passage + نقل‌قول قطعی‌ساز |
| — | RC-باز (n=5 هر یونیت) | ۳۰ | ۳۰ | **بدون کلید — خودسنجی** |

## §C مواد رأی — قراردادهای نمره‌دهی (عین §D بستهٔ G2: «تاکسونومی قاطع در A3 با رأی نمره‌دهی»)

| # | مادهٔ رأی | دادهٔ واقعی A3 | پیشنهاد مجری |
|---|---|---|---|
| ① | کلید انتخاب-گزینه (حروف) | ۳۴۶ اسلات option-choice (خانواده‌های ۱..۸ — اصلاح محاسباتی §G) | **قابل‌نمره‌دهی خودکار** — تطبیق حرف؛ نمایش متن گزینهٔ verbatim کنار حرف |
| ② | کلید واژه‌نویسی | ۲۵۵ جای‌خالی کلیددار در ۲۱۳ پرسش (خانواده‌های ۹..۱۳ + صلیب‌واژه — writeBestFit دوکلیدی — اصلاح محاسباتی §G) | **قابل‌نمره‌دهی خودکار با تطبیق exact-verbatim** (trim · صفر fuzzy) — صرف‌های اعلان‌شده (§D-A3-H2) به‌عنوان پاسخ پذیرفته‌شدهٔ چاپی با همان الگوی حروف — قضاوت صرف آزاد دیگر = خودسنجی کاربر |
| ۳ | کلید جفتی circleRelated/Opposites | ۲۰ اسلات (جفت حروف) | **قابل‌نمره‌دهی خودکار** — تطبیق مجموعهٔ دو حرف (ترتیب بی‌اثر) |
| ۴ | کلید matchPos | ۲۰ اسلات | **قابل‌نمره‌دهی خودکار** — تطبیق واژهٔ سر + POS (مکانیکی محض — تطبیق کامل یکتا در واژه‌های یونیت) |
| ۵ | کلید RC-MCQ | ۱۲۰ اسلات (حرف + خط‌های passage + نقل‌قول قطعی‌ساز) | **قابل‌نمره‌دهی خودکار** — تطبیق حرف؛ نمایش ارجاع خطوط پسا-پاسخ |
| ۶ | پرسش‌های باز RC | ۳۰ اسلات | **خودسنجی — هرگز نمرهٔ قطعی** (عین rw1 بخش C) |
| ۷ | کلاس اطمینان | high ۷۱۴ · medium ۵ · low ۰ | mediumها = ۵ مورد صادقانهٔ §E — داوری مالک اولویت‌دار؛ صفر مورد low |
| ۸ | مبنای هر کلید | basis per کلید در JSON (def:W · ex:W · form:W · sem · clue-word · passage-lines) | حفظ basis به‌عنوان پروونانس قابل‌رس‌رسی — مبنای هر کلید در گذر داوری بازبینی‌شدنی است |

جمع قابل‌نمره‌دهی خودکار پیشنهادی: **۷۶۱ کلید** (①..⑤ = ۳۴۶+۲۵۵+۲۰+۲۰+۱۲۰ — اصلاح محاسباتی §G) · خودسنجی: ۳۰ باز (⑥) — پوشش کامل ۷۶۱ + ۳۰.

## §D انحرافات/کشف‌های صادقانهٔ A3 (صفر اصلاح خاموش)

1. **A3-H1 — ساختارهای چاپی تخت‌شده:** بلوک‌های matchPos «N. head • • tail» تطبیق دوتکه‌ای است (head یک واژه × tail واژهٔ دیگر — بازچینی متقاطع)؛ بازسازی مکانیکی = **تطبیق کامل یکتای head×tail** روی واژه‌های یونیت (assert — هر head/tail دقیقاً یک مونتاژ معتبر؛ صفر حدس) — u4/u5/u17/u24 همگی یکتا. همچنین u27-C گروه ۱ هر دو جای‌خالی را در **یک جمله** دارد (نه دو جمله) — پارسر با assert «≥۲ جای‌خالی» مهار شد.
2. **A3-H2 — صرف‌های اعلان‌شده:** کلیدهای صرف‌شده که الگوی حروف چاپی خود تمرین اقتضا می‌کرد: matches (u23-۱ از match) · sounded (u23-۴ از sound) · observed (u15-a3 از observe) · reacted/dropped/attracted (u26) · rested (u10-B سربرگ چاپی) · divided (u7-a5 از divide) · bothered (u19) · hurried (u21) · embarrassed/invests/former/treasure/salary/temporary (u13-B هم‌جمله) — همگی با basis `form:` ثبت و در validator با قاعدهٔ «صرفِ واژهٔ یونیت/سربرگ/هم‌جمله» مهار شد — **صفر حدس بی‌الگو**.
3. **A3-H3 — دو واریانت بستهٔ بانک‌واژه:** u19-C (۱۰ جای‌خالی در یک آیتم با نشانگرهای **N.**) و u21-A (۵ جای‌خالی در دو آیتم با نشانگرهای N. درون‌متنی) — کلیدزنی per جای‌خالی + assert «مجموعهٔ پاسخ‌ها == بانک exactly-once».
4. **A3-H4 — G2-F1 اثر کلیدی صفر:** definition=null واژهٔ photograph (u3 · PDF 21) هیچ کلیدی را وابسته نکرد — کلیدهای مرتبط از خودِ صورت سؤال («a picture from a camera» در u3-B-3) مشتق شد — در وضعیت ثبت‌شدهٔ G2 پابرجا (بازداوری مالک).
5. **A3-H5 — پیشا-گام بازیابی ۹۶:** ریست پنهان ۵۶م — صفرتلفاتی — اثبات دو-فاز `docs/qa/recovery96-proof-phase1/2-2026-12-22.json` + `scripts/qa/recovery96-proof.mjs` (۶٬۱۳۲ SAME/۰ DIFF · db سالم `1e5b8b6e` == ریموت `078ec6ec` · HEAD `2f46e97` == ls-remote).

## §E پنج مورد medium (داوری مالک اولویت‌دار — بقیهٔ ۷۱۴ مورد high)

| # | موقعیت | کلید | مبنای صادقانه |
|---|---|---|---|
| 1 | u2-A گ۳ (circleRelated) | a+b (nervous+terrible) | هر دو بار منفی — «closely related» ذهنی است؛ ترجیح مجری |
| 2 | u6-A پ۵ (dash) | c (Sprint) | dash = run quickly؛ «Run» هم موجه است اما sprint مؤلفهٔ «quickly» را می‌گیرد |
| 3 | u13-B ج۴ (wordFormFill) | invests | صرف هم‌جملهٔ investments؛ «invested» نیز موجه — زمان حال habitual با «has» سازگارتر |
| 4 | RC-u2 پ۳ | d (Her birthday has not come yet) | از «I wanted to give it to you then, but you can have it now» (خط ۱۰) — استنتاج ملایم |
| 5 | RC-u4 پ۳ | b (People avoided going to John's house) | از «stay away from the dog» (خط ۱) + «the bell made people avoid him» (خطوط ۵-۶) — استنتاج ملایم |

## §F گام بعدی مجاز

- **رأی مالک روی قراردادهای نمره‌دهی A3 (§C ①..⑧ این بسته + پنج مورد medium §E)** ⇒ در صورت رأی مثبت: قراردادها نهایی می‌شوند و گام بعدی مجاز = **A4 ترجمهٔ FA-NEW** (منشور اختصاصی — عین ماندات RW1/IIU-ADV — فقط با فرمان صریح مستقل مالک).
- تا رأی: هیچ seed نمره‌دهی · لایهٔ کلید UNWIRED · صفر wiring.
- گیت‌های ایستادهٔ پابرجا دست‌خوردهٔ صفر: **A5-4ew1 ⛔ unwired تا فرمان صریح مالک** · رجیستری قفسهٔ ۲۲کتابه دست‌خوردهٔ صفر · `4ew1` در هیچ رجیستری/db/UI وارد نشده · FA-REVIEWED = صفر · O2 (صفر بایت تصویر/صوت) · U1 refund ⛔ · R13/R6/R8/R9 ⛔ · گزینه‌های باز iiu (FA-REVIEWED/②/③/G3-③) · نقشهٔ rw1 دست‌خوردهٔ صفر (گام بعدی مجاز آن: G5).

## §G اصلاحات محاسباتی سند (اعمال‌شده در گام رأی A3-4ew1 — باز-محاسبهٔ پروب مستقل ۳۰محور — صفر تغییر داده)

> کشف پروب مستقل `scripts/qa/4ew1-a3-independent-verify.mjs` (۲۰۲۶-۱۲-۲۲ — ثبت رأی: `docs/qa/4ew1-a3-decision-2026-12-22.md`): شش مغایرت محاسباتی لایهٔ سند با دادهٔ JSON (SHA256 `0514b47c…` — دست‌نخورده) — همگی اصلاح شد (صفر اصلاح خاموش — عین فرهنگ G2-F2):
> ① §B جدول — سلول بلوک circleDefinition: ۱۲ → **۱۱** ② §B جدول — سلول‌های checkBestFit: ۱۴/۷۶ → **۱۲/۸۰** ③ §B جدول — سلول بلوک writeSimilar: ۶ → **۷** ④ سربرگ §B — «۱۵خانواده‌ای» → **۱۷خانواده‌ای (۱۶ ردیف — ردیف ۱۵ ادغامی)** ⑤ §C ① — «۲۸۲ اسلات» → **۳۴۶** · §C ② — «۱۹۱ اسلات» → **۲۵۵ جای‌خالی در ۲۱۳ پرسش** ⑥ §C جمع — «۷۳۱ کلید» → **۷۶۱** · §F — «§C ①..⑪» → **§C ①..⑧** (فراتررفت الگو از بستهٔ iiu-adv — بستهٔ حاضر ۸ ماده دارد). جمع ردیف §B (۹۱/۵۹۹+۵۴) و همهٔ شمارش‌های §A از ابتدا درست بودند — دادهٔ JSON صفرتغییر.
