"use client";

/**
 * ریدر اختصاصی rw1 — Reading for the Real World 1 (کتاب بیستم قفسه — گام A5-rw1)
 * رندر عین رأی‌های G2-rw1 (trace 1a2620db70616b49 — هر ۶ بند §D با پیشنهادهای مجری):
 *   ① VP/VE verbatim (تا رأی G3-③ — صفر ترجمه در محتوا و دستور)
 *   ③ شمارهٔ خط چاپی حذف → «خطوط passage» فقط در نمای تفصیلی بازشونده
 *   ④ سه واریانت Summary: جدول واقعی / چیپ‌های select-three / جاهای خالی fill-in
 *   ⑤ Supplemental = زیر-تب داخل کارت ریدینگ
 * ترجمهٔ فیلدهای مجاز = لایهٔ fa یونیت (قرارداد rw1-a5-wired-v1 — کلاس FA-NEW — FA-REVIEWED صفر).
 * دکمهٔ «نمایش ترجمه» و رندر درو-زبانه هم‌الگوی texts-view (دو-ستونه در دسکتاپ).
 */

import { useState } from "react";
import { BookMarked, ChevronDown, Music, Type } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { SpeakButton } from "./speak-button";
import { ClickableEnText } from "./word-lookup";
import { useBookData } from "@/lib/book-context";
import type { Rw1WiredUnit } from "@/data/reading-rw1/wired-types";

const EN_TEXT_CLASS = "font-en text-[15px] leading-7 text-foreground md:text-base";
const FA_TEXT_CLASS = "text-[13px] leading-7 text-muted-foreground";

/** سرتیتر دو-زبانهٔ بلوک — fa از لایهٔ A4 (سرتیترهای IN دامنه) + EN verbatim */
function BlockHeader({ fa, en }: { fa: string; en: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-1">
      <h4 className="text-[14px] font-black text-foreground">{fa}</h4>
      <span dir="ltr" className="font-en text-[10.5px] font-bold text-muted-foreground text-left">
        {en}
      </span>
    </div>
  );
}

/** ردیف دو-زبانه — EN کلیک‌پذیر (واژه‌نامه) + fa اختیاری — دو-ستونه در دسکتاپ */
function BilingualRow({
  en,
  fa,
  showFa,
  num,
  className,
}: {
  en: string;
  fa?: string;
  showFa?: boolean;
  num?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-muted/30 p-3.5 space-y-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        {num !== undefined && (
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary">
            {faNum(num)}
          </span>
        )}
        <ClickableEnText text={en} className={cn(EN_TEXT_CLASS, "flex-1")} />
      </div>
      {showFa && fa && (
        <p className={cn(FA_TEXT_CLASS, "border-t pt-2 lg:border-s lg:border-t-0 lg:ps-4 lg:pt-0")}>
          {fa}
        </p>
      )}
    </div>
  );
}

/** برچسب صداقت برای بلوک‌های verbatim (رأی ① G2 — VP/VE تا رأی G3-③) */
function VerbatimBadge() {
  return (
    <Badge variant="outline" className="gap-1 text-[9.5px] text-muted-foreground">
      <Type size={10} />
      verbatim — عین کتاب
    </Badge>
  );
}

/** دستور بلوک — EN verbatim + fa (اگر IN دامنه باشد) */
function BlockInstruction({ en, fa, showFa }: { en?: string; fa?: string; showFa?: boolean }) {
  if (!en) return null;
  return (
    <div className="space-y-1">
      <p dir="ltr" className="font-en text-left text-[12.5px] font-semibold leading-6 text-foreground/90">
        {en}
      </p>
      {showFa && fa && <p className="text-[12px] leading-6 text-muted-foreground">{fa}</p>}
    </div>
  );
}

