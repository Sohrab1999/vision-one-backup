"use client";

/**
 * ریدر اختصاصی 4ew1 — 4000 Essential English Words — Book 1 (Paul Nation — Compass Publishing — Second Edition)
 * کتاب بیست‌ودوم قفسه — گام A5-4ew1 — هم‌الگوی iiu-adv-reader/rw1-reader (همان زبان بصری، بلوک‌ها و پیل‌ها).
 *
 * رندر per قراردادهای نمره‌دهی A3 (trace 1a29fb65e7d5d049 §C ①..⑧ — همه پذیرفته‌شده):
 *   ① انتخاب-گزینه  → تطبیق حرف (دکمه‌های حرف از گزینه‌های ساختاریافتهٔ کلید) + نمایش متن گزینهٔ verbatim پسا-پاسخ
 *   ② واژه‌نویسی    → تطبیق exact-verbatim (trim، صفر fuzzy — قضاوت صرف آزاد با خودِ کاربر)
 *   ③ جفتی          → تطبیق مجموعهٔ دو حرف (ترتیب بی‌اثر)
 *   ④ matchPos      → آشکارسازی مکانیکی (تطبیق کامل یکتا — صفر UI چک)
 *   ⑤ RC-MCQ        → تطبیق حرف + ارجاع خطوط + لنگر verbatim پسا-پاسخ
 *   ⑥ RC باز        → خودسنجی — هرگز نمرهٔ قطعی (صفر کلید — صفر UI چک)
 *   ⑦ اطمینان       → پنج medium با برچسب صادقانهٔ «اطمینان: متوسط» — بقیه بالا
 *   ⑧ مبنا          → basis هر کلید به‌عنوان پروونانس قابل‌رس‌رسی در بازخورد
 *   crossword       → برچسب «تصمیم باز مالک G3 ③» — صفر رندر تعاملی (عین iiu-adv)
 *
 * کلاس ترجمه: FA-NEW (FA-REVIEWED = صفر — گیت ایستادهٔ مالک؛ افشا در فوتر کتاب و پانوشت کتابخانه) —
 * موج‌های W1 (تعریف‌ها) / W2 (مثال‌ها) / W3 (متن‌ها+تمرین‌ها+RC). OUT verbatim: wordBank · برچسب تمرین ·
 * variantHints · rcPageStrayExercises · pageBlocks · شمارنده‌های چاپی. صفر جعل محتوا: هر چیزی که در
 * دادهٔ wired نیست رندر نمی‌شود و نشانه‌گذاری **bold** / __underline__ / *italic* عین داده رندر می‌شود.
 * مرزهای ثبت‌شده: تعریف null (u03 w11 photograph — nullDefinitions) · رجیستری‌های همیشه‌باز W1(۵۴)/W2(۳۲)/W3(۱۵۵) OPEN.
 * مجوز اجرا: فرمان مستقل مالک trace 1a2ad354841b23f5 (فعال‌سازی A5-4ew1) — سند رأی: docs/qa/4ew1-a5-decision-2026-12-25.md.
 *
 * رأی نمایشی مالک (پس از پرسش trace 1a2ae8b58648da05 «چرا درک مطلب/لغات/تمرین‌ها همه یک جا هستند؟»):
 * چهار بخش یونیت (واژه‌ها/تمرین‌ها/متن/درک مطلب) به تب‌های مستقل سطح کتابخانه ارتقا یافت — نوار تب shadcn
 * در بالای پیل‌های یونیت؛ انتخاب یونیت تب را نگه می‌دارد. حالت کنترل‌شدهٔ کارت؛ pills داخلی فقط chapter-view.
 *
 * رأی پیگیری مالک (بازبینی نمای درس — «چرا همهٔ محتوای درس‌ها در تب ریدینگ ریخته شده؟ واژه‌ها در تب واژگان،
 * سوالات در تب تمرین درس»): در نمای درس (chapter-view) توزیع صفحات یونیت روی تب‌های موجود درس:
 *   واژه‌نامهٔ دولصفه‌ای → تب «واژگان» · متن خواندنی چاپی → تب «ریدینگ» · تمرین‌های چاپی + درک مطلب →
 *   تب «تمرین درس» (کنار موتور تست). FourEW{Words,Passage,Exercises,Rc}Section — همان زبان بصری،
 *   بدون pills داخلی. کتابخانهٔ متن‌ها (FourEWReadingsLibrary) با نوار تب چهارگانهٔ رأی پیشین پابرجاست.
 */

