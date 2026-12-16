"use client";

/**
 * ریدر اختصاصی iiu-adv — English Idioms in Use — Advanced (O'Dell & McCarthy — Cambridge University Press 2010)
 * کتاب بیست‌ویکم قفسه — گام A5-iiu-adv — هم‌الگوی rw1-reader (همان زبان بصری، بلوک‌ها و پیل‌ها).
 *
 * رندر per قراردادهای نمره‌دهی A3 (trace 1a26e8bc0d169dc1 §B ①..⑩ — همه پذیرفته‌شده) + گرامر G2:
 *   ① letterChoice  → تطبیق حرف: دکمه‌های a)..e) پارس‌شده از خطوط خودِ تمرین (پارس‌نشدن ⇒ فقط نمایش پاسخ چاپی)
 *   ② trueFalse     → دکمه‌های True/False؛ پس از هر پاسخ، توضیح چاپی عین کتاب آشکار می‌شود
 *   ③ shortAnswer   → تطبیق exact-verbatim (trim، صفر fuzzy — چند پاسخ چاپی «؛»/«/» همه رندر؛
 *                     ناسازگاری پاسخ آزاد = قضاوت خودِ کاربر — صفر داوری ماشینی)
 *   ④ markedAnswer  → تطبیق span: هر span (bold/underline) و کل spanهای به‌هم‌پیوسته؛
 *                     آشکارسازی = spans با همان نشانه‌گذاری + متن خام عین کتاب
 *   ⑤ mixed         → هر آیتم به kind خودش (همان کامپوننت‌های ①..④)
 *   ⑥⑦⑧ مرجع/خودآزمایی: inlineMarked (۸) · plain (۷) · verbatimOnly (۲۱.۳ و ۴۷.۵) · followUps + possible-answers
 *                     → نمایش مرجع خارج از نمره‌دهی (RefBadge — صفر UI چک)
 *   ⑩ crossword (۶۰.۳ across/down + ۵۴.۴ خطی — ۲۰ آیتم) → برچسب «تصمیم باز مالک G3 ③» — صفر رندر تعاملی
 * ناهنجاری‌های شمارشی 6.1/59.1/54.4 → برچسب «مغایرت شمارشی ثبت‌شده — عین قرارداد ⑨ A3»
 *   (نمایش as-recorded — صفر تفسیر و صفر اصلاح خاموش).
 *
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک؛ افشا در فوتر کتاب) — لایهٔ fa فقط فیلدهای مجاز
 * (خطوط ارائه، دستورها و سرتیترهای IN دامنه)؛ کلید چاپی درون‌کتابی، عناوین یونیت‌ها و نام بخش‌ها verbatim EN
 * (OUT — رأی ⑥ G3-TYV — صفر ترجمه). صفر جعل محتوا: هر چیزی که در دادهٔ wired نیست رندر نمی‌شود و
 * نشانه‌گذاری **bold** / *italic* / __underline__ خطوط عین داده رندر می‌شود.
 * مجوز اجرا: فرمان مالک trace 1a28055f8107ae05 (تفویض فعال‌سازی A5).
 */

import { useMemo, useState } from "react";
import { BookMarked, Check, ChevronDown, KeyRound, Type, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { ClickableEnText } from "./word-lookup";
import { useBookData } from "@/lib/book-context";
import type { IiuAdvBlock, IiuAdvExercise, IiuAdvKeyEntry, IiuAdvKeyItem } from "@/data/iiu-adv/types";
import type { IiuAdvFaBlock, IiuAdvFaExercise, IiuAdvWiredUnit } from "@/data/iiu-adv/wired-types";

const EN_TEXT_CLASS = "font-en text-[15px] leading-7 text-foreground md:text-base";
const FA_TEXT_CLASS = "text-[13px] leading-7 text-muted-foreground";

const ANOMALY_EXERCISE_LABELS = new Set(["6.1", "59.1", "54.4"]);
const ANOMALY_BADGE_TEXT = "مغایرت شمارشی ثبت‌شده — عین قرارداد ⑨ A3";
const CROSSWORD_REF_TEXT = "مرجع — رندر تعاملی صلیب‌واژه = تصمیم باز مالک (G3 ③)";
const FOLLOWUP_REF_TEXT = "مرجع — possible answers (قرارداد ⑧)";
/** قرارداد ①..⑤ — نمره‌دهی خودکار per آیتم (خودآزمایی درون ریدر — بدون seed) */
const AUTO_SCHEMES = new Set(["letterChoice", "trueFalse", "shortAnswer", "markedAnswer", "mixed"]);

// ─── پارس نشانه‌گذاری چاپی (**bold** / __underline__ / *italic*) — fail-safe ───

const MARKUP_SPLIT_RE = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g;

type MarkupPart = { mark: "bold" | "underline" | "italic" | null; text: string };

/** split با گروه capture؛ leftover حاوی ستاره/زیرخط ⇒ نشانه‌گذاری نابرابر ⇒ null (fail-safe) */
function parseMarkupParts(text: string): MarkupPart[] | null {
  try {
    const raw = text.split(MARKUP_SPLIT_RE);
    const parts: MarkupPart[] = [];
    for (const piece of raw) {
      if (!piece) continue;
      if (piece.startsWith("**") && piece.endsWith("**") && piece.length > 4) {
        parts.push({ mark: "bold", text: piece.slice(2, -2) });
      } else if (piece.startsWith("__") && piece.endsWith("__") && piece.length > 4) {
        parts.push({ mark: "underline", text: piece.slice(2, -2) });
      } else if (piece.startsWith("*") && piece.endsWith("*") && piece.length > 2) {
        parts.push({ mark: "italic", text: piece.slice(1, -1) });
      } else if (/[*_]/.test(piece)) {
        return null; // توازن نشکسته — رندر خام fail-safe
      } else {
        parts.push({ mark: null, text: piece });
      }
    }
    return parts;
  } catch {
    return null;
  }
}

/** EN با نشانه‌گذاری — **x**⇒strong.font-black · __x__⇒u · *x*⇒em — واژه‌های درون، lookup-clickable */
function MarkupEnText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => parseMarkupParts(text), [text]);
  if (!parts) return <ClickableEnText text={text} className={className} />;
  if (parts.length === 1 && parts[0].mark === null) {
    return <ClickableEnText text={parts[0].text} className={className} />;
  }
  return (
    <span dir="ltr" className={cn("font-en inline", className)}>
      {parts.map((p, i) =>
        p.mark === null ? (
          <ClickableEnText key={i} text={p.text} />
        ) : p.mark === "bold" ? (
          <strong key={i} className="font-black">
            <ClickableEnText text={p.text} />
          </strong>
        ) : p.mark === "underline" ? (
          <u key={i}>
            <ClickableEnText text={p.text} />
          </u>
        ) : (
          <em key={i}>
            <ClickableEnText text={p.text} />
          </em>
        ),
      )}
    </span>
  );
}

