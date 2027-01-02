import {memo} from 'react';
import type {ProjectDomain, SealMotif} from '../types/journal';
import {MotifGlyph} from './EngineeringSealSvg';

const DOMAIN_MOTIF: Record<ProjectDomain, SealMotif> = {
  'UAV & Autonomous': 'drone',
  'Power, Test & Industrial': 'battery',
  'Medical & Wearables': 'pulse',
  'Automotive & Fleet': 'actuator',
  'Sports & Fitness': 'wave',
  'Smart Home & IoT': 'cloud',
};

const DOMAIN_SUBSYSTEM_TAG: Record<ProjectDomain, string> = {
  'UAV & Autonomous': 'FLIGHT LOOP · PWM / CAN',
  'Power, Test & Industrial': 'HV STAGE · ADC / ISOLATION',
  'Medical & Wearables': 'BIOMETRIC AFE · LOW POWER',
  'Automotive & Fleet': 'OBD / CAN BUS · TELEMETRY',
  'Sports & Fitness': 'IMU / TOF · REAL-TIME DSP',
  'Smart Home & IoT': 'RF MESH · OTA TELEMETRY',
};

function DomainSchematicTrace({
  domain,
  stroke,
}: {
  domain: ProjectDomain;
  stroke: string;
}) {
  switch (domain) {
    case 'UAV & Autonomous':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Closed-loop IMU -> Flight MCU -> 3-phase BLDC / Servo bus */}
          <rect x="28" y="22" width="46" height="24" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <rect x="138" y="34" width="66" height="34" rx="4" fill="none" stroke={stroke} strokeWidth="1.8" />
          <rect x="266" y="18" width="54" height="22" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <rect x="266" y="58" width="54" height="22" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M0 34 H28 M74 34 H110 V46 H138" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M204 46 H236 V29 H266 M236 46 V69 H266 M320 29 H360 M320 69 H360" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M171 68 V92 H51 V46" fill="none" stroke={stroke} strokeWidth="1.3" strokeDasharray="4 3" />
        </svg>
      );
    case 'Power, Test & Industrial':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* HV Cell Stack / Load Cell + Shunt + Isolation Barrier + ADC */}
          <path d="M0 32 H48 M54 18 V46 M62 24 V40 M70 18 V46 M78 24 V40 M78 32 H142" fill="none" stroke={stroke} strokeWidth="1.8" />
          <rect x="142" y="18" width="44" height="28" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <line x1="208" y1="12" x2="208" y2="98" stroke={stroke} strokeWidth="1.5" strokeDasharray="5 4" />
          <rect x="232" y="24" width="64" height="44" rx="4" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M186 32 H232 M296 46 H360 M0 78 H156 L172 64 L188 90 L204 78 H232" fill="none" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'Medical & Wearables':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-28"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* PPG / ECG QRS waveform + AFE filter envelope */}
          <path
            d="M0 64 H44 L54 58 L64 64 H88 L96 72 L106 18 L116 86 L124 64 H156 L168 54 L180 64 H224 L232 72 L242 22 L252 84 L260 64 H304 L314 58 L324 64 H360"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M0 92 H360" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 5" />
        </svg>
      );
    case 'Automotive & Fleet':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Dual differential CAN_H / CAN_L bus rails with 3 tapped ECU nodes */}
          <line x1="0" y1="36" x2="360" y2="36" stroke={stroke} strokeWidth="1.8" />
          <line x1="0" y1="46" x2="360" y2="46" stroke={stroke} strokeWidth="1.8" />
          <line x1="36" y1="36" x2="36" y2="46" stroke={stroke} strokeWidth="2.4" />
          <line x1="324" y1="36" x2="324" y2="46" stroke={stroke} strokeWidth="2.4" />
          <rect x="66" y="64" width="54" height="26" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <rect x="154" y="64" width="60" height="26" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <rect x="248" y="64" width="54" height="26" rx="3" fill="none" stroke={stroke} strokeWidth="1.6" />
          <path d="M86 36 V64 M98 46 V64 M176 36 V64 M188 46 V64 M268 36 V64 M280 46 V64" fill="none" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'Sports & Fitness':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-26"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Kinetic impact / swing arc + sampled IMU vector pulses */}
          <path d="M0 84 Q112 82 174 26 T360 70" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M0 90 H360" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="3 4" />
          <line x1="72" y1="90" x2="72" y2="70" stroke={stroke} strokeWidth="2" />
          <line x1="126" y1="90" x2="126" y2="48" stroke={stroke} strokeWidth="2" />
          <line x1="176" y1="90" x2="176" y2="26" stroke={stroke} strokeWidth="2" />
          <line x1="228" y1="90" x2="228" y2="42" stroke={stroke} strokeWidth="2" />
          <line x1="284" y1="90" x2="284" y2="62" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'Smart Home & IoT':
      return (
        <svg
          viewBox="0 0 360 110"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Mesh topology nodes + RF propagation arcs */}
          <circle cx="96" cy="54" r="14" fill="none" stroke={stroke} strokeWidth="1.8" />
          <circle cx="212" cy="30" r="11" fill="none" stroke={stroke} strokeWidth="1.6" />
          <circle cx="232" cy="80" r="11" fill="none" stroke={stroke} strokeWidth="1.6" />
          <circle cx="312" cy="52" r="13" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M110 50 L201 32 M109 59 L221 77 M223 33 L299 49 M243 76 L300 58" fill="none" stroke={stroke} strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M62 34 A30 30 0 0 0 62 74 M48 24 A44 44 0 0 0 48 84" fill="none" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
  }
}

