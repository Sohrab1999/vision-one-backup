# کلید مشتق A3 — rw1 (T/F + MCQ — در انتظار داوری مالک) — ۱۴۰۵/۹/۱۹ (۲۰۲۶-۱۲-۱۰)

> **نوع سند:** بستهٔ داوری مالک برای گیت A3-rw1 (گزینهٔ ۲ مصوب — رأی مالک «موافقم با پیشنهادهای مجری — موافقم» trace `1a2623ad02c59de5` عین §۵.۳ بستهٔ A3) — دادهٔ ماشین‌خوان: `docs/qa/rw1-a3-derived-key-2026-12-10.json`
> **برچسب صادقانه:** هر ۱۶۸ آیتم «در انتظار داوری مالک» — داوری مالک = مبدأ حقیقت نهایی؛ تا آن زمان هیچ مصداق نمره‌دهی قطعی نیست. بخش C (۴۸ پرسش باز) عمداً بدون کلید — هرگز seed نمره‌دهی قطعی نمی‌شود.

## قراردادهای مستند (نه پنهان)

1. **T/F:** T = سازگار با passage · F = مغایر یا تحریف یا **بدون پشتوانهٔ متنی** (اصطلاح ESL: not-supported = F).
2. **MCQ:** دقیقاً یک گزینه — ارجاع خطوط قطعی‌ساز.
3. **خطوط:** اندیس ۱-مبنا در `passage.lines` (شماره‌های چاپی ۵تایی طبق رأی ③ G2 = الف حذف‌شده ولی بازسازی‌شدنی از ترتیب).
4. **اطمینان:** high (تصریح متن) · medium (استنتاج ملایم ۱-۲ جمله — نیاز به داوری اولویت‌دار) · low (صفر مورد).
5. **مورد مستندشدهٔ خاص r07-B1:** جملهٔ Houston در خطوط ۳۰-۳۱ حین استخراج مکانیکی A1 بخشاً گم شده؛ شواهد همان صفحه در gloss مکانیکی حفظ شده («Houston, Texas, volunteers | including the mayor---go to dropouts' homes and») و مبنای پاسخ (c) است — عین فرهنگ «مستند نه پنهان».
6. **مشتق‌سازی:** استدلال مجری — چهار گذر مستقل بچ‌محور + راستی‌آزمایی شخصی مجری روی ۲۱ آیتم (r01/r07/r13 کامل) + اعتبارسنجی مکانیکی quote/lines روی ۱۶۸/۱۶۸ — صفر فراخوان سرویس AI/VLM · صفر تغییر در `src/data/reading-rw1/` و db.

## سرشمارسش

- **۱۶۸ آیتم کلیدپذیر** = A(T/F) ۹۶ [T=۴۷ · F=۴۹] + B(MCQ) ۷۲ — ۲۴ ریدینگ × ۷ آیتم، ساختار یکنواخت تأییدشده.
- اطمینان: **high=۱۴۴ · medium=۲۴ · low=۰** — ۲۴ آیتم medium برای داوری اولویت‌دار در جدول جداگانه §آخر.
- بخش C: ۴۸ پرسش باز — بدون کلید (عمدی).

## کلید به تفکیک ریدینگ

### یونیت 1 — Strange & Unusual

**r01 · «American Superstitions» (یونیت 1 · ریدینگ 1 · ص. چاپی 5)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The majority of people said they do not believe in bad luck. | **F** | 45,46 | breaking a mirror brought bad luck (82 percent) | high |
| A2 | None of the non-believers think four-leaf clovers are lucky. | **F** | 17 | non-believers also said they would pick a four-leaf clover | high |
| A3 | It is bad luck to climb a ladder. | **F** | 47,48 | walking under ladders | high |
| A4 | Few people thought that breaking a mirror was bad luck. | **F** | 45,46 | breaking a mirror brought bad luck (82 percent) | high |
| B1 | Which of the following would bring bad luck? | **(a)** | 45,46 | breaking a mirror brought bad luck | high |
| B2 | Which of these good-luck traditions was most commonly followed by non-believers? | **(c)** | 14,15 | confessed to knocking on wood for good luck | high |
| B3 | Who would be most likely to admit being superstitious? | **(a)** | 23,24,28 | women comprised 60 percent of the entire superstitious group | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r02 · «Bigfoot» (یونیت 1 · ریدینگ 2 · ص. چاپی 11)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Stories of Bigfoot are only very recent. | **F** | 2,3 | stories going back thousands of years | high |
| A2 | Bigfoot could be related to an animal that lived thousands of years ago. | **T** | 22,23 | Bigfoot may be a type of creature known as a Gigantopithecus | high |
| A3 | Many people think that Bigfoot evidence is not real. | **T** | 42,43 | pictures of people wearing an ape costume | high |
| A4 | The coelacanth is an extinct Bigfoot. | **F** | 30,31,32 | The coelacanth is a type of fish | high |
| B1 | Why do cryptozoologists think that the coelacanth is good evidence for the existence of… | **(d)** | 29,30,31,32 | has been discovered to be still living | high |
| B2 | Why don’t skeptics think Bigfoot exists? | **(b)** | 44,45 | footprints are really the footprints of a bear | high |
| B3 | According to the reading, what do cryptozoologists probably study? | **(c)** | 28,29 | Cryptozoologists compare the case of Bigfoot to that of the | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 2 — Computers & Technology

**r03 · «The History of the Internet» (یونیت 2 · ریدینگ 1 · ص. چاپی 17)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The first small network went online in 1969. | **T** | 7 | The first small network went online in 1969 | high |
| A2 | Gopher was the first Internet search browser. | **F** | 33,34 | the first search engine, Gopher, and the first web | high |
| A3 | The Internet2 allowed people to watch TV online. | **T** | 37,44,45 | People could soon watch TV shows and movies online | high |
| A4 | By 2020, English will no longer be the primary language of the Internet. | **F** | 53 | English will remain the primary Net language | high |
| B1 | Which of the following is NOT an Internet-based technology? | **(c)** | 22,23,24 | Hackers and viruses began to emerge | high |
| B2 | The first computer virus probably appeared in ____. | **(c)** | 16,22,23,24 | Hackers and viruses began to emerge | medium |
| B3 | What was Gopher? | **(d)** | 33 | the first search engine, Gopher | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r04 · «Gamers: Image and Reality» (یونیت 2 · ریدینگ 2 · ص. چاپی 23)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Gamers are not thought to be like normal people. | **T** | 16,17 | they are not interesting or attractive people | high |
| A2 | Gamers are thought to be antisocial. | **T** | 23 | this image of gamers implies they are antisocial | high |
| A3 | Many gamers always play games as a way to enjoy time with friends. | **F** | 44,45 | Gamers did not spend all their time playing games | high |
| A4 | More men play video games than women. | **F** | 48 | just as many women as men played video games | high |
| B1 | What is the main idea of this reading? | **(c)** | 51,52,53 | the stereotypical image of gamers does not seem to match with | high |
| B2 | What is NOT a stereotype of a gamer? | **(d)** | 25,26 | spend all of their time alone with their computers | high |
| B3 | According to the reading, what does “stereotype” probably mean? | **(c)** | 38,51,52,53 | these views are only stereotypes | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 3 — Health & Medicine

**r05 · «Body Mass and Weight» (یونیت 3 · ریدینگ 1 · ص. چاپی 29)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | An obese person always looks very fat. | **F** | 8 | An obese person does not have to look extremely fat | high |
| A2 | The most popular way of determining body fat is by weight. | **F** | 21,22 | Probably the most popular method of determining body fat | high |
| A3 | BMI is not always a very reliable way to measure body fat. | **T** | 36 | BMI is also unreliable for children and the elderly | high |
| A4 | Only very skilled people can measure BMI. | **F** | 41,42 | does not take special knowledge or equipment | high |
| B1 | What people would NOT show high BMIs? | **(d)** | 32,36 | Muscular people may show a high BMI | medium |
| B2 | What is the main advantage of using the BMI? | **(c)** | 40,41,42 | It does not take special knowledge or equipment | high |
| B3 | Why is the BMI important to get? | **(c)** | 43,44,45 | it can suggest that there might be a problem | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r06 · «Studying Headaches» (یونیت 3 · ریدینگ 2 · ص. چاپی 35)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The first treatment for headaches was prescribed over 2,000 years ago. | **T** | 10,11 | Before 400 B.C., Hippocrates discovered that the bark | high |
| A2 | There are different types of headaches. | **T** | 25 | doctors classify headaches into two general types | high |
| A3 | Cluster headaches occur regularly. | **T** | 40,41 | typically occur around the same time each day | high |
| A4 | Migraine headaches are caused by stress. | **F** | 34,35 | caused by reduced flow of blood | high |
| B1 | What was the first treatment for headaches? | **(a)** | 11,12 | a white powder from the tree's bark | medium |
| B2 | What is NOT a possible cause of a primary headache? | **(d)** | 29 | Flu headaches are thus secondary headaches | high |
| B3 | What will doctors likely study to treat migraines in the future? | **(d)** | 49,50,51,52 | part of the brain that sets off the reaction | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 4 — Social Issues

**r07 · «High School Dropout Rates on the Rise» (یونیت 4 · ریدینگ 1 · ص. چاپی 41)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The US has the highest dropout rate of all industrialized countries. | **T** | 7,8 | The US now has the highest dropout rate of all industrialized | high |
| A2 | The new national campaign is funded by the government. | **F** | 40,41 | is funded by both businesses and philanthropic organizations | high |
| A3 | The majority of prisoners in the US did not finish high school. | **T** | 28,29 | 75 percent of all prisoners in the United States | high |
| A4 | High school dropouts cost the US economy billions of dollars a year. | **T** | 23,24,25 | will cost the US almost $330 billion | high |
| B1 | The mayor of which city visits homes of dropouts to persuade them to go back to school? | **(c)** | 30,31 | try to convince these students to give school another try | medium |
| B2 | Which of the following was NOT a statistic in the reading passage for the number of hig… | **(c)** | 4,5,6 | Previous studies had shown that 85 percent | high |
| B3 | Which of the following groups was NOT mentioned in the new campaign of working together? | **(d)** | 41,42 | unite government and business leaders with parents and educators | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r08 · «Where Are All the Boys?» (یونیت 4 · ریدینگ 2 · ص. چاپی 47)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Women first outnumbered men on college campuses in the 1980s. | **T** | 9,10 | By the mid-1980s, more women than men were attending college | high |
| A2 | Sommers wrote a book about boys in high school. | **T** | 18,19,20 | In her book, The War Against Boys, | medium |
| A3 | Colleges are offering more courses that focus on women and women’s issues. | **T** | 31,32,33 | led to more diverse classes and programs offered at universities | high |
| A4 | Men need to go to college to get a job with a good salary. | **F** | 27,28 | a four-year degree from a university but still promise good salaries | high |
| B1 | Which is NOT a reason suggested for the decline in the number of men in colleges? | **(a)** | 15,16,18,20,24,27 | males leave or are kicked out of high school in higher numbers | high |
| B2 | Which is probably true about Sommers’s book? | **(b)** | 19 | In her book, The War Against Boys, | high |
| B3 | Which is true about males in high school? | **(d)** | 16,17 | kicked out of high school in higher numbers than females | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 5 — Environmental Issues

**r09 · «Sixth Extinction» (یونیت 5 · ریدینگ 1 · ص. چاپی 53)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Some scientists estimate that half of all species will be extinct in the next century. | **T** | 12,13 | estimates that human harm will cause half of all species | high |
| A2 | The Earth is facing its third mass extinction in history. | **F** | 4,10 | scientists claim a “Sixth Extinction” is underway | high |
| A3 | A higher percentage of bird species face extinction than coniferous trees. | **F** | 38,39 | coniferous trees, and about 12 percent of all birds | high |
| A4 | Forty percent of all mammals are threatened with extinction. | **F** | 36,37 | almost 40 percent of all species are | high |
| B1 | How many ways does the reading passage indicate that humans harm the environment? | **(c)** | 16,17 | damage to the Earth in three primary ways | high |
| B2 | Which is NOT an outcome of mass extinction of life on earth? | **(d)** | 43,44,47,48 | sea levels to rise and wash away coastal cities | high |
| B3 | Which kind of animal is the Nile perch? | **(b)** | 22,23 | Nile perch like to eat other fish | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r10 · «A Plan to Curb Greenhouse Gases» (یونیت 5 · ریدینگ 2 · ص. چاپی 59)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The greenhouse effect began in the 1800s. | **F** | 5,6 | natural levels of water vapor and other gases produce this greenhouse effect | high |
| A2 | A consequence of global warming could be floods along coastlines. | **T** | 21,22 | could include higher sea levels, the spread of | medium |
| A3 | Some people believe the standards in the Kyoto Protocol are wrong. | **T** | 40,41 | claimed the standards set in the Protocol | high |
| A4 | The Kyoto Protocol officially went into effect in 2001. | **F** | 51,52,53 | little chance the Kyoto Protocol will ever be completely ratified | high |
| B1 | How is the Earth’s atmosphere like a greenhouse? | **(c)** | 3,4,5 | The process is similar to the way a greenhouse is kept warm | high |
| B2 | Which of these greenhouse gases is NOT produced naturally? | **(d)** | 12,13,14,15 | several man-made gases are also thought to contribute to the greenhouse effect | high |
| B3 | Which is true about the US and the Kyoto Protocol? | **(b)** | 39,40 | new administration openly opposed the Protocol | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 6 — Law & Crime

**r11 · «The History of the Death Penalty» (یونیت 6 · ریدینگ 1 · ص. چاپی 65)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The death penalty is still used in the United States today. | **T** | 1,20,21 | Even today, most executions happen in the southern states | high |
| A2 | In the past, people could receive the death penalty for stealing. | **T** | 6,7 | Convicted burglars, thieves, and even counterfeiters often received the death penalty | high |
| A3 | As the United States became wealthier, the use of the death penalty increased. | **F** | 14,15,16 | keeping criminals in prison rather than executing them became a viable option | high |
| A4 | Most people said Timothy McVeigh should receive the death penalty. | **T** | 53,54 | More than 80 percent of Americans wanted the death penalty | high |
| B1 | Which was a reason for the use of the death penalty during the early 1700s? | **(c)** | 12,13,14 | Early American states could not afford to keep many people in prison | high |
| B2 | Which states stopped using the death penalty? | **(b)** | 17,18 | those states were mostly the northern states | high |
| B3 | Why did the governor of Illinois stop the execution of prisoners? | **(b)** | 40,41,42,43 | afraid that some people being executed were wrongly convicted | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r12 · «Bounty Hunters» (یونیت 6 · ریدینگ 2 · ص. چاپی 71)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Only police can catch criminals. | **F** | 16,17 | They are paid to go after and capture criminals | high |
| A2 | Bounty hunters hunt so they can get the reward money. | **T** | 16,17,18 | They are paid to go after and capture criminals | high |
| A3 | Bounty hunters may travel to do their jobs. | **T** | 23,24 | they can go anywhere to catch a criminal | high |
| A4 | Bounty hunting is illegal in some places. | **T** | 44,45 | Illinois, Kentucky, and Oregon have laws against bounty hunting | high |
| B1 | What information is probably important for bounty hunters to know? | **(a)** | 43,44,45,46 | Illinois, Kentucky, and Oregon have laws against bounty hunting | medium |
| B2 | What is bail? | **(d)** | 37,38 | pay some money to the court and stay out of jail | high |
| B3 | When do the police use bounty hunters? | **(b)** | 29,30,31 | wanted for a serious or dangerous crime | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 7 — Language & Literature

**r13 · «King’s March on Washington Address» (یونیت 7 · ریدینگ 1 · ص. چاپی 77)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | King had no children at the time of this speech. | **F** | 26 | my four children | high |
| A2 | King believed that the men who wrote the Constitution wanted Blacks and Whites to be eq… | **T** | 7,25 | This promise was that all men would be guaranteed the | medium |
| A3 | King said that violence is only necessary when others use violence. | **F** | 17,18 | We must not allow our protest to fall into violence | high |
| A4 | When this speech was made, Blacks had equal rights so they were “free at last.” | **F** | 3,4 | the Negro is still not free | high |
| B1 | What is the main idea of the reading? | **(b)** | 10,14 | Nineteen sixty-three is not an end, but a beginning | high |
| B2 | In the song “My Country, ‘Tis of Thee,” what is the “land where my fathers died”? | **(d)** | 41,45,46 | My country, ‘tis of thee, sweet land of liberty | medium |
| B3 | What is an “old Negro spiritual”? | **(c)** | 49 | sing in the words of the old Negro spiritual | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r14 · «Desiree’s Baby By Kate Chopin» (یونیت 7 · ریدینگ 2 · ص. چاپی 83)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Desiree and Armand had a loving relationship before the baby was born. | **F** | 48,49 | letters that Desiree had sent to him during the | medium |
| A2 | Desiree’s Mom asked her to bring her baby and come home to Valmonde. | **T** | 21,22 | Come home to Valmonde, back to your mother who | high |
| A3 | Desiree took the easiest road when she left L’Abri. | **F** | 38,39 | She did not take the broad road | high |
| A4 | Armand was angry that his slaves started the great bonfire. | **F** | 44,45 | it was he who dealt out to a half dozen negroes | high |
| B1 | What does Armand accuse Desiree of? | **(b)** | 14,15 | it means that you are not white | high |
| B2 | According to the passage, Zandrine was ________. | **(d)** | 34,35 | took the little one from the nurse’s arms | high |
| B3 | What does Desiree do immediately after Armand tells her to go? | **(c)** | 34 | Desiree went in search of her child | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 8 — Space & Exploration

**r15 · «The Space Race» (یونیت 8 · ریدینگ 1 · ص. چاپی 89)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The space race involved many countries from all over the world. | **F** | 1,2,3 | the United States and the Soviet Union competed | high |
| A2 | An American was the first man in space. | **F** | 14 | Yuri Gagarin became the first man in space | high |
| A3 | The final goal of the space race was to land on the moon. | **T** | 27,29 | the space race became a race to the moon | high |
| A4 | The space race is still continuing today. | **F** | 52 | The space race was over. | high |
| B1 | What country was considered to be the leader in the beginning of the space race? space | **(c)** | 11,12,14 | At first, the Soviet Union seemed to be | high |
| B2 | What was probably the main reason why the Soviet Union lost the space race? program died. | **(d)** | 38,39,40 | a plane crash. The Soviets began to abandon the idea | medium |
| B3 | According to the reading, what is probably true? | **(a)** | 34,35 | a great loss, since few people could replace Korolev | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r16 · «Asteroid Impacts on Earth» (یونیت 8 · ریدینگ 2 · ص. چاپی 95)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Most asteroids are located between Mars and Jupiter. | **T** | 8,9 | Most asteroids are located in what is called the “Main Belt.” | high |
| A2 | NEAs have probably caused the extinction of animals in the past. | **T** | 26,28 | Most scientists believe that a NEA caused | high |
| A3 | In 1989, a NEA hit Earth. | **F** | 20,21 | a NEA passed very close | high |
| A4 | The effect of an asteroid strike can be similar to that of a nuclear bomb. | **T** | 42,43 | just as powerful as a nuclear bomb | high |
| B1 | Why do scientists think that big asteroids hit the Earth in the past? | **(b)** | 39 | outlines of the craters of some of these impacts | high |
| B2 | How could a NEA have caused the extinction of the dinosaurs? | **(c)** | 32,33 | This would have caused a short ice age | high |
| B3 | Why are NEAs more dangerous to us? | **(a)** | 18,19 | There are still many asteroids that are unknown | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 9 — Sports & Fitness

**r17 · «Cheating in Sports» (یونیت 9 · ریدینگ 1 · ص. چاپی 101)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Both coaches and athletes are to blame for widespread cheating in sports. | **T** | 8,9,12 | coaches and players have had to come up with ingenious ways | high |
| A2 | Pink is a good color for a locker room. | **F** | 34,35 | a color said to reduce strength | high |
| A3 | Not all forms of cheating break the rules of sports. | **T** | 18,19 | These strategies do not actually break the rules | high |
| A4 | There are rules against cheating in sports. | **T** | 8 | there are rules in all sports to penalize cheating | high |
| B1 | What is the definition of “normative cheating”? | **(c)** | 18,19,20 | do not actually break the rules | high |
| B2 | Which is NOT an example of normative cheating? | **(c)** | 22,23,24,25 | pretend to be fouled in order to receive an undeserved foul | high |
| B3 | Which statement would the writer probably agree with? OK to do. | **(d)** | 42,47 | obeyed the letter of the law, but not the spirit | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r18 · «Gi» (یونیت 9 · ریدینگ 2 · ص. چاپی 107)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | People have known about gi for a long time. | **T** | 6,7 | For thousands of years, the people of India have believed | high |
| A2 | Most of the information about gi is from North America. | **F** | 5,6 | Most information about gi comes from Asia | high |
| A3 | Using gi, people may be healthier, more relaxed, or more powerful. | **T** | 11,12,23 | be used for health, relaxation, and self-defense | high |
| A4 | Gi is only located in our brain. | **F** | 4,21 | circulates within the body of all living creatures | high |
| B1 | What is known about gi? | **(c)** | 11,12 | be used for health, relaxation, and self-defense | high |
| B2 | According to the reading, what is probably true? | **(a)** | 14,17 | pain are caused by gi not being able to flow smoothly | medium |
| B3 | According to this reading, in which country was gi first known? | **(c)** | 6,7 | For thousands of years, the people of India have believed | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 10 — People & Opinions

**r19 · «Barack Obama’s Keynote Address at the Democratic National Convention» (یونیت 10 · ریدینگ 1 · ص. چاپی 113)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Obama’s father was a cook. | **F** | 3,4 | His father, my grandfather, was a cook | high |
| A2 | Barak is an African name for “blessed.” | **T** | 12 | an African name, Barack, or “blessed,” | high |
| A3 | He is in favor of cheap foreign labor. | **F** | 32,33 | union jobs at the Maytag plant that’s moving to Mexico | high |
| A4 | Obama’s parents believed in a tolerant America. | **T** | 10,12,13 | believing that in a tolerant America, your name is no barrier | high |
| B1 | How did Obama’s parents meet? | **(b)** | 6,9 | While studying here, my father met my mother | high |
| B2 | Which is NOT a right mentioned in the reading passage? | **(b)** | 23,24 | among these are life, liberty, and the pursuit | high |
| B3 | Which statement would the writer probably agree with? | **(b)** | 15 | you don’t have to be rich to achieve your potential | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r20 · «Anita Roddick» (یونیت 10 · ریدینگ 2 · ص. چاپی 119)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Roddick is not the last name Anita was born with. | **T** | 2,8,9 | Her maiden name was Anita Lucia Perilli | high |
| A2 | Her husband’s dream was to open an eco-friendly cosmetics store. | **F** | 11,12 | wanted to fulfill a dream. He was going to ride a horse | high |
| A3 | Roddick was worth over $100 million dollars. | **T** | 40,41 | estimated to be more than $100 million | high |
| A4 | When she died, she gave her money to her children and charity organizations. | **F** | 45,46 | did not leave any of her money to her daughters | high |
| B1 | What is the main idea of the reading? | **(b)** | 29,30,33,46 | Roddick became an activist for | high |
| B2 | Which is NOT an ideal mentioned in the reading that Anita believed in? | **(b)** | 19,21 | businesses could be run ethically and still make a profit | high |
| B3 | What cause did Roddick campaign for in the last three years of her life? | **(c)** | 43,44 | campaigned to raise public awareness of hepatitis C | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 11 — Cross-Cultural Viewpoints

**r21 · «Ideas About Beauty» (یونیت 11 · ریدینگ 1 · ص. چاپی 125)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Researchers have found that only genetics have shaped men’s standards of beauty. | **F** | 4,5 | researchers do not agree on whether the factors | high |
| A2 | Both studies in this reading used surveys to collect data. | **T** | 15,35 | Through his own survey, Dr. Yu | high |
| A3 | All of the men that Dr. Yu talked to had never watched television. | **F** | 42,43 | groups surveyed by Dr. Yu had more exposure | high |
| A4 | Media has a great influence on men’s perceptions of beauty. | **T** | 29,30,31 | has had the largest influence on how men judge | high |
| B1 | What is the main idea of the reading? | **(a)** | 4,5 | come from genetics (nature) or culture (society) | high |
| B2 | What did the men in Dr. Singh’s survey rate more important than weight? | **(d)** | 12,14 | waist is 70 percent as wide as her hips | high |
| B3 | Where did Dr. Yu find a community of men who had no exposure to mass entertainment? | **(d)** | 32,33 | traveled to southeast Peru to interview men in an isolated | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r22 · «Bribery or Business as Usual?» (یونیت 11 · ریدینگ 2 · ص. چاپی 131)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | Bribery is bad in all cultures. | **F** | 10,11,12,13 | Bribes are part of traditional Thai culture | high |
| A2 | US companies paid bribes to businesses in other countries. | **F** | 29,30,31 | bribes to governments and officials in other countries | high |
| A3 | The US passed a law against Americans paying bribes to officials in other countries. | **T** | 25,26,37,38 | the United States passed a law in the 1970s | high |
| A4 | Giving a gift is always bribery. | **F** | 50,51 | not considered a bribe when given after the deal is closed | high |
| B1 | What is the main idea of this reading concerning bribery? | **(d)** | 10,11,12,13 | may be tolerated or even expected in some | high |
| B2 | What is NOT a bribe? | **(c)** | 50,51 | bribe when given after the deal is closed | high |
| B3 | Which statement would the writer probably agree with? | **(b)** | 1,2,3,4 | be sensitive to cultural differences | medium |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

### یونیت 12 — Business & Economics

**r23 · «Adventure Tours for Charity» (یونیت 12 · ریدینگ 1 · ص. چاپی 137)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | The adventure tours appeal to everyone. | **F** | 43,44 | These tours are not for everybody | high |
| A2 | Less than half of the money that people raise for the charity is used to pay for expens… | **T** | 38,39 | percent of the money which is raised goes to the charity | high |
| A3 | The farmer described in the reading sold his cow to raise money for the charity. | **F** | 26,27 | divided up his field into one meter squares | high |
| A4 | The charities set no limit on the number of people who can go on each tour, so some tou… | **F** | 16,17 | who can go on each tour is limited | high |
| B1 | What is the main idea of the reading? | **(c)** | 4,22,23 | Many of these tours are for charity | high |
| B2 | What makes the tours described in the reading interesting for people? | **(d)** | 2,4,5,44,45 | which makes them more interesting to some people | medium |
| B3 | What would probably NOT be an adventure tour for charity? | **(b)** | 42,43 | when they could be resting on a beach | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

**r24 · «Rating Companies» (یونیت 12 · ریدینگ 2 · ص. چاپی 143)**

| # | صورت سؤال | پاسخ مشتق | خطوط | نقل‌قول قطعی‌ساز | اطمینان |
|---|---|---|---|---|---|
| A1 | People use company ratings to make investment decisions. | **T** | 13,14 | rate companies when making investment decisions | high |
| A2 | Only public and private companies are rated. | **F** | 5,6 | not only concentrate on public or private | high |
| A3 | One of the most important things used to rank a company is its financial performance. | **T** | 15,16 | one of the most important indications in ranking companies | high |
| A4 | Wal-Mart is considered one of the top companies in the world. | **T** | 48,49 | Wal-Mart crop up in the top five companies | high |
| B1 | What is NOT a reason for ranking companies? | **(d)** | 9,10,11,12,13,14 | Investors and lenders of the rated company also use the ratings | medium |
| B2 | Fortune’s Most Admired Company ranking is based on what survey? | **(b)** | 44,45,46 | Most Admired rankings are based on executives’ | high |
| B3 | In which list is General Electric usually a top company? | **(d)** | 42,43,46,47,48,49 | regularly show up on the list include General Electric | high |

- بخش C (پرسش باز #1 و #2): **بدون کلید** — نمایش verbatim؛ پاسخ‌گذاری فقط به‌صورت خودسنجی/یادداشت شخصی، هرگز نمرهٔ قطعی.

## آیتم‌های medium — اولویت داوری مالک (۲۴ مورد)

| ریدینگ | آیتم | پاسخ مشتق | خطوط | دلیل ثبت medium |
|---|---|---|---|---|
| r02 | B3 | **c** | 28,29 | The passage never defines 'cryptozoologist,' so option c is inferred from cryptozoologists comparing and investigating Bigfoot, an unknown creature. |
| r03 | B2 | **c** | 16,22,23,24 | The passage says viruses emerged 'at the time' the term Internet was first used in 1982, which corresponds to the early 1980s. |
| r04 | B3 | **c** | 38,51,52,53 | The passage calls the views 'only stereotypes' whose image mostly fails to match reality while conceding some gamers fit them, so 'often too simple' fits better than 'wrong'. |
| r05 | B1 | **d** | 32,36 | The passage names obese and muscular people as showing high BMIs and never says average people do, so 'average people' is chosen by elimination. |
| r05 | B3 | **c** | 43,44,45 | The passage says BMI gives useful information and can suggest possible health problems, which best matches knowing how healthy we are. |
| r06 | B1 | **a** | 11,12 | Hippocrates gave patients 'a white powder from the tree's bark,' so powder from the bark (the outer part of a tree) is the best answer, while 'willow bark' names only the source material. |
| r06 | B3 | **d** | 49,50,51,52 | The passage says doctors found the brain part that sets off severe migraine attacks and hope to disable headaches before they begin, which matches option d's idea of stopping the brain's reaction. |
| r07 | B1 | **c** | 30,31 | The Houston sentence is garbled in passage.lines, but the passage's own gloss fragments restore it as 'In Houston, Texas, volunteers, including the mayor, go to dropouts homes and try to convince...', so Houston (c) is the only supported answer. |
| r08 | A2 | **T** | 18,19,20 | The passage titles her book 'The War Against Boys' and describes it as being about boys' lack of school mentoring and support, so 'about boys in high school' is a close paraphrase rather than a verbatim claim. |
| r08 | B3 | **d** | 16,17 | The passage states males are kicked out of high school and placed in special education at higher rates than females, from which 'get into more trouble' (d) is a mild inference. |
| r10 | A2 | **T** | 21,22 | The passage lists 'higher sea levels' as a possible consequence of global warming, from which floods along coastlines is a mild inference. |
| r12 | B1 | **a** | 43,44,45,46 | The passage never says hunters must know state laws, but it stresses that legality differs by state (Illinois, Kentucky, and Oregon ban it; California allows only 180 days), making (a) the only plausible choice. |
| r13 | A2 | **T** | 7,25 | The passage says the Constitution’s creators promised rights to ‘all men’ and ties this to the belief that ‘all men are created equal,’ so equality for Blacks and Whites is a mild inference. |
| r13 | B2 | **d** | 41,45,46 | The song addresses ‘My country’ and freedom rings from US places like New Hampshire and New York, so the land is inferred to be the United States. |
| r14 | A1 | **F** | 48,49 | The passage never describes Desiree’s and Armand’s relationship before the baby was born, so the statement is unsupported and marked F by the not-supported-equals-false convention. |
| r15 | B2 | **d** | 38,39,40 | The passage lists several Soviet problems, but the deaths of key figures (Korolev a ‘great loss,’ Gagarin the ‘biggest shock’) are what led the Soviets to abandon the moon. |
| r15 | B3 | **a** | 34,35 | ‘Few people could replace Korolev’ implies he was never truly replaced, while options c and d are contradicted by the passage and b is unsupported. |
| r16 | B3 | **a** | 18,19 | The passage says NEAs are dangerous mainly because of their closeness, but among the options a is best supported since many NEAs are unknown and much harder to find. |
| r17 | B3 | **d** | 42,47 | The writer’s closing judgment ‘obeyed the letter of the law, but not the spirit’ directly supports d, though c is also loosely inferable from cheating ‘spreading and becoming more serious.’ |
| r18 | B2 | **a** | 14,17 | The passage says pain results when gi cannot flow smoothly and that unblocking restores its free flow, implying free-flowing gi brings better health. |
| r18 | B3 | **c** | 6,7 | The passage says Indians have believed in this energy ‘for thousands of years,’ implying India was first, though it never explicitly says which country was first. |
| r22 | B3 | **b** | 1,2,3,4 | The passage urges sensitivity to and acceptance of other cultures’ behaviors, which implies compromise, but the word ‘compromise’ itself never appears. |
| r23 | B2 | **d** | 2,4,5,44,45 | The passage directly says the charity purpose makes the tours ‘more interesting,’ while also calling them ‘exciting’ and ‘a great experience,’ so ‘All of the above’ is the best choice. |
| r24 | B1 | **d** | 9,10,11,12,13,14 | The passage lists knowing one’s standing, assessing risk, and making investment decisions as reasons but never mentions marketing decisions; option (c) loosely echoes the investor/lender reason, so (d) is the best NOT answer. |

## دستور داوری پیشنهادی

1. مرور ۲۴ آیتم medium (جدول بالا) — در صورت مخالفت، شمارهٔ آیتم و پاسخ صحیح مالک را اعلام کند (مثلاً «r07-B1: b»).
2. در صورت تمایل به داوری کامل: جدول‌های §کلید به تفکیک ریدینگ — هر تغییر با شمارهٔ آیتم ثبت می‌شود.
3. رأی کلی نیز طبق الگوی رأی‌های قبلی قابل اعلام است؛ در آن حالت ثبت می‌شود «داوری مالک = تأیید کلی کلید مشتق در وضعیت ارائه‌شده» و ۲۴ آیتم medium نیز با همان برچسب بسته می‌شوند — با ثبت صادقانهٔ این الگو در سند.

## گیت‌های ایستادهٔ دست‌خوردهٔ صفر

A5-rw1 ⛔ (ورود به قفسه/seed فقط با فرمان صریح — کلید مشتق تا داوری و فرمان مالک به db نمی‌رود) · دروازهٔ G5 پابرجا و باز · FA-REVIEWED · A6/G6 · G3 ③⑥ · U1 (refund ⛔) · R13/R6/R8/R9 ⛔ فقط با فرمان مالک · O2 (صفر دانلود تصویر/صوت).
