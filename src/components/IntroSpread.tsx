import {useState} from 'react';
import type {JournalData} from '../types/journal';

const DISCIPLINE_STAMPS = [
  {code: 'EMBEDDED', sub: 'C & C++', ring: 'cobalt', rot: -11, x: 12, y: 19, mOffset: -2},
  {code: 'FREERTOS', sub: 'REAL-TIME', ring: 'coral', rot: 7, x: 37, y: 16, mOffset: 6},
  {code: 'UAV / PX4', sub: 'CONTROL', ring: 'cobalt', rot: -5, x: 63, y: 19, mOffset: -4},
  {code: 'HV BMS', sub: 'POWER SAFE', ring: 'cobalt', rot: 9, x: 87, y: 17, mOffset: 4},
  {code: 'PCB CAD', sub: 'MULTI-LAYER', ring: 'coral', rot: 8, x: 16, y: 51, mOffset: 5},
  {code: 'CAN / FD', sub: 'FIELDBUS', ring: 'cobalt', rot: -8, x: 42, y: 49, mOffset: -5},
  {code: 'ZEPHYR', sub: 'RTOS', ring: 'muted', rot: 6, x: 67, y: 51, mOffset: 3},
  {code: 'BLE', sub: 'LOW ENERGY', ring: 'muted', rot: -7, x: 89, y: 49, mOffset: -3},
  {code: 'LORAWAN', sub: 'SUB-GHZ', ring: 'muted', rot: 10, x: 12, y: 83, mOffset: -4},
  {code: 'WIRELESS', sub: 'WI-FI · UWB', ring: 'muted', rot: -9, x: 37, y: 82, mOffset: 6},
  {code: 'AWS IOT', sub: 'CLOUD OTA', ring: 'cobalt', rot: 5, x: 62, y: 83, mOffset: -3},
  {code: 'BLDC', sub: 'MOTOR CTRL', ring: 'muted', rot: -6, x: 86, y: 82, mOffset: 4},
] as const;

function PortraitTapeSvg({variant, className}: {variant: 'top' | 'bottom'; className: string}) {
  const path =
    variant === 'top'
      ? 'M1 1.2 6 0.2 44 0.7 49 0.2 48 4 50 7.8 47.5 11.8 49.5 15.2 42 14.8 7 15.8 0.6 14.6 2 10.6 0.2 6.2Z'
      : 'M0.6 0.6 9 0.2 41 0.8 45.5 1.4 43.8 4.8 46 8.8 44.2 12.6 45 14.6 35 14.2 4.6 14.8 1 14 2.4 9.3 0.2 4.5Z';
  const viewBox = variant === 'top' ? '0 0 50 16' : '0 0 46 15';
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      <path d={path} fill="rgba(28,20,12,0.18)" transform="translate(0, 1)" />
      <path d={path} fill="rgba(236,223,182,0.82)" />
      <path
        d={variant === 'top' ? 'M3 2.5 44 2.8' : 'M3 2.5 40 2.8'}
        fill="none"
        stroke="rgba(255,255,255,0.44)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HandDrawnStampRing({ring, index}: {ring: 'cobalt' | 'coral' | 'muted'; index: number}) {
  const stroke =
    ring === 'cobalt' ? '#2B43C6' : ring === 'coral' ? '#C9423A' : '#7D786C';
  const fill =
    ring === 'cobalt'
      ? 'rgba(60, 83, 230, 0.13)'
      : ring === 'coral'
        ? 'rgba(235, 94, 91, 0.10)'
        : 'rgba(130, 124, 110, 0.06)';
  const outerPath =
    index % 2 === 0
      ? 'M36 5C54 4 68 17 67 36c0 19-14 31-32 31C16 67 4 54 5 35 5 17 18 5 36 5Z'
      : 'M34 5c20-1 33 13 33 30 0 19-13 32-31 32C17 67 5 53 5 35 5 16 17 6 34 5Z';
  const innerPath =
    index % 2 === 0
      ? 'M35 8c16-1 28 11 28 27 0 16-12 28-28 28S9 51 8 36C8 20 19 8 35 8Z'
      : 'M36 8c15 1 26 12 27 28 0 15-12 26-28 27C20 63 8 51 9 35 9 19 20 8 36 8Z';

  return (
    <svg
      viewBox="0 0 72 72"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <path d={outerPath} fill={fill} stroke={stroke} strokeWidth={ring === 'muted' ? '1.35' : '2.1'} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ring === 'muted' ? '4 3' : undefined} />
      <path
        d={innerPath}
        fill="none"
        stroke={stroke}
        strokeWidth={ring === 'coral' ? '1.2' : '0.9'}
        strokeLinecap="round"
        opacity={ring === 'muted' ? '0.45' : '0.6'}
        strokeDasharray={ring === 'coral' ? '3 2.5' : undefined}
      />
    </svg>
  );
}