export const DomainSchematicSvg = memo(function DomainSchematicSvg({
  domain,
  accent,
  primaryMcu,
  connectivityLabel,
  darkSurface = false,
  variant = 'card',
}: {
  domain: ProjectDomain;
  accent: string;
  primaryMcu?: string;
  connectivityLabel?: string;
  darkSurface?: boolean;
  variant?: 'card' | 'banner';
}) {
  const isBanner = variant === 'banner';
  const surfaceClasses = darkSurface
    ? 'border-white/25 bg-black/22'
    : 'border-[#1D1E1C]/22 bg-[#1D1E1C]/[0.07]';
  const iconRingClasses = darkSurface
    ? 'border-white/40 bg-black/25'
    : 'border-[#1D1E1C]/40 bg-[#F2EFE8]/45';

  return (
    <div
      className={`relative flex w-full items-center justify-between overflow-hidden rounded-xl border ${surfaceClasses} ${
        isBanner ? 'h-36 px-5 py-4 sm:h-44 sm:px-8' : 'h-28 px-4 py-3 sm:h-32 sm:px-5'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,rgba(0,0,0,0.14)_0%,rgba(0,0,0,0.32)_44%,rgba(0,0,0,0.95)_72%,black_100%)]"
      >
        <DomainSchematicTrace domain={domain} stroke={accent} />
      </div>

      <div className={`relative z-10 flex items-center ${isBanner ? 'gap-4 sm:gap-5' : 'gap-3.5 sm:gap-4'}`}>
        <div
          className={`flex shrink-0 items-center justify-center rounded-full border border-dashed ${iconRingClasses} ${
            isBanner ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-11 w-11 sm:h-14 sm:w-14'
          }`}
        >
          <MotifGlyph motif={DOMAIN_MOTIF[domain]} color={accent} />
        </div>
        <div className="min-w-0">
          <span className="block font-mono-tech text-[9.5px] tracking-wider opacity-85 sm:text-[10px]">
            {DOMAIN_SUBSYSTEM_TAG[domain]}
          </span>
          <span
            className={`mt-0.5 block font-display-condensed font-extrabold tracking-tight leading-none ${
              isBanner ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
            }`}
          >
            {domain}
          </span>
          {isBanner && connectivityLabel ? (
            <span className="mt-1 block truncate font-mono-tech text-[10px] opacity-80">
              {connectivityLabel}
            </span>
          ) : null}
        </div>
      </div>

      {isBanner && primaryMcu ? (
        <div className="relative z-10 hidden sm:flex rotate-[-4deg] rounded border-2 border-dashed border-current/45 bg-[#1D1E1C]/[0.05] px-3 py-1 font-mono-tech text-[11px] font-semibold">
          {primaryMcu}
        </div>
      ) : null}
    </div>
  );
});
