"use client";

/**
 * app-root — پوستهٔ کلاینت مشترک هر دو مسیر «/» و «/b/[bookId]» (R16 — URL routing مرحلهٔ ۱)
 *
 * پیش از R16 تمام این منطق در src/app/page.tsx بود («use client») و حالت نما فقط
 * در useState می‌زیست — URL هرگز تغییر نمی‌کرد (محدودیت «hash-only» یافتهٔ §۷ نقشه).
 * اکنون:
 *   ① همان پوسته از دو page سرور نازک مونت می‌شود: «/» (قفسه/ادامه) و «/b/[bookId]»
 *      (deep-link واقعی) — حالت اولیهٔ نما/فصل از props معتبرِ سرور می‌آید.
 *   ② هر ناوبری (navigate/openChapter/میان‌برها/requestView) علاوه بر state،
 *      URL متعارف را با history.pushState همگام می‌کند — بدون رفرش، بدون رفت‌وبرگشت
 *      سرور (حفظ SPA-feel عین آیتم R16) و با payload {r16,bookId,view,chapter}
 *      تا Back/Forward دقیق بازیابی شود.
 *   ③ popstate: ورودی‌های خودمان را از payload دقیق برمی‌گرداند؛ ورودی‌های بیرونی/اولیه
 *      را با تجزیهٔ سخت URL (parseBookRouteUrl — شامل قالب legacy لینک اشتراک) بازمی‌سازد.
 *   ④ یک‌بار در بوت، «/» با کتاب فعال به URL متعارف /b/<id> بازنویسی می‌شود
 *      (replaceState — ورودی تاریخچه اضافه نمی‌کند؛ URL همیشه صادق است).
 *
 * انیمیشن انتقال نماها (Framer Motion)، گاردهای بوت CLS، بارگذاری تنبل داده و
 * chunk هر نما — همه عین پیشین پابرجاست؛ delta فقط همگام‌سازی URL است.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { AppHeader, type ViewId } from "@/components/book/app-header";
import { DesktopSidebar } from "@/components/book/desktop-sidebar";
import { MobileNav } from "@/components/book/mobile-nav";
import { AppFooter } from "@/components/book/app-footer";
import { BookshelfView } from "@/components/book/bookshelf-view";
import { GamificationToasts, ConfettiCanvas } from "@/components/book/confetti";
import { registerNavHandler } from "@/lib/nav-store";
import { BookProvider, useBook } from "@/lib/book-context";
import { getActiveBookSnapshot, setActiveBookId } from "@/lib/book-storage";
import type { BookId } from "@/data/books/types";
import { canonicalBookUrl, parseBookRouteUrl, parseRouteChapter, parseRouteView } from "@/lib/route-view";
import {
  getBookDataError,
  getServerBookDataError,
  retryBookData,
  subscribeBookData,
} from "@/lib/book-data-store";
import { AccountProvider } from "@/components/book/account-provider";
import { DeepLinkGate } from "@/components/book/deep-link-gate";
import { WhatsNewDialog } from "@/components/book/whats-new";
import { PwaInstallGuide } from "@/components/book/pwa-install-guide";

// ── Audit گام ۲ — تفکیک نماها به chunk مستقل (view-level code splitting) ──
// پیش از این refactor هر ۲۲ نما استاتیک import می‌شد و همه در باندل اولیه بودند
// (LCP گزارش‌شده تا ۲۵ ثانیه). اکنون فقط مسیر بوت (هدر/فوتر/قفسه/پروایدرها) eager است
// و هر نما هنگام ناوبری به آن بارگذاری می‌شود — الگوی همان dynamic import بازی‌ها.
const ViewChunkLoading = () => (
  <section
    data-boot-loading
    className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border bg-card/60 p-12 text-center"
    role="status"
    aria-live="polite"
    aria-label="در حال بارگذاری بخش"
  >
    <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-muted border-t-primary" aria-hidden />
    <p className="text-sm font-medium text-muted-foreground">در حال باز کردن بخش…</p>
  </section>
);

const HomeView = dynamic(() => import("@/components/book/home-view").then((m) => m.HomeView), { ssr: false, loading: ViewChunkLoading });
const ContentsView = dynamic(() => import("@/components/book/contents-view").then((m) => m.ContentsView), { ssr: false, loading: ViewChunkLoading });
const ChapterView = dynamic(() => import("@/components/book/chapter-view").then((m) => m.ChapterView), { ssr: false, loading: ViewChunkLoading });
const VocabularyView = dynamic(() => import("@/components/book/vocabulary-view").then((m) => m.VocabularyView), { ssr: false, loading: ViewChunkLoading });
const GrammarView = dynamic(() => import("@/components/book/grammar-view").then((m) => m.GrammarView), { ssr: false, loading: ViewChunkLoading });
const QuizView = dynamic(() => import("@/components/book/quiz-view").then((m) => m.QuizView), { ssr: false, loading: ViewChunkLoading });
const GamesHub = dynamic(() => import("@/components/book/games/games-hub").then((m) => m.GamesHub), { ssr: false, loading: ViewChunkLoading });
const TextsView = dynamic(() => import("@/components/book/texts-view").then((m) => m.TextsView), { ssr: false, loading: ViewChunkLoading });
const DictionaryView = dynamic(() => import("@/components/book/dictionary-view").then((m) => m.DictionaryView), { ssr: false, loading: ViewChunkLoading });
const VerbsView = dynamic(() => import("@/components/book/verbs-view").then((m) => m.VerbsView), { ssr: false, loading: ViewChunkLoading });
const FlashcardView = dynamic(() => import("@/components/book/flashcard-view").then((m) => m.FlashcardView), { ssr: false, loading: ViewChunkLoading });
const ReviewView = dynamic(() => import("@/components/book/review-view").then((m) => m.ReviewView), { ssr: false, loading: ViewChunkLoading });
const TutorView = dynamic(() => import("@/components/book/tutor-view").then((m) => m.TutorView), { ssr: false, loading: ViewChunkLoading });
const StatsView = dynamic(() => import("@/components/book/stats-view").then((m) => m.StatsView), { ssr: false, loading: ViewChunkLoading });
const CompareView = dynamic(() => import("@/components/book/compare-view").then((m) => m.CompareView), { ssr: false, loading: ViewChunkLoading });
const RewardsView = dynamic(() => import("@/components/book/rewards-view").then((m) => m.RewardsView), { ssr: false, loading: ViewChunkLoading });
const SpeakingView = dynamic(() => import("@/components/book/speaking-view").then((m) => m.SpeakingView), { ssr: false, loading: ViewChunkLoading });
const ClassView = dynamic(() => import("@/components/book/class-view").then((m) => m.ClassView), { ssr: false, loading: ViewChunkLoading });
const NotebookView = dynamic(() => import("@/components/book/notebook-view").then((m) => m.NotebookView), { ssr: false, loading: ViewChunkLoading });

/**
 * اسکلت بارگذاری تنبل جزوه — تا رسیدن chunk dynamic import کتاب فعال.
 * P0-BOOK-LOADING-1: شکست واقعی (ChunkLoadError/شبکه/timeout) دیگر اسکلت بی‌پایان نیست —
 * پیام صادقانهٔ خطا + «تلاش دوباره» (retryBookData امن است: خطا پاک و درخواست تازه زده
 * می‌شود) + گزینهٔ بارگذاری دوبارهٔ صفحه (وقتی خود پوستهٔ HTML از نسخهٔ قدیمی کش است).
 * اسکلت هنوز data-boot-loading دارد (گارد CLS منتظرش می‌ماند)؛ حالت خطا ندارد —
 * تا گارد بوت در نبودِ نشانگر بارگذاری، پرچم را بردارد.
 */
