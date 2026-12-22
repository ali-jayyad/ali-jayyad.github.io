import type {EngineeringProject, JournalData, JournalSeal} from '../types/journal';
import {MotifGlyph} from './EngineeringSealSvg';

const STAMP_PALETTE: Record<JournalSeal['tone'], string> = {
  gold: 'bg-[#E9C44B] text-[#1D1E1C] border-[#B99424]',
  cobalt: 'bg-[#3C53E6] text-white border-[#2235B5]',
  teal: 'bg-[#2C8C7C] text-white border-[#1C6357]',
  crimson: 'bg-[#D95353] text-white border-[#A83232]',
};

export function SkillsLeftPage({data}: {data: JournalData}) {
  return (
    <div className="paper-grain-gold relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] sm:p-8">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-wider">
          <span className="rounded bg-[#1D1E1C] px-1.5 py-0.5 text-[10px] font-semibold text-[#F2EFE8]">
            № 03
          </span>
          <span className="font-medium">SKILLS &amp; BENCH STAMPS</span>
        </div>

        <div className="mt-4">
          <span className="block font-display-condensed text-[5.5rem] font-extrabold leading-[0.82] tracking-tight text-[#1D1E1C] sm:text-[6.8rem]">
            {data.projects.length}
          </span>
          <p className="mt-2.5 font-serif-book text-base leading-snug text-[#1D1E1C] sm:text-lg">
            hardware &amp; firmware builds shipped, spanning silicon to AWS cloud.
          </p>
        </div>

        <div className="mt-4 border-b-2 border-[#1D1E1C] pb-1">
          <div className="flex items-end gap-1">
            {Array.from({length: 12}, (_, idx) => (
              <div
                key={idx}
                className={`w-2.5 rounded-t-xs bg-[#1D1E1C] ${
                  idx === 11 ? 'ml-1.5 rotate-12 h-8' : idx % 3 === 0 ? 'h-9' : 'h-7'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 pb-2">
          {data.skillGroups.map((grp) => (
            <div key={grp.id}>
              <span className="block font-mono-tech text-[10px] font-semibold uppercase text-[#1D1E1C]">
                {grp.title}
              </span>
              <p className="mt-0.5 text-[11px] leading-snug text-[#2E2A1A]">
                {grp.items.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkillsRightPage({
  data,
  selectedSealId,
  onSelectSealId,
  onJumpToProject,
  onNext,
}: {
  data: JournalData;
  selectedSealId: string;
  onSelectSealId: (id: string) => void;
  onJumpToProject: (project: EngineeringProject) => void;
  onNext: () => void;
}) {
  const selectedSeal = data.seals.find((s) => s.id === selectedSealId) ?? data.seals[0];

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-8 right-3 font-mono-tech text-[11px] text-[#7D796E] vertical-perforation"
      >
        BENCH STAMPS
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 sm:pr-7">
        <h2 className="font-serif-book text-2xl font-medium text-[#1D1E1C]">
          Engineering stamps collected.
        </h2>
        <p className="mt-1 font-mono-tech text-[10px] tracking-wider text-[#626058]">
          CLICK ANY HARDWARE OR FIRMWARE STAMP TO INSPECT
        </p>

        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {data.seals.map((seal) => {
            const isSelected = selectedSeal?.id === seal.id;
            return (
              <button
                key={seal.id}
                type="button"
                onClick={() => onSelectSealId(seal.id)}
                className={`group relative flex flex-col items-center justify-between rounded-sm border-2 border-dashed p-2 text-center transition-transform duration-150 hover:-translate-y-0.5 ${
                  STAMP_PALETTE[seal.tone]
                } ${
                  isSelected
                    ? 'ring-2 ring-[#1D1E1C] ring-offset-2 ring-offset-[#F2EFE8] scale-[1.03]'
                    : ''
                }`}
              >
                <span className="font-mono-tech text-[8px] opacity-85">{seal.period}</span>
                <div className="my-1 scale-75">
                  <MotifGlyph
                    motif={seal.motif}
                    color={seal.tone === 'gold' ? '#1D1E1C' : '#FFFFFF'}
                  />
                </div>
                <span className="font-display-condensed text-xs font-bold leading-tight">
                  {seal.title}
                </span>
              </button>
            );
          })}
        </div>

        {selectedSeal ? (
          <div className="mt-3.5 rounded-xl border border-[#D4CEC0] bg-white/80 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10px] font-semibold text-[#3C53E6]">
                {selectedSeal.code}
              </span>
              <span className="font-mono-tech text-[10px] text-[#6A675F]">
                {selectedSeal.period}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#2F2E2A]">{selectedSeal.story}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {selectedSeal.linkedProjectIds.map((pid) => {
                const proj = data.projects.find((p) => p.id === pid);
                if (!proj) return null;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onJumpToProject(proj)}
                    className="rounded border border-[#1D1E1C]/20 bg-[#F2EFE8] px-2 py-0.5 font-mono-tech text-[10px] text-[#1D1E1C] hover:border-[#3C53E6] hover:text-[#3C53E6]"
                  >
                    Open Project #{String(proj.index).padStart(2, '0')} →
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-3 shrink-0 flex items-center justify-between border-t border-[#D6D0C2] pt-3">
        <span className="font-mono-tech text-[10px] text-[#6A675F]">
          Next: Project #01 of {data.projects.length}
        </span>
        <button
          type="button"
          onClick={onNext}
          className="font-mono-tech text-xs font-semibold text-[#1D1E1C] underline decoration-[#3C53E6] decoration-2 underline-offset-4 hover:text-[#3C53E6]"
        >
          Browse Projects (1/24) →
        </button>
      </div>
    </div>
  );
}
