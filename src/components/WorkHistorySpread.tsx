import {ArrowUpRight} from 'lucide-react';
import type {JournalData} from '../types/journal';

export function WorkHistoryLeftPage({data}: {data: JournalData}) {
  return (
    <div className="paper-grain-coral relative flex h-full w-full flex-col overflow-hidden px-6 py-5 text-[#1D1E1C] sm:px-7 sm:py-6">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-wider">
          <span className="rounded bg-[#1D1E1C] px-1.5 py-0.5 text-[10px] font-semibold text-[#F2EFE8]">
            № 02
          </span>
          <span className="font-medium text-[#1D1E1C]">WORK HISTORY</span>
        </div>

        <div className="mt-5">
          <span className="block font-display-condensed text-[6rem] font-extrabold leading-[0.82] tracking-tight text-[#1D1E1C] sm:text-[7rem]">
            9+
          </span>
          <p className="mt-3 font-serif-book text-2xl font-medium text-[#1D1E1C]">
            years building.
          </p>
        </div>

        <div className="mt-6 space-y-2.5 border-t border-[#1D1E1C]/25 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-serif-book text-sm text-[#1D1E1C]/85">Engineering roles</span>
            <span className="font-display-condensed text-2xl font-bold text-[#1D1E1C]">
              {data.experience.length}
            </span>
          </div>
          <div className="flex items-baseline justify-between border-t border-[#1D1E1C]/20 pt-2">
            <span className="font-serif-book text-sm text-[#1D1E1C]/85">
              Education &amp; PLC certs
            </span>
            <span className="font-display-condensed text-2xl font-bold text-[#1D1E1C]">
              {data.education.length + data.certifications.length}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 shrink-0 flex items-end justify-between border-t border-[#1D1E1C]/25 pt-3">
        <div className="text-[11px] font-mono-tech text-[#1D1E1C]/85">
          <p className="font-semibold">{data.education[0]?.degree}</p>
          <p>{data.education[0]?.institution}</p>
          <p className="mt-0.5 text-[10px] opacity-80">
            {data.certifications.map((c) => c.title).join(' · ')}
          </p>
        </div>
        <div className="flex h-20 w-20 shrink-0 rotate-[-8deg] flex-col items-center justify-center rounded-full border-2 border-[#F2EFE8] bg-[#F2EFE8]/25 p-1.5 text-center shadow-sm">
          <span className="font-mono-tech text-[6px] font-semibold tracking-wider text-[#F2EFE8]">
            2017 – 2026
          </span>
          <span className="my-0.5 font-display-condensed text-[11px] font-extrabold leading-none text-[#F2EFE8]">
            STEADY
            <br />
            BUILDER
          </span>
          <span className="font-mono-tech text-[6px] text-[#F2EFE8]">SILICON → CLOUD</span>
        </div>
      </div>
    </div>
  );
}

export function WorkHistoryRightPage({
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
  const activeExp = data.experience.find((e) => e.id === activeExpId) ?? data.experience[0];

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-6 py-5 text-[#1D1E1C] sm:px-7 sm:py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-7 right-3 font-mono-tech text-[11px] text-[#7D796E] vertical-perforation"
      >
        CAREER LEDGER
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 sm:pr-7">
        <p className="font-mono-tech text-[9.5px] tracking-wider text-[#6A675F]">
          SELECT ANY ROLE TO INSPECT FULL HIGHLIGHTS
        </p>

        <div className="mt-2 space-y-1">
          {data.experience.map((exp) => {
            const selected = activeExp?.id === exp.id;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => onSelectExpId(exp.id)}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  selected
                    ? 'border-[#1D1E1C] bg-[#1D1E1C] text-[#F2EFE8]'
                    : 'border-[#D9D3C5] bg-white/55 text-[#1D1E1C] hover:border-[#3C53E6]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display-condensed text-[15px] font-bold leading-tight tracking-tight">
                    {exp.company}
                  </span>
                  <span
                    className={`font-mono-tech text-[9.5px] shrink-0 ${
                      selected ? 'text-[#E9C44B]' : 'text-[#6A675F]'
                    }`}
                  >
                    {exp.period}
                  </span>
                </div>
                <p className={`text-[11px] leading-tight ${selected ? 'text-[#D7D2C5]' : 'text-[#4B4943]'}`}>
                  {exp.role}
                </p>
              </button>
            );
          })}
        </div>

        {activeExp ? (
          <div className="mt-2.5 border-t border-[#D6D0C2] pt-2 pb-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[9.5px] font-semibold text-[#3C53E6]">
                {activeExp.role.toUpperCase()}
              </span>
              {activeExp.companyUrl ? (
                <a
                  href={activeExp.companyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 font-mono-tech text-[9.5px] text-[#3C53E6] hover:underline"
                >
                  Site
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              ) : null}
            </div>
            <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-[#2F2E2A]">
              {activeExp.highlights.map((hl) => (
                <li key={hl} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA6868]" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="mt-2 shrink-0 flex items-center justify-between border-t border-[#D6D0C2] pt-2.5">
        <span className="font-mono-tech text-[10px] text-[#6A675F]">
          {data.profile.languages.join(' · ')}
        </span>
        <button
          type="button"
          onClick={onNext}
          className="font-mono-tech text-xs font-semibold text-[#1D1E1C] underline decoration-[#EA6868] decoration-2 underline-offset-4 hover:text-[#3C53E6]"
        >
          Skills &amp; Stamps →
        </button>
      </div>
    </div>
  );
}