import { useMemo, useState } from "react";
import { BookMarked, BookOpenText, Check, ChevronDown, FileQuestion, KeyRound, ListChecks, Type, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { faNum } from "@/lib/class-store";
import { ClickableEnText } from "./word-lookup";
import { useBookData } from "@/lib/book-context";
import type { FourEWWiredUnit } from "@/data/4ew1/wired-types";
import type { FourEWKeyBlock, FourEWKeyQuestion, FourEWKeyRc } from "@/data/4ew1/wired-types";
import type { FourEWExercise, FourEWUnit } from "@/data/4ew1/types";

const EN_TEXT_CLASS = "font-en text-[15px] leading-7 text-foreground md:text-base";
const FA_TEXT_CLASS = "text-[13px] leading-7 text-muted-foreground";

/** برچسب فارسی خانواده‌های تاکسونومی A3 (۱۷ خانواده) — برای پیل تمرین */
const FAMILY_FA: Record<string, string> = {
  wordBankFill: "تکمیل با بانک‌واژه",
  writeSimilar: "واژهٔ مشابه بنویس",
  wordFormFill: "صرف واژه",
  writePhrase: "نوشتن عبارت",
  checkBestFit: "بهترین گزینه",
  checkBoldSense: "معنای واژهٔ توپر",
  circleAnswerFits: "گزینهٔ درست",
  checkBetterResponse: "پاسخ بهتر",
  circleOpposite: "متضاد",
  circleSimilar: "مشابه",
  circleDefinition: "انتخاب تعریف",
  circleWordForDef: "واژه برای تعریف",
  circleRelated: "جفتی — مرتبط",
  circleOpposites: "جفتی — متضاد",
  crossword: "جدول‌واژه",
  writeBestFit: "جفت بهترین‌گزینه",
  matchPos: "تطبیق POS",
};

const CROSSWORD_REF_TEXT = "مرجع — رندر تعاملی صلیب‌واژه = تصمیم باز مالک (G3 ③)";
const WRITTEN_REF_TEXT = "پرسش باز — خودسنجی — هرگز نمرهٔ قطعی (قرارداد ⑥)";
const STRAY_REF_TEXT = "اکوی کپچر — verbatim حفظ (OUT — صفر ترجمه)";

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

// ─── ابزار مکان‌یابی ساقهٔ آیتم در items[] تمرین (exact regex) ───

function stemRegexFor(no: number): RegExp {
  return new RegExp(`^\\s*${no}\\s*[.)]\\s*|^\\s*${no}\\s+`);
}

/** مکان‌یابی ساقهٔ آیتم — دقیقاً یک match؛ غیر از آن −۱ */
function locateStemIndex(items: string[], no: number): number {
  const re = stemRegexFor(no);
  const hits: number[] = [];
  items.forEach((line, i) => {
    if (re.test(line)) hits.push(i);
  });
  return hits.length === 1 ? hits[0] : -1;
}

/** حذف پیشوند شمارهٔ چاپی از fa آیتم (لاتین «1.» یا فارسی «۱.») — فقط نمایشی؛ دادهٔ wired دست‌نخورده */
function stripFaItemPrefix(fa: string): string {
  return fa.replace(/^\s*[0-9۰-۹]+\s*[.)]\s*/, "");
}

/** جداسازی نمایشی شمارهٔ چاپی خط آیتم */
function splitLineNumber(line: string): { no: number | null; rest: string } {
  let m = /^\s*(\d+)\s*[.)](?:\s+|$)/.exec(line);
  if (m) return { no: Number(m[1]), rest: line.slice(m[0].length) };
  m = /^\s*(\d+) (?=\S)/.exec(line);
  if (m) return { no: Number(m[1]), rest: line.slice(m[0].length) };
  return { no: null, rest: line };
}

// ─── اجزای پایه — هم‌الگوی iiu-adv-reader ───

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
  stripFaNum,
}: {
  en: string;
  fa?: string;
  showFa?: boolean;
  num?: number;
  className?: string;
  compact?: boolean;
  stripFaNum?: boolean;
}) {
  const faShown = fa && stripFaNum ? stripFaItemPrefix(fa) : fa;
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
      {showFa && faShown ? (
        <FaMarkupText
          text={faShown}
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

/** برچسب مرجع — بلوک‌های خارج از نمره‌دهی خودکار (قراردادهای ④⑥ / G3 ③ / اکوی کپچر) */
function RefBadge({ children }: { children?: React.ReactNode }) {
  return (
    <Badge variant="outline" className="gap-1 text-[9.5px] text-muted-foreground">
      <KeyRound size={10} />
      {children ?? "مرجع — بدون نمره‌دهی خودکار"}
    </Badge>
  );
}

/** پیل اطمینان — قرارداد ⑦ (پنج medium با برچسب صادقانهٔ متوسط) */
function ConfidenceBadge({ confidence }: { confidence: string }) {
  return confidence === "medium" ? (
    <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-[9.5px] text-amber-600 dark:text-amber-500">
      اطمینان: متوسط — داوری مالک پابرجا
    </Badge>
  ) : null;
}

/** دستور تمرین — EN verbatim + fa لایهٔ FA-NEW */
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

/** کارت بازخورد/آشکارسازی — ظریف، هم‌الگوی کارت پاسخ rw1/iiu */
function FeedbackCard({ children }: { children: React.ReactNode }) {
  return <div className="mt-1.5 space-y-2 rounded-lg border bg-background p-2.5">{children}</div>;
}

/** دکمهٔ باز/بستهٔ verbatim */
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

// ─── خودآزمایی per اسلات — قراردادهای ①..④ (صفر seed نمره‌دهی — صفر fuzzy) ───

/** قرارداد ① — تطبیق حرف + نمایش متن گزینهٔ verbatim کنار حرف (گزینه‌ها ساختاریافته از کلید A3) */
function LetterPickCheck({ q }: { q: FourEWKeyQuestion }) {
  const options = q.options ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked !== null && picked === q.key;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
        {options.map((o) => (
          <Button
            key={o.letter}
            type="button"
            variant={picked === o.letter ? "secondary" : "outline"}
            size="sm"
            dir="ltr"
            onClick={() => setPicked(o.letter)}
            className="h-8 min-w-10 font-en text-[12.5px]"
          >
            {o.letter})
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
          <div className="space-y-1">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              <MarkupEnText text={q.keyText ?? ""} />
            </p>
            <p className="text-[10.5px] text-muted-foreground">
              پاسخ کلید مشتق — گزینهٔ «{q.key}» · مبنا: {q.basis}
            </p>
            <ConfidenceBadge confidence={q.confidence} />
          </div>
        </FeedbackCard>
      ) : null}
    </div>
  );
}

/** قرارداد ② — تطبیق exact-verbatim (trim — صفر fuzzy — قضاوت صرف آزاد با خودِ کاربر) */
function WordWriteCheck({ q, placeholder }: { q: FourEWKeyQuestion; placeholder?: string }) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "ok" | "mismatch">("idle");
  const check = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setResult(trimmed === (q.key ?? "").trim() ? "ok" : "mismatch");
  };
  return (
    <div>
      <div className="flex items-center gap-1.5" dir="ltr">
        <Input
          dir="ltr"
          value={value}
          placeholder={placeholder ?? "پاسخ…"}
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
              تطبیق دقیق نشد — خودت قضاوت کن (صفر fuzzy — عین قرارداد ②)
            </p>
          )}
          <div className="space-y-1">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              {q.key}
            </p>
            <p className="text-[10.5px] text-muted-foreground">پاسخ کلید مشتق · مبنا: {q.basis}</p>
            <ConfidenceBadge confidence={q.confidence} />
          </div>
        </FeedbackCard>
      ) : null}
    </div>
  );
}