/** لایهٔ fa نشانه‌گذاری‌دار (FA-NEW — ترجمه ماشینی عین mirror نشانه‌گذاری EN) — بدون واژه‌نامهٔ EN */
function FaMarkupText({ text, className }: { text: string; className?: string }) {
  const parts = useMemo(() => parseMarkupParts(text), [text]);
  if (!parts || (parts.length === 1 && parts[0].mark === null)) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.mark === null ? (
          <span key={i}>{p.text}</span>
        ) : p.mark === "bold" ? (
          <strong key={i} className="font-black">
            {p.text}
          </strong>
        ) : p.mark === "underline" ? (
          <u key={i}>{p.text}</u>
        ) : (
          <em key={i}>{p.text}</em>
        ),
      )}
    </span>
  );
}

// ─── ابزار مکان‌یابی ساقهٔ آیتم در خطوط تمرین (قرارداد §B — exact regex) ───

function stemRegexFor(no: number): RegExp {
  return new RegExp(`^\\s*${no}\\s*[.)]\\s*|^\\s*${no}\\s+`);
}

/** مکان‌یابی ساقهٔ آیتم — دقیقاً یک match؛ غیر از آن −۱ (⇒ KeyCheckItem هیچ رندر نمی‌کند) */
function locateStemIndex(lines: string[], no: number): number {
  const re = stemRegexFor(no);
  const hits: number[] = [];
  lines.forEach((line, i) => {
    if (re.test(line)) hits.push(i);
  });
  return hits.length === 1 ? hits[0] : -1;
}

function stripStemNumber(line: string, no: number): string {
  const m = stemRegexFor(no).exec(line);
  return m ? line.slice(m[0].length) : line;
}

/** پارس گزینه‌های حرفی (a)..e) از بلوک ساقه تا خط شماره‌دار بعدی) */
function parseLetterOptions(lines: string[], stemIdx: number): string[] {
  if (stemIdx < 0) return [];
  const numberedRe = /^\s*\d+\s*[.)]\s*|^\s*\d+\s+/;
  let block = lines[stemIdx];
  for (let i = stemIdx + 1; i < lines.length; i++) {
    if (numberedRe.test(lines[i])) break;
    block += ` ${lines[i]}`;
  }
  const letters: string[] = [];
  const optRe = /(?:^|\s)([a-e])\)\s*/g;
  let m: RegExpExecArray | null;
  while ((m = optRe.exec(block)) !== null) {
    if (!letters.includes(m[1])) letters.push(m[1]);
  }
  return letters;
}

/** جداسازی نمایشی شمارهٔ چاپی خط تمرین — خط‌های چندآیتمی (مثل 6.1) دست‌نخورده می‌مانند */
function splitLineNumber(line: string): { no: number | null; rest: string } {
  let m = /^\s*(\d+)\s*[.)](?:\s+|$)/.exec(line);
  if (m) return { no: Number(m[1]), rest: line.slice(m[0].length) };
  // «N␣» فقط با یک فاصلهٔ تکی + نویسهٔ غیرفاصله — «1␣␣␣␣2␣␣␣␣3» نمی‌شکند
  m = /^\s*(\d+) (?=\S)/.exec(line);
  if (m) return { no: Number(m[1]), rest: line.slice(m[0].length) };
  return { no: null, rest: line };
}

