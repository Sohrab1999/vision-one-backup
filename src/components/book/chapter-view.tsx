"use client";

import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileText,
  MessagesSquare,
  ArrowRight,
  Quote,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBookData } from "@/lib/book-context";
import { VocabCardGrid } from "./vocab-card-grid";
import { GrammarLibrary } from "./grammar-library";
import { QuizGame } from "./games/quiz";
import { ReadingCard, ConversationsList } from "./texts-view";
import { Rw1ReadingCard } from "./rw1-reader";
import { IiuAdvUnitCard } from "./iiu-adv-reader";
import {
  FourEWWordsSection,
  FourEWPassageSection,
  FourEWExercisesSection,
  FourEWRcSection,
} from "./4ew1-reader";
import { cn } from "@/lib/utils";
import type { ViewId } from "./app-header";
import { NAV_LABEL_PRACTICE, NAV_LABEL_QUIZ } from "./app-header";

export function ChapterView({
  chapterId,
  onNavigate,
}: {
  chapterId: number;
  onNavigate: (v: ViewId) => void;
}) {
  const data = useBookData();
  const chapter = data.chapters.find((c) => c.id === chapterId) ?? data.chapters[0];
  const [tab, setTab] = useState("intro");
  // کتاب بیست‌ودوم (4ew1) — رأی پیگیری مالک: صفحات یونیت روی تب‌های درس پخش می‌شوند،
  // نه همه در تب ریدینگ — واژه‌ها → واژگان · متن → ریدینگ · تمرین‌ها + درک مطلب → تمرین درس
  const fourEWUnit =
    data.fourEWUnits && data.fourEWUnits.length > 0
      ? (data.fourEWUnits.find((u) => u.unit === chapter.id) ?? null)
      : null;

  return (
    <div className="space-y-4">
      {/* سرصفحه فصل */}
      <div className="rise-in relative overflow-hidden rounded-2xl border bg-gradient-to-bl from-primary/12 via-card to-accent/20 p-6">
        <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative space-y-3">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 -mb-2 text-[12px] text-muted-foreground"
            onClick={() => onNavigate("contents")}
          >
            <ArrowRight size={14} />
            بازگشت به فهرست
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-primary-foreground">{chapter.number}</Badge>
            <Badge variant="secondary" className="text-[11px]">
              {chapter.minutes.toLocaleString("fa-IR")} دقیقه مطالعه
            </Badge>
          </div>
          <h1 dir="ltr" className="font-en text-2xl sm:text-3xl font-black text-left">
            {chapter.title}
          </h1>
          <p className="text-sm font-bold text-muted-foreground">{chapter.titleFa}</p>
          <div className="flex items-start gap-2 rounded-xl border bg-card/70 p-3 max-w-2xl">
            <Quote size={15} className="mt-1 shrink-0 text-amber-500" />
            <div>
              <p dir="ltr" className="font-en text-[12.5px] font-semibold leading-6">
                {chapter.quote.en}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {chapter.quote.fa} — {chapter.quote.source}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* تب‌های فصل */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex w-full flex-wrap h-auto gap-1 justify-start bg-card p-1.5 border">
          <TabsTrigger value="intro" className="gap-1.5 text-[12px]">
            <Sparkles size={13} /> معرفی
          </TabsTrigger>
          <TabsTrigger value="vocab" className="gap-1.5 text-[12px]">
            <BookOpen size={13} /> واژگان
          </TabsTrigger>
          {data.conversations.length > 0 && (
            <TabsTrigger value="conv" className="gap-1.5 text-[12px]">
              <MessagesSquare size={13} /> مکالمه
            </TabsTrigger>
          )}
          <TabsTrigger value="reading" className="gap-1.5 text-[12px]">
            <FileText size={13} /> ریدینگ
          </TabsTrigger>
          {data.grammar.lessons.length > 0 && (
            <TabsTrigger value="grammar" className="gap-1.5 text-[12px]">
              <GraduationCap size={13} /> گرامر
            </TabsTrigger>
          )}
          <TabsTrigger value="quiz" className="gap-1.5 text-[12px]">
            <ClipboardList size={13} /> {NAV_LABEL_PRACTICE}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="intro" className="rise-in">
          <ChapterIntro chapterId={chapter.id} onTabChange={setTab} />
        </TabsContent>
        <TabsContent value="vocab" className="rise-in">
          {fourEWUnit ? (
            <FourEWWordsSection unit={fourEWUnit} />
          ) : (
            <VocabCardGrid words={data.vocab.ofLesson(chapter.id)} />
          )}
        </TabsContent>
        <TabsContent value="conv" className="rise-in">
          <ConversationsList lessonFilter={chapter.id} />
        </TabsContent>
        <TabsContent value="reading" className="rise-in">
          <div className="space-y-4">
            <ReadingsOfLesson lesson={chapter.id} />
          </div>
        </TabsContent>
        <TabsContent value="grammar" className="rise-in">
          <GrammarLibrary lessonFilter={chapter.id} />
        </TabsContent>
        <TabsContent value="quiz" className="rise-in">
          {chapter.id === 0 ? (
            <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
              برای فصل مرور، از آزمون جامع در بخش «{NAV_LABEL_QUIZ}» استفاده کنید.
            </p>
          ) : (
            <div className="space-y-5">
              {fourEWUnit ? (
                <>
                  {/* سوالات چاپی کتاب — تمرین‌ها + درک مطلب (رأی مالک: سوالات در تب تمرین درس) */}
                  <FourEWExercisesSection unit={fourEWUnit} />
                  <FourEWRcSection unit={fourEWUnit} />
                  <div className="flex items-center gap-3" role="separator" aria-label="جدایی بخش تمرین‌های کتاب از تست‌های آموزشی">
                    <span className="h-px flex-1 bg-border" aria-hidden />
                    <span className="text-[11px] font-bold text-muted-foreground">
                      تست‌های آموزشی — بانک سؤال جزوه
                    </span>
                    <span className="h-px flex-1 bg-border" aria-hidden />
                  </div>
                </>
              ) : null}
              <QuizGame lessonFilter={chapter.id} />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReadingsOfLesson({ lesson }: { lesson: number }) {
  const data = useBookData();
  // کتاب بیست‌ودوم (A5-4ew1): تب ریدینگ فقط متن خواندنی چاپی یونیت (رأی پیگیری مالک —
  // واژه‌ها در تب واژگان درس، تمرین‌ها + درک مطلب در تب تمرین درس — صفر تکرار محتوا)
  if (data.fourEWUnits && data.fourEWUnits.length > 0) {
    return (
      <>
        {data.fourEWUnits
          .filter((u) => u.unit === lesson)
          .map((u) => (
            <FourEWPassageSection key={u.unit} unit={u} />
          ))}
      </>
    );
  }
  // کتاب بیست‌ویکم (A5-iiu-adv): رندر کامل یونیت دولصفه‌ای (ارائه + تمرین‌ها + کلید چاپی) عین قراردادهای A3
  if (data.iiuUnits && data.iiuUnits.length > 0) {
    return (
      <>
        {data.iiuUnits
          .filter((u) => u.unit === lesson)
          .map((u) => (
            <IiuAdvUnitCard key={u.unit} unit={u} />
          ))}
      </>
    );
  }
  // کتاب بیستم (A5-rw1): رندر کامل بلوک‌های چاپی یونیت عین رأی‌های G2 — نه فقط passage مسطح
  if (data.rw1Units && data.rw1Units.length > 0) {
    return (
      <>
        {data.rw1Units
          .filter((u) => u.unit === lesson)
          .map((u) => (
            <Rw1ReadingCard key={u.id} unit={u} />
          ))}
      </>
    );
  }
  return (
    <>
      {data.readings
        .filter((r) => r.lesson === lesson)
        .map((r) => (
          <ReadingCard key={r.id} reading={r} />
        ))}
    </>
  );
}

function ChapterIntro({
  chapterId,
  onTabChange,
}: {
  chapterId: number;
  onTabChange: (tab: string) => void;
}) {
  const data = useBookData();
  const chapter = data.chapters.find((c) => c.id === chapterId) ?? data.chapters[0];
  const words = data.vocab.ofLesson(chapterId);
  // کتاب بیست‌ودوم (4ew1) — نمونه و توصیف‌های صادقانه از یونیت سیم‌کشی‌شده (بانک واژگان اپ عمداً صفر است — تصمیم D3)
  const fourEWUnit =
    data.fourEWUnits && data.fourEWUnits.length > 0
      ? (data.fourEWUnits.find((u) => u.unit === chapterId) ?? null)
      : null;
  const sample = fourEWUnit
    ? fourEWUnit.words.slice(0, 8).map((w) => ({
        word: w.word,
        meaning: fourEWUnit.fa.words[w.idx - 1]?.definitionFa ?? "",
      }))
    : words.slice(0, 8);

  const steps = [
    {
      icon: BookOpen,
      title: "واژگان",
      desc: fourEWUnit
        ? `${fourEWUnit.words.length.toLocaleString("fa-IR")} واژهٔ هدف یونیت — تعریف، مثال و ترجمهٔ دو-زبانه`
        : `${words.length.toLocaleString("fa-IR")} واژه کلیدی درس با کارت فلپ و روخوانی`,
      tab: "vocab",
    },
    {
      icon: FileText,
      title: "ریدینگ",
      desc: fourEWUnit
        ? "متن خواندنی چاپی یونیت با ترجمهٔ فارسی — واژه‌های هدف توپر"
        : "متن کتاب درسی و کتاب کار با ترجمه روان فارسی",
      tab: "reading",
    },
    ...(data.conversations.length > 0
      ? [{ icon: MessagesSquare, title: "مکالمه", desc: "گفت‌وگوی کتاب با روایت صوتی هر جمله", tab: "conv" as const }]
      : []),
    ...(data.grammar.lessons.length > 0
      ? [{
          icon: GraduationCap,
          title: "گرامر",
          // R5 — فیلد مردهٔ grammarTopics (خالی در ۱۰۰٪ فصل‌های VIU) در متن توصیفی رندر نمی‌شود
          desc: chapter.grammarTopics.length > 0
            ? chapter.grammarTopics.join(" • ")
            : "درسنامه‌های گرامر جزوه — بدون فهرست موضوعی درس",
          tab: "grammar" as const,
        }]
      : []),
    {
      icon: ClipboardList,
      title: NAV_LABEL_PRACTICE,
      desc: fourEWUnit
        ? "تمرین‌های چاپی یونیت + درک مطلب با کلید مشتق و تست‌های آموزشی"
        : "تست‌های آموزشی اختصاصی همین درس",
      tab: "quiz",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <Card
            key={s.title}
            className={cn("cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.99] active:shadow-md", `rise-in rise-in-${(i % 4) + 1}`)}
            onClick={() => onTabChange(s.tab)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onTabChange(s.tab)}
          >
            <CardContent className="p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon size={17} />
              </span>
              <h3 className="mt-2.5 text-sm font-black">{s.title}</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted-foreground">{s.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* نمونه واژگان */}
      <Card>
        <CardContent className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-black">نمونه واژه‌های این درس</h3>
            <Button variant="outline" size="sm" onClick={() => onTabChange("vocab")}>
              همه واژه‌ها
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {sample.map((w) => (
              <div key={w.word} className="rounded-xl border bg-card p-3 text-center">
                <p dir="ltr" className="font-en truncate text-[13px] font-black text-primary">
                  {w.word}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{w.meaning}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