/** قرارداد ③ — تطبیق مجموعهٔ دو حرف (ترتیب بی‌اثر — عین کلید «x+y») */
function PairSetCheck({ q }: { q: FourEWKeyQuestion }) {
  const group = q.group ?? [];
  const keySet = useMemo(() => new Set((q.key ?? "").split("+")), [q.key]);
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (letter: string) =>
    setPicked((prev) => (prev.includes(letter) ? prev.filter((l) => l !== letter) : prev.length >= 2 ? prev : [...prev, letter]));
  const complete = picked.length === 2;
  const correct = complete && picked.every((l) => keySet.has(l));
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
        {group.map((g) => (
          <Button
            key={g.letter}
            type="button"
            variant={picked.includes(g.letter) ? "secondary" : "outline"}
            size="sm"
            dir="ltr"
            onClick={() => toggle(g.letter)}
            className="h-8 font-en text-[12.5px]"
          >
            {g.letter}) {g.word}
          </Button>
        ))}
      </div>
      {complete ? (
        <FeedbackCard>
          <p
            className={cn(
              "flex items-center gap-1.5 text-[12px] font-bold",
              correct ? "text-emerald-600 dark:text-emerald-500" : "text-destructive",
            )}
          >
            {correct ? <Check size={14} /> : <X size={14} />}
            {correct ? "مجموعهٔ دوحرفی درست بود" : "مجموعهٔ دوحرفی درست نبود"}
          </p>
          <div className="space-y-1">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              {(q.keyWords ?? []).join(" · ")}
            </p>
            <p className="text-[10.5px] text-muted-foreground">پاسخ کلید مشتق ({q.key}) · مبنا: {q.basis}</p>
            <ConfidenceBadge confidence={q.confidence} />
          </div>
        </FeedbackCard>
      ) : (
        <p className="mt-1 text-[10.5px] text-muted-foreground">دو واژهٔ مرتبط را انتخاب کن (ترتیب بی‌اثر — قرارداد ③)</p>
      )}
    </div>
  );
}

/** قرارداد ④ — آشکارسازی مکانیکی (تطبیق کامل یکتا — صفر UI چک) */
function MatchPosReveal({ q }: { q: FourEWKeyQuestion }) {
  return (
    <FeedbackCard>
      <div className="flex flex-wrap items-center gap-2">
        <RefBadge>تطبیق مکانیکی محض — آشکارسازی (قرارداد ④)</RefBadge>
        <p dir="ltr" className="font-en text-left text-[13px] font-black leading-6 text-foreground">
          {q.key} ({q.pos})
        </p>
        {q.tailWord ? (
          <span className="text-[10.5px] text-muted-foreground" dir="ltr">
            / {q.tailWord} ({q.tailPos})
          </span>
        ) : null}
      </div>
      <p className="text-[10.5px] text-muted-foreground">مبنا: {q.basis}</p>
    </FeedbackCard>
  );
}

/** crossword — برچسب G3 ③ — صفر رندر تعاملی (عین iiu-adv) */
function CrosswordReveal({ q }: { q: FourEWKeyQuestion }) {
  return (
    <div className="space-y-1">
      <p dir="ltr" className="font-en text-left text-[13px] leading-6 font-bold text-foreground">
        {faNum(q.n)}
        {q.section ? (q.section === "d" ? " (DOWN)" : " (ACROSS)") : ""} — {q.keyWord}
      </p>
      {q.clue ? (
        <p dir="ltr" className="font-en text-left text-[12px] leading-6 text-muted-foreground">
          <MarkupEnText text={q.clue} />
        </p>
      ) : null}
    </div>
  );
}

/** قرارداد ⑤ — RC-MCQ: تطبیق حرف + ارجاع خطوط + لنگر verbatim پسا-پاسخ (RcPickButtons در RcTab) */

// ─── کارت تمرین — آیتم‌های verbatim + خودآزمایی درج‌شده زیر آیتم متناظر ───

/** نقشهٔ آیتم→پرسش کلید: هر پرسش به آیتم شماره‌دارِ دقیقاً یک‌تطبیق وصل می‌شود؛ ناتطبیق‌ها در انتهای تمرین */
function buildItemQuestionMap(block: FourEWKeyBlock, items: string[]): {
  atItem: Map<number, FourEWKeyQuestion>;
  orphan: FourEWKeyQuestion[];
} {
  const atItem = new Map<number, FourEWKeyQuestion>();
  const orphan: FourEWKeyQuestion[] = [];
  for (const q of block.questions) {
    const idx = locateStemIndex(items, q.n);
    if (idx >= 0 && !atItem.has(idx)) atItem.set(idx, q);
    else orphan.push(q);
  }
  return { atItem, orphan };
}

