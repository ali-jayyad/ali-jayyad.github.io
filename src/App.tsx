import {ChevronLeft, ChevronRight} from 'lucide-react';
import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Book3DStage} from './components/Book3DStage';
import {BackCoverPage, FrontCoverPage} from './components/BookCoverPages';
import {JournalScrubber} from './components/JournalScrubber';
import {SEED_JOURNAL_DATA} from './data/seedJournal';
import type {EngineeringProject} from './types/journal';
import {computeWheelTurnDirection} from './utils/bookPhysics';
import {formatJournalHash, parseJournalHash} from './utils/journalDeepLink';

const IntroLeftPage = lazy(() =>
  import('./components/IntroSpread').then((m) => ({default: m.IntroLeftPage})),
);
const IntroRightPage = lazy(() =>
  import('./components/IntroSpread').then((m) => ({default: m.IntroRightPage})),
);
const WorkHistoryLeftPage = lazy(() =>
  import('./components/WorkHistorySpread').then((m) => ({default: m.WorkHistoryLeftPage})),
);
const WorkHistoryCompanyFlap = lazy(() =>
  import('./components/WorkHistorySpread').then((m) => ({default: m.WorkHistoryCompanyFlap})),
);
const WorkHistoryRightPage = lazy(() =>
  import('./components/WorkHistorySpread').then((m) => ({default: m.WorkHistoryRightPage})),
);
const SkillsLeftPage = lazy(() =>
  import('./components/SkillsAndStampsSpread').then((m) => ({default: m.SkillsLeftPage})),
);
const SkillsRightPage = lazy(() =>
  import('./components/SkillsAndStampsSpread').then((m) => ({default: m.SkillsRightPage})),
);
const ProjectLeftPage = lazy(() =>
  import('./components/ProjectSpread').then((m) => ({default: m.ProjectLeftPage})),
);
const ProjectRightPage = lazy(() =>
  import('./components/ProjectSpread').then((m) => ({default: m.ProjectRightPage})),
);
const ContactLeftPage = lazy(() =>
  import('./components/ContactSummarySpread').then((m) => ({default: m.ContactLeftPage})),
);
const ContactRightPage = lazy(() =>
  import('./components/ContactSummarySpread').then((m) => ({default: m.ContactRightPage})),
);
const JournalIndexDialog = lazy(() =>
  import('./components/JournalIndexDialog').then((m) => ({default: m.JournalIndexDialog})),
);
const PrintSummaryModal = lazy(() =>
  import('./components/PrintSummaryModal').then((m) => ({default: m.PrintSummaryModal})),
);
const ProjectLightbox = lazy(() =>
  import('./components/ProjectLightbox').then((m) => ({default: m.ProjectLightbox})),
);

const PROJECT_START_PAGE = 4;

const creamPaperFallback = <div className="paper-grain-cream h-full w-full" />;
const coralPaperFallback = <div className="paper-grain-coral h-full w-full" />;
const goldPaperFallback = <div className="paper-grain-gold h-full w-full" />;
const cobaltPaperFallback = <div className="paper-grain-cobalt h-full w-full" />;
const greenInsertFallback = <div className="paper-grain-insert-fast h-full w-full rounded-r-[18px]" />;

function getProjectLeftFallback(projectIndex: number) {
  const variant = (projectIndex - 1) % 4;
  if (variant === 0) return cobaltPaperFallback;
  if (variant === 1) return coralPaperFallback;
  if (variant === 2) return goldPaperFallback;
  return creamPaperFallback;
}

function getInitialRouteState() {
  const projects = SEED_JOURNAL_DATA.projects;
  const totalPages = PROJECT_START_PAGE + projects.length + 2;
  if (typeof window === 'undefined') {
    return {pageIndex: 0, sheetProject: null as EngineeringProject | null};
  }
  const parsed = parseJournalHash(window.location.hash, projects, totalPages, PROJECT_START_PAGE);
  const sheetProject = parsed.sheetProjectId
    ? (projects.find((p) => p.id === parsed.sheetProjectId) ?? null)
    : null;
  return {pageIndex: parsed.pageIndex, sheetProject};
}

