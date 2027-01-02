import {type CSSProperties, memo} from 'react';
import type {JournalSeal} from '../types/journal';
import {SketchMotifSvg} from './SketchMotifSvg';

export interface StickyNoteConfig {
  left: string;
  top: string;
  rotate: number;
  z: number;
  width: number;
  height: number;
  paper: string;
  tapeBar: string;
  ink: string;
  accent: string;
  highlight: string;
  fastener: 'tape-top' | 'tape-left' | 'tape-right' | 'staple' | 'pin' | 'tape-corners';
  pattern: 'plain' | 'lined' | 'dots' | 'grid';
  shortLabel: string;
  cornerTag: string;
  curl: 'right' | 'left';
}

export const STICKY_NOTE_CONFIGS: Record<string, StickyNoteConfig> = {
  'seal-uav-gimbal': {
    left: '19%',
    top: '18%',
    rotate: -6.5,
    z: 12,
    width: 112,
    height: 98,
    paper: '#FBF09E',
    tapeBar: 'rgba(202, 180, 74, 0.24)',
    ink: '#1E2A4A',
    accent: '#C94426',
    highlight: 'rgba(255, 255, 255, 0.42)',
    fastener: 'tape-top',
    pattern: 'plain',
    shortLabel: 'ZenaDrone UAV',
    cornerTag: '2026',
    curl: 'right',
  },
  'seal-hv-bms': {
    left: '52%',
    top: '16%',
    rotate: 4.5,
    z: 15,
    width: 122,
    height: 92,
    paper: '#FAD2C9',
    tapeBar: 'rgba(186, 102, 86, 0.22)',
    ink: '#2A1D1B',
    accent: '#B42318',
    highlight: 'rgba(255, 240, 224, 0.5)',
    fastener: 'pin',
    pattern: 'plain',
    shortLabel: '100V HV BMS',
    cornerTag: '24S !',
    curl: 'left',
  },
  'seal-stm32-silicon': {
    left: '82%',
    top: '20%',
    rotate: 7,
    z: 14,
    width: 108,
    height: 98,
    paper: '#CBE4F9',
    tapeBar: 'rgba(84, 134, 182, 0.22)',
    ink: '#172546',
    accent: '#2744B8',
    highlight: 'rgba(255, 255, 255, 0.45)',
    fastener: 'tape-right',
    pattern: 'grid',
    shortLabel: 'STM32 & RTOS',
    cornerTag: 'M7',
    curl: 'right',
  },
  'seal-px4-marine': {
    left: '18%',
    top: '50%',
    rotate: -4.5,
    z: 16,
    width: 114,
    height: 98,
    paper: '#FAF1C7',
    tapeBar: 'rgba(190, 168, 84, 0.22)',
    ink: '#1B2845',
    accent: '#B56B12',
    highlight: 'rgba(255, 255, 255, 0.4)',
    fastener: 'tape-left',
    pattern: 'plain',
    shortLabel: 'PX4 / CUAV',
    cornerTag: 'CAN',
    curl: 'left',
  },
  'seal-altium-pcb': {
    left: '51%',
    top: '48%',
    rotate: -2,
    z: 18,
    width: 122,
    height: 94,
    paper: '#D1EED8',
    tapeBar: 'rgba(72, 148, 98, 0.22)',
    ink: '#153828',
    accent: '#1E6B47',
    highlight: 'rgba(255, 255, 255, 0.42)',
    fastener: 'staple',
    pattern: 'dots',
    shortLabel: 'Altium PCB',
    cornerTag: 'EDA',
    curl: 'right',
  },
  'seal-wearable-ppg': {
    left: '83%',
    top: '52%',
    rotate: -6,
    z: 13,
    width: 114,
    height: 98,
    paper: '#FAF4EC',
    tapeBar: 'rgba(182, 162, 142, 0.2)',
    ink: '#2E1F1D',
    accent: '#C02925',
    highlight: 'rgba(255, 210, 200, 0.4)',
    fastener: 'tape-top',
    pattern: 'plain',
    shortLabel: 'PPG & UWB',
    cornerTag: 'HR/O₂',
    curl: 'right',
  },
  'seal-aws-mqtt': {
    left: '20%',
    top: '81%',
    rotate: 5,
    z: 17,
    width: 118,
    height: 92,
    paper: '#F8DFB4',
    tapeBar: 'rgba(180, 128, 52, 0.22)',
    ink: '#2C1D0E',
    accent: '#9C4D0C',
    highlight: 'rgba(255, 248, 224, 0.46)',
    fastener: 'tape-corners',
    pattern: 'lined',
    shortLabel: 'AWS · MQTT',
    cornerTag: 'OTA',
    curl: 'left',
  },
  'seal-lorawan-rf': {
    left: '53%',
    top: '80%',
    rotate: 6.5,
    z: 11,
    width: 116,
    height: 98,
    paper: '#CBEBE4',
    tapeBar: 'rgba(58, 138, 126, 0.22)',
    ink: '#103D38',
    accent: '#0E6B61',
    highlight: 'rgba(255, 255, 255, 0.4)',
    fastener: 'tape-left',
    pattern: 'plain',
    shortLabel: 'LoRaWAN RF',
    cornerTag: 'BLE',
    curl: 'right',
  },
  'seal-uol-bsee': {
    left: '82%',
    top: '81%',
    rotate: -7,
    z: 19,
    width: 110,
    height: 94,
    paper: '#E6DCF6',
    tapeBar: 'rgba(122, 98, 174, 0.22)',
    ink: '#281F3D',
    accent: '#7A5412',
    highlight: 'rgba(255, 255, 255, 0.42)',
    fastener: 'staple',
    pattern: 'lined',
    shortLabel: 'UOL · BSEE',
    cornerTag: '12–17',
    curl: 'left',
  },
};