function QuestionCheck({ q }: { q: FourEWKeyQuestion }) {
  if (q.options && q.key && q.keyText !== undefined) return <LetterPickCheck q={q} />;
  if (q.group && q.key && (q.key ?? "").includes("+")) return <PairSetCheck q={q} />;
  if (q.halves && q.pos) return <MatchPosReveal q={q} />;
  if (q.sentences && q.keys) {
    const keys = q.keys;
    return (
      <div className="space-y-2.5">
        {q.sentences.map((s, i) => (
          <div key={i} className="space-y-1.5 rounded-lg border bg-background p-2.5">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              <MarkupEnText text={s} />
            </p>
            <WordWriteCheck q={{ ...q, key: keys[i] }} placeholder={`واژهٔ ${faNum(i + 1)}…`} />
          </div>
        ))}
        <ConfidenceBadge confidence={q.confidence} />
      </div>
    );
  }
  if (q.clue || q.keyWord) return <CrosswordReveal q={q} />;
  if (q.key) return <WordWriteCheck q={q} />;
  return <RefBadge />;
}

function ExerciseCard({
  exercise,
  fe,
  keyBlock,
  showFa,
}: {
  exercise: FourEWExercise;
  fe?: { instructionFa: string | null; itemFa: string[] };
  keyBlock?: FourEWKeyBlock;
  showFa?: boolean;
}) {
  const { atItem, orphan } = useMemo(
    () => (keyBlock ? buildItemQuestionMap(keyBlock, exercise.items) : { atItem: new Map<number, FourEWKeyQuestion>(), orphan: [] }),
    [keyBlock, exercise.items],
  );
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="text-[10.5px]">
          تمرین {exercise.label}
        </Badge>
        {keyBlock ? (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            {FAMILY_FA[keyBlock.family] ?? keyBlock.family}
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[9.5px] text-muted-foreground">
            بدون کلید
          </Badge>
        )}
      </div>

      {exercise.instruction ? (
        <BlockInstruction en={exercise.instruction} fa={fe?.instructionFa ?? undefined} showFa={showFa} />
      ) : null}

      {exercise.wordBank.length > 0 ? (
        <div className="space-y-1.5 rounded-xl border border-dashed bg-muted/20 p-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <VerbatimBadge />
            <span className="text-[10.5px] text-muted-foreground">بانک پاسخ — عین کتاب (OUT — صفر ترجمه)</span>
          </div>
          <div dir="ltr" className="flex flex-wrap gap-1.5">
            {exercise.wordBank.map((w, i) => (
              <span key={i} className="font-en rounded-full border bg-background px-2.5 py-0.5 text-[12.5px]">
                {w}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <ol className="space-y-2">
        {exercise.items.map((line, i) => {
          const { no, rest } = splitLineNumber(line);
          const q = atItem.get(i);
          return (
            <li key={i} className="space-y-2">
              <BilingualRow
                en={rest}
                fa={fe?.itemFa[i]}
                showFa={showFa}
                num={no ?? undefined}
                stripFaNum={no !== null}
              />
              {q ? (
                <div className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3">
                  <QuestionCheck q={q} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {orphan.length > 0 ? (
        <div className="space-y-2.5 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-3">
          {keyBlock?.family === "crossword" ? <RefBadge>{CROSSWORD_REF_TEXT}</RefBadge> : null}
          {orphan.map((q) => (
            <QuestionCheck key={q.n} q={q} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ─── کارت واژه‌لیست دولصفه‌ای — ۲۰ واژهٔ هدف دو-زبانه (موج W1 تعریف + W2 مثال) ───

function WordRow({
  word,
  fa,
  showFa,
}: {
  word: FourEWUnit["words"][number];
  fa?: { definitionFa: string | null; exampleFa: string | null };
  showFa?: boolean;
}) {
  return (
    <div className="space-y-2 rounded-xl border bg-card p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          dir="ltr"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary"
        >
          {faNum(word.idx)}
        </span>
        <span dir="ltr" className="font-en text-left text-[15px] font-black text-foreground">
          <ClickableEnText text={word.word} />
        </span>
        <span dir="ltr" className="font-en text-left text-[12px] text-muted-foreground">
          {word.ipa}
        </span>
        <Badge variant="outline" className="font-en text-[10px] text-muted-foreground" dir="ltr">
          {word.pos}
        </Badge>
      </div>
      <div className="space-y-1">
        {word.definition === null ? (
          <p className="text-[11.5px] italic leading-6 text-muted-foreground">
            تعریف چاپی این واژه در اسکن دیده نشد (ثبت nullDefinitions — عین کپچر — صفر جعل)
          </p>
        ) : (
          <MarkupEnText text={word.definition} className="font-en block text-left text-[13.5px] leading-6 text-foreground/90" />
        )}
        {showFa && fa?.definitionFa ? (
          <FaMarkupText text={fa.definitionFa} className="block text-[12.5px] leading-6 text-muted-foreground" />
        ) : null}
      </div>
      <div className="space-y-1 border-t pt-2">
        <MarkupEnText text={word.example} className="font-en block text-left text-[13px] leading-6 text-muted-foreground" />
        {showFa && fa?.exampleFa ? (
          <FaMarkupText text={fa.exampleFa} className="block text-[11.5px] leading-6 text-muted-foreground/80" />
        ) : null}
      </div>
    </div>
  );
}

function WordsTab({ unit, showFa }: { unit: FourEWWiredUnit; showFa: boolean }) {
  const page1 = unit.words.filter((w) => w.pagePart === 1);
  const page2 = unit.words.filter((w) => w.pagePart === 2);
  return (
    <div className="space-y-5">
      {[
        { title: "صفحهٔ اول واژه‌لیست", page: unit.pages.wordListPdf1, words: page1 },
        { title: "صفحهٔ دوم واژه‌لیست", page: unit.pages.wordListPdf2, words: page2 },
      ].map(
        (pg) =>
          pg.words.length > 0 ? (
            <section key={pg.title} className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-[13px] font-black text-foreground">{pg.title}</h4>
                <Badge variant="secondary" className="gap-1 text-[10px]" dir="ltr">
                  <BookMarked size={11} />
                  ص {faNum(pg.page)} چاپی
                </Badge>
                <VerbatimBadge />
              </div>
              <div className="space-y-2.5">
                {pg.words.map((w) => (
                  <WordRow key={w.idx} word={w} fa={unit.fa.words[w.idx - 1]} showFa={showFa} />
                ))}
              </div>
            </section>
          ) : null,
      )}
    </div>
  );
}

// ─── متن خواندنی + درک مطلب ───

function PassageTab({ unit, showFa }: { unit: FourEWWiredUnit; showFa: boolean }) {
  return (
    <div className="space-y-3">
      <div className="space-y-1 rounded-xl border bg-card p-4">
        <BlockHeader fa={unit.fa.passage.titleFa} en={unit.passage.title} />
        <p className="text-[10.5px] text-muted-foreground">
          متن خواندنی چاپی یونیت — واژه‌های هدف توپر — ص {faNum(unit.passage.printedPage)} چاپی
        </p>
      </div>
      <div className="space-y-2">
        {unit.passage.lines.map((line, i) => (
          <BilingualRow key={i} en={line} fa={unit.fa.passage.lineFa[i]} showFa={showFa} />
        ))}
      </div>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        💡 روی هر واژه بزن — یا یک عبارت را نگه‌دار و انتخاب کن تا «جست‌وجو» ظاهر شود
      </p>
    </div>
  );
}

/** گزینهٔ RC — حرف چاپی از پیشوند «a. » پارس می‌شود — fa با پیشوند verbatim حفظ (مرز «الف./ب.» در رجیستری همیشه‌باز) */
function RcOptionLetters(options: string[]): { letter: string; text: string }[] {
  return options.map((opt) => {
    const m = /^([a-d])[.)]\s*/.exec(opt);
    return { letter: m ? m[1] : "?", text: m ? opt.slice(m[0].length) : opt };
  });
}

function RcTab({ unit, showFa }: { unit: FourEWWiredUnit; showFa: boolean }) {
  const mcq = unit.readingComprehension.filter((q) => !q.writtenResponse);
  const written = unit.readingComprehension.filter((q) => q.writtenResponse);
  const keyFor = (n: number) => unit.key.rc.find((r) => r.n === n);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="gap-1 text-[10px]" dir="ltr">
          <BookMarked size={11} />
          ص {faNum(unit.pages.rcPdf)} چاپی
        </Badge>
        <span className="text-[11px] text-muted-foreground">
          ۴ پرسش چهارگزینه‌ای (قرارداد ⑤ — ارجاع خطوط پسا-پاسخ) + ۱ پرسش باز (قرارداد ⑥ — خودسنجی)
        </span>
      </div>
      <div className="space-y-3">
        {mcq.map((q) => {
          const kr = keyFor(q.n);
          const opts = RcOptionLetters(q.options);
          return (
            <div key={q.n} className="space-y-2 rounded-xl border bg-card p-3.5">
              <div className="flex items-start gap-2.5">
                <span
                  dir="ltr"
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary"
                >
                  {faNum(q.n)}
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <MarkupEnText text={q.question} className="font-en text-left text-[14px] leading-7 text-foreground" />
                  {showFa && unit.fa.rc[q.n - 1]?.questionFa ? (
                    <FaMarkupText
                      text={unit.fa.rc[q.n - 1].questionFa}
                      className="block text-[12px] leading-6 text-muted-foreground"
                    />
                  ) : null}
                </div>
              </div>
              <div className="space-y-1.5">
                {opts.map((o) => (
                  <RcOptionRow
                    key={o.letter}
                    opt={o}
                    fa={unit.fa.rc[q.n - 1]?.optFa[opts.indexOf(o)]}
                    showFa={showFa}
                  />
                ))}
              </div>
              {kr ? (
                <RcPickButtons kr={kr} opts={opts} />
              ) : (
                <RefBadge>کلید این پرسش در بستهٔ A3 یافت نشد — صفر جعل</RefBadge>
              )}
            </div>
          );
        })}
        {written.map((q) => (
          <div key={q.n} className="space-y-2 rounded-xl border border-dashed bg-muted/20 p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <RefBadge>{WRITTEN_REF_TEXT}</RefBadge>
              <span
                dir="ltr"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[11px] font-black text-primary"
              >
                {faNum(q.n)}
              </span>
            </div>
            <MarkupEnText text={q.question} className="font-en block text-left text-[14px] leading-7 text-foreground" />
            {showFa && unit.fa.rc[q.n - 1]?.questionFa ? (
              <FaMarkupText
                text={unit.fa.rc[q.n - 1].questionFa}
                className="block text-[12px] leading-6 text-muted-foreground"
              />
            ) : null}
            <RcWrittenBox />
          </div>
        ))}
      </div>
      {unit.rcPageStrayExercises.length > 0 ? (
        <div className="space-y-2 rounded-xl border border-dashed bg-muted/20 p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <RefBadge>{STRAY_REF_TEXT}</RefBadge>
            <VerbatimBadge />
          </div>
          {unit.rcPageStrayExercises.map((s, si) => (
            <div key={si} className="space-y-1.5">
              {s.label ? (
                <Badge variant="outline" className="text-[9.5px] text-muted-foreground" dir="ltr">
                  {s.label}
                </Badge>
              ) : null}
              {s.instruction ? (
                <p dir="ltr" className="font-en text-left text-[12px] leading-6 text-muted-foreground">
                  {s.instruction}
                </p>
              ) : null}
              {s.items.map((it, ii) => (
                <p key={ii} dir="ltr" className="font-en text-left text-[12.5px] leading-6 text-foreground/90">
                  {it}
                </p>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function RcOptionRow({
  opt,
  fa,
  showFa,
}: {
  opt: { letter: string; text: string };
  fa?: string;
  showFa?: boolean;
}) {
  return (
    <div className="rounded-lg border bg-muted/30 px-3 py-2">
      <div className="flex items-start gap-2">
        <span dir="ltr" className="font-en text-[12px] font-black text-primary">
          {opt.letter})
        </span>
        <MarkupEnText text={opt.text} className="font-en flex-1 text-left text-[13px] leading-6 text-foreground" />
      </div>
      {showFa && fa ? (
        <FaMarkupText text={stripFaItemPrefix(fa)} className="mt-1 block text-[11.5px] leading-6 text-muted-foreground" />
      ) : null}
    </div>
  );
}

function RcPickButtons({
  kr,
  opts,
}: {
  kr: FourEWKeyRc;
  opts: { letter: string; text: string }[];
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked !== null && picked === kr.key;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
        {opts.map((o) => (
          <Button
            key={o.letter}
            type="button"
            variant={picked === o.letter ? "secondary" : "outline"}
            size="sm"
            dir="ltr"
            onClick={() => setPicked(o.letter)}
            className="h-8 min-w-10 font-en text-[12.5px]"
          >
            {o.letter})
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
          <div className="space-y-1">
            <p dir="ltr" className="font-en text-left text-[13px] leading-6 text-foreground">
              <MarkupEnText text={kr.keyText} />
            </p>
            <p className="text-[10.5px] text-muted-foreground">
              ارجاع خطوط {faNum(kr.lines.join("، "))} — لنگر verbatim: <span dir="ltr">«{kr.quote}»</span>
            </p>
            <p className="text-[10.5px] text-muted-foreground">مبنا: {kr.basis}</p>
            <ConfidenceBadge confidence={kr.confidence} />
          </div>
        </FeedbackCard>
      ) : null}
    </div>
  );
}

function RcWrittenBox() {
  const [value, setValue] = useState("");
  return (
    <Textarea
      dir="ltr"
      value={value}
      placeholder="پاسخ خودت را این‌جا بنویس — فقط محلی (نمی‌رود سرور) — خودت بسنج (قرارداد ⑥)"
      onChange={(e) => setValue(e.target.value)}
      className="min-h-20 font-en text-left text-[13px]"
    />
  );
}

// ─── کروم صفحات — حفظ کامل verbatim (بازشدنی — صفر حذف) ───

function ChromeSection({ unit }: { unit: FourEWWiredUnit }) {
  const [open, setOpen] = useState(false);
  return (
    <RevealToggle label="کروم صفحات و یادداشت‌های کپچر (verbatim — حفظ کامل)" open={open} onOpenChange={setOpen}>
      <div className="space-y-2">
        {unit.pageBlocks.map((pg) => (
          <div key={pg.pdfPage} className="space-y-1 rounded-lg border bg-muted/20 p-2.5">
            <p className="text-[10.5px] font-bold text-muted-foreground">
              PDF {faNum(pg.pdfPage)} — چاپی {faNum(pg.printedPage)}
            </p>
            {pg.blocks.map((b, bi) => (
              <div key={bi} className="space-y-0.5">
                <p dir="ltr" className="font-en text-left text-[11px] font-bold text-foreground/80">
                  [{b.kind}
                  {b.label ? ` · ${b.label}` : ""}
                  {b.title ? ` · ${b.title}` : ""}]
                </p>
                {b.lines.map((line, li) => (
                  <p key={li} dir="ltr" className="font-en text-left text-[11.5px] leading-5 text-muted-foreground">
                    {line}
                  </p>
                ))}
              </div>
            ))}
            {pg.unclassified.map((line, li) => (
              <p key={`u${li}`} dir="ltr" className="font-en text-left text-[11.5px] leading-5 text-muted-foreground/70">
                {line}
              </p>
            ))}
            {pg.picturesNotes.map((line, li) => (
              <p key={`p${li}`} className="text-[11px] italic leading-5 text-muted-foreground/70">
                {line}
              </p>
            ))}
          </div>
        ))}
        <p className="text-[10px] leading-5 text-muted-foreground">
          خط‌مشی O2: صفر بایت تصویر/صوت — فقط یادداشت‌های متنی کپچر حفظ شده‌اند.
        </p>
      </div>
    </RevealToggle>
  );
}

// ─── کارت یونیت شش‌صفحه‌ای — واژه‌ها / تمرین‌ها / متن / درک مطلب (هر بخش در تب مستقل — رأی مالک) ───

export type FourEWTabKey = "words" | "ex" | "passage" | "rc";

/** برچسب فارسی چهار بخش یونیت — ترتیب DOM: واژه‌ها اول (راست‌ترین ستون در RTL — عین ترتیب پیشین پیل‌ها) */
const FOUR_EW_TABS = [
  ["words", "واژه‌ها"],
  ["ex", "تمرین‌ها"],
  ["passage", "متن"],
  ["rc", "درک مطلب"],
] as const satisfies readonly (readonly [FourEWTabKey, string])[];

export function FourEWUnitCard({
  unit,
  showFa = true,
  tab: controlledTab,
}: {
  unit: FourEWWiredUnit;
  showFa?: boolean;
  /** کنترل‌شده — کتابخانهٔ ریدینگ نوار تب را بالای پیل‌های یونیت نگه می‌دارد؛ undefined = خودگردان (chapter-view) */
  tab?: FourEWTabKey;
}) {
  const [internalTab, setInternalTab] = useState<FourEWTabKey>("words");
  const tab = controlledTab ?? internalTab;
  return (
    <Card className="mx-auto w-full max-w-3xl lg:max-w-5xl">
      <CardContent className="p-5 space-y-5">
        {/* سربرگ یونیت */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h3 dir="ltr" className="font-en text-lg font-black text-primary text-left">
              Unit {unit.unit}
            </h3>
            <p className="text-[12px] font-bold text-muted-foreground">
              یونیت {faNum(unit.unit)} — ۶۰۰ واژهٔ کتاب در ۳۰ یونیت · عنوان چاپی یونیت: — (کتاب عنوان چاپی یونیت نمی‌چاپد)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="gap-1 text-[10px]" dir="ltr">
              <BookMarked size={11} />
              4EW — Book 1
            </Badge>
            <VerbatimBadge />
            <Badge variant="secondary" className="gap-1 text-[10px]">
              ص {faNum(unit.pages.printedPageStart)}–{faNum(unit.pages.printedPageEnd)} چاپی
            </Badge>
          </div>
        </div>

        {/* زیر-تب چهارگانهٔ صفحات یونیت — فقط حالت خودگردان (chapter-view)؛ در کتابخانهٔ ریدینگ نوار تب در بالای صفحه است */}
        {controlledTab === undefined ? (
          <div className="mx-auto flex w-fit flex-wrap justify-center rounded-xl border bg-card p-1">
            {FOUR_EW_TABS.map(([key, label]) => (
              <Button
                key={key}
                variant={tab === key ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setInternalTab(key)}
                className="h-8 text-[12px]"
              >
                {label}
              </Button>
            ))}
          </div>
        ) : null}

        {tab === "words" ? <WordsTab unit={unit} showFa={showFa} /> : null}
        {tab === "ex" ? (
          <div className="space-y-5">
            {unit.exercises.map((ex, ei) => (
              <ExerciseCard
                key={ex.label}
                exercise={ex}
                fe={unit.fa.exercises[ei]}
                keyBlock={unit.key.blocks.find((b) => b.label === ex.label)}
                showFa={showFa}
              />
            ))}
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              💡 کلید مشتق مجری — عین قراردادهای نمره‌دهی مالک (تطبیق حرف · exact-verbatim · مجموعهٔ دوحرفی) — صفر fuzzy
            </p>
          </div>
        ) : null}
        {tab === "passage" ? <PassageTab unit={unit} showFa={showFa} /> : null}
        {tab === "rc" ? <RcTab unit={unit} showFa={showFa} /> : null}

        <ChromeSection unit={unit} />
      </CardContent>
    </Card>
  );
}

/** واریانت فشرده برای chapter-view — همان کارت یونیت با پیش‌فرض نمایش ترجمه */
export const FourEWReadingCard = FourEWUnitCard;

// ─── بخش‌های یونیت سطح درس (رأی پیگیری مالک — توزیع روی تب‌های درس) ────────────
// واژه‌نامه → تب «واژگان» · متن → تب «ریدینگ» · تمرین‌ها + درک مطلب → تب «تمرین درس».
// همان بلوک‌های ریدر (WordsTab/PassageTab/ExerciseCard/RcTab) — فقط پوستهٔ سربرگ نازک‌تر؛ صفر دیتای تازه.

/** پوستهٔ مشترک بخش‌های یونیت در نمای درس — سربرگ نازک + نشان‌های پروونانس (بدون pills چهارگانهٔ یونیت) */
function FourEWSectionCard({
  unit,
  label,
  icon,
  children,
  showChrome = false,
}: {
  unit: FourEWWiredUnit;
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  /** کروم صفحات (verbatim کپچر) فقط در بخش متن رندر می‌شود — یک‌جای مستقل از تب */
  showChrome?: boolean;
}) {
  return (
    <Card className="mx-auto w-full max-w-3xl lg:max-w-5xl">
      <CardContent className="p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
              aria-hidden
            >
              {icon}
            </span>
            <div className="space-y-0.5">
              <h3 className="text-[14.5px] font-black text-foreground">
                {label} — یونیت {faNum(unit.unit)}
              </h3>
              <p dir="ltr" className="font-en text-left text-[11px] text-muted-foreground">
                4000 Essential English Words — Book 1 — Unit {unit.unit}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="gap-1 text-[10px]" dir="ltr">
              <BookMarked size={11} />
              4EW — Book 1
            </Badge>
            <VerbatimBadge />
            <Badge variant="secondary" className="gap-1 text-[10px]">
              ص {faNum(unit.pages.printedPageStart)}–{faNum(unit.pages.printedPageEnd)} چاپی
            </Badge>
          </div>
        </div>
        {children}
        {showChrome ? <ChromeSection unit={unit} /> : null}
      </CardContent>
    </Card>
  );
}

/** تب «واژگان» سطح درس — واژه‌نامهٔ دولصفه‌ای یونیت (۲۰ واژهٔ هدف دو-زبانه — موج‌های W1/W2) */
export function FourEWWordsSection({ unit, showFa = true }: { unit: FourEWWiredUnit; showFa?: boolean }) {
  return (
    <FourEWSectionCard unit={unit} label="واژه‌های هدف" icon={<BookMarked size={17} />}>
      <WordsTab unit={unit} showFa={showFa} />
    </FourEWSectionCard>
  );
}

/** تب «ریدینگ» سطح درس — فقط متن خواندنی چاپی یونیت (موج W3) + کروم صفحات */
export function FourEWPassageSection({ unit, showFa = true }: { unit: FourEWWiredUnit; showFa?: boolean }) {
  return (
    <FourEWSectionCard unit={unit} label="متن خواندنی" icon={<BookOpenText size={17} />} showChrome>
      <PassageTab unit={unit} showFa={showFa} />
    </FourEWSectionCard>
  );
}

/** بخش تمرین‌های چاپی یونیت — در تب «تمرین درس» (سوالات کتاب با کلید مشتق مجری — قراردادهای ①..④⑦⑧) */
export function FourEWExercisesSection({ unit, showFa = true }: { unit: FourEWWiredUnit; showFa?: boolean }) {
  return (
    <FourEWSectionCard unit={unit} label="تمرین‌های یونیت" icon={<ListChecks size={17} />}>
      <div className="space-y-5">
        {unit.exercises.map((ex, ei) => (
          <ExerciseCard
            key={ex.label}
            exercise={ex}
            fe={unit.fa.exercises[ei]}
            keyBlock={unit.key.blocks.find((b) => b.label === ex.label)}
            showFa={showFa}
          />
        ))}
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          💡 کلید مشتق مجری — عین قراردادهای نمره‌دهی مالک (تطبیق حرف · exact-verbatim · مجموعهٔ دوحرفی) — صفر fuzzy
        </p>
      </div>
    </FourEWSectionCard>
  );
}

/** بخش درک مطلب یونیت — در تب «تمرین درس» (سوالات متن — MCQ قرارداد ⑤ · پرسش باز قرارداد ⑥) */
export function FourEWRcSection({ unit, showFa = true }: { unit: FourEWWiredUnit; showFa?: boolean }) {
  return (
    <FourEWSectionCard unit={unit} label="درک مطلب متن" icon={<FileQuestion size={17} />}>
      <RcTab unit={unit} showFa={showFa} />
    </FourEWSectionCard>
  );
}

// ─── کتابخانهٔ ریدینگ 4ew1 — نوار تب چهارگانهٔ محتوا + ۳۰ پیل یونیت + کلید نمایش ترجمه ───

const FA_NEW_DISCLOSURE =
  "ترجمهٔ فارسی تعریف‌ها، مثال‌ها، متن‌ها، دستورها و پرسش‌ها تولید ماشینی است (کلاس FA-NEW) و بازخوانی انسانی نشده است (FA-REVIEWED = صفر — گیت مالک). بانک‌واژه، برچسب تمرین‌ها، اکوی کپچر، کروم صفحات و لایهٔ کلید مشتق عین منبع و بدون ترجمه‌اند. رجیستری‌های همیشه‌باز موج‌های W1/W2/W3 (۵۴/۳۲/۱۵۵ مورد OPEN) در انتظار داوری مالک‌اند — پروتکل اصلاح موردی همیشه باز. هیچ صوت/تصویری دانلود نشده است (O2).";

export function FourEWReadingsLibrary() {
  const data = useBookData();
  const units = data.fourEWUnits ?? [];
  const [showFa, setShowFa] = useState(true);
  const [activeUnit, setActiveUnit] = useState(1);
  const [tab, setTab] = useState<FourEWTabKey>("words");
  const unitList = units.filter((u) => u.unit === activeUnit);

  return (
    <div className="space-y-4">
      {/* نوار تب چهارگانهٔ سطح کتابخانه — هر بخش یونیت فقط در تب خودش (رأی مالک) — انتخاب یونیت تب را نگه می‌دارد */}
      {/* dir صریح — Radix بدون DirectionProvider جهت را ltr فرض می‌کند و گرید واژه‌ها را چپ می‌چیند */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as FourEWTabKey)} dir="rtl">
        <TabsList
          aria-label="بخش‌های یونیت — واژه‌ها، تمرین‌ها، متن، درک مطلب"
          className="grid h-10 w-full grid-cols-4 rounded-xl border bg-card p-1"
        >
          {FOUR_EW_TABS.map(([key, label]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="rounded-lg text-[12.5px] font-bold data-[state=active]:bg-secondary dark:data-[state=active]:bg-secondary data-[state=active]:shadow-sm"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => (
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
          <Label htmlFor="4ew1-show-fa" className="text-[12px] cursor-pointer">
            نمایش ترجمه
          </Label>
          <Switch id="4ew1-show-fa" checked={showFa} onCheckedChange={setShowFa} />
        </div>
      </div>

      {unitList.map((u) => (
        <FourEWUnitCard key={u.unit} unit={u} showFa={showFa} tab={tab} />
      ))}

      <p className="rounded-xl border bg-muted/30 p-3 text-[11px] leading-6 text-muted-foreground">{FA_NEW_DISCLOSURE}</p>
    </div>
  );
}


