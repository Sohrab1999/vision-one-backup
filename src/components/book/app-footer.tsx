"use client";

import { BookOpen, Heart, Send, Library } from "lucide-react";
import { useBook } from "@/lib/book-context";
import { SurveyGate } from "./survey-gate";

export function AppFooter() {
  const { data, meta } = useBook();

  return (
    <>
      {/* data-boot-footer (گام CLS دور ۱): دستگیرهٔ گارد بوت — فوترِ SSR کاربر بازگشته
          تا نشستن نمای نهایی نامرئی است تا پرش فوتر در layout-shift ثبت نشود */}
      <footer data-boot-footer className="mt-auto w-full border-t bg-card/50">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
          {data ? (
            <>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen size={16} />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-bold">{data.info.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {data.info.author} • {data.info.edition}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <Send size={13} className="text-primary" />
                <span dir="ltr" className="font-en font-semibold text-primary">
                  {data.info.telegram}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Library size={16} />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold">کتابخانه ویژن — جزوه‌های زبان انگلیسی</p>
                <p className="text-[11px] text-muted-foreground">
                  {meta ? meta.gradeLabel : "یک جزوه را از قفسه انتخاب کن"}
                </p>
              </div>
            </div>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            ساخته‌شده با <Heart size={12} className="text-rose-500 fill-rose-500" /> برای دانش‌آموزان ایران
          </p>
        </div>

        {/* بخش «منابع» — تصمیم مصوب مالک O4 (Attribution Level — Resources-Section-Only):
            کامل‌ترین attribution منابع فقط همین‌جا نمایش داده می‌شود تا رابط اصلی برنامه تمیز بماند؛
            هیچ attribution/برچسب/نشانِ منبع کنار تصاویر یا در رابط اصلی نیست. */}
        <div className="mt-6 border-t pt-4">
          <h2 className="flex items-center gap-1.5 text-[12px] font-black text-foreground/80">
            <Library size={13} aria-hidden />
            منابع
          </h2>
          <div className="mt-3 grid gap-3 text-[11px] leading-5 text-muted-foreground lg:grid-cols-2">
            {/* attribution منبع تصاویر Word Atlas — پنج جزء مصوب O2 با محل مصوب O4 */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">تصاویر واژه‌نامه (Word Atlas)</p>
              <p className="mt-1">
                <span dir="ltr" className="font-en">Word Atlas contributors</span> — مجوز{" "}
                <span dir="ltr" className="font-en">CC BY 4.0</span>
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <a
                  href="https://github.com/designfuchen/word-atlas"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-en font-semibold text-primary underline decoration-dotted underline-offset-4 hover:text-primary/80"
                >
                  github.com/designfuchen/word-atlas
                </a>
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-en font-semibold text-primary underline decoration-dotted underline-offset-4 hover:text-primary/80"
                >
                  creativecommons.org/licenses/by/4.0
                </a>
              </p>
              <p className="mt-1.5">
                افشای تغییرات تصاویر (Resize یا تبدیل فرمت): تا امروز هیچ تصویری از Word Atlas وارد برنامه نشده است؛
                هر تغییر آینده در تصاویر، همین‌جا افشا می‌شود.
              </p>
            </div>

            {/* attribution کتاب‌های VIU — نویسنده/ناشر/ISBN/کپی‌رایت (فقط همین بخش — عین O4/§G-۳ فاز ۲) */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">مجموعهٔ English Vocabulary in Use — انتشارات Cambridge University Press</p>
              <ul className="mt-1 space-y-1.5">
                <li dir="ltr" className="text-left font-en">
                  Vocabulary in Use — Elementary (2nd Edition) · Michael McCarthy &amp; Felicity O&apos;Dell ·
                  ISBN 0 521 599571 (with answers) / 0 521 656257 (without) · © Cambridge University Press 1999
                </li>
                <li dir="ltr" className="text-left font-en">
                  Vocabulary in Use — Pre-intermediate &amp; intermediate (2nd Edition) · Stuart Redman ·
                  ISBN 0 521 01171 X · © Cambridge University Press 1997, 2003
                </li>
                <li dir="ltr" className="text-left font-en">
                  Vocabulary in Use — Upper-intermediate (2nd Edition) · Michael McCarthy &amp; Felicity O&apos;Dell ·
                  ISBN 0-521-66435-7 · © Cambridge University Press — first edition 1994, this edition 2002
                </li>
                <li dir="ltr" className="text-left font-en">
                  Vocabulary in Use — Advanced (3rd Edition) · Michael McCarthy &amp; Felicity O&apos;Dell ·
                  ISBN 978-131663006-8 (with answers and ebook) / 978-131663117-1 (with answers) ·
                  © Cambridge University Press 2017 — first published 2002
                </li>
              </ul>
              <p className="mt-1.5">
                محتوای این کتاب‌ها صرفاً به‌صورت پردازش شخصی در همین وب‌اپ مالک به‌کار رفته است؛
                ترجمه‌های فارسی تولیدی هستند و بازخوانی انسانی نشده‌اند.
              </p>
            </div>

            {/* attribution کتاب‌های TYV — فاز A5 سری Test Your Vocabulary in Use (فقط همین بخش — عین O4)
                هویت چاپی هر کتاب عین اسکن A0/A1 (صفحهٔ کپی‌رایت/جلد پشتی) — صفر ادعای خارج از اسکن */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">مجموعهٔ Test Your (English/Business) Vocabulary in Use — انتشارات Cambridge University Press</p>
              <ul className="mt-1 space-y-1.5">
                <li dir="ltr" className="text-left font-en">
                  Test Your English Vocabulary in Use — Elementary (2nd Edition, 2010) · Michael McCarthy &amp; Felicity O&apos;Dell · © Cambridge University Press
                </li>
                <li dir="ltr" className="text-left font-en">
                  Test Your English Vocabulary in Use — pre-intermediate &amp; intermediate · Stuart Redman &amp; Ruth Gairns ·
                  ISBN 0-521-77980-4 · © Cambridge University Press
                </li>
                <li dir="ltr" className="text-left font-en">
                  Test Your English Vocabulary in Use — upper-intermediate · Michael McCarthy &amp; Felicity O&apos;Dell ·
                  ISBN 0-521-66568-X · © Cambridge University Press 2001
                </li>
                <li dir="ltr" className="text-left font-en">
                  Test your Business Vocabulary in Use · George Bethell &amp; Tricia Aspinall ·
                  ISBN 978-0-521-13621-1 · © Cambridge University Press
                </li>
              </ul>
              <p className="mt-1.5">
                محتوای این کتاب‌ها (تست‌ها، آیتم‌ها و کلیدهای چاپی) صرفاً به‌صورت پردازش شخصی در همین وب‌اپ مالک به‌کار رفته است؛
                ترجمهٔ فارسی دستور و آیتم‌های تست‌های کلیددار تولید ماشینی است (کلاس FA-NEW) و بازخوانی انسانی نشده است —
                کلیدهای چاپی عین متن کتاب و بدون ترجمه‌اند.
              </p>
            </div>

            {/* attribution کتاب rw1 — فاز A5-rw1 (فقط همین بخش — عین O4)
                هویت چاپی عین شناسنامهٔ A0 نقشهٔ راه rw1 — صفر ادعای خارج از اسکن */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">مجموعهٔ Reading for the Real World — انتشارات Compass Publishing</p>
              <ul className="mt-1 space-y-1.5">
                <li dir="ltr" className="text-left font-en">
                  Reading for the Real World 1 (Second Edition) · Casey Malarcher &amp; Andrea Janzen &amp; Adam Worcester ·
                  ISBN 978-1-59966-420-0 · © Compass Publishing 2009
                </li>
              </ul>
              <p className="mt-1.5">
                محتوای این کتاب صرفاً به‌صورت پردازش شخصی در همین وب‌اپ مالک به‌کار رفته است؛ ترجمهٔ فارسی فیلدهای مجاز
                (متن، دستورها، سرتیترها و پرسش‌ها) تولید ماشینی است (کلاس FA-NEW) و بازخوانی انسانی نشده است —
                Vocabulary Preview/Extension، واژه‌نامهٔ حاشیه‌ای و عناوین عین متن کتاب و بدون ترجمه‌اند؛ کلید بخش‌های
                درست/نادرست و چهارگزینه‌ای کلید مشتق‌شده با تأیید کلی مالک است (کلید چاپی در کتاب موجود نیست) و
                پروتکل اصلاح موردی همیشه باز است؛ فایل صوتی Trackها موجود نیست — روخوانی با TTS همین اپ جایگزین
                می‌شود و هیچ صوت/تصویری دانلود نشده است.
              </p>
            </div>

            {/* attribution کتاب iiu-adv — فاز A5-iiu-adv (فقط همین بخش — عین O4)
                هویت چاپی عین شناسنامهٔ §۱ نقشهٔ راه iiu-adv — صفر ادعای خارج از اسکن */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">مجموعهٔ English Idioms in Use — انتشارات Cambridge University Press</p>
              <ul className="mt-1 space-y-1.5">
                <li dir="ltr" className="text-left font-en">
                  English Idioms in Use — Advanced · Felicity O&apos;Dell &amp; Michael McCarthy ·
                  ISBN 978-0-521-74429-4 (Paperback) · © Cambridge University Press 2010
                </li>
              </ul>
              <p className="mt-1.5">
                محتوای این کتاب صرفاً به‌صورت پردازش شخصی در همین وب‌اپ مالک به‌کار رفته است؛ ترجمهٔ فارسی فیلدهای مجاز
                (خطوط ارائه، دستورها و سرتیترها) تولید ماشینی است (کلاس FA-NEW) و بازخوانی انسانی نشده است —
                عناوین یونیت‌ها، نام بخش‌ها، کلید چاپی درون‌کتابی (صفحات ۱۲۶–۱۶۰) و Index عین متن کتاب و بدون ترجمه‌اند؛
                نمره‌دهی تمرین‌ها عین قراردادهای نمره‌دهی مصوب مالک است (تطبیق حرف · درست/نادرست · تطبیق exact-verbatim بدون fuzzy — قضاوت تطبیق آزاد با خودِ کاربر) و
                پروتکل اصلاح موردی همیشه باز است؛ هیچ صوت/تصویری دانلود نشده است.
              </p>
            </div>
            {/* attribution کتاب 4ew1 — فاز A5-4ew1 (فقط همین بخش — عین O4)
                هویت چاپی عین شناسنامهٔ §۱ نقشهٔ راه 4ew1 — صفر ادعای خارج از اسکن (ISBN دیده نشده — ثبت صادقانهٔ ابهام) */}
            <div className="rounded-xl border bg-background/60 p-3">
              <p className="font-bold text-foreground/75">مجموعهٔ 4000 Essential English Words — انتشارات Compass Publishing</p>
              <ul className="mt-1 space-y-1.5">
                <li dir="ltr" className="text-left font-en">
                  4000 Essential English Words — Book 1 (Second Edition) · Paul Nation ·
                  ISBN در صفحات رندرشده دیده نشده · © Compass Publishing (ویرایش دوم)
                </li>
              </ul>
              <p className="mt-1.5">
                محتوای این کتاب صرفاً به‌صورت پردازش شخصی در همین وب‌اپ مالک به‌کار رفته است؛ ترجمهٔ فارسی فیلدهای مجاز
                (تعریف‌ها، مثال‌ها، متن‌ها، دستورها و پرسش‌ها) تولید ماشینی است (کلاس FA-NEW — موج‌های W1/W2/W3) و
                بازخوانی انسانی نشده است — بانک‌واژه، برچسب تمرین‌ها، اکوی کپچر و کروم صفحات عین متن کتاب و بدون ترجمه‌اند؛
                کتاب کلید چاپی ندارد و کلیدها «کلید مشتق مجری» عین قراردادهای نمره‌دهی مصوب مالک است (تطبیق حرف ·
                تطبیق exact-verbatim بدون fuzzy · مجموعهٔ دوحرفی · خودسنجی پرسش‌های باز) و رجیستری‌های همیشه‌باز
                موج‌های W1/W2/W3 در انتظار داوری مالک‌اند — پروتکل اصلاح موردی همیشه باز؛ هیچ صوت/تصویری دانلود نشده است.
              </p>
            </div>
          </div>
        </div>
      </div>
      </footer>
      {/* گیت نظرسنجی (فاز ۱۲) — بدون UI تا فعال شود */}
      <SurveyGate />
    </>
  );
}
