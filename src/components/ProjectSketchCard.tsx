import {memo, type CSSProperties} from 'react';
import type {EngineeringProject} from '../types/journal';

interface SketchMeta {
  caption: string;
  ink: string;
  accent: string;
}

const SKETCH_META: Record<string, SketchMeta> = {
  'iq-nano-gimbal': {caption: '3-axis gimbal', ink: '#1D2948', accent: '#C84426'},
  'iq-glider-control': {caption: 'marine glider', ink: '#162F4A', accent: '#1E6E9E'},
  'gasoline-thrust-bench': {caption: 'thrust rig', ink: '#2B221A', accent: '#B85A18'},
  'hv-bms-design-review': {caption: '24S ~100V BMS', ink: '#2A1D1B', accent: '#B42318'},
  'drone-attachment-machine': {caption: 'drone dock', ink: '#1D2948', accent: '#2744B8'},
  'drone-anc-feasibility': {caption: 'prop ANC ring', ink: '#1E2C46', accent: '#0F6E65'},
  trescare: {caption: 'vital wristband', ink: '#2B1E1D', accent: '#C02925'},
  smarttee: {caption: 'auto batting tee', ink: '#1E2E26', accent: '#256D49'},
  darkhive: {caption: 'smart battery', ink: '#26231F', accent: '#B45309'},
  'smart-obd-tracker': {caption: 'OBD + GNSS', ink: '#1C2A44', accent: '#2744B8'},
  'rv-automation': {caption: 'RV node mesh', ink: '#1E3328', accent: '#9A5B14'},
  'custom-poe-switch': {caption: 'PoE+ switch', ink: '#1E283C', accent: '#B45309'},
  'reverse-engineering-pcb': {caption: 'PCB teardown', ink: '#153828', accent: '#1E6B47'},
  'water-management-lorawan': {caption: 'LoRa water', ink: '#123D3A', accent: '#0F766E'},
  'smart-cushion': {caption: 'FSR cushion', ink: '#2A223A', accent: '#3C53E6'},
  'wireless-coach-comms': {caption: 'field audio', ink: '#1E2944', accent: '#C84426'},
  'robot-companion-pet': {caption: 'care bot', ink: '#262230', accent: '#C02925'},
  'text-projection-ad': {caption: 'proximity proj.', ink: '#242228', accent: '#B85A18'},
  'boxing-force-pad': {caption: 'impact pad', ink: '#2A1D1B', accent: '#C02925'},
  'bluetooth-emv-card': {caption: 'BLE smart card', ink: '#1B2846', accent: '#2744B8'},
  'rgb-light-panels': {caption: 'hex RGB tiles', ink: '#242038', accent: '#3C53E6'},
  'rgb-night-lamp': {caption: 'Wi-Fi lamp', ink: '#2B2418', accent: '#C97B18'},
  'remote-equipment-control': {caption: 'smart socket', ink: '#1F2C2A', accent: '#0F766E'},
  'golf-swing-coach': {caption: 'golf swing IMU', ink: '#183629', accent: '#B85A18'},
};

const FALLBACK_META: SketchMeta = {
  caption: 'field sketch',
  ink: '#1D2948',
  accent: '#3C53E6',
};

