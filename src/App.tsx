import {ChevronLeft, ChevronRight, Link2, List, Printer, Search, X} from 'lucide-react';
import {lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Book3DStage} from './components/Book3DStage';
import {BackCoverPage, FrontCoverPage} from './components/BookCoverPages';
import {ContactLeftPage, ContactRightPage} from './components/ContactSummarySpread';
import {IntroLeftPage, IntroRightPage} from './components/IntroSpread';
import {ProjectLeftPage, ProjectRightPage} from './components/ProjectSpread';

const PrintSummaryModal = lazy(() =>
  import('./components/PrintSummaryModal').then((m) => ({default: m.PrintSummaryModal})),
);
const ProjectLightbox = lazy(() =>
  import('./components/ProjectLightbox').then((m) => ({default: m.ProjectLightbox})),
);
import {SkillsLeftPage, SkillsRightPage} from './components/SkillsAndStampsSpread';
import {
  WorkHistoryCompanyFlap,
  WorkHistoryLeftPage,
  WorkHistoryRightPage,
} from './components/WorkHistorySpread';
import {SEED_JOURNAL_DATA} from './data/seedJournal';
import type {EngineeringProject, ProjectDomain} from './types/journal';
import {computeWheelTurnDirection} from './utils/bookPhysics';
import {formatJournalHash, parseJournalHash} from './utils/journalDeepLink';