function SiliconToCloudDoodle() {
  const c = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg
      viewBox="0 0 320 34"
      className="mt-1.5 h-[28px] w-full max-w-[350px] xl:h-[32px]"
      aria-hidden="true"
    >
      {/* Rough microchip */}
      <path d="M12 10h16l1 15-17-1Z" stroke="#2B43C6" strokeWidth="1.7" {...c} />
      <path d="M6 14h6M6 20h6M28 14h6M28 20h6M16 5v5M23 5v5M16 25v5M23 25v5" stroke="#2B43C6" strokeWidth="1.2" {...c} />
      <circle cx="20" cy="17.5" r="2.2" fill="#C9423A" />

      {/* Dashed hand-drawn flow arrow 1 */}
      <path d="M40 17c18-3 38 3 56 0" stroke="#5A554A" strokeWidth="1.35" strokeDasharray="4 3" {...c} />
      <path d="M91 13l6 4-6 4" stroke="#5A554A" strokeWidth="1.35" {...c} />

      {/* Rough PCB trace & FW zigzag */}
      <path d="M104 22h10l5-9 5 11 5-10 4 8h10" stroke="#1D1E1C" strokeWidth="1.65" {...c} />

      {/* Dashed hand-drawn flow arrow 2 */}
      <path d="M150 17c18 3 34-3 50 0" stroke="#5A554A" strokeWidth="1.35" strokeDasharray="4 3" {...c} />
      <path d="M195 13l6 4-6 4" stroke="#5A554A" strokeWidth="1.35" {...c} />

      {/* Rough radio mast & waves */}
      <path d="M218 14l-5 14m5-14l5 14m-7-5h4" stroke="#1D1E1C" strokeWidth="1.5" {...c} />
      <circle cx="218" cy="12" r="2" stroke="#C9423A" strokeWidth="1.5" fill="none" />
      <path d="M225 7c4 3 4 9 0 12M231 5c6 4 6 12 0 16" stroke="#C9423A" strokeWidth="1.4" {...c} />

      {/* Dashed hand-drawn flow arrow 3 */}
      <path d="M241 17c11-2 20 2 29 0" stroke="#5A554A" strokeWidth="1.35" strokeDasharray="4 3" {...c} />
      <path d="M265 13l6 4-6 4" stroke="#5A554A" strokeWidth="1.35" {...c} />

      {/* Rough puffy cloud */}
      <path
        d="M282 25c-5 0-8-4-7-7s4-5 7-4c2-5 8-7 13-6s9 3 10 7c4-1 8 2 8 6s-4 4-8 4Z"
        stroke="#2B43C6"
        strokeWidth="1.7"
        {...c}
      />
      <path d="M294 21v-8m-3 3l3-4 3 4" stroke="#C9423A" strokeWidth="1.4" {...c} />
    </svg>
  );
}

