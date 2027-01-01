import {Check, ChevronLeft, ChevronRight, Cpu, Layers, Link2, Wrench, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {EngineeringProject} from '../types/journal';
import {getProjectNavState} from '../utils/projectNavigation';
import {DomainSchematicSvg} from './DomainSchematicSvg';

interface ProjectLightboxProps {
  project: EngineeringProject | null;
  projects: EngineeringProject[];
  onSelectProject: (project: EngineeringProject) => void;
  onCopyLink?: (project: EngineeringProject) => void;
  onClose: () => void;
}

function getSheetVariantTheme(index: number) {
  const variant = (index - 1) % 4;
  if (variant === 0) {
    return {
      strip: 'bg-[#3C53E6] text-white',
      accentText: 'text-[#3C53E6]',
      diagramBg: 'paper-grain-cobalt text-white',
      diagramStroke: '#E9C44B',
      darkSurface: true,
      bullet: 'bg-[#3C53E6]',
    };
  }
  if (variant === 1) {
    return {
      strip: 'bg-[#EA6868] text-[#1D1E1C]',
      accentText: 'text-[#C23E3E]',
      diagramBg: 'paper-grain-coral text-[#1D1E1C]',
      diagramStroke: '#1D1E1C',
      darkSurface: false,
      bullet: 'bg-[#D95353]',
    };
  }
  if (variant === 2) {
    return {
      strip: 'bg-[#E9C44B] text-[#1D1E1C]',
      accentText: 'text-[#8F6B10]',
      diagramBg: 'paper-grain-gold text-[#1D1E1C]',
      diagramStroke: '#1D1E1C',
      darkSurface: false,
      bullet: 'bg-[#B98D26]',
    };
  }
  return {
    strip: 'bg-[#1D1E1C] text-[#F2EFE8]',
    accentText: 'text-[#3C53E6]',
    diagramBg: 'bg-[#E8E2D4] text-[#1D1E1C]',
    diagramStroke: '#3C53E6',
    darkSurface: false,
    bullet: 'bg-[#3C53E6]',
  };
}

export function ProjectLightbox({
  project,
  projects,
  onSelectProject,
  onCopyLink,
  onClose,
}: ProjectLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const [imgErrId, setImgErrId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [renderedProject, setRenderedProject] = useState<EngineeringProject | null>(project);
  const [isClosing, setIsClosing] = useState(false);
  const [swapDir, setSwapDir] = useState<'none' | 'next' | 'prev'>('none');
  const closeTimerRef = useRef<number | null>(null);
  const prevIndexRef = useRef<number | null>(project ? project.index : null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (project) {
      if (prevIndexRef.current !== null && prevIndexRef.current !== project.index) {
        setSwapDir(project.index > prevIndexRef.current ? 'next' : 'prev');
      } else {
        setSwapDir('none');
      }
      prevIndexRef.current = project.index;
      setRenderedProject(project);
      setIsClosing(false);
      return;
    }

    if (renderedProject) {
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        prevIndexRef.current = null;
        setRenderedProject(null);
        setIsClosing(false);
        return;
      }
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        prevIndexRef.current = null;
        setRenderedProject(null);
        setIsClosing(false);
      }, 185);
    }
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [project]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeProj = project ?? renderedProject;
  const nav = getProjectNavState(projects, activeProj?.id ?? null);

  useEffect(() => {
    if (!project) return;
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    return () => {
      prevActive?.focus?.();
    };
    // Only capture/restore focus when modal opens or closes, not on prev/next navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(project)]);

  useEffect(() => {
    if (!activeProj) return;
    bodyScrollRef.current?.scrollTo({top: 0, behavior: 'auto'});
  }, [activeProj?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && nav.nextProject) {
        e.preventDefault();
        onSelectProject(nav.nextProject);
      } else if (e.key === 'ArrowLeft' && nav.prevProject) {
        e.preventDefault();
        onSelectProject(nav.prevProject);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nav.nextProject, nav.prevProject, onClose, onSelectProject, project]);

  if (!activeProj) return null;

  const theme = getSheetVariantTheme(activeProj.index);
  const showImage = Boolean(activeProj.imageUrl) && imgErrId !== activeProj.id;
  const swapClass =
    swapDir === 'next' ? 'lightbox-swap-next' : swapDir === 'prev' ? 'lightbox-swap-prev' : '';

  const handleCopy = () => {
    if (!onCopyLink) return;
    onCopyLink(activeProj);
    setCopiedId(activeProj.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === activeProj.id ? null : curr));
    }, 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeProj.title} technical sheet`}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#160D06]/82 p-3 sm:p-6 ${
        isClosing ? 'lightbox-backdrop-out pointer-events-none' : 'lightbox-backdrop-in'
      }`}
      onClick={onClose}
    >
      <div
        className={`paper-grain-cream relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#C9C0AD] text-[#1D1E1C] shadow-[0_26px_70px_rgba(0,0,0,0.52)] ${
          isClosing ? 'lightbox-sheet-out' : 'lightbox-sheet-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Archive Binding Rule */}
        <div className={`h-1.5 w-full shrink-0 ${theme.strip}`} aria-hidden="true" />

        {/* Sticky Archival Header */}
        <div className="shrink-0 border-b border-[#D6D0C2] bg-[#F1EDE4] px-5 py-4 sm:px-8">
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <div key={activeProj.id} className={`min-w-0 ${swapClass}`}>
              <p className="font-mono-tech text-[13.5px] tracking-wide text-[#5C5950]">
                <span>Entry #{String(activeProj.index).padStart(2, '0')}</span>
                <span className="mx-2 text-[#B8B1A0]" aria-hidden="true">·</span>
                <span className={`font-semibold ${theme.accentText}`}>{activeProj.domain}</span>
                {activeProj.period ? (
                  <>
                    <span className="mx-2 text-[#B8B1A0]" aria-hidden="true">·</span>
                    <span>{activeProj.period}</span>
                  </>
                ) : null}
              </p>
              <h2 className="mt-1 font-display-condensed text-[1.8rem] font-extrabold leading-[1.02] tracking-tight text-[#1D1E1C] text-balance sm:text-[2.15rem]">
                {activeProj.title}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {onCopyLink ? (
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={`Copy shareable link to ${activeProj.title}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#CEC6B6] bg-white/70 px-3 font-mono-tech text-[13.5px] font-medium text-[#2E2C27] transition-colors hover:border-[#1D1E1C] hover:bg-white hover:text-[#1D1E1C] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
                >
                  {copiedId === activeProj.id ? (
                    <Check className="h-3.5 w-3.5 text-[#2C8C7C]" aria-hidden="true" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {copiedId === activeProj.id ? 'Copied' : 'Copy link'}
                  </span>
                </button>
              ) : null}

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close technical sheet"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CEC6B6] bg-white/70 text-[#2E2C27] transition-colors hover:border-[#1D1E1C] hover:bg-white hover:text-[#1D1E1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Technical Sheet Body */}
        <div
          ref={bodyScrollRef}
          className="journal-page-scroll flex-1 min-h-0 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7"
        >
          <div key={activeProj.id} className={`space-y-6 ${swapClass}`}>
            {showImage ? (
              <div className="overflow-hidden rounded-lg border border-[#CEC6B6] bg-[#E8E2D4]">
                <img
                  src={activeProj.imageUrl}
                  alt={activeProj.title}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  onError={() => setImgErrId(activeProj.id)}
                  className="max-h-80 w-full object-cover"
                />
              </div>
            ) : (
              <div className={`${theme.diagramBg} overflow-hidden rounded-xl`}>
                <DomainSchematicSvg
                  domain={activeProj.domain}
                  accent={theme.diagramStroke}
                  primaryMcu={activeProj.primaryMcu}
                  connectivityLabel={activeProj.connectivityLabel}
                  darkSurface={theme.darkSurface}
                  variant="banner"
                />
              </div>
            )}

            {/* Subtitle, Attribution & Summary */}
            <div className="space-y-2.5">
              <p className="font-mono-tech text-[14.5px] text-[#4A4740]">
                <span className={`font-semibold ${theme.accentText}`}>{activeProj.subtitle}</span>
                {activeProj.organization ? (
                  <>
                    <span className="mx-2 text-[#B8B1A0]" aria-hidden="true">·</span>
                    <span>{activeProj.organization}</span>
                  </>
                ) : null}
                {activeProj.evidenceStatus ? (
                  <>
                    <span className="mx-2 text-[#B8B1A0]" aria-hidden="true">·</span>
                    <span>{activeProj.evidenceStatus}</span>
                  </>
                ) : null}
              </p>
              <p className="max-w-[70ch] font-serif-book text-[17.5px] leading-relaxed text-[#2A2925]">
                {activeProj.summary}
              </p>
            </div>

            {/* Key Metrics Ledger */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[#D6D0C2] py-4 sm:grid-cols-4">
              {activeProj.metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-mono-tech text-[12.5px] uppercase tracking-wider text-[#626058]">
                    {metric.label}
                  </p>
                  <p className="mt-1 font-mono-tech text-[16.5px] font-semibold text-[#1D1E1C] tabular-nums">
                    {metric.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Challenge & Resolution */}
            {activeProj.problemFix?.problem || activeProj.problemFix?.fix ? (
              <div className="grid gap-4 rounded-lg border border-[#D6D0C2] bg-[#F7F3EA]/75 p-4 sm:grid-cols-2 sm:gap-6 sm:p-5">
                <div>
                  <span className="block font-mono-tech text-[12.5px] font-semibold uppercase tracking-wider text-[#626058]">
                    Engineering Challenge
                  </span>
                  <p className="mt-1.5 font-serif-book text-[16.5px] leading-relaxed text-[#2A2925]">
                    {activeProj.problemFix.problem}
                  </p>
                </div>
                <div className="border-t border-[#D6D0C2] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                  <span className={`block font-mono-tech text-[12.5px] font-semibold uppercase tracking-wider ${theme.accentText}`}>
                    Implemented Resolution
                  </span>
                  <p className="mt-1.5 font-serif-book text-[16.5px] leading-relaxed text-[#2A2925]">
                    {activeProj.problemFix.fix}
                  </p>
                </div>
              </div>
            ) : null}

            {/* Deliverables */}
            {activeProj.features.length > 0 ? (
              <div>
                <h3 className="font-display-condensed text-xl font-bold tracking-tight text-[#1D1E1C]">
                  Key Engineering Deliverables
                </h3>
                <ul className="mt-2.5 space-y-2 font-serif-book text-[16.5px] leading-relaxed text-[#2E2D28]">
                  {activeProj.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span
                        className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${theme.bullet}`}
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Architecture, Firmware & Protocols Grid */}
            <div className="grid gap-6 border-t border-[#D6D0C2] pt-5 sm:grid-cols-3">
              <div>
                <div className={`flex items-center gap-2 font-mono-tech text-[13.5px] font-semibold ${theme.accentText}`}>
                  <Cpu className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Hardware Architecture</span>
                </div>
                <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed text-[#3A3832]">
                  {activeProj.hardware.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-2 font-mono-tech text-[13.5px] font-semibold text-[#1D1E1C]">
                  <Wrench className="h-4 w-4 shrink-0 text-[#5C5950]" aria-hidden="true" />
                  <span>Firmware &amp; Stack</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-[#3A3832]">
                  {activeProj.firmware.join(' · ')}
                </p>
                <p className="mt-2.5 font-mono-tech text-[13.5px] text-[#5C5950]">
                  Primary MCU: <span className="font-semibold text-[#1D1E1C]">{activeProj.primaryMcu}</span>
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 font-mono-tech text-[13.5px] font-semibold text-[#1D1E1C]">
                  <Layers className="h-4 w-4 shrink-0 text-[#5C5950]" aria-hidden="true" />
                  <span>Protocols &amp; Technologies</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-[#3A3832]">
                  {activeProj.technologies.join(' · ')}
                </p>
                <p className="mt-2.5 font-mono-tech text-[13.5px] text-[#5C5950]">
                  {activeProj.connectivityLabel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Prev / Next Navigation Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-[#D6D0C2] bg-[#EBE5D8]/95 px-4 py-3 sm:px-8">
          <button
            type="button"
            disabled={!nav.prevProject}
            onClick={() => nav.prevProject && onSelectProject(nav.prevProject)}
            aria-label={
              nav.prevProject
                ? `Previous project: ${nav.prevProject.title}`
                : 'No previous project'
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#C9C0AD] bg-[#F7F3EA] px-3.5 py-2 font-mono-tech text-[14.5px] font-medium text-[#1D1E1C] transition-colors hover:border-[#1D1E1C] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Prev</span>
            {nav.prevProject ? (
              <span className="hidden md:inline text-[#626058]">
                · #{String(nav.prevProject.index).padStart(2, '0')}
              </span>
            ) : null}
          </button>

          <div className="flex items-center gap-2 min-w-0 font-mono-tech text-[14.5px] text-[#5C5950]">
            <span className="hidden sm:inline truncate max-w-[260px]">
              {activeProj.roleLabel}
            </span>
            <span className="hidden sm:inline text-[#B8B1A0]" aria-hidden="true">·</span>
            <span className="font-semibold text-[#1D1E1C] tabular-nums whitespace-nowrap">
              {String(nav.currentIndex + 1).padStart(2, '0')} / {String(nav.total).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            disabled={!nav.nextProject}
            onClick={() => nav.nextProject && onSelectProject(nav.nextProject)}
            aria-label={
              nav.nextProject
                ? `Next project: ${nav.nextProject.title}`
                : 'No next project'
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#1D1E1C] px-3.5 py-2 font-mono-tech text-[14.5px] font-medium text-[#F2EFE8] transition-colors hover:bg-[#3C53E6] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
          >
            <span>Next</span>
            {nav.nextProject ? (
              <span className="hidden md:inline opacity-75">
                · #{String(nav.nextProject.index).padStart(2, '0')}
              </span>
            ) : null}
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
