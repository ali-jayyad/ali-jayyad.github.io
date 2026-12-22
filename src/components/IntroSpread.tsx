import {useState} from 'react';
import type {JournalData} from '../types/journal';

const DISCIPLINE_STAMPS = [
  {code: 'STM32H7', sub: '480MHZ', ring: 'cobalt'},
  {code: 'FREERTOS', sub: 'CMSIS-V2', ring: 'coral'},
  {code: 'PX4 / UAV', sub: 'GIMBAL', ring: 'cobalt'},
  {code: 'HV BMS', sub: '100V AFE', ring: 'cobalt'},
  {code: 'ALTIUM', sub: '4-LAYER', ring: 'coral'},
  {code: 'CAN / FD', sub: '1 MBPS', ring: 'cobalt'},
  {code: 'ZEPHYR', sub: 'THREADS', ring: 'muted'},
  {code: 'BLE 5.3', sub: 'NRF52', ring: 'muted'},
  {code: 'LORAWAN', sub: 'RN2903', ring: 'muted'},
  {code: 'UWB 10CM', sub: 'ESP32-C6', ring: 'muted'},
  {code: 'AWS IOT', sub: 'MQTT OTA', ring: 'cobalt'},
  {code: 'BLDC', sub: 'DRV8313', ring: 'muted'},
] as const;