export default function App() {
  const journalData = SEED_JOURNAL_DATA;
  const initialRoute = useMemo(() => getInitialRouteState(), []);

  const [pageIndex, setPageIndex] = useState<number>(initialRoute.pageIndex);
  const [activeExpId, setActiveExpId] = useState<string>(
    () => SEED_JOURNAL_DATA.experience[0]?.id ?? '',
  );
  const [selectedSealId, setSelectedSealId] = useState<string>(
    () => SEED_JOURNAL_DATA.seals[0]?.id ?? '',
  );
  const [externalFlipRequest, setExternalFlipRequest] = useState<{
    direction: 'next' | 'prev';
    nonce: number;
  } | null>(null);
  const [jumpRequest, setJumpRequest] = useState<{
    targetPage: number;
    nonce: number;
    mode?: 'riffle' | 'directCover' | 'flipBook';
  } | null>(null);
  const flipNonceRef = useRef(0);
  const jumpNonceRef = useRef(0);

  const [projectPickerOpen, setProjectPickerOpen] = useState(false);
  const [fullSheetProject, setFullSheetProject] = useState<EngineeringProject | null>(
    initialRoute.sheetProject,
  );
  const [lightboxEverOpened, setLightboxEverOpened] = useState<boolean>(
    Boolean(initialRoute.sheetProject),
  );
  useEffect(() => {
    if (fullSheetProject) setLightboxEverOpened(true);
  }, [fullSheetProject]);
  const [printSummaryOpen, setPrintSummaryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const indexBtnRef = useRef<HTMLButtonElement>(null);
  const lastWheelTurnRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);
  const warmedImagesRef = useRef<Set<string>>(new Set());

  const projectStart = PROJECT_START_PAGE;
  const contactPage = projectStart + journalData.projects.length;
  const backCoverPage = contactPage + 1;
  const totalPages = backCoverPage + 1;

  // Idle-warm fonts, portrait, and spread modules after initial cover paint without blocking FCP
  useEffect(() => {
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const warmInitialChunksAndPortrait = () => {
      if (typeof document !== 'undefined' && document.fonts?.load) {
        void document.fonts.load('700 20px "Kalam"');
        void document.fonts.load('400 16px "Patrick Hand"');
      }
      if (journalData.profile.portraitUrl && !warmedImagesRef.current.has(journalData.profile.portraitUrl)) {
        warmedImagesRef.current.add(journalData.profile.portraitUrl);
        const portrait = new Image();
        portrait.decoding = 'async';
        portrait.referrerPolicy = 'no-referrer';
        portrait.src = journalData.profile.portraitUrl;
      }

      const nav = navigator as Navigator & {connection?: {saveData?: boolean}};
      if (nav.connection?.saveData) return;

      void import('./components/IntroSpread');
      void import('./components/WorkHistorySpread');
      void import('./components/SkillsAndStampsSpread');
    };

    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(warmInitialChunksAndPortrait, {timeout: 1200})
      : window.setTimeout(warmInitialChunksAndPortrait, 350);

    return () => {
      if (idleWin.cancelIdleCallback) {
        idleWin.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
    };
  }, [journalData.profile.portraitUrl]);

  // Warm remaining spread code & nearby project lightbox photos only once user enters the book
  useEffect(() => {
    if (pageIndex === 0) return;

    const nav = navigator as Navigator & {connection?: {saveData?: boolean}};
    const saveData = Boolean(nav.connection?.saveData);
    const isNarrowViewport = typeof window !== 'undefined' && window.innerWidth < 960;

    void import('./components/ProjectSpread');
    void import('./components/ContactSummarySpread');

    if (saveData) return;

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const preloadProjects = () => {
      const urls: string[] = [];
      if (isNarrowViewport) {
        // On mobile/narrow devices, keep decoded WebP bitmap memory tight: only prefetch current & next project image
        const pIdx = Math.max(0, pageIndex - projectStart);
        const curr = journalData.projects[pIdx];
        const next = journalData.projects[pIdx + 1];
        if (curr?.imageUrl) urls.push(curr.imageUrl);
        if (next?.imageUrl) urls.push(next.imageUrl);
      } else {
        for (const p of journalData.projects) {
          if (p.imageUrl) urls.push(p.imageUrl);
        }
      }

      for (const url of urls) {
        if (warmedImagesRef.current.has(url)) continue;
        warmedImagesRef.current.add(url);
        const img = new Image();
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = url;
      }
    };

    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(preloadProjects, {timeout: 1500})
      : window.setTimeout(preloadProjects, 500);

    return () => {
      if (idleWin.cancelIdleCallback) {
        idleWin.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
    };
  }, [journalData.projects, pageIndex, projectStart]);

  // Keep URL hash synchronized with active page & Full Tech Sheet
  useEffect(() => {
    const nextHash = formatJournalHash({
      pageIndex,
      sheetProjectId: fullSheetProject?.id ?? null,
      projects: journalData.projects,
      contactPage,
      backCoverPage,
      projectStart,
    });
    if (window.location.hash !== nextHash) {
      const nextUrl = nextHash
        ? `${window.location.pathname}${window.location.search}${nextHash}`
        : `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [backCoverPage, contactPage, fullSheetProject, journalData.projects, pageIndex, projectStart]);

  // Respond to manual hash edits / external deep-link changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseJournalHash(
        window.location.hash,
        journalData.projects,
        totalPages,
        projectStart,
      );
      setProjectPickerOpen(false);
      setFullSheetProject(
        parsed.sheetProjectId
          ? (journalData.projects.find((p) => p.id === parsed.sheetProjectId) ?? null)
          : null,
      );
      setPageIndex(parsed.pageIndex);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [journalData.projects, projectStart, totalPages]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const copyShareUrl = useCallback(
    async (hashOverride?: string) => {
      const hash =
        hashOverride !== undefined
          ? hashOverride
          : formatJournalHash({
              pageIndex,
              sheetProjectId: fullSheetProject?.id ?? null,
              projects: journalData.projects,
              contactPage,
              backCoverPage,
              projectStart,
            });
      const url = `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Copied link to clipboard');
      } catch {
        try {
          const el = document.createElement('textarea');
          el.value = url;
          el.setAttribute('readonly', '');
          el.style.position = 'fixed';
          el.style.opacity = '0';
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
          showToast('Copied link to clipboard');
        } catch {
          showToast('Unable to copy link');
        }
      }
    },
    [backCoverPage, contactPage, fullSheetProject, journalData.projects, pageIndex, projectStart, showToast],
  );

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev') => {
      if (direction === 'next' && pageIndex >= backCoverPage) return;
      if (direction === 'prev' && pageIndex <= 0) return;
      setProjectPickerOpen(false);
      flipNonceRef.current += 1;
      setExternalFlipRequest({direction, nonce: flipNonceRef.current});
    },
    [backCoverPage, pageIndex],
  );

  const jumpDirect = useCallback(
    (target: number, mode?: 'riffle' | 'directCover' | 'flipBook') => {
      const clamped = Math.max(0, Math.min(backCoverPage, target));
      setProjectPickerOpen(false);
      if (clamped === pageIndex) return;
      jumpNonceRef.current += 1;
      setJumpRequest({targetPage: clamped, nonce: jumpNonceRef.current, mode});
    },
    [backCoverPage, pageIndex],
  );

  const handleScrubToPage = useCallback((target: number) => {
    setProjectPickerOpen(false);
    jumpNonceRef.current += 1;
    setJumpRequest({targetPage: target, nonce: jumpNonceRef.current});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (fullSheetProject || printSummaryOpen) return;
      if (e.key === 'Escape' && projectPickerOpen) {
        e.preventDefault();
        setProjectPickerOpen(false);
        indexBtnRef.current?.focus();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '/') {
        e.preventDefault();
        setProjectPickerOpen(true);
        return;
      }
      if (e.key === 'ArrowRight') triggerFlip('next');
      if (e.key === 'ArrowLeft') triggerFlip('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullSheetProject, printSummaryOpen, projectPickerOpen, triggerFlip]);

  // Mouse wheel & trackpad two-finger gesture turning with inner scroll respect & cooldown
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (fullSheetProject || printSummaryOpen || projectPickerOpen) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest('[role="dialog"]')) return;

      const scroller = target?.closest('.journal-page-scroll') as HTMLElement | null;
      const innerScrollable = scroller ? scroller.scrollHeight > scroller.clientHeight + 2 : false;
      const atTop = scroller ? scroller.scrollTop <= 2 : true;
      const atBottom = scroller
        ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
        : true;

      const dir = computeWheelTurnDirection({
        deltaX: e.deltaX,
        deltaY: e.deltaY,
        innerScrollable,
        atTop,
        atBottom,
      });
      if (!dir) return;

      const now = performance.now();
      if (now - lastWheelTurnRef.current < 420) return;
      if ((dir === 'next' && pageIndex >= backCoverPage) || (dir === 'prev' && pageIndex <= 0)) {
        return;
      }

      e.preventDefault();
      lastWheelTurnRef.current = now;
      triggerFlip(dir);
    };
    window.addEventListener('wheel', onWheel, {passive: false});
    return () => window.removeEventListener('wheel', onWheel);
  }, [backCoverPage, fullSheetProject, pageIndex, printSummaryOpen, projectPickerOpen, triggerFlip]);

  const handleDownloadCard = useCallback(async () => {
    const {downloadJournalCardPng} = await import('./utils/journalCardExporter');
    await downloadJournalCardPng(journalData);
    showToast('Downloaded Journal PNG card');
  }, [journalData, showToast]);

  const handleFlipPrev = useCallback(() => triggerFlip('prev'), [triggerFlip]);
  const handleFlipNext = useCallback(() => triggerFlip('next'), [triggerFlip]);
  const handleRestart = useCallback(() => jumpDirect(0, 'flipBook'), [jumpDirect]);
  const handleCloseToDesk = useCallback(() => {
    if (projectPickerOpen || fullSheetProject || printSummaryOpen) return;
    jumpDirect(0, 'directCover');
  }, [fullSheetProject, jumpDirect, printSummaryOpen, projectPickerOpen]);
  const handleOpenPrintSummary = useCallback(() => setPrintSummaryOpen(true), []);
  const handleToggleIndex = useCallback(() => setProjectPickerOpen((v) => !v), []);
  const handleCloseIndex = useCallback((restoreFocus = false) => {
    setProjectPickerOpen(false);
    if (restoreFocus) indexBtnRef.current?.focus();
  }, []);
  const handleCloseIndexPlain = useCallback(() => setProjectPickerOpen(false), []);
  const handleCopyCurrentUrl = useCallback(() => {
    void copyShareUrl();
  }, [copyShareUrl]);
  const handleOpenPrintFromIndex = useCallback(() => {
    setProjectPickerOpen(false);
    setPrintSummaryOpen(true);
  }, []);

  const jumpToProject = useCallback(
    (project: EngineeringProject) => {
      const idx = journalData.projects.findIndex((p) => p.id === project.id);
      if (idx !== -1) {
        jumpDirect(projectStart + idx);
      }
    },
    [journalData.projects, jumpDirect],
  );

  const handleSelectSheetProject = useCallback(
    (project: EngineeringProject) => {
      setFullSheetProject(project);
      const idx = journalData.projects.findIndex((p) => p.id === project.id);
      if (idx !== -1) {
        setPageIndex(projectStart + idx);
      }
    },
    [journalData.projects],
  );

  const getPageLabel = useCallback(
    (idx: number) => {
      if (idx === 0) return 'Cover';
      if (idx === 1) return 'Intro';
      if (idx === 2) return 'Work History';
      if (idx === 3) return 'Skills & Stamps';
      if (idx === contactPage) return 'Contact';
      if (idx === backCoverPage) return 'Back Cover';
      const p = journalData.projects[idx - projectStart];
      return p ? `#${String(p.index).padStart(2, '0')} · ${p.title}` : `Page ${idx + 1}`;
    },
    [backCoverPage, contactPage, journalData.projects],
  );

  const renderLeft = useCallback(
    (idx: number) => {
      if (idx === 0) return null;
      if (idx === 1) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <IntroLeftPage data={journalData} />
          </Suspense>
        );
      }
      if (idx === 2) {
        return (
          <Suspense fallback={coralPaperFallback}>
            <WorkHistoryLeftPage data={journalData} />
          </Suspense>
        );
      }
      if (idx === 3) {
        return (
          <Suspense fallback={goldPaperFallback}>
            <SkillsLeftPage data={journalData} />
          </Suspense>
        );
      }
      const pIdx = idx - projectStart;
      if (pIdx >= 0 && pIdx < journalData.projects.length) {
        const proj = journalData.projects[pIdx];
        return (
          <Suspense fallback={getProjectLeftFallback(proj.index)}>
            <ProjectLeftPage
              project={proj}
              totalProjects={journalData.projects.length}
              spreadNumber={idx}
            />
          </Suspense>
        );
      }
      if (idx === contactPage) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <ContactLeftPage data={journalData} spreadNumber={contactPage} />
          </Suspense>
        );
      }
      if (idx === backCoverPage) {
        return (
          <BackCoverPage
            profile={journalData.profile}
            onFlipBack={handleFlipPrev}
            onRestart={handleRestart}
          />
        );
      }
      return null;
    },
    [backCoverPage, contactPage, handleFlipPrev, handleRestart, journalData],
  );

  const renderRight = useCallback(
    (idx: number) => {
      if (idx === 0) {
        return <FrontCoverPage profile={journalData.profile} onOpen={handleFlipNext} />;
      }
      if (idx === 1) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <IntroRightPage data={journalData} onNext={handleFlipNext} />
          </Suspense>
        );
      }
      if (idx === 2) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <WorkHistoryRightPage
              data={journalData}
              activeExpId={activeExpId}
              onSelectExpId={setActiveExpId}
              onNext={handleFlipNext}
            />
          </Suspense>
        );
      }
      if (idx === 3) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <SkillsRightPage
              data={journalData}
              selectedSealId={selectedSealId}
              onSelectSealId={setSelectedSealId}
              onNext={handleFlipNext}
            />
          </Suspense>
        );
      }
      const pIdx = idx - projectStart;
      if (pIdx >= 0 && pIdx < journalData.projects.length) {
        const nextProj =
          pIdx + 1 < journalData.projects.length ? journalData.projects[pIdx + 1] : null;
        return (
          <Suspense fallback={creamPaperFallback}>
            <ProjectRightPage
              project={journalData.projects[pIdx]}
              totalProjects={journalData.projects.length}
              nextProject={nextProj}
              onPrev={handleFlipPrev}
              onNext={handleFlipNext}
              onOpenFullSheet={setFullSheetProject}
            />
          </Suspense>
        );
      }
      if (idx === contactPage) {
        return (
          <Suspense fallback={creamPaperFallback}>
            <ContactRightPage
              data={journalData}
              onDownloadCard={handleDownloadCard}
              onOpenPrintSummary={handleOpenPrintSummary}
              onNext={handleFlipNext}
            />
          </Suspense>
        );
      }
      return null;
    },
    [
      activeExpId,
      contactPage,
      handleDownloadCard,
      handleFlipNext,
      handleFlipPrev,
      handleOpenPrintSummary,
      journalData,
      selectedSealId,
    ],
  );

  const workHistoryRightFlap = useMemo(
    () => ({
      pageIndex: 2,
      content: (
        <Suspense fallback={greenInsertFallback}>
          <WorkHistoryCompanyFlap
            data={journalData}
            activeExpId={activeExpId}
            onSelectExpId={setActiveExpId}
          />
        </Suspense>
      ),
    }),
    [activeExpId, journalData],
  );

  const activeProjectIndex = pageIndex - projectStart;
  const activeProject =
    activeProjectIndex >= 0 && activeProjectIndex < journalData.projects.length
      ? journalData.projects[activeProjectIndex]
      : null;

  return (
    <div className="relative min-h-screen w-full select-none">
      {/* Top-Center Minimal Index Button on desktop covers (mobile uses always-available Index button in bottom bar) */}
      {pageIndex === 0 || pageIndex === backCoverPage ? (
        <header className="pointer-events-none fixed inset-x-0 top-4 z-40 hidden justify-center px-4 min-[960px]:flex sm:top-5">
          <button
            ref={indexBtnRef}
            type="button"
            onClick={handleToggleIndex}
            aria-expanded={projectPickerOpen}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#edd09c]/38 bg-[#120a05]/72 px-5 py-1.5 font-cover-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#f7ebd4] backdrop-blur-md shadow-[0_10px_28px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,244,216,0.22),inset_0_-1px_0_rgba(0,0,0,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f4d9a6]/68 hover:bg-[#22140a]/88 hover:text-[#fff8ea] hover:shadow-[0_14px_32px_rgba(0,0,0,0.5),0_0_20px_rgba(240,198,120,0.16)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edd09c]/75"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#edd09c]/85 shadow-[0_0_6px_rgba(240,202,130,0.65)]" />
            <span>Index</span>
          </button>
        </header>
      ) : null}

      {/* Desktop Left & Right Floating Edge Chevrons (kept off mobile copy) */}
      {pageIndex > 0 ? (
        <button
          type="button"
          onClick={handleFlipPrev}
          aria-label="Previous page"
          className="fixed top-1/2 left-5 z-40 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#C6B392]/65 bg-[#F6EFE2]/92 text-[#2E1A0F] backdrop-blur-sm shadow-[0_8px_22px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,253,248,0.8)] transition-all duration-200 hover:-translate-x-0.5 hover:scale-105 hover:border-[#B59B72] hover:bg-[#FFFBF2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C48E] md:flex lg:left-6"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}

      {pageIndex < backCoverPage ? (
        <button
          type="button"
          onClick={handleFlipNext}
          aria-label="Next page"
          className="fixed top-1/2 right-5 z-40 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#C6B392]/65 bg-[#F6EFE2]/92 text-[#2E1A0F] backdrop-blur-sm shadow-[0_8px_22px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,253,248,0.8)] transition-all duration-200 hover:translate-x-0.5 hover:scale-105 hover:border-[#B59B72] hover:bg-[#FFFBF2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C48E] md:flex lg:right-6"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}

      {/* 3D Interactive Journal Stage */}
      <Book3DStage
        pageIndex={pageIndex}
        totalPages={totalPages}
        renderLeft={renderLeft}
        renderRight={renderRight}
        onCommitPage={setPageIndex}
        onRequestCloseToDesk={handleCloseToDesk}
        externalFlipRequest={externalFlipRequest}
        jumpRequest={jumpRequest}
        rightFlap={workHistoryRightFlap}
        projectStartPage={projectStart}
        contactPage={contactPage}
        onJumpToPage={jumpDirect}
      />

      {/* Quick-Jump Section & Searchable Project Index Popover (lazy-loaded on open) */}
      {projectPickerOpen ? (
        <Suspense fallback={null}>
          <JournalIndexDialog
            open={projectPickerOpen}
            pageIndex={pageIndex}
            totalPages={totalPages}
            projectStart={projectStart}
            contactPage={contactPage}
            backCoverPage={backCoverPage}
            projects={journalData.projects}
            activeProject={activeProject}
            getPageLabel={getPageLabel}
            onJumpDirect={jumpDirect}
            onCopyShareUrl={handleCopyCurrentUrl}
            onOpenPrintSummary={handleOpenPrintFromIndex}
            onClose={handleCloseIndex}
          />
        </Suspense>
      ) : null}

      {lightboxEverOpened ? (
        <Suspense fallback={null}>
          <ProjectLightbox
            project={fullSheetProject}
            projects={journalData.projects}
            onSelectProject={handleSelectSheetProject}
            onCopyLink={(proj) => void copyShareUrl(`#sheet=${encodeURIComponent(proj.id)}`)}
            onClose={() => setFullSheetProject(null)}
          />
        </Suspense>
      ) : null}

      {printSummaryOpen ? (
        <Suspense fallback={null}>
          <PrintSummaryModal
            open={printSummaryOpen}
            data={journalData}
            onSelectProject={(proj) => {
              setPrintSummaryOpen(false);
              jumpToProject(proj);
            }}
            onClose={() => setPrintSummaryOpen(false)}
          />
        </Suspense>
      ) : null}

      {/* Isolated Bottom Scrubber Bar & Mobile Drawer */}
      <JournalScrubber
        pageIndex={pageIndex}
        backCoverPage={backCoverPage}
        totalPages={totalPages}
        contactPage={contactPage}
        projectPickerOpen={projectPickerOpen}
        getPageLabel={getPageLabel}
        onFlipPrev={handleFlipPrev}
        onFlipNext={handleFlipNext}
        onJumpDirect={jumpDirect}
        onScrubToPage={handleScrubToPage}
        onToggleIndex={handleToggleIndex}
        onCloseIndex={handleCloseIndexPlain}
      />

      {/* Single shared SVG pencil wobble filter referenced by .pencil-sketch-layer */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute overflow-hidden"
      >
        <defs>
          <filter id="pencil-sketch-filter" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.045"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1E1A16] px-4 py-2 font-mono-tech text-[14px] text-white shadow-xl"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
