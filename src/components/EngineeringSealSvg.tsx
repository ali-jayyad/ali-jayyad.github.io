import type {JournalSeal, SealMotif, SealTone} from '../types/journal';

const TONE_MAP: Record<
  SealTone,
  {
    stroke: string;
    text: string;
    bg: string;
    border: string;
    glow: string;
  }
> = {
  gold: {
    stroke: '#E5B85C',
    text: 'text-[#F3CF7A]',
    bg: 'bg-[#E5B85C]/10',
    border: 'border-[#E5B85C]/55',
    glow: 'hover:border-[#E5B85C]',
  },
  cobalt: {
    stroke: '#60A5FA',
    text: 'text-[#93C5FD]',
    bg: 'bg-[#3B82F6]/10',
    border: 'border-[#3B82F6]/55',
    glow: 'hover:border-[#60A5FA]',
  },
  teal: {
    stroke: '#2DD4BF',
    text: 'text-[#5EEAD4]',
    bg: 'bg-[#14B8A6]/10',
    border: 'border-[#14B8A6]/55',
    glow: 'hover:border-[#2DD4BF]',
  },
  crimson: {
    stroke: '#FB7185',
    text: 'text-[#FDA4AF]',
    bg: 'bg-[#E11D48]/10',
    border: 'border-[#E11D48]/55',
    glow: 'hover:border-[#FB7185]',
  },
};

export function MotifGlyph({motif, color}: {motif: SealMotif; color: string}) {
  switch (motif) {
    case 'drone':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M11 11L29 29M29 11L11 29" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <circle cx="9.5" cy="9.5" r="5" stroke={color} strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="30.5" cy="9.5" r="5" stroke={color} strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="9.5" cy="30.5" r="5" stroke={color} strokeWidth="1.6" strokeDasharray="3 2" />
          <circle cx="30.5" cy="30.5" r="5" stroke={color} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="16" y="15" width="8" height="10" rx="2" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.8" />
          <circle cx="20" cy="20" r="2" fill={color} />
        </svg>
      );
    case 'microchip':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="11" y="11" width="18" height="18" rx="2" stroke={color} strokeWidth="1.8" fill={color} fillOpacity="0.16" />
          <rect x="15" y="15" width="10" height="10" rx="1" stroke={color} strokeWidth="1.3" />
          <path
            d="M15 6V11M20 6V11M25 6V11M15 29V34M20 29V34M25 29V34M6 15H11M6 20H11M6 25H11M29 15H34M29 20H34M29 25H34"
            stroke={color}
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'pcb':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="28" height="24" rx="3" stroke={color} strokeWidth="1.8" />
          <path d="M12 26L18 20H24L28 15" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 14H17L21 18" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="14" r="2.2" fill={color} />
          <circle cx="12" cy="26" r="2.2" fill={color} />
          <circle cx="28" cy="15" r="2.5" stroke={color} strokeWidth="1.6" />
          <circle cx="27" cy="25" r="2.5" stroke={color} strokeWidth="1.6" />
        </svg>
      );
    case 'pulse':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="14" stroke={color} strokeWidth="1.6" strokeOpacity="0.45" />
          <path
            d="M7 21H13L16 13L20 27L24 16L27 21H33"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'battery':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <rect x="10" y="9" width="20" height="25" rx="2.5" stroke={color} strokeWidth="1.8" />
          <path d="M16 6H24" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M21 14L16 22H21L19 29L24 20H19L21 14Z" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'actuator':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="12" stroke={color} strokeWidth="1.8" strokeDasharray="4 3" />
          <circle cx="20" cy="20" r="6" stroke={color} strokeWidth="1.8" />
          <circle cx="20" cy="20" r="2" fill={color} />
          <path d="M20 4V8M20 32V36M4 20H8M32 20H36" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M12 26H28C31 26 33 23.8 33 21C33 18.4 31.1 16.3 28.6 16C27.8 11.9 24.3 9 20 9C15.8 9 12.3 11.9 11.5 16C9.1 16.4 7 18.5 7 21C7 23.8 9.2 26 12 26Z"
            stroke={color}
            strokeWidth="1.8"
            fill={color}
            fillOpacity="0.14"
          />
          <path d="M15 31L20 26L25 31" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <circle cx="20" cy="27" r="2.5" fill={color} />
          <path d="M20 27V34" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M14 22C15.6 20.2 17.7 19.2 20 19.2C22.3 19.2 24.4 20.2 26 22" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M10 17.5C12.7 14.5 16.2 13 20 13C23.8 13 27.3 14.5 30 17.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6.5 13C10.2 9.2 14.9 7.2 20 7.2C25.1 7.2 29.8 9.2 33.5 13" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.65" />
        </svg>
      );
    case 'academy':
    case 'rtos':
    default:
      return (
        <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" fill="none" aria-hidden="true">
          <path d="M6 16L20 9L34 16L20 23L6 16Z" stroke={color} strokeWidth="1.8" fill={color} fillOpacity="0.16" strokeLinejoin="round" />
          <path d="M12 19.5V27.5C12 29.5 15.6 31.5 20 31.5C24.4 31.5 28 29.5 28 27.5V19.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 17.5V26" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}

interface EngineeringSealCardProps {
  seal: JournalSeal;
  selected?: boolean;
  onClick: () => void;
  compact?: boolean;
}

export function EngineeringSealCard({seal, selected = false, onClick, compact = false}: EngineeringSealCardProps) {
  const tone = TONE_MAP[seal.tone];
  const isSticker = seal.kind === 'sticker';

  return (
    <button
      type="button"
      onClick={onClick}
      style={{transform: `rotate(${selected ? 0 : seal.rotation}deg)`}}
      className={`group relative flex flex-col items-start text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B85C] ${
        compact ? 'p-3.5' : 'p-5'
      } ${
        isSticker
          ? `rounded-2xl border-2 ${tone.border} ${tone.bg} shadow-[4px_4px_0_0_rgba(7,12,24,0.85)] hover:scale-[1.03] hover:rotate-0`
          : `rounded-xl border border-dashed ${tone.border} bg-[#0D162B]/80 hover:scale-[1.02] hover:rotate-0`
      } ${selected ? 'ring-2 ring-[#E5B85C] ring-offset-2 ring-offset-[#0A1224] scale-[1.02]' : tone.glow}`}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <MotifGlyph motif={seal.motif} color={tone.stroke} />
        <span className={`font-mono-tech text-[11px] tracking-wider ${tone.text}`}>
          {isSticker ? 'STICKER' : 'STAMP'}
        </span>
      </div>

      <div className={compact ? 'mt-3' : 'mt-4'}>
        <p className={`font-mono-tech text-[11px] tracking-wide ${tone.text}`}>{seal.code}</p>
        <h3 className={`mt-1 font-display font-semibold text-[#F1F4FA] ${compact ? 'text-sm' : 'text-base'}`}>
          {seal.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#9DB0D4] line-clamp-2">{seal.subtitle}</p>
      </div>

      <div className="mt-3 flex w-full items-center justify-between border-t border-white/[0.08] pt-2.5 text-[11px] font-mono-tech text-[#8CA0C7]">
        <span>{seal.period}</span>
        <span className="transition-transform duration-150 group-hover:translate-x-0.5 text-[#E5B85C]">Inspect →</span>
      </div>
    </button>
  );
}