export function IntroLeftPage({data}: {data: JournalData}) {
  const {profile, projects, experience} = data;
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-6 py-5 text-[#1D1E1C] sm:px-7 sm:py-6">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-wider text-[#2B2B28]">
          <span className="rounded bg-[#1D1E1C] px-1.5 py-0.5 text-[10px] font-semibold text-[#F2EFE8]">
            № 01
          </span>
          <span>INTRODUCTION</span>
        </div>

        <div className="mt-5 grid grid-cols-[132px_1fr] items-start gap-4 sm:grid-cols-[164px_1fr] sm:gap-5">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-2 translate-y-2 bg-[#EB5E5B]"
            />
            <div className="relative isolate h-40 w-full overflow-hidden border border-dashed border-[#3C53E6]/35 bg-[#3C53E6] sm:h-48">
              {/* Passport corner registration brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 z-10 h-2.5 w-2.5 border-t-2 border-l-2 border-white/85" />
              <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 z-10 h-2.5 w-2.5 border-t-2 border-r-2 border-white/85" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 z-10 h-2.5 w-2.5 border-b-2 border-l-2 border-white/85" />
              <span aria-hidden="true" className="pointer-events-none absolute right-1.5 bottom-1.5 z-10 h-2.5 w-2.5 border-r-2 border-b-2 border-white/85" />
              {!imgErr && profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  decoding="async"
                  onError={() => setImgErr(true)}
                  className="h-full w-full object-cover grayscale contrast-125 mix-blend-screen opacity-90"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display-condensed text-5xl font-extrabold text-white">
                  MAJ
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <span className="block font-mono-tech text-[10px] tracking-wider text-[#626058]">
                YEARS IN EMBEDDED
              </span>
              <span className="mt-0.5 block font-display-condensed text-3xl font-bold text-[#3C53E6]">
                9+
              </span>
            </div>
            <div className="border-t border-[#D6D0C2] pt-2">
              <span className="block font-mono-tech text-[10px] tracking-wider text-[#626058]">
                PROJECTS BUILT
              </span>
              <span className="mt-0.5 block font-display-condensed text-3xl font-bold text-[#1D1E1C]">
                {projects.length}
              </span>
            </div>
            <div className="border-t border-[#D6D0C2] pt-2">
              <span className="block font-mono-tech text-[10px] tracking-wider text-[#626058]">
                CURRENTLY AT
              </span>
              <span className="mt-0.5 block font-serif-book text-xs font-medium text-[#1D1E1C]">
                {profile.organization}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-5">
          <h1 className="font-display-condensed text-5xl font-extrabold tracking-tight text-[#3C53E6] [text-shadow:3px_2px_0_#EB5E5B] sm:text-6xl">
            {profile.shortName.toUpperCase()}
          </h1>
          <p className="mt-1 font-serif-book text-sm font-medium text-[#2E2D2A]">
            {profile.name} · {profile.title}
          </p>
        </div>
      </div>

      <div className="mt-4 shrink-0 rounded-md bg-[#E4DFD2] px-4 py-2.5 font-mono-tech text-[11px] leading-relaxed tracking-wider text-[#3B3932] overflow-x-auto">
        <div className="whitespace-nowrap">
          J&lt;PK&lt;&lt;JAYYAD&lt;MUHAMMAD&lt;ALI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
        </div>
        <div className="whitespace-nowrap">
          ENG2026&lt;&lt;09YRS&lt;&lt;{projects.length}PRJ&lt;&lt;{experience.length}ROLES&lt;&lt;LHE&lt;&lt;26
        </div>
      </div>
    </div>
  );
}

export function IntroRightPage({
  data,
  onNext,
}: {
  data: JournalData;
  onNext: () => void;
}) {
  const {profile} = data;

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-6 py-5 text-[#1D1E1C] sm:px-7 sm:py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-7 right-3 font-mono-tech text-[11px] text-[#5C584F]/80 vertical-perforation"
      >
        MAJSTUDIO
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 sm:pr-7">
        <h2 className="font-display-condensed text-[2.1rem] font-extrabold tracking-tight text-[#1D1E1C] sm:text-[2.25rem] leading-none">
          SILICON TO CLOUD.
        </h2>
        <p className="mt-2 text-[12.5px] leading-snug text-[#383631] sm:text-[13px]">
          {profile.summary}
        </p>

        <div className="mt-4 grid grid-cols-4 justify-items-center gap-x-2 gap-y-2.5 sm:mt-4 sm:gap-x-2.5 sm:gap-y-3">
          {DISCIPLINE_STAMPS.map((st) => (
            <div
              key={st.code}
              className={`relative flex h-[64px] w-[64px] sm:h-[70px] sm:w-[70px] flex-col items-center justify-center rounded-full p-1 text-center ${
                st.ring === 'cobalt'
                  ? 'bg-[#3C53E6] text-white ring-2 ring-[#3C53E6] ring-offset-2 ring-offset-[#F2EFE8]'
                  : st.ring === 'coral'
                    ? 'border-2 border-[#3C53E6] bg-[#F2EFE8] text-[#3C53E6] ring-2 ring-[#EB5E5B]/80 ring-offset-2 ring-offset-[#F2EFE8]'
                    : 'border border-dashed border-[#C7C1B2] bg-[#EAE6DC]/60 text-[#9B968A]'
              }`}
            >
              <span className="font-display-condensed text-[10px] font-bold leading-none sm:text-[11px]">
                {st.code}
              </span>
              <span
                className={`mt-0.5 font-mono-tech text-[6.5px] leading-none sm:text-[7px] ${
                  st.ring === 'cobalt' ? 'text-white/85' : ''
                }`}
              >
                {st.sub}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-2.5 shrink-0 flex items-end justify-between gap-3 border-t border-[#D6D0C2] pt-2.5">
        <div>
          <p className="font-serif-book text-xs leading-snug text-[#3C53E6]">
            {profile.archetypeTitle} · {profile.location}
          </p>
          <button
            type="button"
            onClick={onNext}
            className="mt-1.5 font-mono-tech text-xs font-semibold text-[#1D1E1C] underline decoration-[#EB5E5B] decoration-2 underline-offset-4 hover:text-[#3C53E6]"
          >
            Turn to Work History →
          </button>
        </div>

        <div className="relative -mr-1 -mb-1 w-32 shrink-0 rotate-[-7deg] overflow-hidden rounded-lg border-2 border-white bg-white shadow-[0_8px_18px_rgba(0,0,0,0.2)]">
          <div className="bg-[#D94E4E] px-2 py-0.5 text-center text-white">
            <span className="block font-display-condensed text-sm font-extrabold leading-none tracking-wide">
              HELLO
            </span>
            <span className="block font-serif-book text-[7.5px] italic">my name is</span>
          </div>
          <div className="px-2 py-1 text-center">
            <span className="font-serif-book text-base font-bold italic text-[#1D1E1C]">ALI</span>
          </div>
          <div className="bg-[#D94E4E] py-0.5 text-center font-mono-tech text-[6.5px] tracking-widest text-white/90">
            EMBEDDED · 2017–2026
          </div>
        </div>
      </div>
    </div>
  );
}