function TornTapeSvg({className}: {className: string}) {
  return (
    <svg
      viewBox="0 0 44 13"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      <path
        d="M1.4 1.2 42.6 1.5 44 3.4 42.2 6.2 43.8 9.2 42 12.6 2 12.8 0.3 9.8 1.9 6.2 0.2 2.9Z"
        fill="rgba(24,18,12,0.16)"
        transform="translate(0, 0.9)"
      />
      <path
        d="M1.3 0.3 42.3 0.5 43.9 2.9 41.9 5.7 43.6 8.8 41.6 12.2 2.1 12.5 0.2 9.5 1.8 5.9 0.1 2.4Z"
        fill="rgba(240,229,192,0.84)"
      />
      <path
        d="M2.2 1.2 41.4 1.4 42.4 3.2 40.8 5.8"
        fill="none"
        stroke="rgba(255,255,255,0.52)"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProjectSketchSvg({
  projectId,
  ink,
  accent,
}: {
  projectId: string;
  ink: string;
  accent: string;
}) {
  const c = {
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (projectId) {
    case 'iq-nano-gimbal':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Top mount plate */}
          <path d="M84 12l52 1-2 9-48-1Z" stroke={ink} strokeWidth="1.9" {...c} />
          <path d="M110 21v12" stroke={ink} strokeWidth="2.1" {...c} />
          {/* U-arm yoke */}
          <path d="M68 35c0 24 0 42 42 42s42-18 42-42" stroke={ink} strokeWidth="2.2" {...c} />
          <path d="M70 36c1 22 2 38 40 39" stroke={ink} strokeWidth="0.9" opacity="0.4" {...c} />
          {/* Camera pod in center */}
          <path d="M90 41l39 1 1 26-41-1Z" stroke={ink} strokeWidth="2" {...c} />
          <circle cx="110" cy="54" r="9.5" stroke={accent} strokeWidth="2" fill="none" />
          <circle cx="110" cy="54" r="4" stroke={ink} strokeWidth="1.5" fill="none" />
          {/* Motor knuckles */}
          <circle cx="68" cy="54" r="4.5" stroke={accent} strokeWidth="1.7" fill="none" />
          <circle cx="152" cy="54" r="4.5" stroke={accent} strokeWidth="1.7" fill="none" />
          {/* Simple roll/yaw curved motion arrows */}
          <path d="M40 42c-5 8-5 19 1 26m-4-4l4 4 3-5" stroke={accent} strokeWidth="1.5" {...c} />
          <path d="M178 40c5 8 5 19-1 26m-2-5l1 6 5-3" stroke={accent} strokeWidth="1.5" {...c} />
          <path d="M92 88c12 5 26 5 38 0m-5-2l5 2-4 4" stroke={accent} strokeWidth="1.5" {...c} />
          <path d="M150 18l16-4m-4-1l5 1-3 4" stroke={ink} strokeWidth="1.2" opacity="0.65" {...c} />
        </svg>
      );

    case 'iq-glider-control':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Wavy waterline */}
          <path d="M14 22c16-6 30 6 46 0s30-6 46 0 30 6 46 0 30-6 54 0" stroke={accent} strokeWidth="1.4" opacity="0.7" {...c} />
          {/* Torpedo glider hull */}
          <path d="M48 56c10-16 42-22 92-18 22 2 34 8 36 16-2 10-16 16-38 18-48 4-80-2-90-16Z" stroke={ink} strokeWidth="2.1" {...c} />
          <path d="M52 57c14 11 46 14 86 11" stroke={ink} strokeWidth="0.9" opacity="0.4" {...c} />
          {/* Rear thruster prop & fins */}
          <path d="M42 46l-10-10m10 30l-10 10M44 43v26" stroke={ink} strokeWidth="1.9" {...c} />
          <path d="M36 48l-10 0m10 16l-10 0" stroke={accent} strokeWidth="1.5" {...c} />
          {/* Side hydrofoil wing & control fin */}
          <path d="M108 55l24-12 8 10-20 7" stroke={accent} strokeWidth="1.8" {...c} />
          <path d="M144 43l9-8 4 8" stroke={ink} strokeWidth="1.6" {...c} />
          {/* Bubbles */}
          <circle cx="24" cy="40" r="2.2" stroke={accent} strokeWidth="1.3" fill="none" />
          <circle cx="17" cy="54" r="3" stroke={accent} strokeWidth="1.3" fill="none" />
          <circle cx="22" cy="67" r="1.8" stroke={accent} strokeWidth="1.3" fill="none" />
        </svg>
      );

    case 'gasoline-thrust-bench':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Floor base line & hatching */}
          <path d="M26 84h168" stroke={ink} strokeWidth="2" {...c} />
          <path d="M34 90l6-6m16 6l6-6m16 6l6-6m16 6l6-6m16 6l6-6m16 6l6-6m16 6l6-6" stroke={ink} strokeWidth="1.1" opacity="0.55" {...c} />
          {/* L-frame test rig */}
          <path d="M62 84V30h16l1 54" stroke={ink} strokeWidth="2" {...c} />
          {/* Engine cylinder block */}
          <path d="M79 34h36l1 26H79Z" stroke={ink} strokeWidth="2" {...c} />
          <path d="M84 40h10M84 46h10M84 52h10" stroke={ink} strokeWidth="1.4" {...c} />
          {/* Spinning prop at front */}
          <path d="M115 47h12M128 16c4 10 4 21 0 31s-4 21 0 31" stroke={accent} strokeWidth="2" {...c} />
          {/* Thrust arrows */}
          <path d="M144 36h26m-5-4l5 4-5 4M144 56h26m-5-4l5 4-5 4" stroke={accent} strokeWidth="1.6" {...c} />
          {/* Load cell spring box behind */}
          <path d="M40 50l5-6 4 12 4-12 4 12 5-6" stroke={accent} strokeWidth="1.8" {...c} />
          <path d="M28 38h12v24H28Z" stroke={ink} strokeWidth="1.7" {...c} />
        </svg>
      );

    case 'hv-bms-design-review':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Warning triangle on left */}
          <path d="M52 20L24 78h56L52 20Z" stroke={accent} strokeWidth="2.3" {...c} />
          <path d="M52 24L27 75l50 1Z" stroke={accent} strokeWidth="0.9" opacity="0.45" {...c} />
          <path d="M52 40v19M52 67v2" stroke={ink} strokeWidth="3" {...c} />
          {/* Tall stacked HV battery pack */}
          <path d="M108 24h76l1 56-78 1Z" stroke={ink} strokeWidth="2.1" {...c} />
          <path d="M132 24v-9h28v9" stroke={ink} strokeWidth="2.1" {...c} />
          {/* Battery cell bars */}
          <path d="M116 34h26M116 44h26M116 54h26M116 64h26M116 72h26" stroke={ink} strokeWidth="2" opacity="0.72" {...c} />
          {/* Bold lightning bolt */}
          <path d="M167 33l-14 21h12l-9 20" stroke={accent} strokeWidth="2.8" {...c} />
        </svg>
      );

    case 'drone-attachment-machine':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Landing platform */}
          <path d="M36 74h148l-8 12H44Z" stroke={ink} strokeWidth="2" {...c} />
          {/* Simple quadcopter resting above pad */}
          <path d="M74 36h26m20 0h26M98 36l12 10 12-10M100 46l-6 20m26-20l6 20" stroke={ink} strokeWidth="2" {...c} />
          <path d="M70 32c8-4 22-4 28 0M122 32c8-4 22-4 28 0" stroke={accent} strokeWidth="1.8" {...c} />
          <rect x="97" y="34" width="26" height="10" rx="2" stroke={ink} strokeWidth="1.8" fill="none" />
          {/* Left & right clamping actuator arms */}
          <path d="M26 56h30m-5-4l5 4-5 4M194 56h-30m5-4l-5 4 5 4" stroke={accent} strokeWidth="2.1" {...c} />
          <path d="M16 46h10v20H16ZM194 46h10v20h-10Z" stroke={ink} strokeWidth="1.8" {...c} />
          {/* Downward alignment arrow */}
          <path d="M110 12v14m-4-4l4 4 4-4" stroke={accent} strokeWidth="1.5" {...c} />
        </svg>
      );

    case 'drone-anc-feasibility':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Outer ANC shroud ring */}
          <ellipse cx="110" cy="50" rx="54" ry="30" stroke={ink} strokeWidth="2.2" {...c} />
          <ellipse cx="110" cy="50" rx="48" ry="25" stroke={ink} strokeWidth="0.9" strokeDasharray="4 4" opacity="0.55" {...c} />
          {/* Propeller blades inside */}
          <path d="M72 50c12-10 26-10 38 0s26 10 38 0" stroke={ink} strokeWidth="2.2" {...c} />
          <circle cx="110" cy="50" r="6" stroke={accent} strokeWidth="2" fill="none" />
          {/* Left incoming noise wave */}
          <path d="M14 50c6-16 12 16 18 0s10-12 14 0" stroke={ink} strokeWidth="1.8" {...c} />
          {/* Right inverted anti-noise wave */}
          <path d="M174 50c4 14 8-14 14 0s10 14 16 0" stroke={accent} strokeWidth="1.9" strokeDasharray="3 2" {...c} />
          {/* Tiny mic dots on ring */}
          <circle cx="62" cy="50" r="3" fill={accent} />
          <circle cx="158" cy="50" r="3" fill={accent} />
        </svg>
      );

    case 'trescare':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Strap top & bottom */}
          <path d="M88 12h44l-4 20H92ZM92 68h36l4 20H88Z" stroke={ink} strokeWidth="1.9" {...c} />
          {/* Watch body */}
          <rect x="76" y="30" width="68" height="40" rx="10" stroke={ink} strokeWidth="2.2" fill="none" />
          {/* ECG pulse line inside screen */}
          <path d="M84 52h10l5-10 6 20 6-24 5 14h20" stroke={accent} strokeWidth="2.2" {...c} />
          {/* Heart doodle & temp dot */}
          <path d="M159 38c-3-4-8-1-8 3 0 4 8 9 8 9s8-5 8-9c0-4-5-7-8-3Z" stroke={accent} strokeWidth="1.6" {...c} />
          <path d="M52 40v18m0 0a5 5 0 1 0 0 1" stroke={ink} strokeWidth="1.6" {...c} />
        </svg>
      );

    case 'smarttee':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Home plate / base */}
          <path d="M52 82h116l-10 8H62Z" stroke={ink} strokeWidth="2" {...c} />
          {/* Vertical adjustable tee shaft */}
          <path d="M106 82V42h8v40" stroke={ink} strokeWidth="2" {...c} />
          <path d="M100 42h20l-4-6h-12Z" stroke={ink} strokeWidth="1.8" {...c} />
          {/* Baseball balanced on top */}
          <circle cx="110" cy="24" r="11" stroke={ink} strokeWidth="2" fill="none" />
          <path d="M103 18c3 4 3 8 0 12M117 18c-3 4-3 8 0 12" stroke={accent} strokeWidth="1.3" {...c} />
          {/* Up/down elevation arrow */}
          <path d="M148 34v34m-4-30l4-4 4 4m-8 26l4 4 4-4" stroke={accent} strokeWidth="1.8" {...c} />
          {/* ToF sensor dashed dots */}
          <path d="M62 24h32" stroke={accent} strokeWidth="1.5" strokeDasharray="3 4" {...c} />
          <path d="M46 18h14v12H46Z" stroke={ink} strokeWidth="1.7" {...c} />
        </svg>
      );

    case 'darkhive':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Rugged drone battery enclosure */}
          <path d="M48 28h116l2 52-119 1Z" stroke={ink} strokeWidth="2.2" {...c} />
          {/* Handle cutout */}
          <path d="M78 28v-10h56v10" stroke={ink} strokeWidth="2" {...c} />
          {/* 4 charge LED bars */}
          <rect x="66" y="42" width="14" height="26" rx="2" stroke={ink} strokeWidth="1.7" fill="none" />
          <rect x="86" y="42" width="14" height="26" rx="2" stroke={ink} strokeWidth="1.7" fill="none" />
          <rect x="106" y="42" width="14" height="26" rx="2" stroke={accent} strokeWidth="1.8" fill="none" />
          <path d="M132 42l-7 14h8l-6 13" stroke={accent} strokeWidth="2.1" {...c} />
          {/* USB-PD plug on right */}
          <path d="M166 54h20m0-6h12v12h-12Z" stroke={ink} strokeWidth="1.8" {...c} />
        </svg>
      );

    case 'smart-obd-tracker':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Simple car silhouette */}
          <path d="M26 66l10-18 28-14h58l28 14 26 8v14H26Z" stroke={ink} strokeWidth="2.1" {...c} />
          <circle cx="62" cy="70" r="10" stroke={ink} strokeWidth="2" fill="none" />
          <circle cx="144" cy="70" r="10" stroke={ink} strokeWidth="2" fill="none" />
          {/* Small GPS pin above roof */}
          <path d="M104 26c0-7 6-12 12-12s12 5 12 12c0 8-12 18-12 18s-12-10-12-18Z" stroke={accent} strokeWidth="1.9" {...c} />
          <circle cx="116" cy="25" r="3" fill={accent} />
          {/* Signal waves */}
          <path d="M142 18c6 4 6 12 0 16M152 12c10 7 10 21 0 28" stroke={accent} strokeWidth="1.5" {...c} />
          {/* Ground line */}
          <path d="M14 82h190" stroke={ink} strokeWidth="1.2" opacity="0.55" {...c} />
        </svg>
      );

    case 'rv-automation':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* RV / camper van body */}
          <path d="M24 72V34h122l22 18h20v20H24Z" stroke={ink} strokeWidth="2.1" {...c} />
          <circle cx="64" cy="74" r="9.5" stroke={ink} strokeWidth="2" fill="none" />
          <circle cx="152" cy="74" r="9.5" stroke={ink} strokeWidth="2" fill="none" />
          {/* Window & door */}
          <path d="M40 44h28v16H40ZM82 44h24v28H82ZM122 44h20l8 12h-28Z" stroke={ink} strokeWidth="1.5" {...c} />
          {/* Solar panel on roof */}
          <path d="M44 26h54l-6 8H38Z" stroke={accent} strokeWidth="1.9" {...c} />
          <path d="M58 26l-4 8M76 26l-4 8" stroke={accent} strokeWidth="1.3" {...c} />
          {/* Wireless cloud arc */}
          <path d="M138 22c-2-5 4-9 9-6 4-6 14-4 15 3 5 0 7 6 3 9h-27Z" stroke={accent} strokeWidth="1.6" {...c} />
        </svg>
      );

    case 'custom-poe-switch':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Switch chassis */}
          <path d="M22 34h176l1 38-178 1Z" stroke={ink} strokeWidth="2.2" {...c} />
          {/* 6 Ethernet RJ45 ports */}
          {[36, 62, 88, 114, 140, 166].map((x) => (
            <path key={x} d={`M${x} 46h18v14h-6v4h-6v-4h-6Z`} stroke={ink} strokeWidth="1.6" {...c} />
          ))}
          {/* PoE lightning bolts floating above ports */}
          <path d="M48 16l-6 10h6l-4 8M100 16l-6 10h6l-4 8M152 16l-6 10h6l-4 8" stroke={accent} strokeWidth="1.8" {...c} />
          {/* Status dots */}
          <circle cx="32" cy="40" r="2" fill={accent} />
          <circle cx="40" cy="40" r="2" fill={ink} />
        </svg>
      );

    case 'reverse-engineering-pcb':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Hand-drawn PCB rectangle */}
          <path d="M32 22h118l-1 58-118-1Z" stroke={ink} strokeWidth="2" {...c} />
          {/* IC & meandering traces */}
          <path d="M54 38h28v24H54ZM42 44h12M42 56h12M82 44h16l10-10h24M82 56h20l8 12h22" stroke={ink} strokeWidth="1.6" {...c} />
          <circle cx="40" cy="30" r="2.6" stroke={ink} strokeWidth="1.4" fill="none" />
          <circle cx="136" cy="70" r="2.6" stroke={ink} strokeWidth="1.4" fill="none" />
          {/* Magnifying glass overlapping right side */}
          <circle cx="144" cy="48" r="22" stroke={accent} strokeWidth="2.4" fill="#FAF6EC" fillOpacity="0.6" />
          <path d="M160 64l24 22" stroke={accent} strokeWidth="4" {...c} />
          <path d="M132 48h24M144 36v24" stroke={ink} strokeWidth="1.2" opacity="0.55" {...c} />
        </svg>
      );

    case 'water-management-lorawan':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Horizontal water pipe manifold */}
          <path d="M26 36h118v12H26Z" stroke={ink} strokeWidth="2" {...c} />
          {/* 4 drop channels */}
          {[46, 72, 98, 124].map((x) => (
            <g key={x}>
              <path d={`M${x} 48v16`} stroke={ink} strokeWidth="1.8" {...c} />
              <path d={`M${x} 70c-4 6-4 11 0 11s4-5 0-11Z`} stroke={accent} strokeWidth="1.6" {...c} />
            </g>
          ))}
          {/* LoRa antenna mast & arcs on right */}
          <path d="M174 44v34m-10 0h20" stroke={ink} strokeWidth="2" {...c} />
          <circle cx="174" cy="41" r="3.5" stroke={accent} strokeWidth="2" fill="none" />
          <path d="M162 28c-6 5-6 14 0 19M186 28c6 5 6 14 0 19M154 20c-10 10-10 24 0 34M194 20c10 10 10 24 0 34" stroke={accent} strokeWidth="1.6" {...c} />
        </svg>
      );

    case 'smart-cushion':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Cushion perspective slab */}
          <path d="M40 52c8-18 28-24 70-24s62 6 70 24c4 10-4 24-22 28H62c-18-4-26-18-22-28Z" stroke={ink} strokeWidth="2.1" {...c} />
          {/* 4x2 FSR sensor dots */}
          {[72, 98, 124, 150].map((x) => (
            <g key={x}>
              <circle cx={x} cy="46" r="5" stroke={accent} strokeWidth="1.7" fill="none" />
              <circle cx={x} cy="62" r="5" stroke={accent} strokeWidth="1.7" fill="none" />
            </g>
          ))}
          {/* Tiny wireless arcs */}
          <path d="M168 18c8 4 12 10 12 18M178 12c12 6 18 16 18 26" stroke={accent} strokeWidth="1.6" {...c} />
        </svg>
      );

    case 'wireless-coach-comms':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Headset arc & earpiece */}
          <path d="M48 64c-10-18-4-42 18-46s36 10 34 32" stroke={ink} strokeWidth="2.2" {...c} />
          <circle cx="96" cy="54" r="10" stroke={ink} strokeWidth="2" fill="none" />
          {/* Boom mic */}
          <path d="M90 62l-26 16" stroke={ink} strokeWidth="1.9" {...c} />
          <ellipse cx="60" cy="79" rx="5" ry="3.5" stroke={accent} strokeWidth="1.8" fill="none" />
          {/* Audio waves toward charging dock */}
          <path d="M122 40c5 8 5 20 0 28M132 32c8 12 8 32 0 44" stroke={accent} strokeWidth="1.7" {...c} />
          {/* Charging dock */}
          <path d="M154 70h42l-4 12h-34Z" stroke={ink} strokeWidth="1.9" {...c} />
          <path d="M166 56h18v14h-18Z" stroke={ink} strokeWidth="1.6" {...c} />
        </svg>
      );

    case 'robot-companion-pet':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Cute round robot pet head */}
          <rect x="66" y="24" width="88" height="58" rx="24" stroke={ink} strokeWidth="2.2" fill="none" />
          {/* Little ear tabs / antenna */}
          <path d="M84 26l-8-14 14 8M136 26l8-14-14 8" stroke={ink} strokeWidth="1.9" {...c} />
          {/* Friendly eyes */}
          <path d="M90 48c3-6 11-6 14 0M116 48c3-6 11-6 14 0" stroke={accent} strokeWidth="2.4" {...c} />
          {/* Small smile */}
          <path d="M100 63c6 6 14 6 20 0" stroke={ink} strokeWidth="1.9" {...c} />
          {/* Heart floating above */}
          <path d="M174 28c-3-4-9-1-9 4 0 5 9 10 9 10s9-5 9-10c0-5-6-8-9-4Z" stroke={accent} strokeWidth="1.8" {...c} />
        </svg>
      );

    case 'text-projection-ad':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Projector unit on left */}
          <path d="M22 36h40v28H22Z" stroke={ink} strokeWidth="2.1" {...c} />
          <circle cx="62" cy="50" r="8" stroke={accent} strokeWidth="2" fill="none" />
          {/* Widening light beam cone */}
          <path d="M70 42l76-26M70 58l76 26" stroke={accent} strokeWidth="1.7" strokeDasharray="4 3" {...c} />
          {/* Projection display board on right */}
          <path d="M148 16h48v68h-48Z" stroke={ink} strokeWidth="2.1" {...c} />
          <path d="M158 34h28M158 46h22M158 58h26" stroke={accent} strokeWidth="2.1" {...c} />
        </svg>
      );

    case 'boxing-force-pad':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Thai-pad silhouette */}
          <path d="M62 18c26-6 66-6 92 0 12 4 14 14 12 32s-4 28-14 32c-26 6-66 6-90 0-12-4-14-16-12-34s4-26 12-30Z" stroke={ink} strokeWidth="2.2" {...c} />
          {/* Target impact rings */}
          <circle cx="108" cy="50" r="20" stroke={accent} strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
          <circle cx="108" cy="50" r="9" stroke={accent} strokeWidth="2" fill="none" />
          {/* Comic impact burst ticks */}
          <path d="M108 18v10M108 72v10M74 50h12M130 50h12M84 26l7 7M132 26l-7 7M84 74l7-7M132 74l-7-7" stroke={accent} strokeWidth="1.8" {...c} />
        </svg>
      );

    case 'bluetooth-emv-card':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Smart card outline */}
          <rect x="42" y="20" width="136" height="62" rx="9" stroke={ink} strokeWidth="2.2" fill="none" />
          {/* EMV chip */}
          <rect x="62" y="42" width="26" height="20" rx="3" stroke={accent} strokeWidth="1.9" fill="none" />
          <path d="M75 42v20M62 52h26" stroke={accent} strokeWidth="1.3" {...c} />
          {/* Contactless BLE wave arcs */}
          <path d="M138 40c6 5 6 15 0 20M148 32c10 9 10 27 0 36" stroke={accent} strokeWidth="1.9" {...c} />
          <path d="M64 30h34" stroke={ink} strokeWidth="1.5" opacity="0.6" {...c} />
          <path d="M64 72h56" stroke={ink} strokeWidth="1.2" opacity="0.45" {...c} />
        </svg>
      );

    case 'rgb-light-panels':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Cluster of 3 interlocking hex tiles */}
          <path d="M66 36l16-14h24l16 14-16 14H82Z" stroke={ink} strokeWidth="2" {...c} />
          <path d="M106 50l16-14h24l16 14-16 14h-24Z" stroke={accent} strokeWidth="2.1" {...c} />
          <path d="M66 64l16-14h24l16 14-16 14H82Z" stroke={ink} strokeWidth="2" {...c} />
          {/* Sparkle glow rays */}
          <path d="M174 28l8-6M180 42h10M44 46l-10-4M44 68l-10 4" stroke={accent} strokeWidth="1.7" {...c} />
        </svg>
      );

    case 'rgb-night-lamp':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Lamp body cylinder */}
          <rect x="86" y="34" width="48" height="44" rx="12" stroke={ink} strokeWidth="2.1" fill="none" />
          <path d="M78 78h64l-4 8H82Z" stroke={ink} strokeWidth="2" {...c} />
          {/* Warm glow rays */}
          <path d="M110 12v14M74 22l10 10M146 22l-10 10M56 50h16M148 50h16" stroke={accent} strokeWidth="1.9" {...c} />
          {/* Tiny Wi-Fi arcs */}
          <path d="M168 30c5-4 13-4 18 0M172 36c3-2 7-2 10 0" stroke={accent} strokeWidth="1.5" {...c} />
        </svg>
      );

    case 'remote-equipment-control':
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Wall smart socket box */}
          <rect x="74" y="18" width="72" height="66" rx="12" stroke={ink} strokeWidth="2.2" fill="none" />
          {/* Plug prongs & ground hole */}
          <path d="M96 36v14M124 36v14" stroke={ink} strokeWidth="3" {...c} />
          <circle cx="110" cy="64" r="5" stroke={ink} strokeWidth="2" fill="none" />
          {/* Power status LED */}
          <circle cx="110" cy="28" r="3" fill={accent} />
          {/* Wireless arcs left & right */}
          <path d="M56 38c-7 8-7 20 0 28M44 30c-12 12-12 32 0 44M164 38c7 8 7 20 0 28M176 30c12 12 12 32 0 44" stroke={accent} strokeWidth="1.7" {...c} />
        </svg>
      );

    case 'golf-swing-coach':
    default:
      return (
        <svg viewBox="0 0 220 100" className="h-full w-full" aria-hidden="true">
          {/* Dashed swing arc */}
          <path d="M56 20c18 46 60 66 112 52" stroke={accent} strokeWidth="2" strokeDasharray="5 4" {...c} />
          {/* Club shaft & driver head */}
          <path d="M72 16l34 62" stroke={ink} strokeWidth="2.4" {...c} />
          <path d="M104 76c6-2 16 0 18 6s-8 8-16 6Z" stroke={ink} strokeWidth="2" {...c} />
          {/* Golf ball & tiny dimples */}
          <circle cx="144" cy="78" r="6" stroke={ink} strokeWidth="1.9" fill="none" />
          {/* Impact motion ticks */}
          <path d="M156 68l16-8M160 78h16" stroke={accent} strokeWidth="1.7" {...c} />
          {/* Angle arc */}
          <path d="M84 40c8-4 15-3 22 2" stroke={accent} strokeWidth="1.4" {...c} />
        </svg>
      );
  }
}

