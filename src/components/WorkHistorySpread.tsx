import {ArrowUpRight} from 'lucide-react';
import {memo} from 'react';
import type {JournalData} from '../types/journal';

function shortRoleLabel(role: string): string {
  if (role.toLowerCase().includes('team lead')) return 'Team Lead · IoT';
  if (role.toLowerCase().includes('intern')) return 'R&D Intern';
  if (role.toLowerCase().includes('senior')) return 'Senior Embedded';
  return 'Embedded Eng.';
}

function tenureWeight(period: string): number {
  if (period.includes('2020') && period.includes('2024')) return 4;
  if (period.includes('2017') && period.includes('2020')) return 3;
  if (period.includes('2024') && period.includes('2026')) return 2;
  if (period.toLowerCase().includes('present')) return 2;
  return 1;
}

export const WorkHistoryLeftPage = memo(function WorkHistoryLeftPage({data}: {data: JournalData}) {
  return (
    <div className="paper-grain-coral relative flex h-full w-full flex-col overflow-hidden px-5 py-5 text-[#1D1E1C] max-[959px]:h-auto max-[959px]:overflow-visible max-[959px]:px-4 max-[959px]:py-4 sm:px-7 sm:py-6">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1 max-[959px]:overflow-visible">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded bg-[#1D1E1C] px-2.5 py-0.5 font-mono-tech text-[12.5px] font-semibold tracking-wider text-[#F2EFE8]">
            № 02
          </span>
          <span className="font-display-condensed text-[1.75rem] font-extrabold uppercase leading-none tracking-[0.02em] text-[#1D1E1C] min-[960px]:text-[2.3rem] xl:text-[2.6rem]">
            WORK HISTORY
          </span>
        </div>

        <div className="mt-2 min-[960px]:mt-4 max-[959px]:flex max-[959px]:items-baseline max-[959px]:gap-3">
          <span className="block font-display-condensed text-[3.75rem] font-extrabold leading-[0.82] tracking-tight text-[#1D1E1C] min-[960px]:text-[7.25rem] xl:text-[8.25rem]">
            9+
          </span>
          <p className="mt-1 font-serif-book text-[1.35rem] font-semibold text-[#1D1E1C] min-[960px]:mt-2.5 min-[960px]:text-[2.05rem] xl:text-[2.25rem]">
            years building.
          </p>
        </div>

        <div className="mt-3 space-y-2 border-t border-[#1D1E1C]/25 pt-2.5 min-[960px]:mt-6 min-[960px]:space-y-3 min-[960px]:pt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-serif-book text-[16.5px] font-medium text-[#1D1E1C] min-[960px]:text-[18.5px] xl:text-[20px]">
              Engineering roles
            </span>
            <span className="font-display-condensed text-[1.9rem] font-extrabold leading-none text-[#1D1E1C] tabular-nums min-[960px]:text-[2.45rem] xl:text-[2.85rem]">
              {data.experience.length}
            </span>
          </div>
          <div className="flex items-baseline justify-between border-t border-[#1D1E1C]/20 pt-2">
            <span className="font-serif-book text-[16.5px] font-medium text-[#1D1E1C] min-[960px]:text-[18.5px] xl:text-[20px]">
              Education &amp; PLC certs
            </span>
            <span className="font-display-condensed text-[1.9rem] font-extrabold leading-none text-[#1D1E1C] tabular-nums min-[960px]:text-[2.45rem] xl:text-[2.85rem]">
              {data.education.length + data.certifications.length}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2.5 shrink-0 border-t border-[#1D1E1C]/25 pt-2.5 min-[960px]:mt-4 min-[960px]:pt-3.5">
        <div className="text-[13.5px] leading-snug font-mono-tech text-[#1D1E1C] min-[960px]:text-[15.5px] xl:text-[16.5px]">
          <p className="font-bold">{data.education[0]?.degree}</p>
          <p className="mt-0.5 font-medium">{data.education[0]?.institution}</p>
          <p className="mt-0.5 text-[12.5px] text-[#1D1E1C]/88 min-[960px]:mt-1 min-[960px]:text-[14px] xl:text-[15px]">
            {data.certifications.map((c) => c.title).join(' · ')}
          </p>
        </div>
      </div>
    </div>
  );
});

/**
 * Half-page fold-out company list insert hinged to the right edge of the Work History spread.
 */
export const WorkHistoryCompanyFlap = memo(function WorkHistoryCompanyFlap({
  data,
  activeExpId,
  onSelectExpId,
}: {
  data: JournalData;
  activeExpId: string;
  onSelectExpId: (id: string) => void;
}) {
  const activeExp = data.experience.find((e) => e.id === activeExpId) ?? data.experience[0];

  return (
    <div
      className="paper-grain-insert relative flex h-full w-full flex-col overflow-hidden rounded-r-[18px] px-3.5 py-3.5 text-[#1D1E1C] xl:px-4 xl:py-5"
      data-testid="work-history-company-flap-content"
    >
      {/* Subtle fold-crease shadow along the left hinge edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#261E16]/24 via-[#261E16]/08 to-transparent"
      />

      {/* Header matching the minimalist archival ledger rhythm */}
      <div className="relative flex shrink-0 items-baseline justify-between border-b border-[#1D1E1C]/20 pb-2 pl-1 xl:pb-2.5">
        <span className="font-cover-mono text-[11px] font-semibold tracking-[0.16em] text-[#1D1E1C]">
          COMPANIES
        </span>
        <span className="font-cover-mono text-[10px] font-medium tracking-[0.12em] text-[#1D1E1C]/80 tabular-nums">
          2017–26
        </span>
      </div>

      {/* Company list */}
      <div className="relative mt-2 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto journal-page-scroll pl-1 pr-0.5 xl:mt-2.5 xl:gap-1.5">
        {data.experience.map((exp, idx) => {
          const selected = activeExp?.id === exp.id;
          const weight = tenureWeight(exp.period);
          const roleNum = String(idx + 1).padStart(2, '0');
          return (
            <button
              key={exp.id}
              type="button"
              onClick={() => onSelectExpId(exp.id)}
              aria-pressed={selected}
              className={`group relative w-full shrink-0 rounded-[9px] border px-2.5 py-1.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D1E1C] xl:py-2.5 ${
                selected
                  ? 'border-[#1D1E1C] bg-[#1D1E1C] text-[#F2EFE8] shadow-[0_3px_10px_rgba(20,16,12,0.22)]'
                  : 'border-[#1D1E1C]/18 bg-black/[0.06] text-[#1D1E1C] hover:border-[#1D1E1C]/35 hover:bg-black/[0.11]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`font-cover-mono text-[9.5px] font-medium tracking-[0.08em] tabular-nums xl:tracking-[0.1em] ${
                    selected ? 'text-[#E9C44B]' : 'text-[#1D1E1C]/80'
                  }`}
                >
                  {roleNum} · {exp.period}
                </span>
                {/* Subtle vertical tenure ticks inspired by the reference ledger */}
                <span aria-hidden="true" className="flex shrink-0 items-end gap-[2px]">
                  {[0, 1, 2, 3].map((dot) => (
                    <span
                      key={dot}
                      className={`h-[9px] w-[2.5px] rounded-[1px] ${
                        dot < weight
                          ? selected
                            ? 'bg-[#E9C44B]'
                            : 'bg-[#1D1E1C]/75'
                          : selected
                            ? 'bg-white/18'
                            : 'bg-[#1D1E1C]/18'
                      }`}
                    />
                  ))}
                </span>
              </div>

              <span className="mt-0.5 block font-display-condensed text-[1.06rem] font-bold leading-[1.08] tracking-tight xl:mt-1 xl:text-[1.1rem]">
                {exp.company}
              </span>
              <span
                className={`mt-0.5 block font-mono-tech text-[11.5px] leading-tight xl:text-[12px] ${
                  selected ? 'text-[#DCD6C8]' : 'text-[#1D1E1C]/85'
                }`}
              >
                {shortRoleLabel(exp.role)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Subtle footer matching the reference insert rhythm */}
      <div className="relative mt-2 flex shrink-0 items-center justify-between border-t border-[#1D1E1C]/20 pt-2 pl-1 xl:mt-2.5 xl:pt-2.5">
        <div className="flex items-center gap-1.5">
          <span className="font-cover-mono text-[9.5px] font-medium tracking-[0.12em] text-[#1D1E1C]/85">
            EXP
          </span>
          <span aria-hidden="true" className="flex items-center gap-[2px]">
            {[0.28, 0.48, 0.72, 1].map((alpha) => (
              <span
                key={alpha}
                style={{opacity: alpha}}
                className="h-[10px] w-[3px] rounded-[1px] bg-[#1D1E1C]"
              />
            ))}
          </span>
        </div>
        <span className="font-cover-mono text-[9.5px] font-semibold tracking-[0.1em] text-[#1D1E1C] tabular-nums">
          {data.experience.length} ROLES · 9+ YRS
        </span>
      </div>
    </div>
  );
});

export const WorkHistoryRightPage = memo(function WorkHistoryRightPage({
  data,
  activeExpId,
  onSelectExpId,
  onNext,
}: {
  data: JournalData;
  activeExpId: string;
  onSelectExpId: (id: string) => void;
  onNext: () => void;
}) {
  const activeIdx = Math.max(
    0,
    data.experience.findIndex((e) => e.id === activeExpId),
  );
  const activeExp = data.experience[activeIdx] ?? data.experience[0];
  const storyParagraphs =
    activeExp?.story && activeExp.story.length > 0 ? activeExp.story : activeExp?.highlights ?? [];

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-5 py-4 text-[#1D1E1C] max-[959px]:h-auto max-[959px]:overflow-visible max-[959px]:px-4 sm:px-7 sm:py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-7 right-3 font-mono-tech text-[12px] text-[#7D796E] vertical-perforation"
      >
        ROLE DOSSIER
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 max-[959px]:overflow-visible sm:pr-7">
        {/* Compact inline company selector ONLY on narrow screens (< 960px) where the right-edge flap is hidden */}
        <div className="mb-3 rounded-lg border border-[#D4CEC0] bg-[#E8E4DA]/75 p-2 min-[960px]:hidden">
          <div className="mb-1.5 flex items-center justify-between px-0.5">
            <span className="font-cover-mono text-[10px] font-semibold tracking-[0.14em] text-[#524E46]">
              COMPANIES
            </span>
            <span className="font-cover-mono text-[10px] text-[#6A655B] tabular-nums">
              {data.experience.length} ROLES
            </span>
          </div>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {data.experience.map((exp, idx) => {
              const selected = activeExp?.id === exp.id;
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => onSelectExpId(exp.id)}
                  className={`flex min-h-[38px] items-start justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors ${
                    selected
                      ? 'border-[#1D1E1C] bg-[#1D1E1C] text-[#F2EFE8]'
                      : 'border-[#CFC9BA] bg-white/60 text-[#1D1E1C]'
                  }`}
                >
                  <span className="min-w-0 font-display-condensed text-[0.98rem] font-bold leading-tight">
                    {String(idx + 1).padStart(2, '0')} · {exp.company}
                  </span>
                  <span
                    className={`shrink-0 pt-0.5 font-mono-tech text-[10.5px] ${
                      selected ? 'text-[#E9C44B]' : 'text-[#5A5750]'
                    }`}
                  >
                    {exp.period}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-page dedicated role details */}
        {activeExp ? (
          <div className="flex flex-col pb-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono-tech tracking-wider text-[#5A5750]">
                <span className="rounded bg-[#3C53E6]/12 px-2 py-0.5 text-[12px] font-semibold text-[#3C53E6] tabular-nums">
                  ROLE {String(activeIdx + 1).padStart(2, '0')} / {String(data.experience.length).padStart(2, '0')}
                </span>
                <span className="text-[18px] font-bold tracking-tight text-[#1D1E1C] sm:text-[19.5px] xl:text-[21px] tabular-nums">
                  {activeExp.period}
                </span>
              </div>
              {activeExp.companyUrl ? (
                <a
                  href={activeExp.companyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#3C53E6]/30 bg-[#3C53E6]/6 px-2.5 py-0.5 font-mono-tech text-[13.5px] font-medium text-[#3C53E6] transition-colors hover:border-[#3C53E6] hover:bg-[#3C53E6]/12"
                >
                  Visit Site
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>

            <div className="mt-3.5">
              <h2 className="font-display-condensed text-[2rem] font-extrabold leading-[1.02] tracking-tight text-[#1D1E1C] sm:text-[2.35rem]">
                {activeExp.company}
              </h2>
              {activeExp.companyDetail ? (
                <p className="mt-1 font-mono-tech text-[13.5px] tracking-wide text-[#5E5A51]">
                  {activeExp.companyDetail}
                </p>
              ) : null}
              <p className="mt-2 font-serif-book text-[19px] font-semibold leading-snug text-[#3C53E6] sm:text-[20px]">
                {activeExp.role}
              </p>
            </div>

            <div className="mt-4 border-t border-[#D6D0C2] pt-3.5">
              <div className="space-y-3.5 font-serif-book text-[16.5px] leading-[1.54] text-[#242320] xl:text-[17.5px] xl:leading-[1.58]">
                {storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-3 shrink-0 flex items-center justify-between gap-2 border-t border-[#D6D0C2] pt-2.5">
        <span className="font-mono-tech text-[14px] text-[#5A5750]">
          {data.profile.languages.join(' · ')}
        </span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[36px] items-center font-mono-tech text-[15px] font-semibold text-[#1D1E1C] underline decoration-[#EA6868] decoration-2 underline-offset-4 hover:text-[#3C53E6] lg:min-h-0"
        >
          Skills &amp; Stamps →
        </button>
      </div>
    </div>
  );
});
