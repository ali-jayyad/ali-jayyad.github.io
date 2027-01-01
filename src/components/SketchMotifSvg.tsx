import type {JournalSeal} from '../types/journal';

export function SketchMotifSvg({
  motif,
  ink,
  accent,
}: {
  motif: JournalSeal['motif'];
  ink: string;
  accent: string;
}) {
  const common = {
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (motif) {
    case 'drone':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Left & right prop ovals with double rough pass */}
          <path
            d="M8 14c0-3 10-5 19-4s11 5 4 8-22 2-23-4Z"
            stroke={ink}
            strokeWidth="1.6"
            {...common}
          />
          <path
            d="M11 13c5-2 15-2 19 1"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.55"
            {...common}
          />
          <path
            d="M57 11c2-4 15-4 22-1s3 7-7 8-17-2-15-7Z"
            stroke={ink}
            strokeWidth="1.6"
            {...common}
          />
          <path
            d="M60 12c5-2 14-1 18 2"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.55"
            {...common}
          />
          {/* Arms & body */}
          <path
            d="M21 15l12 9m33-10l-12 9M31 23l13-1 12 2-3 8-19 0Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          {/* Slight second outline pass for hand-drawn wobble */}
          <path
            d="M32 24l22 0-2 7-18 1Z"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.48"
            {...common}
          />
          {/* Sketched landing skids */}
          <path
            d="M35 32l-7 13m-3 0h10M51 32l7 13m-3 0h10"
            stroke={ink}
            strokeWidth="1.6"
            {...common}
          />
          {/* Gimbal camera pod + crosshair */}
          <path
            d="M44 32v5M38 38h11v8H38Z"
            stroke={accent}
            strokeWidth="1.7"
            {...common}
          />
          <circle cx="43.5" cy="42" r="2.2" stroke={ink} strokeWidth="1.4" fill="none" />
          {/* Motion arcs */}
          <path d="M5 10c2-2 5-3 9-3M76 6c4 0 7 2 8 4" stroke={accent} strokeWidth="1.2" {...common} />
        </svg>
      );

    case 'battery':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Hand-drawn hazard triangle */}
          <path
            d="M21 8L4 43h35L21 8Z"
            stroke={accent}
            strokeWidth="2"
            {...common}
          />
          <path
            d="M21 10L6 41l31 1Z"
            stroke={accent}
            strokeWidth="0.9"
            opacity="0.45"
            {...common}
          />
          <path d="M21 20v11M21 36v1.5" stroke={ink} strokeWidth="2.3" {...common} />
          {/* Rough battery pack with lightning bolt */}
          <path
            d="M46 14h29l1 28-31 1Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          <path d="M55 14v-5h11v5" stroke={ink} strokeWidth="1.8" {...common} />
          {/* Hand-drawn diagonal bolt */}
          <path
            d="M64 19l-8 10h7l-5 10"
            stroke={accent}
            strokeWidth="2.2"
            {...common}
          />
          {/* Quick hatch ticks */}
          <path d="M48 39h6M50 35h4M70 19h3M71 23h3" stroke={ink} strokeWidth="1.1" opacity="0.55" {...common} />
        </svg>
      );

    case 'microchip':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Outer chip package (slightly uneven hand-drawn square) */}
          <path
            d="M27 11l33 1-1 30-33-1Z"
            stroke={ink}
            strokeWidth="1.9"
            {...common}
          />
          <path
            d="M28 12l31 0-1 28-30-1Z"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.45"
            {...common}
          />
          {/* Inner silicon die hatch box */}
          <path d="M35 18h16v15H35Z" stroke={accent} strokeWidth="1.5" {...common} />
          <path d="M36 23l5-5M36 29l10-10M41 32l9-9" stroke={accent} strokeWidth="1" opacity="0.65" {...common} />
          <circle cx="32" cy="15.5" r="1.4" fill={ink} />
          {/* Pins sticking out all 4 sides */}
          <path
            d="M17 17h10M16 23h10M17 29h9M16 35h10M60 17h10M60 23h11M59 29h10M60 35h9M33 4v7M40 3v8M47 4v7M54 4v7M33 41v8M40 42v7M47 41v8M54 41v7"
            stroke={ink}
            strokeWidth="1.5"
            {...common}
          />
        </svg>
      );

    case 'actuator':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Double-pass rough compass/crosshair ring */}
          <path
            d="M44 5c13 0 22 9 22 21s-10 22-22 21-22-9-22-21 10-21 22-21Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          <path
            d="M45 7c11 1 19 8 19 19s-8 19-20 19-19-8-19-19 8-20 20-19Z"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.48"
            strokeDasharray="3 3"
            {...common}
          />
          {/* Inner circle & crosshair ticks */}
          <circle cx="44" cy="26" r="10" stroke={accent} strokeWidth="1.5" fill="none" />
          <path
            d="M44 2v9M44 41v9M16 26h11M61 26h11M36 26h16M44 18v16"
            stroke={ink}
            strokeWidth="1.5"
            {...common}
          />
          <circle cx="44" cy="26" r="2.6" fill={accent} />
          {/* Corner degree tick marks */}
          <path d="M27 11l3 3M61 11l-3 3M27 41l3-3M61 41l-3-3" stroke={ink} strokeWidth="1.3" {...common} />
        </svg>
      );

    case 'pcb':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Rough board corner outline */}
          <path
            d="M11 8l66 1-2 36-65-1Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          {/* Mounting holes */}
          <circle cx="17" cy="14" r="2.4" stroke={ink} strokeWidth="1.4" fill="none" />
          <circle cx="69" cy="39" r="2.4" stroke={ink} strokeWidth="1.4" fill="none" />
          {/* Meandering PCB traces */}
          <path
            d="M21 15h12l7 8h18l6-7"
            stroke={ink}
            strokeWidth="1.6"
            {...common}
          />
          <path
            d="M18 28h17l6 7h19"
            stroke={accent}
            strokeWidth="1.7"
            {...common}
          />
          <path
            d="M21 37h10l6-6h8"
            stroke={ink}
            strokeWidth="1.2"
            opacity="0.7"
            {...common}
          />
          {/* Vias */}
          <circle cx="66" cy="15" r="2.2" stroke={ink} strokeWidth="1.4" fill="none" />
          <circle cx="62" cy="35" r="2.2" stroke={accent} strokeWidth="1.4" fill="none" />
          {/* Hand-drawn resistor zigzag */}
          <path d="M40 12l2-3 3 6 3-6 3 6 2-3h5" stroke={ink} strokeWidth="1.3" {...common} />
          {/* Sketched IC box */}
          <path d="M46 25h11v6H46Z" stroke={ink} strokeWidth="1.4" {...common} />
        </svg>
      );

    case 'pulse':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Faint sketched clinical grid */}
          <path
            d="M10 16h68M10 26h68M10 36h68M24 8v36M44 8v36M64 8v36"
            stroke="#59A3A0"
            strokeWidth="0.7"
            opacity="0.45"
            {...common}
          />
          {/* Hand-drawn ECG pulse spike */}
          <path
            d="M8 29h16l5-6 4 10 8-25 7 36 6-18 4 5h22"
            stroke={accent}
            strokeWidth="2.4"
            {...common}
          />
          <path
            d="M10 28h14l5-5"
            stroke={accent}
            strokeWidth="0.9"
            opacity="0.45"
            {...common}
          />
          {/* Tiny heart doodle */}
          <path
            d="M68 12c-2-3-6-1-6 2 0 3 6 7 6 7s6-4 6-7c0-3-4-5-6-2Z"
            stroke={ink}
            strokeWidth="1.4"
            {...common}
          />
        </svg>
      );

    case 'cloud':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Puffy rough hand-drawn cloud */}
          <path
            d="M22 36c-7 0-11-5-10-10s6-8 11-7c2-7 10-11 18-10s14 5 15 11c6-1 13 3 13 9s-6 8-12 8Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          <path
            d="M24 34c-6 0-9-4-8-8s5-6 9-5"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.45"
            {...common}
          />
          {/* Sketchy uplink arrow */}
          <path d="M44 46V24m-7 7l7-8 7 8" stroke={accent} strokeWidth="2.1" {...common} />
          {/* Little data packet ticks */}
          <path d="M29 44h6M53 44h6" stroke={ink} strokeWidth="1.4" strokeDasharray="2 3" {...common} />
        </svg>
      );

    case 'wave':
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Tilted radio mast tripod */}
          <path d="M44 19L35 45M44 19l9 26M38 35h12" stroke={ink} strokeWidth="1.8" {...common} />
          <circle cx="44" cy="17" r="2.8" stroke={accent} strokeWidth="1.8" fill="none" />
          {/* Wobbly signal arcs left & right */}
          <path
            d="M35 11c-5 4-5 11 0 15M27 7c-8 6-8 17 0 24M53 11c5 4 5 11 0 15M61 7c8 6 8 17 0 24"
            stroke={accent}
            strokeWidth="1.7"
            {...common}
          />
          <path
            d="M19 5c-9 9-9 20 0 29M69 5c9 9 9 20 0 29"
            stroke={ink}
            strokeWidth="1.1"
            opacity="0.55"
            {...common}
          />
        </svg>
      );

    case 'academy':
    default:
      return (
        <svg viewBox="0 0 88 52" className="h-[40px] w-[72px]" aria-hidden="true">
          {/* Mortarboard diamond top */}
          <path
            d="M16 20l28-11 28 11-28 11Z"
            stroke={ink}
            strokeWidth="1.8"
            {...common}
          />
          <path
            d="M19 20l25-9 24 9"
            stroke={ink}
            strokeWidth="0.9"
            opacity="0.45"
            {...common}
          />
          {/* Cap base */}
          <path d="M29 25v9c8 5 22 5 30 0v-9" stroke={ink} strokeWidth="1.7" {...common} />
          {/* Hanging tassel */}
          <path d="M68 22v12m-3 3l3-4 3 4" stroke={accent} strokeWidth="1.8" {...common} />
          {/* Rolled diploma scroll */}
          <path d="M24 44h39c3 0 3-5 0-5H24c-3 0-3 5 0 5Z" stroke={accent} strokeWidth="1.5" {...common} />
          <path d="M44 38v7" stroke={ink} strokeWidth="1.8" {...common} />
        </svg>
      );
  }
}