export const ProjectSketchCard = memo(function ProjectSketchCard({
  project,
}: {
  project: EngineeringProject;
}) {
  const meta = SKETCH_META[project.id] ?? FALLBACK_META;
  const tilts = [-1.4, 1.1, -0.7, 1.3];
  const tilt = tilts[(project.index - 1) % tilts.length];
  const hoverTilt = tilt < 0 ? Number((tilt + 1.4).toFixed(1)) : Number((tilt - 1.4).toFixed(1));
  const cardStyle = {
    '--sketch-tilt': `${tilt}deg`,
    '--sketch-hover-tilt': `${hoverTilt}deg`,
  } as CSSProperties;
  const tapePositions = [
    'left-1/2 -translate-x-1/2 -rotate-[2deg]',
    'left-5 -rotate-[12deg]',
    'right-5 rotate-[11deg]',
  ];
  const tapePos = tapePositions[(project.index - 1) % tapePositions.length];
  const twinCornerTape = project.index % 4 === 0;
  const patternMode = (project.index - 1) % 3;

  const gridStyle: CSSProperties =
    patternMode === 0
      ? {
          backgroundImage: 'radial-gradient(rgba(30, 40, 68, 0.14) 0.9px, transparent 0.9px)',
          backgroundSize: '12px 12px',
        }
      : patternMode === 1
        ? {
            backgroundImage:
              'linear-gradient(rgba(30, 46, 78, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 46, 78, 0.06) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }
        : {
            backgroundImage:
              'repeating-linear-gradient(180deg, transparent 0px, transparent 15px, rgba(40, 36, 28, 0.06) 15px, rgba(40, 36, 28, 0.06) 16px)',
          };

  return (
    <div
      data-testid="project-sketch-card"
      style={cardStyle}
      className="group/sketch isolate relative h-full max-h-[176px] min-h-[104px] w-full [transform:rotate(var(--sketch-tilt))] transition-transform duration-300 ease-out hover:[transform:translate3d(0,-2px,0)_rotate(var(--sketch-hover-tilt))] motion-reduce:transition-none"
    >
      {/* Subtle backing archival slip sheet for stacked paper depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-0 translate-x-[3px] translate-y-[4px] rotate-[1.2deg] rounded-[4px] border border-[#2A241C]/14 bg-[#EFE8D7] shadow-[0_6px_14px_rgba(18,14,10,0.18)]"
      />

      {/* Translucent torn masking tape (SVG path avoids Chromium preserve-3d clip-path cutout bugs) */}
      {twinCornerTape ? (
        <>
          <TornTapeSvg className="absolute -top-[6px] left-3 z-20 h-[12px] w-[32px] -rotate-[18deg]" />
          <TornTapeSvg className="absolute -top-[6px] right-3 z-20 h-[12px] w-[32px] rotate-[16deg]" />
        </>
      ) : (
        <TornTapeSvg className={`absolute -top-[7px] z-20 h-[13px] w-[44px] ${tapePos}`} />
      )}

      {/* Archival taped sketch card */}
      <div
        style={gridStyle}
        className="relative z-10 flex h-full w-full flex-col justify-between overflow-hidden rounded-[4px] border border-[#2A241C]/22 bg-[#FAF6EC] px-3.5 pt-2.5 pb-1.5 shadow-[0_8px_18px_rgba(18,14,10,0.22),0_1.5px_3px_rgba(18,14,10,0.14),inset_0_1px_0_rgba(255,255,255,0.82)] transition-shadow duration-300 group-hover/sketch:shadow-[0_12px_24px_rgba(18,14,10,0.26),0_2px_5px_rgba(18,14,10,0.14),inset_0_1px_0_rgba(255,255,255,0.9)]"
      >
        {/* Soft warm parchment edge vignette inside the index card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_92%_88%_at_50%_46%,transparent_58%,rgba(132,108,74,0.12)_100%)]"
        />

        {/* Subtle rough corner frame line & hand-drafted registration ticks */}
        <svg
          viewBox="0 0 240 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] opacity-40"
        >
          <path
            d="M2 3C78 1 164 2 238 3c1 36 0 76-1 114-74 2-158 1-234-1C1 78 2 40 2 3Z"
            fill="none"
            stroke={meta.ink}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 10h6M5 0v7M234 10h6M235 0v7M0 110h6M5 113v7M234 110h6M235 113v7"
            fill="none"
            stroke={meta.accent}
            strokeWidth="0.95"
            opacity="0.55"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 min-h-0 flex-1">
          <ProjectSketchSvg projectId={project.id} ink={meta.ink} accent={meta.accent} />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 pt-0.5 border-t border-[#2A241C]/8">
          <span className="font-mono-tech text-[12px] uppercase tracking-[0.09em] text-[#6E695E]">
            fig. {String(project.index).padStart(2, '0')}
          </span>
          <span
            style={{color: meta.accent}}
            className="font-handwriting text-[16px] font-bold leading-none"
          >
            {meta.caption}
          </span>
        </div>
      </div>
    </div>
  );
});