function BookDataLoading() {
  const { meta, bookId } = useBook();
  const error = useSyncExternalStore(
    subscribeBookData,
    () => (bookId ? getBookDataError(bookId) : null),
    getServerBookDataError,
  );

  if (error) {
    return (
      <section
        className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border border-amber-500/40 bg-amber-500/5 p-8 text-center sm:p-12"
        role="alert"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15" aria-hidden>
          <AlertTriangle className="h-7 w-7 text-amber-600 dark:text-amber-400" />
        </span>
        <div className="space-y-1.5">
          <p className="text-base font-black text-foreground">
            بارگذاری {meta?.title ?? "جزوه"} ناموفق بود
          </p>
          <p className="mx-auto max-w-sm text-[12.5px] leading-6 text-muted-foreground">
            اتصال برقرار نشد یا پاسخی دریافت نشد؛ پیشرفت و داده‌های شما سالم است. اگر مشکل ادامه یافت،
            چند لحظه بعد دوباره تلاش کنید یا صفحه را دوباره بارگذاری کنید.
          </p>
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => bookId && retryBookData(bookId)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-black text-primary-foreground shadow-sm transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <RefreshCw size={15} aria-hidden />
            تلاش دوباره
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 py-2.5 text-[12.5px] font-bold text-foreground/80 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            بارگذاری دوبارهٔ صفحه
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      data-boot-loading
      className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-3xl border bg-card/60 p-12 text-center"
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری جزوه"
    >
      <span className="text-5xl animate-bounce" aria-hidden>
        {meta?.emoji ?? "📗"}
      </span>
      <div className="h-2.5 w-44 rounded-full bg-muted animate-pulse" aria-hidden />
      <div className="h-2 w-64 rounded-full bg-muted/70 animate-pulse [animation-delay:150ms]" aria-hidden />
      <p className="text-sm font-medium text-muted-foreground">
        در حال باز کردن {meta?.title ?? "جزوه"}…
      </p>
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-muted border-t-primary" aria-hidden />
    </section>
  );
}

// ترتیب ناوبری برای میان‌برهای Alt+1..9 (۹ مقصد اول سایدبار دسکتاپ)
const NAV_SHORTCUT: ViewId[] = [
  "home",
  "contents",
  "vocab",
  "flashcards",
  "review",
  "notebook",
  "grammar",
  "quiz",
  "games",
];

/** payload تاریخچهٔ خودمان — بازیابی دقیق Back/Forward بدون تجزیهٔ دوبارهٔ URL */
interface R16HistoryState {
  r16: true;
  bookId: BookId | null;
  view: ViewId | null;
  chapter: number;
}

/** ساخت payload استاندارد برای pushState/replaceState */
function historyState(bookId: BookId | null, view: ViewId | null, chapter: number): R16HistoryState {
  return { r16: true, bookId, view, chapter };
}

function App({
  initialView,
  initialChapter,
}: {
  /** نمای اولیه از query مسیر سرور — پیشا-اعتبارسنجی‌شده در page؛ اینجا گارد دفاعی دوباره */
  initialView: ViewId | null;
  /** فصل اولیه از ?ch= مسیر سرور — پیشا-اعتبارسنجی‌شده */
  initialChapter: number | null;
}) {
  const { bookId, data } = useBook();
  // null = نمای از کتاب فعال مشتق می‌شود (home) یا قفسه — deep-link با initialView پیش می‌رود
  const [view, setView] = useState<ViewId | null>(initialView);
  const [chapterId, setChapterId] = useState(initialChapter ?? 1);

  const effectiveView: ViewId = view ?? (bookId ? "home" : "shelf");
  // داده کتاب فعال آماده؟ (lazy-load فاز ۷ — تا رسیدن chunk اسکلت نشان داده می‌شود)
  const hasData = bookId !== null && data !== null;
  const showBookViews = effectiveView !== "shelf" && effectiveView !== "compare";

  // ref فصل برای handler ناوبری عمق درخت (ثبت یک‌بار در mount — کلوزر نباید کهنه شود)
  const chapterIdRef = useRef(chapterId);
  useEffect(() => {
    chapterIdRef.current = chapterId;
  }, [chapterId]);

  // ── R16: همگام‌سازی URL متعارف با حالت نما (pushState — بدون رفرش/شبکه) ──
  // کتاب از استور فعال (نه کلوزر) خوانده می‌شود تا ناوبری پس از setBook در همان
  // رویداد (کارت قفسه/سوئیچر هدر) با کتاب تازه URL بسازد نه کتاب کهنه.
  function syncUrl(v: ViewId, chapter: number) {
    try {
      const url = canonicalBookUrl(getActiveBookSnapshot(), v, chapter);
      if (!url) return;
      const current = `${window.location.pathname}${window.location.search}`;
      if (url === current) return; // dedupe — ورودی تاریخی تکراری ساخته نمی‌شود
      window.history.pushState(historyState(getActiveBookSnapshot(), v, chapter), "", url);
    } catch {
      /* noop — URL هرگز نباید ناوبری را بشکند */
    }
  }

  // درخواست‌های ناوبری از عمق درخت (پاپ‌اور واژه، جست‌وجوی سراسری، دروازهٔ لینک
  // اشتراک، جریان درس و…) — setView داخل callback رویدادی اجرا می‌شود نه همزمان
  // در effect، پس با react-hooks v6 سازگار است. R16: URL هم همان‌جا همگام می‌شود.
  useEffect(() => {
    return registerNavHandler((v) => {
      setView(v);
      syncUrl(v, chapterIdRef.current);
    });
  }, []);

  // ── R16: Back/Forward — دقیق از payload خودمان؛ فالبک بیرونی با تجزیهٔ سخت URL ──
  useEffect(() => {
    function onPopState(e: PopStateEvent) {
      const st = e.state as R16HistoryState | null;
      if (st && st.r16 === true) {
        if (st.bookId) setActiveBookId(st.bookId);
        setView(st.view ?? null);
        if (typeof st.chapter === "number") setChapterId(st.chapter);
        return;
      }
      // ورودی بیرونی/اولیه (لود مستقیم یا state بیگانه) — از URL بازسازی می‌شود
      const parsed = parseBookRouteUrl(window.location.pathname, window.location.search);
      if (parsed.bookId) setActiveBookId(parsed.bookId);
      setView(parsed.view);
      if (parsed.chapter !== null) setChapterId(parsed.chapter);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // ── R16: متعارف‌سازی یک‌بارهٔ URL در بوت — «/» با کتاب فعال → /b/<id> ──
  // فقط در اولین فرصتِ پس از آن‌که کتاب فعال از استور کلاینت معلوم شد؛ پس از آن
  // (از جمله popstate به «/») دست نمی‌زند تا وفاداری تاریخچه حفظ شود.
  // نکتهٔ timing: در اولین رندر هیدریشن، storeBookId هنوز null است (server snapshot)
  // — پس بدون قفل‌شدن صبر می‌کنیم تا bookId واقعی برسد (رندر پسا-هیدریشن استور).
  // replaceState است — ورودی تاریخچه اضافه نمی‌کند.
  const bootCanonicalRef = useRef(false);
  useEffect(() => {
    if (bootCanonicalRef.current) return;
    if (view !== null) {
      // deep-link با نمای صریح — URL همین حالا متعارف است
      bootCanonicalRef.current = true;
      return;
    }
    if (!bookId) return;
    bootCanonicalRef.current = true;
    try {
      if (window.location.pathname !== "/" || window.location.search !== "") return;
      window.history.replaceState(
        historyState(bookId, null, chapterIdRef.current),
        "",
        `/b/${bookId}`,
      );
    } catch {
      /* noop */
    }
  }, [bookId, view]);

  // گرم‌کردن زودهنگام chunk نمای خانه (گام LCP دور ۱): تا الان دانلود chunk «خانه»
  // منتظر می‌ماند تا اول chunk «داده کتاب» تمام شود (گیت hasData) — دو دانلود/کامپایل
  // پشت‌سرهم، LCP کاربر بازگشته را عقب می‌برد. اکنون هر دو موازی پیش می‌روند؛
  // dynamic() درخواست تکراری را dedupe می‌کند پس هزینهٔ اضافی صفر است.
  useEffect(() => {
    if (effectiveView === "home" && !hasData) {
      // P0-BOOK-LOADING-1: گرم‌کردن فقط بهینه‌سازی است — reject شدنش (آفلاین/سرور مرده)
      // نباید unhandled rejection بدهد؛ مسیر اصلی همان dynamic() با خطای own دار است.
      import("@/components/book/home-view").catch(() => {});
    }
  }, [effectiveView, hasData]);

  // پایان پنجرهٔ بوت (گام CLS دور ۱): اسکریپت head پرچم data-boot-book را فقط وقتی
  // می‌گذارد که «کتاب فعال» ذخیره‌شده باشد؛ اینجا پرچم فقط زمانی برداشته می‌شود که
  // نمای نهایی «واقعاً مونت» شده باشد — نه صرفاً داده آماده باشد. فاصلهٔ بین «داده
  // آماده» و «مونت chunk خانه» (dynamic lazy) قبلاً فوتر را در جایگاه اسکلت آشکار
  // می‌کرد و بعداً به پایین هل می‌داد (CLS=۰٫۰۸۸ — تله‌متری ۲۰۲۶-۱۱-۰۱).
  // خواندن مستقیم از استور (نه state) تا در اولین effect هم مقدار واقعی کلاینت دیده شود.
  useEffect(() => {
    if (getActiveBookSnapshot() === null) {
      // کاربر تازه / کتاب نامعتبر — قفسه از همان ابتدا نمای نهایی است
      document.documentElement.removeAttribute("data-boot-book");
      return;
    }
    if (!hasData) return; // بوت در جریان است — فوتر/قفسه نامرئی می‌مانند
    let cancelled = false;
    const reveal = () => {
      if (!cancelled) document.documentElement.removeAttribute("data-boot-book");
    };
    // صبر تا فریمی که هیچ نشانگر بارگذاری (اسکلت داده یا اسکلت chunk) باقی نمانده
    const tick = () => {
      if (cancelled) return;
      if (!document.querySelector("[data-boot-loading]")) {
        reveal();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {
      cancelled = true;
    };
  }, [hasData, bookId]);

  // میان‌برهای کیبورد دسکتاپ: Alt+1..9 → پرش مستقیم به بخش‌های پرکاربرد
  // (فقط Alt خالص — ترکیب با Ctrl/Meta یا تایپ در فیلدها هرگز مداخله نمی‌کند)
  // R16: از navigate می‌گذرد تا URL هم همگام شود (عین ناوبری کلیکی)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const idx = Number(e.key) - 1;
      if (!Number.isInteger(idx) || idx < 0 || idx >= NAV_SHORTCUT.length) return;
      const target = document.activeElement;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      )
        return;
      e.preventDefault();
      navigate(NAV_SHORTCUT[idx]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function navigate(v: ViewId, urlChapter?: number) {
    setView(v);
    syncUrl(v, urlChapter ?? chapterId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openChapter(id: number) {
    setChapterId(id);
    navigate("chapter", id);
  }

  return (
    <div className="flex min-h-screen flex-col xl:pr-[72px]">
      {/* پرش‌لینک دسترس‌پذیری (WCAG 2.4.1) — اولین تمرکز Tab */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground focus:shadow-lg"
      >
        پرش به محتوای اصلی
      </a>

      {/* ریل ناوبری دسکتاپ — فقط xl+؛ زیر آن هدر قرصی کار می‌کند */}
      {hasData && <DesktopSidebar view={effectiveView} onNavigate={navigate} />}

      <AppHeader view={effectiveView} onNavigate={navigate} />

      {/* ناوبری پایین لمسی (Task 23 + فاز ۱ نقشه راه کیفیت) — جانشین نوار قرصی هدر؛ فقط <lg
          تبلت ۷۶۸-۱۰۲۳ هم ناوبری پایین می‌گیرد (لمسی است)؛ قرص‌های هدر فقط lg..xl */}
      {hasData && <MobileNav view={effectiveView} onNavigate={navigate} />}

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-3 py-6 focus:outline-none sm:px-4 xl:max-w-7xl"
      >
        {/* انیمیشن نرم انتقال بین نماها و کتاب‌ها (فاز ۷ — Framer Motion):
            کلید شامل bookId است، پس سوییچ کتاب هم موجب حرکت جداگانه می‌شود */}
        <motion.div
          key={`${bookId ?? "shelf"}-${effectiveView}`}
          initial={{ opacity: 0, y: 16, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          {effectiveView === "shelf" && (
            /* data-boot-shelf (گام CLS دور ۱): دستگیرهٔ CSS گارد بوت — display:contents
             * تا چیدمان قفسه ذره‌ای تغییر نکند و فقط visibility کنترل شود */
            <div data-boot-shelf className="contents">
              <BookshelfView onNavigate={navigate} />
            </div>
          )}
          {effectiveView === "compare" && <CompareView />}
          {bookId && !data && showBookViews && <BookDataLoading />}
          {effectiveView === "home" && hasData && <HomeView onNavigate={navigate} />}
          {effectiveView === "contents" && hasData && <ContentsView onOpenChapter={openChapter} />}
          {effectiveView === "chapter" && hasData && <ChapterView chapterId={chapterId} onNavigate={navigate} />}
          {effectiveView === "vocab" && hasData && <VocabularyView onNavigate={navigate} />}
          {effectiveView === "grammar" && hasData && <GrammarView />}
          {effectiveView === "quiz" && hasData && <QuizView />}
          {effectiveView === "games" && hasData && <GamesHub />}
          {effectiveView === "texts" && hasData && <TextsView />}
          {effectiveView === "speaking" && hasData && <SpeakingView />}
          {effectiveView === "class" && hasData && <ClassView />}
          {effectiveView === "notebook" && hasData && <NotebookView />}
          {effectiveView === "dict" && hasData && <DictionaryView />}
          {effectiveView === "verbs" && hasData && <VerbsView />}
          {effectiveView === "flashcards" && hasData && <FlashcardView />}
          {effectiveView === "review" && hasData && <ReviewView onNavigate={(v) => navigate(v as ViewId)} />}
          {effectiveView === "stats" && hasData && <StatsView onNavigate={navigate} />}
          {effectiveView === "tutor" && hasData && <TutorView />}
          {effectiveView === "rewards" && <RewardsView />}
        </motion.div>
      </main>

      <AppFooter />

      {/* فاصله‌ی پایین برای ناوبری پایین لمسی (<lg) — فوتر زیر نوار دفن نشود */}
      {hasData && (
        <div
          aria-hidden
          className="h-[calc(57px+env(safe-area-inset-bottom))] shrink-0 lg:hidden"
        />
      )}

      {/* فاز ۶ — جشن گیمیفیکیشن: توست‌های XP/سطح/نشان + کانفتی (سراسری) */}
      <GamificationToasts />
      <ConfettiCanvas />

      {/* فاز ۱۲ — لینک عمیق + تازه‌ها + راهنمای نصب (همیشه‌مونت، بدون UI در جریان عادی) */}
      <DeepLinkGate />
      <WhatsNewDialog />
      <PwaInstallGuide />
    </div>
  );
}

export interface AppRootProps {
  /** کتاب از مسیر /b/[bookId] — فقط page کتاب مقدار می‌دهد؛ روی «/» undefined است */
  routeBookId?: string | null;
  /** نمای اولیه از ?view= — page سرور با route-view اعتبارسنجی کرده؛ اینجا گارد دفاعی دوباره */
  initialView?: string | null;
  /** فصل اولیه از ?ch= — page سرور اعتبارسنجی کرده */
  initialChapter?: number | null;
}

export function AppRoot({ routeBookId, initialView, initialChapter }: AppRootProps) {
  // گارد دفاعی هم‌ارز سرور: روی مسیر قفسه فقط compare و روی مسیر کتاب فهرست کامل مجاز است
  const safeView = parseRouteView(initialView, routeBookId == null);
  const safeChapter = parseRouteChapter(initialChapter == null ? null : String(initialChapter));
  return (
    <AccountProvider>
      <BookProvider routeBookId={routeBookId ?? null}>
        <App initialView={safeView} initialChapter={safeChapter} />
      </BookProvider>
    </AccountProvider>
  );
}