/** جداسازی سلول‌های خط جدول با | — خالی‌های ابتدا/انتها حذف */
function splitPipeCells(line: string): string[] {
  const cells = line.split("|").map((c) => c.trim());
  while (cells.length > 0 && !cells[0]) cells.shift();
  while (cells.length > 0 && !cells[cells.length - 1]) cells.pop();
  return cells;
}

// ─── اجزای پایه — هم‌الگوی rw1-reader ───

/** سرتیتر دو-زبانهٔ بلوک — fa اختیاری (OUT ⇒ فقط EN verbatim) */
function BlockHeader({ fa, en }: { fa?: string | null; en: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-1">
      {fa ? <h4 className="text-[14px] font-black text-foreground">{fa}</h4> : null}
      <span
        dir="ltr"
        className={cn(
          "font-en text-left font-bold",
          fa ? "text-[10.5px] text-muted-foreground" : "text-[13.5px] text-foreground/90",
        )}
      >
        {en}
      </span>
    </div>
  );
}

/** ردیف دو-زبانه — EN با نشانه‌گذاری چاپی + fa لایهٔ FA-NEW — دو-ستونه در دسکتاپ */
function BilingualRow({
  en,
  fa,
  showFa,
  num,
  className,
  compact,
}: {
  en: string;
  fa?: string;
  showFa?: boolean;
  num?: number;
  className?: string;
  compact?: boolean;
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
          <span
            dir="ltr"
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary"
          >
            {faNum(num)}
          </span>
        )}
        <MarkupEnText
          text={en}
          className={cn(compact ? "font-en text-[13px] leading-6 text-muted-foreground" : EN_TEXT_CLASS, "flex-1")}
        />
      </div>
      {showFa && fa ? (
        <FaMarkupText
          text={fa}
          className={cn(
            compact ? "text-[11.5px] leading-6 text-muted-foreground" : FA_TEXT_CLASS,
            "border-t pt-2 lg:border-s lg:border-t-0 lg:ps-4 lg:pt-0",
          )}
        />
      ) : null}
    </div>
  );
}

/** برچسب صداقت برای بلوک‌های verbatim (OUT — صفر ترجمه) */
function VerbatimBadge() {
  return (
    <Badge variant="outline" className="gap-1 text-[9.5px] text-muted-foreground">
      <Type size={10} />
      verbatim — عین کتاب
    </Badge>
  );
}

/** برچسب مرجع — بلوک‌های خارج از نمره‌دهی خودکار (قراردادهای ⑥⑦⑧ / G3 ③) */
function RefBadge({ children }: { children?: React.ReactNode }) {
  return (
    <Badge variant="outline" className="gap-1 text-[9.5px] text-muted-foreground">
      <KeyRound size={10} />
      {children ?? "مرجع — بدون نمره‌دهی خودکار"}
    </Badge>
  );
}

/** دستور تمرین/بلوک — EN verbatim + fa لایهٔ FA-NEW */
function BlockInstruction({ en, fa, showFa }: { en?: string; fa?: string; showFa?: boolean }) {
  if (!en) return null;
  return (
    <div className="space-y-1">
      <p dir="ltr" className="font-en text-left text-[12.5px] font-semibold leading-6 text-foreground/90">
        {en}
      </p>
      {showFa && fa ? (
        <FaMarkupText text={fa} className="text-[12px] leading-6 text-muted-foreground" />
      ) : null}
    </div>
  );
}