const FALLBACK_CONFIG: StickyNoteConfig = {
  left: '50%',
  top: '50%',
  rotate: 0,
  z: 10,
  width: 112,
  height: 94,
  paper: '#FBF09E',
  tapeBar: 'rgba(202, 180, 74, 0.24)',
  ink: '#1D1E1C',
  accent: '#3C53E6',
  highlight: 'rgba(255,255,255,0.4)',
  fastener: 'tape-top',
  pattern: 'plain',
  shortLabel: 'Field Note',
  cornerTag: 'LOG',
  curl: 'right',
};

function TapeStrip({className}: {className: string}) {
  return (
    <svg
      viewBox="0 0 38 13"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 h-[13px] ${className}`}
    >
      <path
        d="M1.2 1.2 36.5 1.4 38 3.6 36.1 6.2 37.6 9.5 35.8 12.6 1.9 12.9 0.2 9.8 1.6 6.2 0.2 2.9Z"
        fill="rgba(32,26,18,0.16)"
        transform="translate(0, 0.8)"
      />
      <path
        d="M1.2 0.3 36.5 0.5 37.9 2.7 36 5.6 37.6 8.9 35.7 12.2 1.9 12.6 0.2 9.6 1.6 5.9 0.1 2.4Z"
        fill="rgba(238,226,188,0.82)"
      />
      <path
        d="M2.2 1.4 35.4 1.6"
        fill="none"
        stroke="rgba(255,255,255,0.48)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MetalStaple() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[5px] left-1/2 z-30 h-[4px] w-[18px] -translate-x-1/2 -rotate-[2deg] rounded-[1px] border border-[#6E7075] bg-[linear-gradient(180deg,#E6E8EB_0%,#9EA3AA_55%,#62666B_100%)] shadow-[0_1px_1.5px_rgba(0,0,0,0.34)]"
    />
  );
}

function PushPin({color}: {color: string}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-[4px] left-1/2 z-30 h-[11px] w-[11px] -translate-x-1/2 rounded-full border border-[#5B1712]/60 shadow-[0_2px_3px_rgba(24,18,12,0.38),inset_-1px_-1px_2px_rgba(0,0,0,0.32),inset_2px_2px_2px_rgba(255,255,255,0.55)]"
      style={{backgroundColor: color}}
    />
  );
}

function Fastener({type, accent}: {type: StickyNoteConfig['fastener']; accent: string}) {
  switch (type) {
    case 'tape-left':
      return <TapeStrip className="-top-[6px] left-[2px] w-[34px] -rotate-[22deg]" />;
    case 'tape-right':
      return <TapeStrip className="-top-[6px] right-[2px] w-[34px] rotate-[20deg]" />;
    case 'tape-corners':
      return (
        <>
          <TapeStrip className="-top-[5px] -left-[4px] w-[26px] -rotate-[32deg]" />
          <TapeStrip className="-top-[5px] -right-[4px] w-[26px] rotate-[30deg]" />
        </>
      );
    case 'staple':
      return <MetalStaple />;
    case 'pin':
      return <PushPin color={accent} />;
    case 'tape-top':
    default:
      return <TapeStrip className="-top-[7px] left-1/2 w-[38px] -translate-x-1/2 rotate-[2.5deg]" />;
  }
}

function patternStyle(pattern: StickyNoteConfig['pattern']): CSSProperties | undefined {
  switch (pattern) {
    case 'lined':
      return {
        backgroundImage:
          'repeating-linear-gradient(180deg, transparent 0px, transparent 15px, rgba(50, 48, 42, 0.09) 15px, rgba(50, 48, 42, 0.09) 16px)',
      };
    case 'dots':
      return {
        backgroundImage: 'radial-gradient(rgba(22, 68, 46, 0.16) 0.9px, transparent 0.9px)',
        backgroundSize: '10px 10px',
      };
    case 'grid':
      return {
        backgroundImage:
          'linear-gradient(rgba(30, 62, 118, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 62, 118, 0.08) 1px, transparent 1px)',
        backgroundSize: '10px 10px',
      };
    case 'plain':
    default:
      return undefined;
  }
}

export const EngineeringSticker = memo(function EngineeringSticker({
  seal,
  isSelected,
  onSelect,
}: {
  seal: JournalSeal;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const cfg = STICKY_NOTE_CONFIGS[seal.id] ?? FALLBACK_CONFIG;
  const activeScale = isSelected ? 1.06 : 1;
  const activeRotate = isSelected ? cfg.rotate * 0.38 : cfg.rotate;

  const wrapperStyle = {
    '--sn-left': cfg.left,
    '--sn-top': cfg.top,
    '--sn-rot': `${activeRotate}deg`,
    '--sn-rot-sm': `${(activeRotate * 0.4).toFixed(2)}deg`,
    '--sn-scale': activeScale,
    zIndex: isSelected ? 30 : cfg.z,
  } as CSSProperties;

  const label = `${seal.title} (${seal.period})`;

  const curlCornerStyle: CSSProperties =
    cfg.curl === 'right'
      ? {borderBottomRightRadius: '18px 9px'}
      : {borderBottomLeftRadius: '18px 9px'};

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={label}
      style={wrapperStyle}
      className="group relative w-full max-w-[106px] cursor-pointer select-none [transform:rotate(var(--sn-rot-sm))_scale(var(--sn-scale))] transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3C53E6] hover:z-30 lg:absolute lg:left-[var(--sn-left)] lg:top-[var(--sn-top)] lg:w-auto lg:max-w-none lg:[transform:translate(-50%,-50%)_rotate(var(--sn-rot))_scale(calc(var(--sn-scale)*0.86))] xl:[transform:translate(-50%,-50%)_rotate(var(--sn-rot))_scale(var(--sn-scale))]"
    >
      {/* Peeling bottom shadow lifted away from the journal page */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] h-[14px] w-[72%] bg-[#261E14]/25 blur-[4px] transition-all duration-200 ${
          cfg.curl === 'right'
            ? 'right-[4px] rotate-[4.5deg]'
            : 'left-[4px] -rotate-[4.5deg]'
        } ${isSelected ? 'opacity-90 -bottom-[6px] blur-[6px]' : 'opacity-70 group-hover:opacity-90'}`}
      />

      <Fastener type={cfg.fastener} accent={cfg.accent} />

      {/* Hand-drawn sticky note paper body */}
      <div
        style={{
          '--sn-w': `${cfg.width}px`,
          '--sn-h': `${cfg.height}px`,
          backgroundColor: cfg.paper,
          color: cfg.ink,
          ...patternStyle(cfg.pattern),
          ...curlCornerStyle,
        } as CSSProperties}
        className={`relative flex aspect-[108/94] w-full flex-col justify-between overflow-hidden rounded-[2px] border border-[#2C241A]/18 px-1.5 pt-[9px] pb-[5px] text-left transition-shadow duration-200 lg:aspect-auto lg:h-[var(--sn-h)] lg:w-[var(--sn-w)] lg:px-2 lg:pt-[11px] lg:pb-[6px] ${
          isSelected
            ? 'shadow-[0_10px_18px_rgba(24,18,12,0.28),0_2px_4px_rgba(24,18,12,0.16)]'
            : 'shadow-[0_2px_5px_rgba(24,18,12,0.18),0_1px_1px_rgba(24,18,12,0.10)] group-hover:shadow-[0_7px_13px_rgba(24,18,12,0.24)]'
        }`}
      >
        {/* Top sticky adhesive strip shading */}
        <span
          aria-hidden="true"
          style={{backgroundColor: cfg.tapeBar}}
          className="pointer-events-none absolute inset-x-0 top-0 h-[12px]"
        />

        {/* Subtle hand-drawn paper grain highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,rgba(255,255,255,0.28)_0%,transparent_44%,rgba(44,34,20,0.06)_100%)]"
        />

        {/* Hand-drawn rough cobalt circle/frame around active selected note */}
        {isSelected ? (
          <svg
            viewBox="0 0 120 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-[1px] z-20 h-[calc(100%-2px)] w-[calc(100%-2px)]"
          >
            <path
              d="M4 5C34 2 88 2 116 5c2 24 2 68-1 91-32 3-82 2-111-1C2 72 2 28 4 5Z"
              fill="none"
              stroke="#2C44D6"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.88"
            />
          </svg>
        ) : null}

        {/* Tiny scribbled corner tag */}
        <div className="relative z-10 flex items-center justify-end">
          <span
            style={{color: cfg.accent}}
            className="font-handwriting text-[11px] font-bold leading-none tracking-tight opacity-95 lg:text-[13px]"
          >
            {cfg.cornerTag}
          </span>
        </div>

        {/* Rough hand-drawn sketch illustration */}
        <div className="relative z-10 -my-1.5 flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          <SketchMotifSvg motif={seal.motif} ink={cfg.ink} accent={cfg.accent} />
        </div>

        {/* Handwritten title with marker swipe + rough ink underline */}
        <div className="relative z-10 text-center">
          <span
            style={{backgroundColor: cfg.highlight}}
            className="inline-block max-w-full truncate rounded-[2px] px-1 font-handwriting text-[12px] font-bold leading-[0.95] tracking-tight lg:whitespace-nowrap lg:text-[15.5px]"
          >
            {cfg.shortLabel}
          </span>
          <svg
            viewBox="0 0 88 6"
            className="mx-auto mt-[1px] h-[4px] w-[72%]"
            aria-hidden="true"
          >
            <path
              d="M2 3.5c22-2 52 1.5 84-1"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.72"
            />
          </svg>
        </div>

        {/* Subtle corner fold triangle sheen */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 h-[10px] w-[10px] ${
            cfg.curl === 'right'
              ? 'right-0 bg-[linear-gradient(135deg,transparent_50%,rgba(255,255,255,0.46)_52%,rgba(40,30,20,0.16)_100%)]'
              : 'left-0 bg-[linear-gradient(225deg,transparent_50%,rgba(255,255,255,0.46)_52%,rgba(40,30,20,0.16)_100%)]'
          }`}
        />
      </div>
    </button>
  );
});