const PROJECT_START_PAGE = 4;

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
  const [indexSearch, setIndexSearch] = useState('');
  const [indexDomain, setIndexDomain] = useState<ProjectDomain | 'All'>('All');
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
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTargetPage, setScrubTargetPage] = useState<number | null>(null);
  const [hoverTickPage, setHoverTickPage] = useState<number | null>(null);
  const scrubTrackRef = useRef<HTMLDivElement>(null);
  const indexBtnRef = useRef<HTMLButtonElement>(null);
  const indexSearchInputRef = useRef<HTMLInputElement>(null);
  const activeIndexItemRef = useRef<HTMLButtonElement>(null);
  const lastWheelTurnRef = useRef<number>(0);
  const toastTimerRef = useRef<number | null>(null);

  const projectStart = PROJECT_START_PAGE;
  const contactPage = projectStart + journalData.projects.length;
  const backCoverPage = contactPage + 1;
  const totalPages = backCoverPage + 1;

  // Preload portrait eagerly; defer project lightbox photos to idle time so initial paint is fast
  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    if (journalData.profile.portraitUrl) {
      const portrait = new Image();
      portrait.decoding = 'async';
      portrait.referrerPolicy = 'no-referrer';
      portrait.src = journalData.profile.portraitUrl;
      imgs.push(portrait);
    }

    if (typeof document !== 'undefined' && document.fonts?.load) {
      void document.fonts.load('700 20px "Kalam"');
      void document.fonts.load('400 16px "Patrick Hand"');
    }

    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: {timeout: number}) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const preloadProjects = () => {
      const urls = new Set<string>();
      for (const p of journalData.projects) {
        if (p.imageUrl) urls.add(p.imageUrl);
      }
      urls.forEach((url) => {
        const img = new Image();
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = url;
        imgs.push(img);
      });
    };

    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(preloadProjects, {timeout: 2000})
      : window.setTimeout(preloadProjects, 900);

    return () => {
      if (idleWin.cancelIdleCallback) {
        idleWin.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      imgs.length = 0;
    };
  }, [journalData.profile.portraitUrl, journalData.projects]);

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

  // Auto-scroll active project into view & focus search box when opening the Index popover
  useEffect(() => {
    if (!projectPickerOpen) return;
    activeIndexItemRef.current?.scrollIntoView({block: 'nearest'});
    const raf = requestAnimationFrame(() => {
      indexSearchInputRef.current?.focus({preventScroll: true});
    });
    return () => cancelAnimationFrame(raf);
  }, [projectPickerOpen]);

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

  const clientXToPage = useCallback(
    (clientX: number) => {
      const track = scrubTrackRef.current;
      if (!track) return pageIndex;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(ratio * backCoverPage);
    },
    [backCoverPage, pageIndex],
  );

  const requestAnimatedScrub = useCallback(
    (target: number) => {
      setScrubTargetPage(target);
      setProjectPickerOpen(false);
      jumpNonceRef.current += 1;
      setJumpRequest({targetPage: target, nonce: jumpNonceRef.current});
    },
    [],
  );

  const handleScrubPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      setIsScrubbing(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      requestAnimatedScrub(clientXToPage(e.clientX));
    },
    [clientXToPage, requestAnimatedScrub],
  );

  const handleScrubPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const p = clientXToPage(e.clientX);
      setHoverTickPage(p);
      if (!isScrubbing) return;
      e.stopPropagation();
      if (p !== scrubTargetPage) {
        requestAnimatedScrub(p);
      }
    },
    [clientXToPage, isScrubbing, requestAnimatedScrub, scrubTargetPage],
  );

  const handleScrubPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsScrubbing(false);
    setScrubTargetPage(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  }, []);

  const handleScrubPointerLeave = useCallback(() => {
    if (!isScrubbing) {
      setHoverTickPage(null);
    }
  }, [isScrubbing]);

  const renderLeft = useCallback(
    (idx: number) => {
      if (idx === 0) return null;
      if (idx === 1) return <IntroLeftPage data={journalData} />;
      if (idx === 2) return <WorkHistoryLeftPage data={journalData} />;
      if (idx === 3) return <SkillsLeftPage data={journalData} />;
      const pIdx = idx - projectStart;
      if (pIdx >= 0 && pIdx < journalData.projects.length) {
        return (
          <ProjectLeftPage
            project={journalData.projects[pIdx]}
            totalProjects={journalData.projects.length}
            spreadNumber={idx}
          />
        );
      }
      if (idx === contactPage) {
        return <ContactLeftPage data={journalData} spreadNumber={contactPage} />;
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
      if (idx === 1) return <IntroRightPage data={journalData} onNext={handleFlipNext} />;
      if (idx === 2) {
        return (
          <WorkHistoryRightPage
            data={journalData}
            activeExpId={activeExpId}
            onSelectExpId={setActiveExpId}
            onNext={handleFlipNext}
          />
        );
      }
      if (idx === 3) {
        return (
          <SkillsRightPage
            data={journalData}
            selectedSealId={selectedSealId}
            onSelectSealId={setSelectedSealId}
            onNext={handleFlipNext}
          />
        );
      }
      const pIdx = idx - projectStart;
      if (pIdx >= 0 && pIdx < journalData.projects.length) {
        const nextProj =
          pIdx + 1 < journalData.projects.length ? journalData.projects[pIdx + 1] : null;
        return (
          <ProjectRightPage
            project={journalData.projects[pIdx]}
            totalProjects={journalData.projects.length}
            nextProject={nextProj}
            onPrev={handleFlipPrev}
            onNext={handleFlipNext}
            onOpenFullSheet={setFullSheetProject}
          />
        );
      }
      if (idx === contactPage) {
        return (
          <ContactRightPage
            data={journalData}
            onDownloadCard={handleDownloadCard}
            onOpenPrintSummary={() => setPrintSummaryOpen(true)}
            onNext={handleFlipNext}
          />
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
      journalData,
      jumpToProject,
      selectedSealId,
    ],
  );

  const workHistoryRightFlap = useMemo(
    () => ({
      pageIndex: 2,
      content: (
        <WorkHistoryCompanyFlap
          data={journalData}
          activeExpId={activeExpId}
          onSelectExpId={setActiveExpId}
        />
      ),
    }),
    [activeExpId, journalData],
  );

  const activeProjectIndex = pageIndex - projectStart;
  const activeProject =
    activeProjectIndex >= 0 && activeProjectIndex < journalData.projects.length
      ? journalData.projects[activeProjectIndex]
      : null;

  const availableDomains = useMemo(() => {
    const set = new Set<ProjectDomain>();
    for (const p of journalData.projects) set.add(p.domain);
    return Array.from(set);
  }, [journalData.projects]);

  const filteredIndexProjects = useMemo(() => {
    const q = indexSearch.trim().toLowerCase();
    return journalData.projects
      .filter((p) => {
        if (indexDomain !== 'All' && p.domain !== indexDomain) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.primaryMcu.toLowerCase().includes(q) ||
          p.domain.toLowerCase().includes(q) ||
          `#${String(p.index).padStart(2, '0')}`.includes(q) ||
          p.technologies.some((t) => t.toLowerCase().includes(q)) ||
          p.firmware.some((f) => f.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.index - b.index);
  }, [indexDomain, indexSearch, journalData.projects]);

  return (
    <div className="relative min-h-screen w-full select-none">
      {/* Top-Center Minimal Index Button on desktop covers (mobile uses always-available Index button in bottom bar) */}
      {pageIndex === 0 || pageIndex === backCoverPage ? (
        <header className="pointer-events-none fixed inset-x-0 top-4 z-40 hidden justify-center px-4 min-[960px]:flex sm:top-5">
          <button
            ref={indexBtnRef}
            type="button"
            onClick={() => setProjectPickerOpen((v) => !v)}
            aria-expanded={projectPickerOpen}
            className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#edd09c]/38 bg-[#120a05]/72 px-5 py-1.5 font-cover-mono text-[12px] font-medium uppercase tracking-[0.18em] text-[#f7ebd4] backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,244,216,0.22),inset_0_-1px_0_rgba(0,0,0,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f4d9a6]/68 hover:bg-[#22140a]/88 hover:text-[#fff8ea] hover:shadow-[0_14px_32px_rgba(0,0,0,0.5),0_0_20px_rgba(240,198,120,0.16)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edd09c]/75"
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
        onJumpToPage={(target) => jumpDirect(target)}
      />

      {/* Click-Outside Dismissal Backdrop for Index Popover */}
      {projectPickerOpen ? (
        <div
          aria-hidden="true"
          data-testid="index-backdrop"
          onClick={() => setProjectPickerOpen(false)}
          className="fixed inset-0 z-[45] bg-black/25"
        />
      ) : null}

      {/* Quick-Jump Section & Searchable Project Index Popover */}
      {projectPickerOpen ? (
        <div
          role="dialog"
          aria-label="Jump to journal page"
          className="paper-grain-cream fixed inset-x-0 top-[4.5rem] z-50 mx-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-[#BFAF93] p-4 text-[#1D1E1C] shadow-[0_24px_60px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,253,248,0.85)]"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[#DED4C4] pb-2">
            <span className="font-mono-tech text-[13.5px] font-semibold tracking-wider text-[#472B1A]">
              JUMP TO PAGE (1–{totalPages})
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setProjectPickerOpen(false);
                  setPrintSummaryOpen(true);
                }}
                aria-label="Open print summary dossier"
                className="inline-flex items-center gap-1 font-mono-tech text-[13px] text-[#5E4A36] hover:text-[#1E1A16]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Print Summary</span>
              </button>
              <button
                type="button"
                onClick={() => void copyShareUrl()}
                aria-label="Copy link to current page"
                className="inline-flex items-center gap-1 font-mono-tech text-[13px] text-[#5E4A36] hover:text-[#1E1A16]"
              >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Copy link
              </button>
              <button
                type="button"
                onClick={() => {
                  setProjectPickerOpen(false);
                  indexBtnRef.current?.focus();
                }}
                aria-label="Close journal index"
                className="inline-flex items-center gap-1 font-mono-tech text-[13.5px] text-[#7A6B5C] hover:text-[#1E1A16]"
              >
                Close <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mb-2.5 flex flex-wrap gap-1.5">
            {[
              {label: 'Cover', target: 0},
              {label: 'Intro', target: 1},
              {label: 'Work History', target: 2},
              {label: 'Skills & Stamps', target: 3},
              {label: 'Contact', target: contactPage},
              {label: 'Back Cover', target: backCoverPage},
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => jumpDirect(item.target)}
                className={`rounded-full px-3 py-1 font-mono-tech text-[13.5px] transition-colors ${
                  pageIndex === item.target
                    ? 'bg-[#472B1A] font-semibold text-[#FBF4E8]'
                    : 'bg-[#F4EEE7] text-[#3A2B20] hover:bg-[#E8DDD1]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mb-2.5 space-y-2 border-t border-[#EDE6DC] pt-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7A6B5C]"
                aria-hidden="true"
              />
              <input
                ref={indexSearchInputRef}
                type="text"
                role="searchbox"
                value={indexSearch}
                onChange={(e) => setIndexSearch(e.target.value)}
                placeholder="Search projects by title, MCU, stack, or #…"
                aria-label="Search projects"
                className="w-full rounded-lg border border-[#DFD6CB] bg-[#FAF7F2] py-1.5 pr-8 pl-8 font-mono-tech text-[13.5px] text-[#1E1A16] placeholder:text-[#8F8173] focus:border-[#472B1A] focus:outline-none"
              />
              {indexSearch ? (
                <button
                  type="button"
                  onClick={() => setIndexSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#7A6B5C] hover:text-[#1E1A16]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setIndexDomain('All')}
                className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[12.5px] transition-colors ${
                  indexDomain === 'All'
                    ? 'bg-[#472B1A] text-[#FBF4E8]'
                    : 'bg-[#F4EEE7] text-[#4A3B2E] hover:bg-[#E8DDD1]'
                }`}
              >
                All ({journalData.projects.length})
              </button>
              {availableDomains.map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setIndexDomain(dom)}
                  className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[12.5px] transition-colors ${
                    indexDomain === dom
                      ? 'bg-[#472B1A] text-[#FBF4E8]'
                      : 'bg-[#F4EEE7] text-[#4A3B2E] hover:bg-[#E8DDD1]'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>
          </div>

          <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-2">
            {filteredIndexProjects.length > 0 ? (
              filteredIndexProjects.map((p) => {
                const arrIdx = journalData.projects.findIndex((item) => item.id === p.id);
                const target = projectStart + (arrIdx === -1 ? 0 : arrIdx);
                const isCurr = pageIndex === target;
                return (
                  <button
                    key={p.id}
                    ref={isCurr ? activeIndexItemRef : undefined}
                    type="button"
                    onClick={() => jumpDirect(target)}
                    className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[14px] transition-colors ${
                      isCurr
                        ? 'bg-[#472B1A] font-semibold text-[#FBF4E8]'
                        : 'bg-[#F8F4EF] text-[#1E1A16] hover:bg-[#ECE3D8]'
                    }`}
                  >
                    <span className="min-w-0 truncate">
                      #{String(p.index).padStart(2, '0')} · {p.title}
                    </span>
                    <span className="max-w-[40%] shrink-0 truncate font-mono-tech text-[12px] opacity-75">
                      {p.primaryMcu}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center gap-2 py-6 text-center">
                <p className="font-mono-tech text-[14px] text-[#6B5A49]">
                  No matching projects found.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIndexSearch('');
                    setIndexDomain('All');
                  }}
                  className="rounded-full bg-[#472B1A] px-3 py-1 font-mono-tech text-[12.5px] text-[#FBF4E8] hover:bg-[#5E3A24]"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#EDE6DC] pt-2 font-mono-tech text-[12.5px] text-[#6B5A49]">
            <span className="hidden sm:inline">
              / Search · ← → Turn pages · Esc Close
            </span>
            <span className="ml-auto">
              {activeProject
                ? `Viewing Project #${String(activeProject.index).padStart(2, '0')} of ${journalData.projects.length}`
                : getPageLabel(pageIndex)}
            </span>
          </div>
        </div>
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

      {/* Draggable Bottom Page Scroll / Scrubber Line with Mobile Prev/Next Buttons */}
      <nav
        aria-label="Journal page scroll bar"
        className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 sm:bottom-4 sm:px-6"
      >
        {(() => {
          const displayPage = isScrubbing && scrubTargetPage !== null ? scrubTargetPage : pageIndex;
          const displayRatio = (displayPage / Math.max(1, backCoverPage)) * 100;
          const tooltipPage = isScrubbing
            ? displayPage
            : hoverTickPage !== null
              ? hoverTickPage
              : null;
          const tooltipRatio =
            tooltipPage !== null ? (tooltipPage / Math.max(1, backCoverPage)) * 100 : 0;

          return (
            <div className="pointer-events-auto relative flex w-full max-w-[548px] items-center gap-2 rounded-full border border-[#ebd09c]/32 bg-[#120a05]/76 px-2.5 py-1.5 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,244,218,0.18),inset_0_-1px_0_rgba(0,0,0,0.4)] opacity-95 transition-all duration-200 hover:border-[#f2d6a0]/56 hover:bg-[#1a0f08]/88 hover:opacity-100 focus-within:border-[#f2d6a0]/56 focus-within:bg-[#1a0f08]/88 focus-within:opacity-100 md:gap-3.5 md:bg-[#120a05]/64 md:px-4.5 md:py-2 md:opacity-82">
              <button
                type="button"
                onClick={handleFlipPrev}
                disabled={pageIndex <= 0}
                aria-label="Previous page"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 text-[#f0dec0] transition-colors hover:bg-[#362010] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 lg:hidden"
              >
                <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setProjectPickerOpen((v) => !v)}
                aria-expanded={projectPickerOpen}
                aria-label="Open journal index"
                className="flex h-10 shrink-0 items-center gap-1 rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 px-2.5 font-mono-tech text-[12px] font-medium tracking-[0.06em] text-[#f4e4c7] transition-colors hover:bg-[#362010] active:scale-95 min-[960px]:hidden"
              >
                <List className="h-3.5 w-3.5 text-[#e3c48e]" aria-hidden="true" />
                <span>Index</span>
              </button>

              <span className="hidden w-4 shrink-0 font-mono-tech text-[12px] font-medium text-[#e8d5b5]/78 md:inline">
                1
              </span>

              <div
                ref={scrubTrackRef}
                role="slider"
                tabIndex={0}
                aria-label="Scroll through journal pages"
                aria-valuemin={1}
                aria-valuemax={totalPages}
                aria-valuenow={displayPage + 1}
                aria-valuetext={getPageLabel(displayPage)}
                data-testid="page-scroll-slider"
                onPointerDown={handleScrubPointerDown}
                onPointerMove={handleScrubPointerMove}
                onPointerUp={handleScrubPointerUp}
                onPointerCancel={handleScrubPointerUp}
                onPointerLeave={handleScrubPointerLeave}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerFlip('next');
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    e.stopPropagation();
                    triggerFlip('prev');
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    e.stopPropagation();
                    jumpDirect(0);
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    e.stopPropagation();
                    jumpDirect(backCoverPage);
                  }
                }}
                className="relative flex h-10 flex-1 cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3c48e]/60 md:h-6"
              >
                {/* Live hover / drag tooltip dynamically anchored inside the bar bounds */}
                {tooltipPage !== null ? (
                  <div
                    style={{
                      left: `${tooltipRatio.toFixed(2)}%`,
                      transform: `translateX(-${tooltipRatio.toFixed(1)}%)`,
                    }}
                    className="pointer-events-none absolute -top-9 max-w-[260px] truncate whitespace-nowrap rounded-full border border-[#d9b882]/25 bg-[#23150b]/92 px-3 py-1 font-mono-tech text-[12px] font-medium text-[#f6e8cf] shadow-md backdrop-blur-sm"
                  >
                    {tooltipPage + 1} · {getPageLabel(tooltipPage)}
                  </div>
                ) : null}

                {/* Base track line */}
                <div className="h-[2px] w-full rounded-full bg-[#e6c999]/20" />

                {/* Individual page tick marks (taller major marks for section starts) */}
                <div
                  aria-hidden="true"
                  data-testid="page-scroll-marks"
                  className="pointer-events-none absolute inset-0"
                >
                  {Array.from({length: totalPages}, (_, idx) => {
                    const pct = (idx / Math.max(1, backCoverPage)) * 100;
                    const isMajor =
                      idx === 0 ||
                      idx === 1 ||
                      idx === 2 ||
                      idx === 3 ||
                      idx === contactPage ||
                      idx === backCoverPage;
                    const isPassed = idx <= displayPage;
                    return (
                      <span
                        key={idx}
                        style={{left: `${pct.toFixed(3)}%`}}
                        className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${
                          isMajor
                            ? `h-3 w-[1.5px] ${isPassed ? 'bg-[#ebd0a0]/85' : 'bg-[#e6c999]/40'}`
                            : `hidden h-1.5 w-px sm:block ${isPassed ? 'bg-[#ebd0a0]/45' : 'bg-[#e6c999]/18'}`
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Warm brass progress fill */}
                <div
                  style={{width: `${displayRatio.toFixed(2)}%`}}
                  className="pointer-events-none absolute left-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#b8843f] via-[#e4bc78] to-[#fff0cc] shadow-[0_0_10px_rgba(240,204,136,0.48)]"
                />

                {/* Draggable thumb handle */}
                <div
                  style={{left: `${displayRatio.toFixed(2)}%`}}
                  className={`pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-[#fff7e8]/90 bg-gradient-to-b from-[#fff2d4] to-[#c9954b] ring-2 ring-[#120a05]/85 shadow-[0_2px_10px_rgba(0,0,0,0.6),0_0_10px_rgba(245,208,136,0.4)] transition-transform ${
                    isScrubbing ? 'scale-125 cursor-grabbing' : 'cursor-grab hover:scale-115'
                  }`}
                />
              </div>

              <span className="w-11 shrink-0 text-right font-cover-mono text-[11px] font-medium tracking-[0.06em] text-[#f0dec0]/88 tabular-nums">
                {pageIndex + 1}/{totalPages}
              </span>

              <button
                type="button"
                onClick={handleFlipNext}
                disabled={pageIndex >= backCoverPage}
                aria-label="Next page"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 text-[#f0dec0] transition-colors hover:bg-[#362010] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 lg:hidden"
              >
                <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </div>
          );
        })()}
      </nav>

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
