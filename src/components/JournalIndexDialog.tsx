import {Link2, Printer, Search, X} from 'lucide-react';
import {memo, useEffect, useMemo, useRef, useState} from 'react';
import type {EngineeringProject, ProjectDomain} from '../types/journal';

export interface JournalIndexDialogProps {
  open: boolean;
  pageIndex: number;
  totalPages: number;
  projectStart: number;
  contactPage: number;
  backCoverPage: number;
  projects: EngineeringProject[];
  activeProject: EngineeringProject | null;
  getPageLabel: (idx: number) => string;
  onJumpDirect: (target: number) => void;
  onCopyShareUrl: () => void;
  onOpenPrintSummary: () => void;
  onClose: (restoreFocus?: boolean) => void;
}

export const JournalIndexDialog = memo(function JournalIndexDialog({
  open,
  pageIndex,
  totalPages,
  projectStart,
  contactPage,
  backCoverPage,
  projects,
  activeProject,
  getPageLabel,
  onJumpDirect,
  onCopyShareUrl,
  onOpenPrintSummary,
  onClose,
}: JournalIndexDialogProps) {
  const [indexSearch, setIndexSearch] = useState('');
  const [indexDomain, setIndexDomain] = useState<ProjectDomain | 'All'>('All');
  const indexSearchInputRef = useRef<HTMLInputElement>(null);
  const activeIndexItemRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    activeIndexItemRef.current?.scrollIntoView({block: 'nearest'});
    const raf = requestAnimationFrame(() => {
      indexSearchInputRef.current?.focus({preventScroll: true});
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const availableDomains = useMemo(() => {
    const set = new Set<ProjectDomain>();
    for (const p of projects) set.add(p.domain);
    return Array.from(set);
  }, [projects]);

  const filteredIndexProjects = useMemo(() => {
    const q = indexSearch.trim().toLowerCase();
    return projects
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
  }, [indexDomain, indexSearch, projects]);

  if (!open) return null;

  return (
    <>
      <div
        aria-hidden="true"
        data-testid="index-backdrop"
        onClick={() => onClose(false)}
        className="fixed inset-0 z-[45] bg-black/25"
      />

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
              onClick={onOpenPrintSummary}
              aria-label="Open print summary dossier"
              className="inline-flex items-center gap-1 font-mono-tech text-[13px] text-[#5E4A36] hover:text-[#1E1A16]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print Summary</span>
            </button>
            <button
              type="button"
              onClick={onCopyShareUrl}
              aria-label="Copy link to current page"
              className="inline-flex items-center gap-1 font-mono-tech text-[13px] text-[#5E4A36] hover:text-[#1E1A16]"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              Copy link
            </button>
            <button
              type="button"
              onClick={() => onClose(true)}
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
              onClick={() => onJumpDirect(item.target)}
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
              All ({projects.length})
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
              const arrIdx = projects.findIndex((item) => item.id === p.id);
              const target = projectStart + (arrIdx === -1 ? 0 : arrIdx);
              const isCurr = pageIndex === target;
              return (
                <button
                  key={p.id}
                  ref={isCurr ? activeIndexItemRef : undefined}
                  type="button"
                  onClick={() => onJumpDirect(target)}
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
              ? `Viewing Project #${String(activeProject.index).padStart(2, '0')} of ${projects.length}`
              : getPageLabel(pageIndex)}
          </span>
        </div>
      </div>
    </>
  );
});
