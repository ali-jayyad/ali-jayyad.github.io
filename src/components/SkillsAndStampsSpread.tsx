import type {JournalData} from '../types/journal';
import {EngineeringSticker} from './EngineeringSticker';

export function SkillsLeftPage({data}: {data: JournalData}) {
  return (
    <div className="paper-grain-gold relative flex h-full w-full flex-col overflow-hidden p-5 text-[#1D1E1C] sm:p-7">
      <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto journal-page-scroll pr-1">
        <div>
          <div className="shrink-0 flex items-center gap-2 font-mono-tech text-[14px] tracking-wider">
            <span className="rounded bg-[#1D1E1C] px-2.5 py-0.5 text-[12.5px] font-semibold text-[#F2EFE8]">
              № 03
            </span>
            <span className="font-semibold">SKILLS &amp; BENCH STAMPS</span>
          </div>

          <div className="spread-reveal-item mt-4 shrink-0 xl:mt-5" style={{animationDelay: '40ms'}}>
            <span className="block font-display-condensed text-[5.4rem] font-extrabold leading-[0.82] tracking-tight text-[#1D1E1C] sm:text-[6.6rem] xl:text-[7.2rem]">
              {data.projects.length}
            </span>
            <p className="mt-2 font-serif-book text-[20px] font-medium leading-snug text-[#1D1E1C] sm:text-[22px] xl:text-[24px]">
              hardware &amp; firmware builds shipped, spanning silicon to AWS cloud.
            </p>
          </div>
        </div>

        <div className="mt-4 border-t-2 border-[#1D1E1C] pt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 xl:mt-5 xl:pt-4 xl:gap-y-4">
          {data.skillGroups.map((grp, idx) => (
            <div
              key={grp.id}
              className="spread-reveal-item"
              style={{animationDelay: `${90 + idx * 35}ms`}}
            >
              <span className="block font-mono-tech text-[14px] font-bold uppercase tracking-wide text-[#1D1E1C] xl:text-[15.5px]">
                {grp.title}
              </span>
              <p className="mt-1 text-[15.5px] leading-[1.35] text-[#282414] sm:text-[16px] xl:text-[17.5px] xl:leading-[1.38]">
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
  onNext,
}: {
  data: JournalData;
  selectedSealId: string;
  onSelectSealId: (id: string) => void;
  onNext: () => void;
}) {
  const selectedSeal = data.seals.find((s) => s.id === selectedSealId) ?? data.seals[0];

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-4 text-[#1D1E1C] sm:p-5">
      {/* Responsive 3x3 sticky-note grid on phones/portrait tablets; organic collage on desktop lg+ */}
      <div
        className="spread-reveal-item relative grid flex-1 grid-cols-3 place-items-center gap-x-2 gap-y-3 py-1.5 sm:gap-x-3 sm:gap-y-3.5 lg:block lg:min-h-[252px] lg:overflow-hidden lg:py-0"
        style={{animationDelay: '75ms'}}
      >
        {data.seals.map((seal) => (
          <EngineeringSticker
            key={seal.id}
            seal={seal}
            isSelected={selectedSeal?.id === seal.id}
            onSelect={() => onSelectSealId(seal.id)}
          />
        ))}
      </div>

      {/* Handwritten ink notes directly on the journal page (no boxed container) */}
      {selectedSeal ? (
        <div className="mt-1.5 shrink-0 border-t border-[#1D1E1C]/22 pt-2.5 lg:pt-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-display-condensed text-[1.2rem] font-extrabold tracking-tight text-[#1D1E1C] sm:text-[1.3rem]">
                {selectedSeal.title}
              </span>
              <span className="font-mono-tech text-[13px] font-semibold text-[#3C53E6]">
                {selectedSeal.code}
              </span>
            </div>
            <span className="font-handwriting text-[16.5px] font-bold leading-none text-[#5A5344]">
              {selectedSeal.period}
            </span>
          </div>
          <p className="mt-1.5 font-serif-book text-[17.5px] leading-[1.36] text-[#1D1E1C] sm:text-[18.5px] xl:text-[19.5px] xl:leading-[1.38]">
            {selectedSeal.story}
          </p>
        </div>
      ) : null}

      <div className="mt-2 shrink-0 flex items-center justify-between border-t border-[#D6D0C2] pt-2 lg:mt-1.5 lg:pt-1.5">
        <span className="font-mono-tech text-[13px] text-[#626058]">
          {data.projects.length} builds
        </span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[36px] items-center font-mono-tech text-[15px] font-semibold text-[#1D1E1C] underline decoration-[#3C53E6] decoration-2 underline-offset-4 hover:text-[#3C53E6] lg:min-h-0"
        >
          Browse Projects (1/{data.projects.length}) →
        </button>
      </div>
    </div>
  );
}
