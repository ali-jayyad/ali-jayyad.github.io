import {ArrowLeft, ChevronLeft, ChevronRight, Download, Grid2x2, Search, X} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Book3DStage} from './components/Book3DStage';
import {BackCoverPage, FrontCoverPage} from './components/BookCoverPages';
import {ContactLeftPage, ContactRightPage} from './components/ContactSummarySpread';
import {IntroLeftPage, IntroRightPage} from './components/IntroSpread';
import {ProjectLightbox} from './components/ProjectLightbox';
import {ProjectLeftPage, ProjectRightPage} from './components/ProjectSpread';
import {SkillsLeftPage, SkillsRightPage} from './components/SkillsAndStampsSpread';
import {WorkHistoryLeftPage, WorkHistoryRightPage} from './components/WorkHistorySpread';
import {SEED_JOURNAL_DATA} from './data/seedJournal';
import type {EngineeringProject, ProjectDomain} from './types/journal';
import {computeWheelTurnDirection} from './utils/bookPhysics';
import {downloadJournalCardPng} from './utils/journalCardExporter';

export default function App() {
  const journalData = SEED_JOURNAL_DATA;
  const [pageIndex, setPageIndex] = useState<number>(0);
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
  const [fullSheetProject, setFullSheetProject] = useState<EngineeringProject | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTargetPage, setScrubTargetPage] = useState<number | null>(null);
  const [hoverTickPage, setHoverTickPage] = useState<number | null>(null);
  const scrubTrackRef = useRef<HTMLDivElement>(null);
  const indexBtnRef = useRef<HTMLButtonElement>(null);
  const activeIndexItemRef = useRef<HTMLButtonElement>(null);
  const lastWheelTurnRef = useRef<number>(0);

  const projectStart = 4;
  const contactPage = projectStart + journalData.projects.length;
  const backCoverPage = contactPage + 1;
  const totalPages = backCoverPage + 1;

  // Preload & async-decode portrait and project photography so pages never flash blank mid-flip
  useEffect(() => {
    const urls = new Set<string>();
    if (journalData.profile.portraitUrl) urls.add(journalData.profile.portraitUrl);
    for (const p of journalData.projects) {
      if (p.imageUrl) urls.add(p.imageUrl);
    }
    const imgs: HTMLImageElement[] = [];
    urls.forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = url;
      imgs.push(img);
    });
    return () => {
      imgs.length = 0;
    };
  }, [journalData.profile.portraitUrl, journalData.projects]);

  // Auto-scroll active project into view when opening the Index popover
  useEffect(() => {
    if (projectPickerOpen && activeIndexItemRef.current) {
      activeIndexItemRef.current.scrollIntoView({block: 'nearest'});
    }
  }, [projectPickerOpen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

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
      if (fullSheetProject) return;
      if (e.key === 'Escape' && projectPickerOpen) {
        e.preventDefault();
        setProjectPickerOpen(false);
        indexBtnRef.current?.focus();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') triggerFlip('next');
      if (e.key === 'ArrowLeft') triggerFlip('prev');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullSheetProject, projectPickerOpen, triggerFlip]);

  // Mouse wheel & trackpad two-finger gesture turning with inner scroll respect & cooldown
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (fullSheetProject || projectPickerOpen) return;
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
  }, [backCoverPage, fullSheetProject, pageIndex, projectPickerOpen, triggerFlip]);

  const handleDownloadCard = useCallback(async () => {
    await downloadJournalCardPng(journalData);
    showToast('Downloaded Journal PNG card');
  }, [journalData, showToast]);

  const handleFlipPrev = useCallback(() => triggerFlip('prev'), [triggerFlip]);
  const handleFlipNext = useCallback(() => triggerFlip('next'), [triggerFlip]);
  const handleRestart = useCallback(() => jumpDirect(0, 'flipBook'), [jumpDirect]);
  const handleCloseToDesk = useCallback(() => {
    if (projectPickerOpen || fullSheetProject) return;
    jumpDirect(0, 'directCover');
  }, [fullSheetProject, jumpDirect, projectPickerOpen]);

  const jumpToProject = useCallback(
    (project: EngineeringProject) => {
      const idx = journalData.projects.findIndex((p) => p.id === project.id);
      if (idx !== -1) {
        jumpDirect(projectStart + idx);
      }
    },
    [journalData.projects, jumpDirect],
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
            onJumpToProject={jumpToProject}
            onNext={handleFlipNext}
          />
        );
      }
      const pIdx = idx - projectStart;
      if (pIdx >= 0 && pIdx < journalData.projects.length) {
        return (
          <ProjectRightPage
            project={journalData.projects[pIdx]}
            totalProjects={journalData.projects.length}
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
    return journalData.projects.filter((p) => {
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
    });
  }, [indexDomain, indexSearch, journalData.projects]);

  return (
    <div className="relative min-h-screen w-full select-none">
      {/* Top-Left Circular Back-to-Cover Button (Builder Passport layout) */}
      <button
        type="button"
        onClick={() => (pageIndex === 0 ? setProjectPickerOpen((v) => !v) : jumpDirect(0))}
        aria-label={pageIndex === 0 ? 'Open journal index' : 'Back to cover'}
        title={pageIndex === 0 ? 'Browse all pages' : 'Back to cover'}
        className="fixed top-5 left-5 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1E2433] shadow-[0_4px_14px_rgba(0,0,0,0.2)] transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {pageIndex === 0 ? (
          <Grid2x2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Top-Center Floating White Pill */}
      <header className="pointer-events-none fixed inset-x-0 top-5 z-40 flex justify-center pl-16 pr-3 sm:px-16">
        <div className="pointer-events-auto flex max-w-full items-center gap-1.5 rounded-full bg-white/95 py-1.5 pr-2 pl-3.5 text-[#1E1A16] shadow-[0_6px_22px_rgba(0,0,0,0.2)] sm:gap-2 sm:pl-4">
          <span className="hidden truncate font-serif-book text-[13px] font-medium tracking-tight text-[#1E1A16] sm:inline">
            Muhammad Ali Jayyad Journal
          </span>
          <span className="truncate font-serif-book text-[12px] font-medium tracking-tight text-[#1E1A16] sm:hidden">
            MAJ Journal
          </span>
          <span className="hidden sm:inline font-mono-tech text-[10.5px] text-[#7A6B5C]">
            {pageIndex + 1}/{totalPages}
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-[#DFD6CB]" />
          <button
            ref={indexBtnRef}
            type="button"
            onClick={() => setProjectPickerOpen((v) => !v)}
            aria-expanded={projectPickerOpen}
            className="rounded-full px-2.5 py-1 font-mono-tech text-[11px] font-medium text-[#4A2E1E] transition-colors hover:bg-[#F3ECE4] whitespace-nowrap shrink-0"
          >
            Index
          </button>
          <button
            type="button"
            onClick={handleDownloadCard}
            aria-label="Save journal card PNG"
            title="Save PNG card"
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#472B1A] px-3 py-1 font-mono-tech text-[11px] font-medium text-[#FBF4E8] transition-colors hover:bg-[#5E3A24] whitespace-nowrap shrink-0"
          >
            <Download className="h-3 w-3" aria-hidden="true" />
            Save
          </button>
        </div>
      </header>

      {/* Left & Right Floating Edge Chevrons (compact translucent pills on mobile) */}
      {pageIndex > 0 ? (
        <button
          type="button"
          onClick={handleFlipPrev}
          aria-label="Previous page"
          className="fixed top-1/2 left-2 z-40 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/82 text-[#1E2433] shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-6 sm:h-10 sm:w-10 sm:bg-white/95"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>
      ) : null}

      {pageIndex < backCoverPage ? (
        <button
          type="button"
          onClick={handleFlipNext}
          aria-label="Next page"
          className="fixed top-1/2 right-2 z-40 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/82 text-[#1E2433] shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-transform duration-150 hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6 sm:h-10 sm:w-10 sm:bg-white/95"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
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
      />

      {/* Quick-Jump Section & Searchable Project Index Popover */}
      {projectPickerOpen ? (
        <div
          role="dialog"
          aria-label="Jump to journal page"
          className="fixed inset-x-0 top-[4.5rem] z-50 mx-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-[#DFD6CB] bg-white/98 p-4 text-[#1E1A16] shadow-[0_18px_48px_rgba(0,0,0,0.28)]"
        >
          <div className="mb-3 flex items-center justify-between border-b border-[#EDE6DC] pb-2">
            <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#472B1A]">
              JUMP TO PAGE (1–{totalPages})
            </span>
            <button
              type="button"
              onClick={() => {
                setProjectPickerOpen(false);
                indexBtnRef.current?.focus();
              }}
              aria-label="Close journal index"
              className="inline-flex items-center gap-1 font-mono-tech text-xs text-[#7A6B5C] hover:text-[#1E1A16]"
            >
              Close <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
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
                className={`rounded-full px-3 py-1 font-mono-tech text-[11px] transition-colors ${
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
                type="text"
                role="searchbox"
                value={indexSearch}
                onChange={(e) => setIndexSearch(e.target.value)}
                placeholder="Search projects by title, MCU, stack, or #…"
                aria-label="Search projects"
                className="w-full rounded-lg border border-[#DFD6CB] bg-[#FAF7F2] py-1.5 pr-8 pl-8 font-mono-tech text-[11px] text-[#1E1A16] placeholder:text-[#8F8173] focus:border-[#472B1A] focus:outline-none"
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
                className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] transition-colors ${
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
                  className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] transition-colors ${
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
                const target = projectStart + (p.index - 1);
                const isCurr = pageIndex === target;
                return (
                  <button
                    key={p.id}
                    ref={isCurr ? activeIndexItemRef : undefined}
                    type="button"
                    onClick={() => jumpDirect(target)}
                    className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      isCurr
                        ? 'bg-[#472B1A] font-semibold text-[#FBF4E8]'
                        : 'bg-[#F8F4EF] text-[#1E1A16] hover:bg-[#ECE3D8]'
                    }`}
                  >
                    <span className="truncate">
                      #{String(p.index).padStart(2, '0')} · {p.title}
                    </span>
                    <span className="font-mono-tech text-[10px] opacity-75 shrink-0">
                      {p.primaryMcu}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center gap-2 py-6 text-center">
                <p className="font-mono-tech text-xs text-[#6B5A49]">
                  No matching projects found.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIndexSearch('');
                    setIndexDomain('All');
                  }}
                  className="rounded-full bg-[#472B1A] px-3 py-1 font-mono-tech text-[10px] text-[#FBF4E8] hover:bg-[#5E3A24]"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {activeProject ? (
            <div className="mt-2.5 text-right font-mono-tech text-[10px] text-[#64708A]">
              Viewing Project #{String(activeProject.index).padStart(2, '0')} of{' '}
              {journalData.projects.length}
            </div>
          ) : null}
        </div>
      ) : null}

      <ProjectLightbox project={fullSheetProject} onClose={() => setFullSheetProject(null)} />

      {/* Draggable Bottom Page Scroll / Scrubber Line with Page Marks */}
      <nav
        aria-label="Journal page scroll bar"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-6"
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
            <div className="pointer-events-auto relative flex w-full max-w-[540px] items-center gap-3 rounded-full bg-white/95 px-4 py-2.5 shadow-[0_6px_22px_rgba(22,44,70,0.22)]">
              <span className="w-3 shrink-0 font-mono-tech text-[10px] font-medium text-[#6B5A49]">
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
                className="relative flex h-6 flex-1 cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#472B1A]"
              >
                {/* Live hover / drag tooltip dynamically anchored inside the bar bounds */}
                {tooltipPage !== null ? (
                  <div
                    style={{
                      left: `${tooltipRatio.toFixed(2)}%`,
                      transform: `translateX(-${tooltipRatio.toFixed(1)}%)`,
                    }}
                    className="pointer-events-none absolute -top-9 max-w-[260px] truncate whitespace-nowrap rounded-full bg-[#472B1A] px-3 py-1 font-mono-tech text-[10px] font-medium text-[#FBF4E8] shadow-md"
                  >
                    {tooltipPage + 1} · {getPageLabel(tooltipPage)}
                  </div>
                ) : null}

                {/* Base track line */}
                <div className="h-[3px] w-full rounded-full bg-[#DCE6F2]" />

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
                            ? `h-3.5 w-[2px] ${isPassed ? 'bg-[#472B1A]/85' : 'bg-[#7A94B0]/85'}`
                            : `h-2 w-px ${isPassed ? 'bg-[#472B1A]/45' : 'bg-[#A6BCD4]/75'}`
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Espresso-brown progress fill */}
                <div
                  style={{width: `${displayRatio.toFixed(2)}%`}}
                  className="pointer-events-none absolute left-0 h-[3px] rounded-full bg-[#472B1A]"
                />

                {/* Draggable thumb handle */}
                <div
                  style={{left: `${displayRatio.toFixed(2)}%`}}
                  className={`pointer-events-none absolute h-4 w-4 -translate-x-1/2 rounded-full bg-[#472B1A] ring-2 ring-white shadow-md transition-transform ${
                    isScrubbing ? 'scale-125 cursor-grabbing' : 'cursor-grab hover:scale-110'
                  }`}
                />
              </div>

              <span className="w-10 shrink-0 text-right font-mono-tech text-[10px] font-medium text-[#472B1A] tabular-nums">
                {pageIndex + 1}/{totalPages}
              </span>
            </div>
          );
        })()}
      </nav>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1E1A16] px-4 py-2 font-mono-tech text-xs text-white shadow-xl"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