/** خط جدول — سلول‌های EN با border-s chips + fa موازی (متن سادهٔ کم‌رنگ) */
function PipeRow({ en, fa, showFa }: { en: string; fa?: string; showFa?: boolean }) {
  const enCells = useMemo(() => splitPipeCells(en), [en]);
  const faCells = useMemo(() => (fa ? splitPipeCells(fa) : []), [fa]);
  return (
    <div className="rounded-xl border bg-muted/30 p-3 space-y-1.5">
      <div dir="ltr" className="flex flex-wrap items-center gap-y-1">
        {enCells.map((cell, i) => (
          <span
            key={i}
            className={cn("font-en px-3 py-0.5 text-[13.5px] leading-7 text-foreground text-left", i > 0 && "border-s")}
          >
            <MarkupEnText text={cell} />
          </span>
        ))}
      </div>
      {showFa && faCells.length > 0 ? (
        <p dir="rtl" className="border-t pt-1.5 text-[12px] leading-6 text-muted-foreground">
          {faCells.map((cell, i) => (
            <span key={i}>
              {i > 0 ? " | " : ""}
              <FaMarkupText text={cell} />
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

// ─── بلوک ارائه — kind-aware (section-heading / error-warning / table / paragraph / example / note / other) ───

function PresentationBlock({
  block,
  faB,
  showFa,
}: {
  block: IiuAdvBlock;
  faB?: IiuAdvFaBlock;
  showFa?: boolean;
}) {
  // VerbatimBadge فقط وقتی بلوک هیچ محتوای fa ندارد (OUT — برچسب‌ها) — IN ⇒ دو-زبانه
  const faEmpty = faB?.title == null && (faB?.lines ?? []).every((l) => !l);

  if (block.kind === "table") {
    return (
      <section className="space-y-2" aria-label="جدول چاپی">
        {faB?.title ? <p className="text-[12.5px] font-black text-foreground">{faB.title}</p> : null}
        <div className="space-y-1.5">
          {block.lines.map((line, i) => (
            <PipeRow key={i} en={line} fa={faB?.lines[i]} showFa={showFa} />
          ))}
        </div>
        {faEmpty ? <VerbatimBadge /> : null}
      </section>
    );
  }

  if (block.kind === "error-warning") {
    return (
      <section
        className="space-y-2.5 rounded-2xl border border-destructive/40 bg-destructive/5 p-4"
        aria-label="error warning"
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline" className="border-destructive/50 text-[10px] text-destructive">
              ERROR WARNING
            </Badge>
            {faB?.title ? <span className="text-[13px] font-black text-destructive">{faB.title}</span> : null}
            {faEmpty ? <VerbatimBadge /> : null}
          </div>
        </div>
        <div className="space-y-2">
          {block.lines.map((line, i) => (
            <BilingualRow key={i} en={line} fa={faB?.lines[i]} showFa={showFa} />
          ))}
        </div>
      </section>
    );
  }

  if (block.kind === "section-heading") {
    return (
      <section className="space-y-2.5" aria-label="سرتیتر بخش">
        <div className="flex flex-wrap items-center gap-2">
          {block.label ? (
            <span
              dir="ltr"
              className="flex h-7 min-w-7 items-center justify-center rounded-full bg-primary/10 px-2 text-[13px] font-black text-primary"
            >
              {block.label}
            </span>
          ) : null}
          {block.title ? (
            <div className="min-w-0 flex-1">
              <BlockHeader fa={faB?.title} en={block.title} />
            </div>
          ) : null}
          {faEmpty ? <VerbatimBadge /> : null}
        </div>
        {block.lines.length > 0 ? (
          <div className="space-y-2">
            {block.lines.map((line, i) => (
              <BilingualRow key={i} en={line} fa={faB?.lines[i]} showFa={showFa} />
            ))}
          </div>
        ) : null}
      </section>
    );
  }

  // paragraph / example / note / other
  const isNote = block.kind === "note";
  return (
    <section className="space-y-2" aria-label={isNote ? "یادداشت" : undefined}>
      <div className="flex flex-wrap items-center gap-2">
        {faB?.title ? <p className="text-[12.5px] font-black text-foreground">{faB.title}</p> : null}
        {isNote ? (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            note
          </Badge>
        ) : null}
        {faEmpty ? <VerbatimBadge /> : null}
      </div>
      {block.lines.length > 0 ? (
        <div className="space-y-2">
          {block.lines.map((line, i) => (
            <BilingualRow
              key={i}
              en={line}
              fa={faB?.lines[i]}
              showFa={showFa}
              compact={isNote}
              className={isNote ? "border-dashed bg-muted/20" : undefined}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

// ─── خودآزمایی per آیتم — قراردادهای ①..⑤ (per kind) — صفر seed نمره‌دهی ───

/** کارت بازخورد/آشکارسازی — ظریف، هم‌الگوی کارت پاسخ rw1 */
function FeedbackCard({ children }: { children: React.ReactNode }) {
  return <div className="mt-1.5 space-y-2 rounded-lg border bg-background p-2.5">{children}</div>;
}

function TrueFalseCheck({ item }: { item: IiuAdvKeyItem }) {
  const [picked, setPicked] = useState<"True" | "False" | null>(null);
  const correct = picked !== null && item.verdict !== undefined && picked === item.verdict;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {(["True", "False"] as const).map((v) => (
          <Button
            key={v}
            type="button"
            variant={picked === v ? "secondary" : "outline"}
            size="sm"
            dir="ltr"
            onClick={() => setPicked(v)}
            className="h-8 min-w-24 font-en text-[12.5px]"
          >
            {v}
          </Button>
        ))}
      </div>
      {picked !== null ? (
        <FeedbackCard>
          <p
            className={cn(
              "flex items-center gap-1.5 text-[12px] font-bold",
              correct ? "text-emerald-600 dark:text-emerald-500" : "text-destructive",
            )}
          >
            {correct ? <Check size={14} /> : <X size={14} />}
            {correct ? "درست بود" : "نادرست بود"}
          </p>
          <div className="space-y-0.5">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              {item.verdict}
              {item.explanation ? `. ${item.explanation}` : ""}
            </p>
            <p className="text-[10.5px] text-muted-foreground">توضیح چاپی عین کتاب</p>
          </div>
        </FeedbackCard>
      ) : null}
    </div>
  );
}

function LetterCheck({
  item,
  exerciseLines,
  stemIdx,
}: {
  item: IiuAdvKeyItem;
  exerciseLines: string[];
  stemIdx: number;
}) {
  const letters = useMemo(() => parseLetterOptions(exerciseLines, stemIdx), [exerciseLines, stemIdx]);
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked !== null && item.letter !== undefined && picked === item.letter;
  const hasButtons = letters.length >= 2;
  return (
    <div>
      {hasButtons ? (
        <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
          {letters.map((letter) => (
            <Button
              key={letter}
              type="button"
              variant={picked === letter ? "secondary" : "outline"}
              size="sm"
              dir="ltr"
              onClick={() => setPicked(letter)}
              className="h-8 min-w-10 font-en text-[12.5px]"
            >
              {letter})
            </Button>
          ))}
        </div>
      ) : null}
      {picked !== null ? (
        <FeedbackCard>
          <p
            className={cn(
              "flex items-center gap-1.5 text-[12px] font-bold",
              correct ? "text-emerald-600 dark:text-emerald-500" : "text-destructive",
            )}
          >
            {correct ? <Check size={14} /> : <X size={14} />}
            {correct ? "درست بود" : "نادرست بود"}
          </p>
          {item.answer ? (
            <div className="space-y-0.5">
              <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
                <MarkupEnText text={item.answer} />
              </p>
              <p className="text-[10.5px] text-muted-foreground">پاسخ چاپی عین کتاب</p>
            </div>
          ) : null}
        </FeedbackCard>
      ) : null}
      {!hasButtons && item.answer ? (
        <RevealToggle label="نمایش پاسخ چاپی">
          <MarkupEnText text={item.answer} className="font-en block text-left text-[13px] leading-6 text-foreground" />
        </RevealToggle>
      ) : null}
    </div>
  );
}

function ShortCheck({ item }: { item: IiuAdvKeyItem }) {
  // قرارداد ③ — چند پاسخ چاپی با «؛» یا «/» — همه verbatim — تطبیق exact صفر fuzzy
  const variants = useMemo(
    () =>
      (item.answer ?? "")
        .split(/\s*[؛/]\s*/)
        .map((s) => s.trim())
        .filter(Boolean),
    [item.answer],
  );
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "ok" | "mismatch">("idle");
  const check = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setResult(variants.some((v) => v === trimmed) ? "ok" : "mismatch");
  };
  return (
    <div>
      <div className="flex items-center gap-1.5" dir="ltr">
        <Input
          dir="ltr"
          value={value}
          placeholder="پاسخ کوتاه…"
          onChange={(e) => {
            setValue(e.target.value);
            setResult("idle");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
          className="h-9 flex-1 font-en text-left text-[13.5px]"
        />
        <Button type="button" size="sm" onClick={check} className="h-9 shrink-0 text-[12px]">
          بررسی
        </Button>
      </div>
      {result !== "idle" ? (
        <FeedbackCard>
          {result === "ok" ? (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-600 dark:text-emerald-500">
              <Check size={14} />
              تطبیق exact ✓
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-destructive">
              <X size={14} />
              تطبیق دقیق نشد — خودت قضاوت کن (صفر fuzzy — عین قرارداد ③)
            </p>
          )}
        </FeedbackCard>
      ) : null}
      {variants.length > 0 ? (
        <RevealToggle label="نمایش پاسخ چاپی">
          <div className="space-y-1">
            {variants.map((v, i) => (
              <MarkupEnText key={i} text={v} className="font-en block text-left text-[13px] leading-6 text-foreground" />
            ))}
          </div>
          <p className="text-[10.5px] text-muted-foreground">پاسخ‌های چاپی عین کتاب — بدون ترجمه</p>
        </RevealToggle>
      ) : null}
    </div>
  );
}

function MarkedCheck({ item }: { item: IiuAdvKeyItem }) {
  // قرارداد ④ — تطبیق هر span (trim) و کل spanهای به‌هم‌پیوسته با « » — exact صفر fuzzy
  const candidates = useMemo(() => {
    const spanTexts = (item.spans ?? []).map((s) => s.text.trim());
    return [...spanTexts, spanTexts.join(" ")].filter(Boolean);
  }, [item.spans]);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "ok" | "mismatch">("idle");
  const [reveal, setReveal] = useState(false);
  const check = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setResult(candidates.some((c) => c === trimmed) ? "ok" : "mismatch");
  };
  return (
    <div>
      <div className="flex items-center gap-1.5" dir="ltr">
        <Input
          dir="ltr"
          value={value}
          placeholder="عبارت نشانه‌گذاری‌شده…"
          onChange={(e) => {
            setValue(e.target.value);
            setResult("idle");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
          className="h-9 flex-1 font-en text-left text-[13.5px]"
        />
        <Button type="button" size="sm" onClick={check} className="h-9 shrink-0 text-[12px]">
          بررسی
        </Button>
      </div>
      {result !== "idle" ? (
        <FeedbackCard>
          {result === "ok" ? (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-600 dark:text-emerald-500">
              <Check size={14} />
              تطبیق exact ✓
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-destructive">
              <X size={14} />
              تطبیق دقیق نشد — خودت قضاوت کن (صفر fuzzy — عین قرارداد ③)
            </p>
          )}
        </FeedbackCard>
      ) : null}
      <RevealToggle label="نمایش پاسخ چاپی" open={reveal} onOpenChange={setReveal}>
        <div className="space-y-1.5">
          {(item.spans ?? []).length > 0 ? (
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {(item.spans ?? []).map((s, i) => (
                <span key={i} className="font-en rounded-full border bg-background px-2.5 py-0.5 text-[12.5px]">
                  {s.mark === "bold" ? <strong className="font-black">{s.text}</strong> : <u>{s.text}</u>}
                </span>
              ))}
            </div>
          ) : null}
          {item.answer ? (
            <MarkupEnText text={item.answer} className="font-en block text-left text-[13px] leading-6 text-foreground" />
          ) : null}
          <p className="text-[10.5px] text-muted-foreground">spans عین کلید چاپی — همان نشانه‌گذاری bold/underline</p>
        </div>
      </RevealToggle>
    </div>
  );
}

/** قرارداد ⑩ — صلیب‌واژه: صفر UI چک — رندر تعاملی = تصمیم باز مالک (G3 ③) */
function CrosswordRefInline({ item }: { item: IiuAdvKeyItem }) {
  return (
    <div className="space-y-1.5">
      <RefBadge>{CROSSWORD_REF_TEXT}</RefBadge>
      <p dir="ltr" className="font-en text-left text-[13px] leading-6 font-bold text-foreground">
        {faNum(item.no)} — {item.answer ?? item.raw}
        {item.direction ? ` (${item.direction})` : ""}
      </p>
    </div>
  );
}

/** یک آیتم کلید — ساقه از خطوط تمرین (دقیقاً یک match) + UI چک per kind قرارداد ①..⑤ */
function KeyCheckItem({
  item,
  exerciseLines,
  faLines,
  showFa,
}: {
  item: IiuAdvKeyItem;
  exerciseLines: string[];
  faLines?: string[];
  showFa?: boolean;
}) {
  const stemIdx = useMemo(() => locateStemIndex(exerciseLines, item.no), [exerciseLines, item.no]);
  // یافت‌نشدن ساقه (دقیقاً یک match لازم است) ⇒ هیچ رندر — کلید خام در toggles پایین‌تر در دسترس است
  if (stemIdx < 0) return null;
  const stem = stripStemNumber(exerciseLines[stemIdx], item.no);
  const faStem = faLines?.[stemIdx] ?? "";
  return (
    <div className="rounded-xl border bg-background p-3 space-y-2.5">
      <div className="flex items-start gap-2.5">
        <span
          dir="ltr"
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary"
        >
          {faNum(item.no)}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          {stem ? (
            <MarkupEnText text={stem} className="font-en text-left text-[14px] leading-7 text-foreground" />
          ) : null}
          {showFa && faStem ? (
            <FaMarkupText text={faStem} className="block text-[12px] leading-6 text-muted-foreground" />
          ) : null}
        </div>
      </div>
      {item.kind === "trueFalse" ? <TrueFalseCheck item={item} /> : null}
      {item.kind === "letter" ? <LetterCheck item={item} exerciseLines={exerciseLines} stemIdx={stemIdx} /> : null}
      {item.kind === "short" ? <ShortCheck item={item} /> : null}
      {item.kind === "marked" ? <MarkedCheck item={item} /> : null}
      {item.kind === "crossword" ? <CrosswordRefInline item={item} /> : null}
    </div>
  );
}

/** دکمهٔ باز/بستهٔ verbatim — هم‌الگوی toggleهای rw1 */
function RevealToggle({
  label,
  open,
  onOpenChange,
  children,
}: {
  label: string;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  const setOpen = (v: boolean) => (onOpenChange ? onOpenChange(v) : setInnerOpen(v));
  return (
    <div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(!isOpen)}
        aria-expanded={isOpen}
        className="h-8 gap-1.5 px-2.5 text-[11.5px] font-bold text-primary hover:text-primary"
      >
        <ChevronDown size={13} className={cn("transition-transform", isOpen && "rotate-180")} />
        {isOpen ? `پنهان کردن ${label.replace(/^نمایش /, "")}` : label}
      </Button>
      {isOpen ? (
        <div className="mt-1.5 space-y-1.5 rounded-lg border bg-background p-2.5">{children}</div>
      ) : null}
    </div>
  );
}

// ─── بخش کلید یک تمرین — per scheme (قراردادهای ①..⑩) ───

function KeyLineList({ lines, muted }: { lines: string[]; muted?: boolean }) {
  return (
    <>
      {lines.map((line, i) => (
        <MarkupEnText
          key={i}
          text={line}
          className={cn(
            "font-en block text-left leading-7",
            muted ? "text-[12.5px] text-muted-foreground" : "text-[13px] text-foreground",
          )}
        />
      ))}
    </>
  );
}

function KeyBlock({
  entry,
  exerciseLines,
  faLines,
  showFa,
}: {
  entry: IiuAdvKeyEntry;
  exerciseLines: string[];
  faLines?: string[];
  showFa?: boolean;
}) {
  const [openKey, setOpenKey] = useState(false);
  const [openRaw, setOpenRaw] = useState(false);
  const scheme = entry.derived?.scheme ?? null;
  const items = entry.derived?.items ?? null;
  const spans = entry.derived?.spans ?? null;
  const notes = entry.derived?.notes ?? [];
  const isCrossword = scheme === "crossword";
  const isAuto = scheme != null && AUTO_SCHEMES.has(scheme);
  const isRef = !isCrossword && !isAuto;

  return (
    <div className="space-y-2.5 rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-3.5">
      {entry.precedingNotes.length > 0 ? (
        <div className="space-y-0.5 text-[12px] italic text-muted-foreground">
          {entry.precedingNotes.map((note, i) => (
            <MarkupEnText key={i} text={note} />
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
          {entry.labelRaw}
        </Badge>
        {isCrossword ? <RefBadge>{CROSSWORD_REF_TEXT}</RefBadge> : null}
        {isRef ? <RefBadge /> : null}
        {isAuto ? (
          <Badge variant="outline" className="gap-1 text-[9.5px] text-muted-foreground">
            <Check size={10} />
            خودآزمایی — عین قراردادهای ①..⑤
          </Badge>
        ) : null}
      </div>

      {isCrossword ? (
        <div className="space-y-2">
          {(items ?? []).map((it) => (
            <p key={it.no} dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              <span className="font-black text-primary">{it.no}</span> — {it.answer ?? it.raw}
              {it.direction ? ` (${it.direction})` : ""}
            </p>
          ))}
          {entry.lines.length > 0 ? (
            <div className="rounded-lg border bg-background p-2.5">
              <KeyLineList lines={entry.lines} muted />
            </div>
          ) : null}
        </div>
      ) : null}

      {isRef ? (
        <div>
          <RevealToggle label="کلید چاپی — نمایش" open={openKey} onOpenChange={setOpenKey}>
            <KeyLineList lines={entry.lines} />
            {scheme === "inlineMarked" && spans && spans.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 border-t pt-1.5" dir="ltr">
                {spans.map((s, i) => (
                  <span key={i} className="font-en rounded-full border bg-background px-2.5 py-0.5 text-[12px]">
                    {s.mark === "bold" ? <strong className="font-black">{s.text}</strong> : <u>{s.text}</u>}
                  </span>
                ))}
              </div>
            ) : null}
          </RevealToggle>
        </div>
      ) : null}

      {isAuto ? (
        <div className="space-y-2.5">
          {(items ?? []).map((it) => (
            <KeyCheckItem key={it.no} item={it} exerciseLines={exerciseLines} faLines={faLines} showFa={showFa} />
          ))}
          <div>
            <RevealToggle label="کلید چاپی خام (عین کتاب)" open={openRaw} onOpenChange={setOpenRaw}>
              <KeyLineList lines={entry.lines} />
            </RevealToggle>
          </div>
        </div>
      ) : null}

      {notes.length > 0 ? (
        <p className="text-[10px] leading-5 text-muted-foreground">یادداشت مکانیکی: {notes.join(" · ")}</p>
      ) : null}
    </div>
  );
}

/** بلوک کلید مرجع (extras مثل «28.1 (possible answers)») — قرارداد ⑧ — صفر UI چک */
function RefKeyBlock({ entry }: { entry: IiuAdvKeyEntry }) {
  const [open, setOpen] = useState(false);
  const notes = entry.derived?.notes ?? [];
  return (
    <div className="space-y-2.5 rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-3.5">
      {entry.precedingNotes.length > 0 ? (
        <div className="space-y-0.5 text-[12px] italic text-muted-foreground">
          {entry.precedingNotes.map((note, i) => (
            <MarkupEnText key={i} text={note} />
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
          {entry.labelRaw}
        </Badge>
        <RefBadge>{FOLLOWUP_REF_TEXT}</RefBadge>
      </div>
      <RevealToggle label="کلید چاپی — نمایش" open={open} onOpenChange={setOpen}>
        <KeyLineList lines={entry.lines} />
      </RevealToggle>
      {notes.length > 0 ? (
        <p className="text-[10px] leading-5 text-muted-foreground">یادداشت مکانیکی: {notes.join(" · ")}</p>
      ) : null}
    </div>
  );
}

// ─── کارت تمرین ───

function ExerciseCard({
  exercise,
  fe,
  keyEntry,
  extraKeyEntries,
  showFa,
}: {
  exercise: IiuAdvExercise;
  fe?: IiuAdvFaExercise;
  keyEntry: IiuAdvKeyEntry | null;
  extraKeyEntries?: IiuAdvKeyEntry[];
  showFa?: boolean;
}) {
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="text-[10.5px]">
          تمرین {faNum(exercise.label)}
        </Badge>
        {keyEntry?.titleRaw ? (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            <MarkupEnText text={keyEntry.titleRaw} />
          </Badge>
        ) : null}
        {keyEntry?.labelSuffix ? (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            {keyEntry.labelSuffix}
          </Badge>
        ) : null}
        {ANOMALY_EXERCISE_LABELS.has(exercise.label) ? (
          <Badge
            variant="outline"
            className="border-amber-500/40 bg-amber-500/10 text-[9.5px] text-amber-600 dark:text-amber-500"
          >
            {ANOMALY_BADGE_TEXT}
          </Badge>
        ) : null}
        {!keyEntry ? (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            بدون کلید
          </Badge>
        ) : null}
      </div>

      {exercise.instruction ? (
        <BlockInstruction en={exercise.instruction} fa={fe?.instruction ?? undefined} showFa={showFa} />
      ) : null}

      <ol className="space-y-2">
        {exercise.lines.map((line, i) => {
          const { no, rest } = splitLineNumber(line);
          return (
            <li key={i}>
              <BilingualRow en={rest} fa={fe?.lines[i]} showFa={showFa} num={no ?? undefined} />
            </li>
          );
        })}
      </ol>

      {keyEntry ? (
        <KeyBlock
          entry={keyEntry}
          exerciseLines={exercise.lines}
          faLines={fe?.lines}
          showFa={showFa}
        />
      ) : null}
      {(extraKeyEntries ?? []).map((entry) => (
        <RefKeyBlock key={entry.labelRaw} entry={entry} />
      ))}
    </div>
  );
}

// ─── کارت یونیت دولصفه‌ای — ارائه / تمرین‌ها ───

export function IiuAdvUnitCard({ unit, showFa = true }: { unit: IiuAdvWiredUnit; showFa?: boolean }) {
  const [tab, setTab] = useState<"pres" | "ex">("pres");
  return (
    <Card className="mx-auto w-full max-w-3xl lg:max-w-5xl">
      <CardContent className="p-5 space-y-5">
        {/* سربرگ یونیت */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h3 dir="ltr" className="font-en text-lg font-black text-primary text-left">
              {unit.title}
            </h3>
            <p className="text-[12px] font-bold text-muted-foreground">
              یونیت {faNum(unit.unit)} — {unit.section}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="gap-1 text-[10px]" dir="ltr">
              <BookMarked size={11} />
              {unit.section}
            </Badge>
            <VerbatimBadge />
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <BookMarked size={11} />
              ص {faNum(unit.pages.presentationPrinted)}–{faNum(unit.pages.exercisesPrinted)} چاپی
            </Badge>
          </div>
        </div>

        {/* زیر-تب ارائه / تمرین‌ها */}
        <div className="mx-auto flex w-fit rounded-xl border bg-card p-1">
          <Button
            variant={tab === "pres" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("pres")}
            className="h-8 text-[12px]"
          >
            ارائه
          </Button>
          <Button
            variant={tab === "ex" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setTab("ex")}
            className="h-8 text-[12px]"
          >
            تمرین‌ها
          </Button>
        </div>

        {tab === "pres" ? (
          <div className="space-y-6">
            {unit.presentationBlocks.map((block, bi) => (
              <PresentationBlock key={bi} block={block} faB={unit.fa.pres[bi]} showFa={showFa} />
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {/* سرتیتر Exercises — verbatim + fa در صورت وجود */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1">
                <BlockHeader fa={unit.fa.exhTitle} en={unit.exercisesHeading.title || "Exercises"} />
              </div>
              {unit.fa.exhTitle == null ? <VerbatimBadge /> : null}
            </div>

            {unit.exercises.map((exercise, ei) => {
              const matching = unit.key.entries.filter((e) => e.exercise === exercise.label);
              return (
                <ExerciseCard
                  key={exercise.label}
                  exercise={exercise}
                  fe={unit.fa.exercises[ei]}
                  keyEntry={matching[0] ?? null}
                  extraKeyEntries={matching.slice(1)}
                  showFa={showFa}
                />
              );
            })}

            {/* بلوک‌های غیرتمرین صفحهٔ راست — حفظ کامل */}
            {unit.exercisesExtraBlocks.map((block, bi) => (
              <PresentationBlock key={`extra-${bi}`} block={block} faB={unit.fa.extra[bi]} showFa={showFa} />
            ))}

            {/* Follow-up کلید — مرجع possible-answers (قرارداد ⑧) */}
            {unit.key.followUps.length > 0 ? (
              <div className="space-y-3 rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-3.5">
                <RefBadge>{FOLLOWUP_REF_TEXT}</RefBadge>
                {unit.key.followUps.map((fu, fi) => (
                  <div key={fi} className="space-y-1.5">
                    <p dir="ltr" className="font-en text-left text-[12px] font-bold text-muted-foreground">
                      {fu.labelRaw}
                    </p>
                    <KeyLineList lines={fu.lines} />
                  </div>
                ))}
              </div>
            ) : null}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              💡 روی هر واژه بزن — یا یک عبارت را نگه‌دار و انتخاب کن تا «جست‌وجو» ظاهر شود
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** واریانت فشرده برای chapter-view — همان کارت یونیت با پیش‌فرض نمایش ترجمه */
export const IiuAdvReadingCard = IiuAdvUnitCard;

// ─── کتابخانهٔ ریدینگ iiu-adv — ۶۰ پیل یونیت + کلید نمایش ترجمه ───

export function IiuAdvReadingsLibrary() {
  const data = useBookData();
  const units = data.iiuUnits ?? [];
  const [showFa, setShowFa] = useState(true);
  const [activeUnit, setActiveUnit] = useState(1);
  const unitList = units.filter((u) => u.unit === activeUnit);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: 60 }, (_, i) => i + 1).map((n) => (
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
          <Label htmlFor="iiu-adv-show-fa" className="text-[12px] cursor-pointer">
            نمایش ترجمه
          </Label>
          <Switch id="iiu-adv-show-fa" checked={showFa} onCheckedChange={setShowFa} />
        </div>
      </div>

      {unitList.map((u) => (
        <IiuAdvUnitCard key={u.unit} unit={u} showFa={showFa} />
      ))}
    </div>
  );
}