/** بلوک Pre-Reading Questions */
function PreReadingBlock({ unit, showFa }: { unit: Rw1WiredUnit; showFa: boolean }) {
  const { fa, preReadingQuestions: pre } = unit;
  return (
    <section className="space-y-2.5" aria-label="پرسش‌های پیش از مطالعه">
      <BlockHeader fa={fa.headers.preQ} en="Pre-Reading Questions" />
      <BlockInstruction en={pre.instruction} fa={fa.instr.pre} showFa={showFa} />
      <ol className="space-y-2">
        {pre.questions.map((q) => (
          <li key={q.n}>
            <BilingualRow en={q.text} fa={fa.preQ[q.n]} showFa={showFa} num={q.n} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** بلوک Vocabulary Preview — کاملاً verbatim (رأی ① G2) */
function VocabPreviewBlock({ unit }: { unit: Rw1WiredUnit }) {
  const { vocabularyPreview: vp } = unit;
  return (
    <section className="space-y-2.5" aria-label="پیش‌نمونهٔ واژگان">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BlockHeader fa={unit.fa.headers.vp} en="Vocabulary Preview" />
        <VerbatimBadge />
      </div>
      <BlockInstruction en={vp.instruction} />
      <div className="grid gap-2 sm:grid-cols-2">
        {vp.words.map((w, i) => {
          const def = vp.definitions[i];
          return (
            <div key={w.n} className="rounded-xl border bg-muted/30 p-3 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary">
                  {faNum(w.n)}
                </span>
                <ClickableEnText text={w.word} className={cn(EN_TEXT_CLASS, "font-bold")} />
              </div>
              {def && (
                <p dir="ltr" className="font-en text-left text-[12.5px] leading-6 text-muted-foreground">
                  <span className="font-bold text-primary">{def.letter})</span> {def.text}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** بلوک Passage — متن + ترجمه + واژه‌نامهٔ حاشیه‌ای + خطوط در نمای تفصیلی (رأی ③ G2) */
function PassageBlock({ unit, showFa }: { unit: Rw1WiredUnit; showFa: boolean }) {
  const { fa, passage } = unit;
  const [showLines, setShowLines] = useState(false);
  return (
    <section className="space-y-3" aria-label="متن اصلی">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="gap-1 text-[10px]">
            <Music size={11} />
            Track {faNum(unit.trackMain)}
          </Badge>
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            {passage.wordCount.toLocaleString("fa-IR")} واژه
          </Badge>
        </div>
        <SpeakButton text={passage.text} size="md" label="روخوانی متن" />
      </div>
      <p dir="ltr" className="font-en text-left text-[11px] text-muted-foreground">
        {passage.readingTime}
      </p>

      <div className="rounded-xl border bg-muted/30 p-4 space-y-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
        <ClickableEnText text={passage.text} className={cn(EN_TEXT_CLASS, "flex-1")} />
        {showFa && (
          <p className={cn(FA_TEXT_CLASS, "border-t pt-2 lg:border-s lg:border-t-0 lg:ps-4 lg:pt-0")}>
            {fa.passage}
          </p>
        )}
      </div>

      {passage.glosses.length > 0 && (
        <div className="rounded-xl border border-dashed p-3 space-y-1.5">
          <p className="text-[11px] font-bold text-muted-foreground">واژه‌نامهٔ حاشیه‌ای — verbatim</p>
          <ul className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
            {passage.glosses.map((g) => (
              <li key={g.term} dir="ltr" className="font-en text-left text-[12px] leading-6 text-muted-foreground">
                <span className="font-bold text-foreground">{g.term}</span> — {g.definition}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* رأی ③ G2: شمارهٔ خط چاپی حذف شد — خطوط فقط در نمای تفصیلی */}
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowLines((v) => !v)}
          aria-expanded={showLines}
          className="h-8 gap-1.5 px-2.5 text-[11.5px] font-bold text-primary hover:text-primary"
        >
          <ChevronDown size={13} className={cn("transition-transform", showLines && "rotate-180")} />
          {showLines ? "پنهان کردن خطوط passage" : "نمایش خطوط passage (نمای تفصیلی)"}
        </Button>
        {showLines && (
          <ol className="mt-1.5 space-y-0.5 rounded-xl border bg-muted/30 p-3">
            {passage.lines.map((line, i) => (
              <li key={i} dir="ltr" className="font-en flex gap-2 text-left text-[12.5px] leading-6 text-muted-foreground">
                <span className="w-8 shrink-0 text-primary font-bold">{faNum(i + 1)}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** بلوک Reading Comprehension — بخش‌های A/B/C (نمایش فقط‌خواندنی — نسخهٔ نمره‌دار در تب آزمون) */
function ReadingComprehensionBlock({ unit, showFa }: { unit: Rw1WiredUnit; showFa: boolean }) {
  const { fa, readingComprehension: rc } = unit;
  if (!rc.a && !rc.b && !rc.c) return null;
  return (
    <section className="space-y-4" aria-label="درک مطلب">
      <BlockHeader fa={fa.headers.rc} en="Reading Comprehension" />

      {rc.a && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h5 className="text-[12.5px] font-black text-primary">{fa.headers.partA} — True/False</h5>
          </div>
          <BlockInstruction en={rc.a.instruction} fa={fa.instr.rcA} showFa={showFa} />
          <ol className="space-y-2">
            {rc.a.items.map((q) => (
              <li key={q.n}>
                <BilingualRow en={q.text} fa={fa.rcA[q.n]} showFa={showFa} num={q.n} />
              </li>
            ))}
          </ol>
        </div>
      )}

      {rc.b && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h5 className="text-[12.5px] font-black text-primary">{fa.headers.partB} — Multiple Choice</h5>
          </div>
          <BlockInstruction en={rc.b.instruction} fa={fa.instr.rcB} showFa={showFa} />
          <ol className="space-y-3">
            {rc.b.items.map((q) => (
              <li key={q.n} className="space-y-2">
                <BilingualRow en={q.text} fa={fa.rcB[q.n]?.stem} showFa={showFa} num={q.n} />
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {q.options.map((o) => (
                    <li key={o.letter} className="flex items-start gap-2 rounded-lg border bg-background p-2.5">
                      <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border text-[10px] font-black text-primary" dir="ltr">
                        {o.letter}
                      </span>
                      <div className="flex-1 space-y-1">
                        <ClickableEnText text={o.text} className="font-en block text-[13px] leading-6" />
                        {showFa && fa.rcB[q.n]?.opts?.[o.letter] && (
                          <p className="text-[11.5px] leading-5 text-muted-foreground">{fa.rcB[q.n].opts[o.letter]}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}

      {rc.c && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h5 className="text-[12.5px] font-black text-primary">{fa.headers.partC} — پاسخ باز</h5>
            <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
              بدون کلید — عین قرارداد A3
            </Badge>
          </div>
          <BlockInstruction en={rc.c.instruction} fa={fa.instr.rcC} showFa={showFa} />
          <ol className="space-y-2">
            {rc.c.items.map((q) => (
              <li key={q.n}>
                <BilingualRow en={q.text} fa={fa.rcC[q.n]} showFa={showFa} num={q.n} />
                <p className="ps-2 text-[10.5px] text-muted-foreground">
                  {faNum(q.blankLines)} خط پاسخ خالی در کتاب
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

/** بلوک Summary — سه واریانت (رأی ④ G2: جدول واقعی / چیپ‌ها / جاهای خالی) — محتوا verbatim */
function SummaryBlock({ unit, showFa }: { unit: Rw1WiredUnit; showFa: boolean }) {
  const { fa, summary } = unit;
  return (
    <section className="space-y-2.5" aria-label="خلاصه">
      <BlockHeader fa={fa.headers.summary} en="Summary" />
      <BlockInstruction en={summary.instruction} fa={fa.instr.summ} showFa={showFa} />

      {summary.kind === "fill-in" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 rounded-xl border-2 border-dashed border-primary/25 bg-primary/5 p-3">
            {summary.choices.map((c, i) => (
              <span key={i} dir="ltr" className="font-en rounded-full border bg-background px-3 py-1 text-[12px] font-bold">
                {c}
              </span>
            ))}
          </div>
          <div className="rounded-xl border bg-muted/30 p-4">
            <ClickableEnText text={summary.text} className={cn(EN_TEXT_CLASS, "block")} />
          </div>
        </div>
      )}

      {summary.kind === "select-three" && (
        <div className="space-y-2">
          <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1.5">
            <p className="text-[11px] font-bold text-muted-foreground">First Sentence</p>
            <ClickableEnText text={summary.firstSentence} className="font-en block text-[13.5px] leading-7" />
          </div>
          <ol className="space-y-2">
            {summary.sentences.map((s) => (
              <li key={s.n}>
                <BilingualRow en={s.text} num={s.n} />
              </li>
            ))}
          </ol>
        </div>
      )}

      {summary.kind === "table" && (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-primary/10">
                  {summary.headers.map((h, i) => (
                    <th key={i} dir="ltr" className="font-en border-b p-2.5 text-left text-[12px] font-black text-primary">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {summary.headers.map((_, i) => (
                    <td key={i} className="border-b p-2.5 text-[11px] text-muted-foreground">
                      {faNum(i + 1)} — ستون {faNum(i + 1)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <ol className="space-y-2">
            {summary.sentences.map((s) => (
              <li key={s.n}>
                <BilingualRow en={s.text} num={s.n} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

/** بلوک Vocabulary Extension — کاملاً verbatim (رأی ① G2) */
function VocabExtensionBlock({ unit }: { unit: Rw1WiredUnit }) {
  const { vocabularyExtension: ve } = unit;
  return (
    <section className="space-y-2.5" aria-label="توسعه واژگان">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BlockHeader fa={unit.fa.headers.ve} en="Vocabulary Extension" />
        <VerbatimBadge />
      </div>
      <BlockInstruction en={ve.instruction} />
      <div className="flex flex-wrap gap-1.5 rounded-xl border-2 border-dashed border-primary/25 bg-primary/5 p-3">
        {ve.wordBank.map((w, i) => (
          <span key={i} dir="ltr" className="font-en rounded-full border bg-background px-3 py-1 text-[12px] font-bold">
            {w}
          </span>
        ))}
      </div>
      <ol className="space-y-2">
        {ve.sentences.map((s) => (
          <li key={s.n}>
            <BilingualRow en={s.text} num={s.n} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** بلوک Discussion — پرسش‌های باز (fa IN دامنه) */
function DiscussionBlock({ unit, showFa }: { unit: Rw1WiredUnit; showFa: boolean }) {
  const { fa, discussion } = unit;
  if (discussion.questions.length === 0) return null;
  return (
    <section className="space-y-2.5" aria-label="بحث">
      <BlockHeader fa={fa.headers.disc} en="Discussion" />
      <BlockInstruction en={discussion.instruction || undefined} fa={fa.instr.disc} showFa={showFa} />
      <ol className="space-y-2">
        {discussion.questions.map((q) => (
          <li key={q.n}>
            <BilingualRow en={q.text} fa={fa.disc[q.n]} showFa={showFa} num={q.n} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** کارت کامل یک ریدینگ — زیر-تب «متن اصلی / مطالعه تکمیلی» (رأی ⑤ G2) */
export function Rw1ReadingCard({ unit, showFa = true }: { unit: Rw1WiredUnit; showFa?: boolean }) {
  const [tab, setTab] = useState<"main" | "supp">("main");
  const { supplementalReading: supp } = unit;
  return (
    <Card className="mx-auto w-full max-w-3xl lg:max-w-5xl">
      <CardContent className="p-5 space-y-5">
        {/* سربرگ ریدینگ */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h3 dir="ltr" className="font-en text-lg font-black text-primary text-left">
              {unit.title}
            </h3>
            <p className="text-[12px] font-bold text-muted-foreground">
              {unit.unitTitle} — یونیت {faNum(unit.unit)} · ریدینگ {faNum(unit.indexInUnit)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <BookMarked size={11} />
              ص {faNum(unit.printedPage)} چاپی
            </Badge>
          </div>
        </div>

        {/* زیر-تب مطالعه تکمیلی (رأی ⑤ G2) */}
        <div className="mx-auto flex w-fit rounded-xl border bg-card p-1">
          <Button
            variant={tab === "main" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("main")}
            className="h-8 text-[12px]"
          >
            متن اصلی — Track {faNum(unit.trackMain)}
          </Button>
          <Button
            variant={tab === "supp" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("supp")}
            className="h-8 gap-1.5 text-[12px]"
          >
            {unit.fa.headers.supp} — Track {faNum(supp.track)}
          </Button>
        </div>

        {tab === "main" ? (
          <div className="space-y-6">
            <PreReadingBlock unit={unit} showFa={showFa} />
            <VocabPreviewBlock unit={unit} />
            <PassageBlock unit={unit} showFa={showFa} />
            <ReadingComprehensionBlock unit={unit} showFa={showFa} />
            <SummaryBlock unit={unit} showFa={showFa} />
            <VocabExtensionBlock unit={unit} />
            <DiscussionBlock unit={unit} showFa={showFa} />
          </div>
        ) : (
          <div className="space-y-3">
            <h4 dir="ltr" className="font-en text-left text-[14px] font-black">
              {supp.title}
            </h4>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1 text-[10px]">
                <Music size={11} />
                Track {faNum(supp.track)}
              </Badge>
              <SpeakButton text={supp.text} size="md" label="روخوانی متن تکمیلی" />
            </div>
            <div className="rounded-xl border bg-muted/30 p-4 space-y-2 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
              <ClickableEnText text={supp.text} className={cn(EN_TEXT_CLASS, "flex-1")} />
              {showFa && (
                <p className={cn(FA_TEXT_CLASS, "border-t pt-2 lg:border-s lg:border-t-0 lg:ps-4 lg:pt-0")}>
                  {unit.fa.supp}
                </p>
              )}
            </div>
          </div>
        )}

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          💡 روی هر واژه بزن — یا یک عبارت را نگه‌دار و انتخاب کن تا «جست‌وجو» ظاهر شود
        </p>
      </CardContent>
    </Card>
  );
}

/** کتابخانهٔ ریدینگ rw1 — تب یونیت‌ها + کلید نمایش ترجمه (هم‌الگوی ReadingsLibrary) */
export function Rw1ReadingsLibrary() {
  const data = useBookData();
  const units = data.rw1Units ?? [];
  const [showFa, setShowFa] = useState(true);
  const [activeUnit, setActiveUnit] = useState(1);
  const unitList = units.filter((u) => u.unit === activeUnit);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setActiveUnit(n)}
              className={cn(
                "rounded-full px-4 min-h-9 flex items-center text-[12px] font-bold transition-all active:scale-95",
                activeUnit === n
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              یونیت {faNum(n)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="rw1-show-fa" className="text-[12px] cursor-pointer">
            نمایش ترجمه
          </Label>
          <Switch id="rw1-show-fa" checked={showFa} onCheckedChange={setShowFa} />
        </div>
      </div>

      {unitList.map((u) => (
        <Rw1ReadingCard key={u.id} unit={u} showFa={showFa} />
      ))}
    </div>
  );
}