export function IntroLeftPage({data}: {data: JournalData}) {
  const {profile, projects} = data;
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-5 py-5 text-[#1D1E1C] sm:px-7 sm:py-6">
      <div className="flex flex-1 min-h-0 flex-col justify-between overflow-y-auto journal-page-scroll pr-1">
        <div>
          <div className="flex items-center gap-2 font-mono-tech text-[14px] tracking-wider text-[#2B2B28]">
            <span className="rounded bg-[#1D1E1C] px-2.5 py-0.5 text-[12.5px] font-semibold text-[#F2EFE8]">
              № 01
            </span>
            <span className="font-semibold">INTRODUCTION</span>
          </div>

          <div className="mt-4 grid grid-cols-[164px_1fr] items-center gap-3.5 sm:grid-cols-[202px_1fr] sm:gap-5 xl:mt-6 xl:grid-cols-[236px_1fr] xl:gap-6">
            <div className="relative pt-3 pb-2.5 pl-5 pr-3">
              {/* Soft lifted shadow under the un-taped corners (top-right & bottom-left) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-4.5 bottom-3 -rotate-[2.8deg] rounded-[2px] bg-[#241B12]/22 blur-[6px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-4.5 h-11 w-11 -rotate-[2.8deg] rounded-full bg-[#1C140C]/16 blur-[6px]"
              />

              {/* Hand-tilted matte archival photo print */}
              <div className="spread-reveal-item relative -rotate-[2.8deg] rounded-[2px] bg-[#FAF6EC] p-[6px] pb-[8px] shadow-[0_3px_10px_rgba(24,18,12,0.2),0_1px_2px_rgba(24,18,12,0.14),inset_0_0_0_1px_rgba(44,34,22,0.12)] transition-transform duration-300 ease-out hover:-rotate-[1.6deg]">
                <div className="relative isolate h-44 w-full overflow-hidden bg-[#2E2A26] sm:h-52 xl:h-64">
                  {!imgErr && profile.portraitUrl ? (
                    <img
                      src={profile.portraitUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      decoding="async"
                      onError={() => setImgErr(true)}
                      className="h-full w-full object-cover object-top grayscale contrast-[1.1] brightness-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#3C53E6] font-display-condensed text-5xl font-extrabold text-white">
                      MAJ
                    </div>
                  )}
                  {/* Subtle matte print light sheen & aged edge vignette */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(138deg,rgba(255,252,244,0.16)_0%,transparent_36%,rgba(22,16,10,0.14)_100%)] shadow-[inset_0_0_14px_rgba(20,14,8,0.22)]"
                  />
                </div>

                {/* Top-left hand-torn translucent masking tape strip (SVG avoids 3D clip-path hole bugs) */}
                <PortraitTapeSvg
                  variant="top"
                  className="absolute -top-[8px] -left-[10px] z-20 block h-[16px] w-[50px] -rotate-[33deg]"
                />

                {/* Bottom-right hand-torn translucent masking tape strip */}
                <PortraitTapeSvg
                  variant="bottom"
                  className="absolute -right-[9px] -bottom-[6px] z-20 block h-[15px] w-[46px] -rotate-[27deg]"
                />
              </div>
            </div>

            <div className="space-y-3 xl:space-y-4">
              <div>
                <span className="block font-mono-tech text-[12px] font-semibold tracking-wider text-[#5A574E] xl:text-[13.5px]">
                  YEARS IN EMBEDDED
                </span>
                <span className="mt-0.5 block font-display-condensed text-[3.1rem] font-extrabold leading-[0.9] text-[#3C53E6] xl:text-[3.75rem]">
                  9+
                </span>
              </div>
              <div className="border-t border-[#D2CBBB] pt-2.5 xl:pt-3">
                <span className="block font-mono-tech text-[12px] font-semibold tracking-wider text-[#5A574E] xl:text-[13.5px]">
                  PROJECTS BUILT
                </span>
                <span className="mt-0.5 block font-display-condensed text-[3.1rem] font-extrabold leading-[0.9] text-[#1D1E1C] xl:text-[3.75rem]">
                  {projects.length}
                </span>
              </div>
              <div className="border-t border-[#D2CBBB] pt-2.5 xl:pt-3">
                <span className="block font-mono-tech text-[12px] font-semibold tracking-wider text-[#5A574E] xl:text-[13.5px]">
                  CURRENTLY AT
                </span>
                <span className="mt-0.5 block font-serif-book text-[16.5px] font-semibold leading-snug text-[#1D1E1C] xl:text-[19px]">
                  {profile.organization}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 border-t border-dashed border-[#C7BFB0] pt-4 pb-1 xl:mt-6 xl:pt-5">
          <h1 className="font-display-condensed text-[3.65rem] font-extrabold leading-[0.92] tracking-tight text-[#3C53E6] [text-shadow:3px_2.5px_0_#EB5E5B] sm:text-[4.25rem] xl:text-[5rem]">
            {profile.shortName.toUpperCase()}
          </h1>
          <p className="mt-2 font-serif-book text-[18.5px] font-semibold leading-snug text-[#23221F] sm:text-[20px] xl:text-[22px]">
            {profile.name} · {profile.title}
          </p>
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
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden px-5 py-4 text-[#1D1E1C] sm:px-7 sm:py-5">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-7 right-3 font-mono-tech text-[11px] text-[#5C584F]/80 vertical-perforation"
      >
        MAJSTUDIO
      </div>

      <div className="flex min-h-0 flex-1 flex-col pr-0 sm:pr-7">
        {/* Hand-drawn title + underline swash */}
        <div className="shrink-0">
          <h2 className="inline-block font-handwriting text-[2.6rem] font-bold leading-[0.86] tracking-tight text-[#1D1E1C] sm:text-[2.85rem] xl:text-[3.3rem]">
            Silicon to{' '}
            <span className="relative inline-block">
              <span
                aria-hidden="true"
                className="absolute inset-x-[-3px] bottom-[3px] h-[12px] -rotate-[1deg] rounded-[2px] bg-[#E9C44B]/55 xl:h-[14px]"
              />
              <span className="relative text-[#2B43C6]">Cloud.</span>
            </span>
          </h2>
          <svg
            viewBox="0 0 260 8"
            className="mt-1 h-[5.5px] w-[240px] sm:w-[270px] xl:w-[300px]"
            aria-hidden="true"
          >
            <path
              d="M2 5.2c58-3 142 1.8 256-2.4"
              fill="none"
              stroke="#C9423A"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>

          {/* Compact hand-drawn chip -> firmware -> radio -> cloud sketch flow */}
          <SiliconToCloudDoodle />

          <p className="mt-1.5 text-[15.5px] leading-[1.35] text-[#2A2823] sm:text-[16px] xl:text-[17.5px] xl:leading-[1.38]">
            {profile.summary}
          </p>
        </div>

        {/* 12 larger hand-drawn ink-circled discipline stamps placed organically */}
        {/* Mobile (< sm): gentle staggered 3-column organic cluster */}
        <div className="mt-4 grid flex-1 content-center grid-cols-3 justify-items-center gap-x-2 gap-y-4 pb-2 sm:hidden">
          {DISCIPLINE_STAMPS.map((st, idx) => (
            <div
              key={st.code}
              style={{
                '--stamp-rot': `${st.rot}deg`,
                '--stamp-moffset': `${st.mOffset}px`,
                animationDelay: `${60 + idx * 24}ms`,
              } as React.CSSProperties}
              className="spread-reveal-stamp-mobile relative flex h-[78px] w-[78px] flex-col items-center justify-center p-1 text-center"
            >
              <HandDrawnStampRing ring={st.ring} index={idx} />
              <span
                className={`relative z-10 font-handwriting text-[15px] font-bold leading-[0.88] ${
                  st.ring === 'cobalt'
                    ? 'text-[#1E33A8]'
                    : st.ring === 'coral'
                      ? 'text-[#B52F28]'
                      : 'text-[#5C574D]'
                }`}
              >
                {st.code}
              </span>
              <span
                className={`relative z-10 mt-[2px] font-mono-tech text-[9.5px] leading-none tracking-tight ${
                  st.ring === 'cobalt'
                    ? 'text-[#2B43C6]/90'
                    : st.ring === 'coral'
                      ? 'text-[#B52F28]/85'
                      : 'text-[#706A5E]'
                }`}
              >
                {st.sub}
              </span>
            </div>
          ))}
        </div>

        {/* Desktop (sm+): natural freeform hand-stamped scatter layout */}
        <div
          data-testid="intro-stamps-scatter"
          className="relative mt-2 hidden min-h-[210px] flex-1 sm:block"
        >
          {DISCIPLINE_STAMPS.map((st, idx) => (
            <div
              key={st.code}
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                '--stamp-rot': `${st.rot}deg`,
                animationDelay: `${60 + idx * 24}ms`,
              } as React.CSSProperties}
              className="spread-reveal-stamp-desktop absolute flex h-[64px] w-[64px] flex-col items-center justify-center p-1 text-center xl:h-[82px] xl:w-[82px]"
            >
              <HandDrawnStampRing ring={st.ring} index={idx} />
              <span
                className={`relative z-10 font-handwriting text-[13.5px] font-bold leading-[0.86] xl:text-[17px] ${
                  st.ring === 'cobalt'
                    ? 'text-[#1E33A8]'
                    : st.ring === 'coral'
                      ? 'text-[#B52F28]'
                      : 'text-[#5C574D]'
                }`}
              >
                {st.code}
              </span>
              <span
                className={`relative z-10 mt-[2px] font-mono-tech text-[9px] leading-none tracking-tight xl:text-[10.5px] ${
                  st.ring === 'cobalt'
                    ? 'text-[#2B43C6]/90'
                    : st.ring === 'coral'
                      ? 'text-[#B52F28]/85'
                      : 'text-[#706A5E]'
                }`}
              >
                {st.sub}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-2 shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#B9B19F] pt-2.5">
        <p className="font-handwriting text-[18.5px] font-bold leading-tight text-[#2B43C6] xl:text-[20px]">
          {profile.archetypeTitle} - {profile.location}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[36px] items-center font-mono-tech text-[15.5px] font-semibold text-[#1D1E1C] underline decoration-[#C9423A] decoration-wavy decoration-1 underline-offset-4 hover:text-[#3C53E6] xl:text-[16.5px] lg:min-h-0"
        >
          Turn to Work History →
        </button>
      </div>
    </div>
  );
}
