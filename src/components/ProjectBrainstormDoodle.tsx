import {memo} from 'react';
import type {EngineeringProject} from '../types/journal';

const GRAPHITE = '#4E4B45';
const GRAPHITE_WASH = 'rgba(78,75,69,0.09)';

function SketchBox({
  x,
  y,
  w,
  h,
  stroke = GRAPHITE,
  fill = 'none',
  dashed = false,
  hatch = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke?: string;
  fill?: string;
  dashed?: boolean;
  hatch?: boolean;
}) {
  const x2 = x + w;
  const y2 = y + h;
  const mx = x + w * 0.5;
  const my = y + h * 0.5;
  const mainPath = `M${x - 1} ${y + 0.6} Q${mx} ${y - 0.9} ${x2 + 1.2} ${y - 0.4} Q${x2 - 0.5} ${my} ${x2 + 0.6} ${y2 + 0.8} Q${mx} ${y2 - 0.6} ${x - 0.8} ${y2 + 0.4} Q${x + 0.8} ${my} ${x + 0.2} ${y - 0.9}`;
  const pass2 = `M${x + 1} ${y + 1.4} L${x2 - 0.5} ${y + 0.8} L${x2 - 1} ${y2 - 0.5} L${x + 0.5} ${y2 - 0.8} Z`;

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {fill !== 'none' ? <path d={pass2} fill={fill} stroke="none" /> : null}
      {/* Faint archival bottom-right graphite wash for subtle sketched depth */}
      <path
        d={`M${x + 4} ${y2 - 2} L${x2 - 1} ${y2 - 2} L${x2 - 1} ${y + 4}`}
        stroke={stroke}
        strokeWidth="2.2"
        opacity="0.09"
      />
      {hatch ? (
        <path
          d={`M${x + 3} ${y2 - 3}l4-4M${x + 7} ${y2 - 2}l5-5M${x + 12} ${y2 - 2}l4-4M${x2 - 9} ${y + 6}l5-4M${x2 - 14} ${y + 5}l4-3`}
          stroke={stroke}
          strokeWidth="0.9"
          opacity="0.38"
        />
      ) : null}
      <path d={mainPath} stroke={stroke} strokeWidth="1.55" strokeDasharray={dashed ? '4 3' : undefined} />
      {!dashed ? (
        <>
          <path d={pass2} stroke={stroke} strokeWidth="0.82" opacity="0.4" />
          {/* Classic hand-drafted corner overshoot ticks */}
          <path
            d={`M${x - 2.4} ${y + 0.5}h2.4M${x + 0.3} ${y - 2.4}v2.4M${x2} ${y2 + 0.3}h2.4M${x2 + 0.2} ${y2}v2.4`}
            stroke={stroke}
            strokeWidth="0.7"
            opacity="0.32"
          />
        </>
      ) : null}
    </g>
  );
}

function SketchCircle({
  cx,
  cy,
  r,
  stroke = GRAPHITE,
  fill = 'none',
  dashed = false,
}: {
  cx: number;
  cy: number;
  r: number;
  stroke?: string;
  fill?: string;
  dashed?: boolean;
}) {
  const k = r * 0.56;
  const loop = `M${cx} ${cy - r} C${cx + k + 1} ${cy - r - 0.6}, ${cx + r + 0.8} ${cy - k}, ${cx + r - 0.4} ${cy + 0.5} C${cx + r + 0.4} ${cy + k + 1}, ${cx + k} ${cy + r + 0.8}, ${cx - 0.5} ${cy + r - 0.4} C${cx - k - 1} ${cy + r + 0.5}, ${cx - r - 0.7} ${cy + k}, ${cx - r + 0.5} ${cy - 0.4} C${cx - r - 0.5} ${cy - k - 1}, ${cx - k} ${cy - r + 0.7}, ${cx + 1.2} ${cy - r + 0.6}`;
  const arc2 = `M${cx - r * 0.72} ${cy - r * 0.62} C${cx - r * 0.2} ${cy - r * 1.05}, ${cx + r * 0.82} ${cy - r * 0.85}, ${cx + r * 0.92} ${cy + r * 0.12}`;
  const shadowCrescent = `M${cx + r * 0.22} ${cy + r * 0.88} A${r} ${r} 0 0 0 ${cx + r * 0.86} ${cy - r * 0.18}`;

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path
        d={loop}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.55"
        strokeDasharray={dashed ? '3.5 2.5' : undefined}
      />
      {!dashed ? (
        <>
          <path d={arc2} stroke={stroke} strokeWidth="0.82" opacity="0.42" />
          <path d={shadowCrescent} stroke={stroke} strokeWidth="1.9" opacity="0.11" />
          <path
            d={`M${cx - r - 2.6} ${cy}h2.2M${cx + r + 0.4} ${cy}h2.2M${cx} ${cy - r - 2.6}v2.2M${cx} ${cy + r + 0.4}v2.2`}
            stroke={stroke}
            strokeWidth="0.65"
            opacity="0.28"
          />
        </>
      ) : null}
    </g>
  );
}

function IdeaBulbGlyph({x = 12, y = 10, color = GRAPHITE}: {x?: number; y?: number; color?: string}) {
  return (
    <g transform={`translate(${x}, ${y})`} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M8.2 14.2c-3.1-1.9-4.3-5.9-2.1-9.1 1.4-2.5 5.1-3.4 7.7-1.9 2.5 1.4 3.4 5.1 1.7 7.8-1 1.6-1.9 2-2.2 3.2l-5.1 0Z"
        fill="rgba(233,196,75,0.14)"
        stroke={color}
        strokeWidth="1.45"
      />
      <path
        d="M9.4 13.5c-2.2-1.5-2.8-4.4-1.4-6.9"
        fill="none"
        stroke={color}
        strokeWidth="0.85"
        opacity="0.48"
      />
      {/* Delicate coiled filament */}
      <path
        d="M9.5 12.2l0.6-2.4 0.8 1.5 0.8-1.5 0.6 2.4"
        fill="none"
        stroke={color}
        strokeWidth="0.8"
        opacity="0.58"
      />
      <path
        d="M8.6 16.9l4.1-0.2M9.2 18.8l3 0.1M10.5 0.2l0.1 2.4M2.8 4.1l2 1.6M18.2 3.9l-1.9 1.7M1.2 10.2h2M17.8 10.1h2"
        fill="none"
        stroke={color}
        strokeWidth="1.15"
        opacity="0.72"
      />
    </g>
  );
}

function SketchArrow({
  d,
  tip,
  color = GRAPHITE,
  dashed = false,
}: {
  d: string;
  tip: string;
  color?: string;
  dashed?: boolean;
}) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" opacity="0.88">
      <path d={d} strokeWidth="1.45" strokeDasharray={dashed ? '4 3' : undefined} />
      <path d={d} strokeWidth="0.72" opacity="0.34" transform="translate(0.5, 0.7)" />
      <path d={tip} strokeWidth="1.5" />
      <path d={tip} strokeWidth="0.65" opacity="0.3" transform="translate(-0.4, 0.5)" />
    </g>
  );
}

function PencilMarginDoodles({color = GRAPHITE}: {color?: string}) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" opacity="0.44">
      {/* Hand-drawn sparkle star, drafting ticks & soft margin brackets */}
      <path d="M122 14l1.5-4 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5Z" strokeWidth="1" />
      <path d="M352 16l1-2.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1Z" strokeWidth="0.85" opacity="0.72" />
      <path d="M254 17c3-2 7-2 10 0" strokeWidth="1.05" />
      <path d="M21 101c28-1.5 56 1 82-0.5" strokeWidth="0.95" strokeDasharray="6 3" />
      <path d="M24 104c18-0.8 36 0.6 54-0.4" strokeWidth="0.65" opacity="0.52" />
      {/* Subtle corner drafting registration brackets */}
      <path d="M5 10V4h6M375 10V4h-6M5 99v6h6M375 99v6h-6" strokeWidth="0.85" opacity="0.45" />
      {/* Tiny margin callout dots */}
      <circle cx="192" cy="14" r="1.2" fill={color} opacity="0.35" stroke="none" />
      <circle cx="198" cy="14" r="0.9" fill={color} opacity="0.25" stroke="none" />
      <circle cx="316" cy="99" r="1.1" fill={color} opacity="0.3" stroke="none" />
      <path d="M322 99h28m-28-2v4m28-4v4" strokeWidth="0.75" opacity="0.4" />
    </g>
  );
}

function ProjectConceptDoodleSvg({project}: {project: EngineeringProject}) {
  const c = {
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  const ink = GRAPHITE;
  const blue = GRAPHITE;
  const coral = GRAPHITE;
  const pencil = GRAPHITE;
  const mint = GRAPHITE;
  const txt = {
    fontFamily: 'Kalam, cursive',
    fontWeight: 700,
  };

  const renderBody = () => {
    switch (project.id) {
      case 'iq-nano-gimbal':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchCircle cx={62} cy={50} r={21} stroke={ink} />
              <path d="M40 50c14-1 30 1 44-0.5M62 28c-1 14 1 30-0.5 44" stroke={coral} strokeWidth="1.3" strokeDasharray="3 2" {...c} />
              <path d="M47 36c9-7 21-7 30 0" stroke={blue} strokeWidth="1.45" {...c} />

              <SketchArrow d="M96 52c14-6 26-6 38 0" tip="M128 48l6 4-6 4" color={blue} />

              <path d="M144 33h12l1-7h11l1 7h21" stroke={blue} strokeWidth="1.45" {...c} />
              <path d="M144 43h26l1-7h11l1 7h7" stroke={ink} strokeWidth="1.35" {...c} />
              <SketchBox x={148} y={51} w={46} h={22} stroke={ink} fill="rgba(255,255,255,0.4)" hatch />

              <SketchArrow d="M204 52c14 5 26 5 38 0" tip="M236 48l6 4-6 4" color={coral} />

              <SketchCircle cx={276} cy={46} r={14} stroke={ink} />
              <SketchCircle cx={276} cy={46} r={5} stroke={coral} />
              <path d="M300 32c10 6 12 20 2 28m-2-5l1 5 5-1" stroke={blue} strokeWidth="1.55" {...c} />
              <path d="M326 42l8 8 15-16" stroke={mint} strokeWidth="2.1" {...c} />
            </g>
            <text x="20" y="92" fill={ink} fontSize="11.5" {...txt} transform="rotate(-2 20 92)">
              3-axis + CoG idea
            </text>
            <text x="154" y="66" fill={blue} fontSize="11" {...txt}>
              H7 FOC
            </text>
            <text x="142" y="92" fill={pencil} fontSize="11" {...txt}>
              CS1/2/3 slots
            </text>
            <text x="260" y="92" fill={mint} fontSize="11.5" {...txt} transform="rotate(-1 260 92)">
              3x BLDC smooth!
            </text>
          </>
        );

      case 'iq-glider-control':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M34 52c10-12 36-14 66-7 9 3 10 10 0 13-30 7-56 5-66-6Z" stroke={ink} strokeWidth="1.65" {...c} />
              <path d="M38 52c14 5 40 5 58 1" stroke={ink} strokeWidth="0.85" opacity="0.45" {...c} />
              <path d="M32 45l-8-7m8 19l-8 7" stroke={ink} strokeWidth="1.5" {...c} />
              <path d="M18 76c14-4 28 4 42 0s28-4 44 0" stroke={blue} strokeWidth="1.25" opacity="0.65" {...c} />

              <SketchArrow d="M114 52c14-5 24-5 36 0" tip="M144 48l6 4-6 4" color={blue} />

              <SketchBox x={160} y={29} w={66} h={40} stroke={coral} fill="rgba(255,255,255,0.35)" dashed />

              <SketchArrow d="M236 52c14 5 24 5 36 0" tip="M266 48l6 4-6 4" color={mint} />

              <path d="M286 58l22-14 10 12-20 8Z" stroke={blue} strokeWidth="1.6" {...c} />
              <path d="M291 56l15-9" stroke={blue} strokeWidth="0.85" opacity="0.45" {...c} />
              <path d="M298 30c12-6 24-2 30 8m-6-2l6 2 1-6" stroke={coral} strokeWidth="1.45" {...c} />
              <path d="M336 46l7 7 14-14" stroke={mint} strokeWidth="2.1" {...c} />
            </g>
            <text x="24" y="95" fill={ink} fontSize="11" {...txt}>
              marine glider
            </text>
            <text x="168" y="45" fill={coral} fontSize="10.5" {...txt}>
              RC = 0?
            </text>
            <text x="167" y="63" fill={ink} fontSize="10" {...txt}>
              RS485 cut!
            </text>
            <text x="158" y="88" fill={pencil} fontSize="11" {...txt}>
              safe interlock
            </text>
            <text x="282" y="92" fill={mint} fontSize="11" {...txt}>
              PX4 + CAN 1M
            </text>
          </>
        );

      case 'gasoline-thrust-bench':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M56 26l18 18-18 18-18-18Z" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M56 29l15 15-15 15-15-15Z" stroke={ink} strokeWidth="0.8" opacity="0.4" {...c} />
              <path d="M38 44h36" stroke={coral} strokeWidth="1.35" strokeDasharray="3 2" {...c} />
              <path d="M56 62v10m-7 0h14m-10 4h6" stroke={blue} strokeWidth="1.5" {...c} />

              <SketchArrow d="M96 48c14-5 24-5 36 0" tip="M126 44l6 4-6 4" color={blue} />

              <SketchBox x={142} y={28} w={66} h={40} stroke={ink} fill="rgba(255,255,255,0.4)" hatch />

              <SketchArrow d="M218 48c14 5 24 5 36 0" tip="M248 44l6 4-6 4" color={coral} />

              <path d="M266 66c0-14 0-26 1-40m-1 40c18 0 36 0 54-1" stroke={ink} strokeWidth="1.45" {...c} />
              <path d="M270 62c14-4 24-15 42-28" stroke={coral} strokeWidth="2" {...c} />
              <SketchBox x={330} y={28} w={24} h={30} stroke={blue} />
              <path d="M335 38h14M335 45h14M335 51h10" stroke={pencil} strokeWidth="1.2" {...c} />
            </g>
            <text x="20" y="95" fill={ink} fontSize="11" {...txt}>
              300kg + GND fix
            </text>
            <text x="152" y="44" fill={blue} fontSize="10.5" {...txt}>
              HX711
            </text>
            <text x="149" y="62" fill={ink} fontSize="10" {...txt}>
              tare → 0.0
            </text>
            <text x="144" y="88" fill={pencil} fontSize="11" {...txt}>
              57.6k DAQ
            </text>
            <text x="272" y="92" fill={mint} fontSize="11" {...txt}>
              thrust + CSV log
            </text>
          </>
        );

      case 'hv-bms-design-review':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M44 26h26M49 34h16M44 42h26M49 50h16M44 58h26M49 66h16" stroke={ink} strokeWidth="1.85" {...c} />
              <path d="M43 24l0 44M71 24l0 44" stroke={pencil} strokeWidth="0.8" opacity="0.4" {...c} />

              <SketchArrow d="M108 48c14-5 24-5 36 0" tip="M138 44l6 4-6 4" color={blue} />

              <SketchCircle cx={174} cy={44} r={14} stroke={blue} />
              <path d="M184 54l10 10" stroke={blue} strokeWidth="2.1" {...c} />
              <path d="M167 44h14M174 37v14" stroke={coral} strokeWidth="1.35" {...c} />
              <path d="M210 24c1 14-1 30 0 44" stroke={coral} strokeWidth="1.45" strokeDasharray="4 3" {...c} />

              <SketchArrow d="M224 48c14 5 24 5 36 0" tip="M254 44l6 4-6 4" color={mint} />

              <path d="M272 48h16l18-12m4 12h16" stroke={ink} strokeWidth="1.8" {...c} />
              <SketchCircle cx={290} cy={48} r={3} stroke={coral} fill={coral} />
              <SketchCircle cx={310} cy={48} r={3} stroke={blue} fill={blue} />
              <path d="M334 42l7 7 14-14" stroke={mint} strokeWidth="2.1" {...c} />
            </g>
            <text x="76" y="42" fill={coral} fontSize="12" {...txt}>
              100V!
            </text>
            <text x="26" y="92" fill={ink} fontSize="11" {...txt}>
              24S cell stack
            </text>
            <text x="150" y="90" fill={pencil} fontSize="11" {...txt}>
              pre-fab audit
            </text>
            <text x="272" y="92" fill={mint} fontSize="11" {...txt}>
              safe FET cutoff
            </text>
          </>
        );

      case 'drone-attachment-machine':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M38 38c14-1 30 1 44-1M44 38l-6 18M76 38l6 18" stroke={ink} strokeWidth="1.7" {...c} />
              <path d="M28 32c6-1 14-1 20 0M72 32c6-1 14-1 20 0" stroke={coral} strokeWidth="1.6" {...c} />

              <SketchArrow d="M104 48c14-5 24-5 36 0" tip="M134 44l6 4-6 4" color={blue} />

              <path d="M150 30c-1 13 1 25 0 38M226 30c1 13-1 25 0 38" stroke={ink} strokeWidth="1.65" {...c} />
              <path d="M152 38h22m-4-3l4 3-4 3M224 38h-22m4-3l-4 3 4 3" stroke={blue} strokeWidth="1.5" {...c} />
              <path d="M152 54h22m-4-3l4 3-4 3M224 54h-22m4-3l-4 3 4 3" stroke={coral} strokeWidth="1.5" {...c} />
              <SketchBox x={178} y={34} w={20} h={24} stroke={ink} hatch />

              <SketchArrow d="M240 48c14 5 24 5 36 0" tip="M270 44l6 4-6 4" color={mint} />

              <SketchCircle cx={304} cy={44} r={14} stroke={coral} dashed />
              <path d="M328 42l7 7 14-14" stroke={mint} strokeWidth="2.1" {...c} />
            </g>
            <text x="26" y="88" fill={ink} fontSize="11" {...txt}>
              drone dock
            </text>
            <text x="152" y="90" fill={pencil} fontSize="11" {...txt}>
              2x4 sync plan
            </text>
            <text x="294" y="48" fill={coral} fontSize="10" {...txt}>
              STOP
            </text>
            <text x="282" y="90" fill={mint} fontSize="11" {...txt}>
              MQTT + latch ✓
            </text>
          </>
        );

      case 'drone-anc-feasibility':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M34 36c14-8 28 8 42 0s14-8 24 0" stroke={ink} strokeWidth="1.7" {...c} />
              <path d="M36 58c8-12 16 12 24 0s16-12 24 0" stroke={coral} strokeWidth="1.6" {...c} />

              <SketchArrow d="M108 50c14-5 24-5 36 0" tip="M138 46l6 4-6 4" color={blue} />

              <SketchCircle cx={176} cy={46} r={18} stroke={blue} fill="rgba(255,255,255,0.4)" />
              <path d="M198 48c7 10 14-10 21 0s14 10 21 0" stroke={coral} strokeWidth="1.5" strokeDasharray="3 2" {...c} />

              <SketchArrow d="M248 50c14 5 24 5 36 0" tip="M278 46l6 4-6 4" color={mint} />

              <path d="M294 48c19-1 39 1 58-0.5" stroke={mint} strokeWidth="2.2" {...c} />
              <path d="M312 36l6-6m16 6l6-6" stroke={blue} strokeWidth="1.35" {...c} />
            </g>
            <text x="26" y="92" fill={ink} fontSize="11" {...txt}>
              prop tone noise
            </text>
            <text x="161" y="49" fill={blue} fontSize="10.5" {...txt}>
              FxLMS
            </text>
            <text x="158" y="90" fill={pencil} fontSize="11" {...txt}>
              +180° flip
            </text>
            <text x="292" y="90" fill={mint} fontSize="11" {...txt}>
              quiet rig test
            </text>
          </>
        );

      case 'trescare':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={44} y={30} w={28} h={32} stroke={ink} hatch />
              <path d="M51 22c5-1 9 1 14 0M51 70c5 1 9-1 14 0" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M47 46h6l3-8 4 14 4-14 3 8h5" stroke={coral} strokeWidth="1.6" {...c} />

              <SketchArrow d="M92 48c14-5 24-5 36 0" tip="M122 44l6 4-6 4" color={blue} />

              <path d="M164 34a13 13 0 1 0 14 18 10 10 0 0 1-14-18Z" stroke={blue} strokeWidth="1.5" fill={GRAPHITE_WASH} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M148 64h14v-10h8v10h22v-10h8v10h12" stroke={pencil} strokeWidth="1.4" {...c} />

              <SketchArrow d="M224 48c14 5 24 5 36 0" tip="M254 44l6 4-6 4" color={mint} />

              <path d="M276 54h38c6 0 9-4 8-9-1-4-5-6-9-6-2-6-9-9-15-6-5 2-7 6-7 9-5 0-9 3-9 7 0 3 2 5 6 5Z" stroke={blue} strokeWidth="1.55" {...c} />
              <path d="M280 51h30" stroke={blue} strokeWidth="0.8" opacity="0.4" {...c} />
              <SketchCircle cx={338} cy={40} r={7} stroke={coral} />
              <path d="M338 47v11" stroke={coral} strokeWidth="1.55" {...c} />
            </g>
            <text x="24" y="92" fill={ink} fontSize="11" {...txt}>
              4-vital watch
            </text>
            <text x="180" y="38" fill={blue} fontSize="12" {...txt}>
              zZz
            </text>
            <text x="148" y="90" fill={pencil} fontSize="11" {...txt}>
              sleep schedule
            </text>
            <text x="274" y="90" fill={mint} fontSize="11" {...txt}>
              AWS + 10cm UWB
            </text>
          </>
        );

      case 'smarttee':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchCircle cx={62} cy={30} r={8} stroke={ink} />
              <path d="M62 38c-1 9 1 19 0 28M50 66c8-1 16 1 24 0" stroke={ink} strokeWidth="1.7" {...c} />
              <path d="M28 30c7 1 15-1 22 0" stroke={coral} strokeWidth="1.45" strokeDasharray="3 2" {...c} />

              <SketchArrow d="M96 48c14-5 24-5 36 0" tip="M126 44l6 4-6 4" color={blue} />

              <path d="M164 28v38m-5-33l5-5 5 5m-10 28l5 5 5-5" stroke={blue} strokeWidth="1.6" {...c} />
              <path d="M192 54l16-16" stroke={coral} strokeWidth="1.75" {...c} />

              <SketchArrow d="M226 48c14 5 24 5 36 0" tip="M256 44l6 4-6 4" color={mint} />

              <path d="M276 26v42m0-34h8m-8 10h6m-6 10h8" stroke={ink} strokeWidth="1.5" {...c} />
              <SketchBox x={306} y={28} w={22} h={36} stroke={blue} hatch />
              <SketchCircle cx={317} cy={59} r={1.6} stroke={blue} fill={blue} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              ToF sees ball
            </text>
            <text x="190" y="34" fill={coral} fontSize="10.5" {...txt}>
              tilt?
            </text>
            <text x="152" y="90" fill={pencil} fontSize="11" {...txt}>
              Z-lift + safety
            </text>
            <text x="276" y="90" fill={mint} fontSize="11" {...txt}>
              height profiles
            </text>
          </>
        );

      case 'darkhive':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={36} y={36} w={26} h={16} stroke={coral} />
              <path d="M62 41h3v6h-3" stroke={coral} strokeWidth="1.5" {...c} />

              <SketchArrow d="M84 46c14-5 24-5 36 0" tip="M114 42l6 4-6 4" color={blue} />

              <path d="M134 62h18l10-16h24l12-16h26" stroke={blue} strokeWidth="1.8" {...c} />

              <SketchArrow d="M236 46c14 5 24 5 36 0" tip="M266 42l6 4-6 4" color={mint} />

              <SketchBox x={284} y={34} w={30} h={18} stroke={mint} fill={GRAPHITE_WASH} hatch />
              <path d="M314 40h3v6h-3" stroke={mint} strokeWidth="1.5" {...c} />
              <path d="M300 37l-4 7h5l-3 6" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M328 40l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="41" y="48" fill={coral} fontSize="10" {...txt}>
              0V!
            </text>
            <text x="24" y="88" fill={ink} fontSize="11" {...txt}>
              dead pack wake
            </text>
            <text x="142" y="34" fill={pencil} fontSize="10.5" {...txt}>
              pre-chg → 15V
            </text>
            <text x="146" y="90" fill={pencil} fontSize="11" {...txt}>
              45W USB-C PD
            </text>
            <text x="282" y="90" fill={mint} fontSize="11" {...txt}>
              smart gauge ✓
            </text>
          </>
        );

      case 'smart-obd-tracker':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M36 32c11-1 21 1 32 0l-4 18c-8 1-16-1-24 0Z" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M44 39h4M52 39h4M60 39h4" stroke={blue} strokeWidth="1.4" {...c} />
              <path d="M32 64h14l4 8 6-8h16" stroke={coral} strokeWidth="1.5" {...c} />

              <SketchArrow d="M88 48c14-5 24-5 36 0" tip="M118 44l6 4-6 4" color={blue} />

              <SketchBox x={136} y={32} w={32} h={22} stroke={blue} hatch />
              <path d="M152 37v12M146 43h12" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M174 44c14 1 28-1 42 0" stroke={ink} strokeWidth="1.4" strokeDasharray="3 2" {...c} />

              <SketchArrow d="M226 48c14 5 24 5 36 0" tip="M256 44l6 4-6 4" color={mint} />

              <SketchCircle cx={286} cy={38} r={8} stroke={coral} />
              <path d="M286 46v14" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M304 34c6 5 6 13 0 18M312 29c9 7 9 20 0 28" stroke={blue} strokeWidth="1.5" {...c} />
            </g>
            <text x="22" y="92" fill={ink} fontSize="11" {...txt}>
              OBD + crank dip
            </text>
            <text x="142" y="90" fill={pencil} fontSize="11" {...txt}>
              backup bat + queue
            </text>
            <text x="274" y="90" fill={mint} fontSize="11" {...txt}>
              LTE → AWS IoT
            </text>
          </>
        );

      case 'rv-automation':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M30 56V36c0-4 3-6 8-6h34l12 12v14H30Z" stroke={ink} strokeWidth="1.6" {...c} />
              <SketchCircle cx={44} cy={58} r={5} stroke={ink} fill="#F7F4EC" />
              <SketchCircle cx={72} cy={58} r={5} stroke={ink} fill="#F7F4EC" />

              <SketchArrow d="M94 48c12-4 20-4 30 0" tip="M118 44l6 4-6 4" color={blue} />

              <path d="M132 58c40-1 78 1 118-0.5" stroke={blue} strokeWidth="2.1" {...c} />
              <SketchBox x={138} y={30} w={26} h={16} stroke={ink} />
              <SketchBox x={178} y={30} w={26} h={16} stroke={ink} />
              <SketchBox x={218} y={30} w={26} h={16} stroke={coral} />
              <path d="M151 46v12M191 46v12M231 46v12" stroke={ink} strokeWidth="1.4" {...c} />

              <SketchArrow d="M258 48c12 4 20 4 30 0" tip="M282 44l6 4-6 4" color={mint} />

              <SketchBox x={302} y={28} w={24} h={36} stroke={blue} hatch />
              <path d="M308 39h12M308 47h12M308 55h12" stroke={coral} strokeWidth="1.4" {...c} />
            </g>
            <text x="26" y="90" fill={ink} fontSize="11" {...txt}>
              RV coach wiring
            </text>
            <text x="142" y="42" fill={ink} fontSize="9.5" {...txt}>
              bat
            </text>
            <text x="181" y="42" fill={ink} fontSize="9.5" {...txt}>
              load
            </text>
            <text x="223" y="42" fill={coral} fontSize="9.5" {...txt}>
              gw
            </text>
            <text x="148" y="90" fill={pencil} fontSize="11" {...txt}>
              3-node CAN FD
            </text>
            <text x="292" y="90" fill={mint} fontSize="11" {...txt}>
              remote app
            </text>
          </>
        );

      case 'custom-poe-switch':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M32 34h26l12 12m-38 14h26l12-14h14" stroke={blue} strokeWidth="1.6" {...c} />

              <SketchArrow d="M96 48c12-4 22-4 32 0" tip="M122 44l6 4-6 4" color={blue} />

              <SketchBox x={140} y={26} w={76} h={42} stroke={ink} fill="rgba(255,255,255,0.4)" hatch />

              <SketchArrow d="M226 48c12 4 22 4 32 0" tip="M252 44l6 4-6 4" color={mint} />

              <SketchBox x={272} y={28} w={54} h={36} stroke={ink} />
              <path d="M282 38h10M304 38h10M282 50h10M304 50h10" stroke={coral} strokeWidth="2" {...c} />
              <path d="M336 42l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="28" y="28" fill={ink} fontSize="10.5" {...txt}>
              PD / Aux
            </text>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              dual rail mux
            </text>
            <text x="147" y="43" fill={blue} fontSize="10.5" {...txt}>
              802.3at/bt
            </text>
            <text x="149" y="61" fill={coral} fontSize="10" {...txt}>
              auto class
            </text>
            <text x="146" y="90" fill={pencil} fontSize="11" {...txt}>
              per-port PSE
            </text>
            <text x="274" y="90" fill={mint} fontSize="11" {...txt}>
              7-port GbE+PoE
            </text>
          </>
        );

      case 'reverse-engineering-pcb':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchCircle cx={54} cy={42} r={14} stroke={ink} />
              <path d="M64 52l12 12" stroke={ink} strokeWidth="2.1" {...c} />
              <path d="M46 42h16M54 34v16" stroke={coral} strokeWidth="1.3" {...c} />

              <SketchArrow d="M92 48c14-5 24-5 36 0" tip="M122 44l6 4-6 4" color={blue} />

              <path d="M138 56h18l8-18h20l8 18h20" stroke={blue} strokeWidth="1.7" {...c} />
              <SketchCircle cx={156} cy={56} r={2.5} stroke={coral} fill={coral} />
              <SketchCircle cx={184} cy={38} r={2.5} stroke={coral} fill={coral} />
              <SketchCircle cx={212} cy={56} r={2.5} stroke={coral} fill={coral} />

              <SketchArrow d="M224 48c14 5 24 5 36 0" tip="M254 44l6 4-6 4" color={mint} />

              <path d="M276 34h38l-6 10h-38Z" stroke={ink} strokeWidth="1.45" {...c} />
              <path d="M276 46h38l-6 10h-38Z" stroke={blue} strokeWidth="1.45" {...c} />
              <path d="M276 58h38l-6 10h-38Z" stroke={coral} strokeWidth="1.45" {...c} />
              <path d="M326 42l7 7 14-14" stroke={mint} strokeWidth="2.1" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              board teardown
            </text>
            <text x="148" y="90" fill={pencil} fontSize="11" {...txt}>
              Altium netlist
            </text>
            <text x="272" y="90" fill={mint} fontSize="11" {...txt}>
              Gerber + BOM ✓
            </text>
          </>
        );

      case 'water-management-lorawan':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M34 30h48M34 40h48M34 50h48M34 60h48" stroke={blue} strokeWidth="1.5" {...c} />
              <path d="M58 46c-4 6-4 9 0 9s4-3 0-9Z" stroke={coral} strokeWidth="1.4" fill={GRAPHITE_WASH} />

              <SketchArrow d="M94 46c14-5 24-5 36 0" tip="M124 42l6 4-6 4" color={blue} />

              <SketchCircle cx={164} cy={46} r={14} stroke={ink} />
              <path d="M156 38l16 16M172 38l-16 16" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M196 34v14l8 5" stroke={blue} strokeWidth="1.5" {...c} />
              <SketchCircle cx={196} cy={46} r={14} stroke={pencil} dashed />

              <SketchArrow d="M224 46c14 5 24 5 36 0" tip="M254 42l6 4-6 4" color={mint} />

              <path d="M282 64V32m-7 8l7-10 7 10" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M296 30c6 5 6 13 0 18M304 25c9 7 9 20 0 28" stroke={coral} strokeWidth="1.5" {...c} />
              <path d="M322 52h32c4 0 6-3 5-7-1-3-4-5-7-5-2-5-7-7-12-5-4 2-6 5-6 7-4 0-7 2-7 5 0 3 2 5 5 5Z" stroke={blue} strokeWidth="1.5" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              4x flow + leak?
            </text>
            <text x="144" y="90" fill={pencil} fontSize="11" {...txt}>
              valve + timeout
            </text>
            <text x="278" y="90" fill={mint} fontSize="11" {...txt}>
              LoRa → TagoIO
            </text>
          </>
        );

      case 'smart-cushion':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={34} y={30} w={44} h={36} stroke={ink} hatch />
              <SketchCircle cx={46} cy={42} r={2.3} stroke={coral} fill={coral} />
              <SketchCircle cx={56} cy={42} r={2.3} stroke={blue} fill={blue} />
              <SketchCircle cx={66} cy={42} r={2.3} stroke={coral} fill={coral} />
              <SketchCircle cx={46} cy={54} r={2.3} stroke={blue} fill={blue} />
              <SketchCircle cx={56} cy={54} r={2.3} stroke={coral} fill={coral} />
              <SketchCircle cx={66} cy={54} r={2.3} stroke={blue} fill={blue} />

              <SketchArrow d="M92 48c14-5 24-5 36 0" tip="M122 44l6 4-6 4" color={blue} />

              <path d="M138 38h72m-5-3l5 3-5 3M138 56h72m-5-3l5 3-5 3" stroke={blue} strokeWidth="1.6" {...c} />

              <SketchArrow d="M222 48c14 5 24 5 36 0" tip="M252 44l6 4-6 4" color={mint} />

              <path d="M276 32c-6 8-6 18 2 24h14" stroke={coral} strokeWidth="1.7" {...c} />
              <SketchCircle cx={278} cy={25} r={4} stroke={coral} />
              <path d="M312 30v26h14" stroke={mint} strokeWidth="1.8" {...c} />
              <SketchCircle cx={312} cy={23} r={4} stroke={mint} />
              <path d="M332 42l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              FSR seat grid
            </text>
            <text x="148" y="32" fill={pencil} fontSize="10.5" {...txt}>
              scan thread
            </text>
            <text x="150" y="72" fill={pencil} fontSize="10.5" {...txt}>
              BLE thread
            </text>
            <text x="146" y="92" fill={pencil} fontSize="11" {...txt}>
              Zephyr RTOS
            </text>
            <text x="272" y="90" fill={mint} fontSize="11" {...txt}>
              posture alert ✓
            </text>
          </>
        );

      case 'wireless-coach-comms':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={34} y={28} w={22} h={36} stroke={ink} hatch />
              <path d="M40 42c3-4 7-4 10 0" stroke={blue} strokeWidth="1.5" {...c} />
              <path d="M62 46h16" stroke={blue} strokeWidth="1.4" strokeDasharray="3 2" {...c} />

              <SketchArrow d="M90 46c14-5 24-5 36 0" tip="M120 42l6 4-6 4" color={blue} />

              <SketchBox x={136} y={34} w={34} h={24} stroke={blue} />
              <path d="M170 46h14" stroke={ink} strokeWidth="1.5" {...c} />
              <SketchBox x={184} y={34} w={36} h={24} stroke={coral} />

              <SketchArrow d="M230 46c14 5 24 5 36 0" tip="M260 42l6 4-6 4" color={mint} />

              <path d="M278 34c7 6 7 18 0 24M288 28c11 9 11 27 0 36" stroke={blue} strokeWidth="1.5" {...c} />
              <path d="M318 36c8 0 12 6 10 14-2 6-8 10-8 16" stroke={ink} strokeWidth="1.8" {...c} />
              <SketchCircle cx={320} cy={40} r={4} stroke={coral} />
            </g>
            <text x="22" y="90" fill={ink} fontSize="11" {...txt}>
              coach mic BLE
            </text>
            <text x="142" y="50" fill={blue} fontSize="10.5" {...txt}>
              nRF
            </text>
            <text x="189" y="50" fill={coral} fontSize="10.5" {...txt}>
              ESP
            </text>
            <text x="146" y="90" fill={pencil} fontSize="11" {...txt}>
              RF bridge plan
            </text>
            <text x="276" y="90" fill={mint} fontSize="11" {...txt}>
              ESP-NOW earpiece
            </text>
          </>
        );

      case 'robot-companion-pet':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={36} y={28} w={40} h={36} stroke={ink} hatch />
              <SketchCircle cx={49} cy={42} r={2.3} stroke={blue} fill={blue} />
              <SketchCircle cx={63} cy={42} r={2.3} stroke={blue} fill={blue} />
              <path d="M48 53c5 4 11 4 16 0" stroke={coral} strokeWidth="1.5" {...c} />

              <SketchArrow d="M90 46c14-5 24-5 36 0" tip="M120 42l6 4-6 4" color={blue} />

              <path d="M136 38h12l4-7 4 14 4-14 4 7h32" stroke={blue} strokeWidth="1.5" {...c} />
              <path d="M136 58h12l4-6 4 12 4-14 4 8h32" stroke={coral} strokeWidth="1.5" {...c} />

              <SketchArrow d="M216 46c14 5 24 5 36 0" tip="M246 42l6 4-6 4" color={mint} />

              <SketchBox x={268} y={28} w={44} h={34} stroke={ink} />
              <path d="M290 52l-7-7c-3-3-1-8 3-8 2 0 4 2 4 3 0-1 2-3 4-3 4 0 6 5 3 8Z" stroke={coral} strokeWidth="1.5" fill={GRAPHITE_WASH} />
              <path d="M322 36c6 5 6 13 0 18" stroke={blue} strokeWidth="1.5" {...c} />
            </g>
            <text x="26" y="90" fill={ink} fontSize="11" {...txt}>
              care bot idea
            </text>
            <text x="148" y="27" fill={pencil} fontSize="10" {...txt}>
              voice TTS
            </text>
            <text x="150" y="76" fill={pencil} fontSize="10" {...txt}>
              vitals loop
            </text>
            <text x="142" y="93" fill={pencil} fontSize="11" {...txt}>
              split async tasks
            </text>
            <text x="268" y="90" fill={mint} fontSize="11" {...txt}>
              caregiver sync ✓
            </text>
          </>
        );

      case 'text-projection-ad':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M38 60V38m5 20V32m5 26V34m5 24V40" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M62 46h22" stroke={coral} strokeWidth="1.5" strokeDasharray="3 3" {...c} />

              <SketchArrow d="M92 46c14-5 24-5 36 0" tip="M122 42l6 4-6 4" color={blue} />

              <SketchBox x={138} y={34} w={32} h={24} stroke={ink} hatch />
              <path d="M170 40l38-14v40l-38-14" stroke={coral} strokeWidth="1.6" {...c} />

              <SketchArrow d="M220 46c14 5 24 5 36 0" tip="M250 42l6 4-6 4" color={mint} />

              <SketchBox x={268} y={28} w={66} h={36} stroke={blue} fill={GRAPHITE_WASH} dashed />
            </g>
            <text x="22" y="90" fill={ink} fontSize="11" {...txt}>
              hand near?
            </text>
            <text x="142" y="90" fill={pencil} fontSize="11" {...txt}>
              wake only near
            </text>
            <text x="282" y="51" fill={coral} fontSize="13" {...txt}>
              HI! RGB
            </text>
            <text x="272" y="90" fill={mint} fontSize="11" {...txt}>
              LCD + BLE copy
            </text>
          </>
        );

      case 'boxing-force-pad':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={38} y={26} w={34} h={40} stroke={ink} hatch />
              <path d="M22 46h16M28 38l-6-4M28 54l-6 4" stroke={coral} strokeWidth="1.6" {...c} />

              <SketchArrow d="M88 46c14-5 24-5 36 0" tip="M118 42l6 4-6 4" color={blue} />

              <path d="M134 62h18l6-36 6 42 6-14h32" stroke={coral} strokeWidth="2" {...c} />
              <SketchCircle cx={158} cy={26} r={3} stroke={blue} fill={blue} />

              <SketchArrow d="M214 46c14 5 24 5 36 0" tip="M244 42l6 4-6 4" color={mint} />

              <SketchBox x={266} y={48} w={10} h={16} stroke={blue} />
              <SketchBox x={282} y={38} w={10} h={26} stroke={coral} />
              <SketchBox x={298} y={28} w={10} h={36} stroke={mint} fill={GRAPHITE_WASH} />
              <SketchBox x={320} y={30} w={20} h={34} stroke={ink} />
            </g>
            <text x="22" y="90" fill={ink} fontSize="11" {...txt}>
              4ms punch hit
            </text>
            <text x="144" y="90" fill={pencil} fontSize="11" {...txt}>
              catch fast peak
            </text>
            <text x="268" y="90" fill={mint} fontSize="11" {...txt}>
              RGB + BLE log
            </text>
          </>
        );

      case 'bluetooth-emv-card':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={32} y={32} w={52} h={32} stroke={ink} hatch />
              <SketchBox x={40} y={42} w={12} h={10} stroke={coral} />

              <SketchArrow d="M96 48c14-5 24-5 36 0" tip="M126 44l6 4-6 4" color={blue} />

              <path d="M140 58h24v-22h8v22h36" stroke={blue} strokeWidth="1.8" {...c} />

              <SketchArrow d="M222 48c14 5 24 5 36 0" tip="M252 44l6 4-6 4" color={mint} />

              <SketchBox x={270} y={36} w={44} h={26} stroke={ink} />
              <path d="M278 36v-8h28v8" stroke={coral} strokeWidth="1.5" {...c} />
              <path d="M326 42l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="22" y="90" fill={ink} fontSize="11" {...txt}>
              0.8mm card fit
            </text>
            <text x="150" y="30" fill={pencil} fontSize="10.5" {...txt}>
              uA sleep + tap
            </text>
            <text x="148" y="90" fill={pencil} fontSize="11" {...txt}>
              nRF52832 BLE
            </text>
            <text x="272" y="90" fill={mint} fontSize="11" {...txt}>
              slim dock case
            </text>
          </>
        );

      case 'rgb-light-panels':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M40 54V32l16-4v22" stroke={ink} strokeWidth="1.6" {...c} />
              <SketchCircle cx={36} cy={56} r={4} stroke={coral} />
              <SketchCircle cx={52} cy={52} r={4} stroke={coral} />
              <path d="M68 60v-14M75 60v-24M82 60v-18" stroke={blue} strokeWidth="2" {...c} />

              <SketchArrow d="M96 48c14-5 24-5 36 0" tip="M126 44l6 4-6 4" color={blue} />

              <path d="M140 38h68m-5-3l5 3-5 3" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M140 58h68m-5-3l5 3-5 3" stroke={blue} strokeWidth="1.6" strokeDasharray="3 2" {...c} />

              <SketchArrow d="M220 48c14 5 24 5 36 0" tip="M250 44l6 4-6 4" color={mint} />

              <path d="M280 28l12 7v14l-12 7-12-7V35Z" stroke={blue} strokeWidth="1.6" {...c} />
              <path d="M304 42l12 7v14l-12 7-12-7V49Z" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M328 28l12 7v14l-12 7-12-7V35Z" stroke={mint} strokeWidth="1.6" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              music beat FFT
            </text>
            <text x="148" y="32" fill={coral} fontSize="10.5" {...txt}>
              LED frames
            </text>
            <text x="148" y="74" fill={blue} fontSize="10.5" {...txt}>
              AWS async
            </text>
            <text x="146" y="92" fill={pencil} fontSize="11" {...txt}>
              no frame lag
            </text>
            <text x="276" y="90" fill={mint} fontSize="11" {...txt}>
              hex RGB tiles ✓
            </text>
          </>
        );

      case 'rgb-night-lamp':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M38 56c-5-6-4-16 3-22 8-6 20-3 22 7 1 7-3 11-5 15H38Z" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M40 62h16" stroke={ink} strokeWidth="1.6" {...c} />
              <SketchBox x={68} y={38} w={12} h={22} stroke={coral} />

              <SketchArrow d="M94 48c14-5 24-5 36 0" tip="M124 44l6 4-6 4" color={blue} />

              <path d="M142 62h68" stroke={pencil} strokeWidth="1.2" {...c} />
              <path d="M144 61c22-2 38-12 60-32" stroke={coral} strokeWidth="2" {...c} />

              <SketchArrow d="M222 48c14 5 24 5 36 0" tip="M252 44l6 4-6 4" color={mint} />

              <SketchCircle cx={292} cy={46} r={12} stroke={coral} fill={GRAPHITE_WASH} />
              <path d="M292 26v4M274 34l3 3M310 34l-3 3M270 46h4M310 46h4" stroke={coral} strokeWidth="1.35" {...c} />
              <SketchCircle cx={332} cy={46} r={11} stroke={blue} />
              <path d="M332 40v6l4 3" stroke={blue} strokeWidth="1.4" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              cordless lamp
            </text>
            <text x="148" y="32" fill={blue} fontSize="10.5" {...txt}>
              smooth PWM
            </text>
            <text x="148" y="90" fill={pencil} fontSize="11" {...txt}>
              no dim flicker
            </text>
            <text x="276" y="90" fill={mint} fontSize="11" {...txt}>
              Blynk + scenes
            </text>
          </>
        );

      case 'remote-equipment-control':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <SketchBox x={34} y={32} w={38} h={28} stroke={blue} hatch />
              <path d="M44 26c6-4 14-4 20 0" stroke={coral} strokeWidth="1.45" {...c} />

              <SketchArrow d="M84 46c14-5 24-5 36 0" tip="M114 42l6 4-6 4" color={blue} />

              <path d="M148 24c1 15-1 31 0 46" stroke={coral} strokeWidth="1.8" strokeDasharray="4 3" {...c} />
              <path d="M168 54h14l14-10m4 10h12" stroke={ink} strokeWidth="1.7" {...c} />

              <SketchArrow d="M224 46c14 5 24 5 36 0" tip="M254 42l6 4-6 4" color={mint} />

              <SketchCircle cx={294} cy={46} r={16} stroke={mint} />
              <path d="M288 41v8M300 41v8M294 52v4" stroke={ink} strokeWidth="1.7" {...c} />
              <path d="M322 42l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="40" y="50" fill={blue} fontSize="10.5" {...txt}>
              ESP32
            </text>
            <text x="26" y="90" fill={ink} fontSize="11" {...txt}>
              Wi-Fi command
            </text>
            <text x="156" y="38" fill={coral} fontSize="10.5" {...txt}>
              HV gap!
            </text>
            <text x="144" y="90" fill={pencil} fontSize="11" {...txt}>
              isolated PCB
            </text>
            <text x="274" y="90" fill={mint} fontSize="11" {...txt}>
              socket + RGB ✓
            </text>
          </>
        );

      case 'golf-swing-coach':
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={10} y={8} />
              <path d="M28 62c8-26 34-36 60-14" stroke={blue} strokeWidth="1.6" strokeDasharray="4 3" {...c} />
              <path d="M40 28l22 32 8-4" stroke={ink} strokeWidth="1.9" {...c} />
              <SketchCircle cx={52} cy={45} r={3.5} stroke={coral} fill={coral} />

              <SketchArrow d="M98 48c14-5 24-5 36 0" tip="M128 44l6 4-6 4" color={blue} />

              <SketchBox x={144} y={34} w={60} h={26} stroke={ink} hatch />
              <path d="M210 38c5 4 5 12 0 16" stroke={coral} strokeWidth="1.5" {...c} />

              <SketchArrow d="M228 48c14 5 24 5 36 0" tip="M258 44l6 4-6 4" color={mint} />

              <path d="M276 60h42M276 60l28-28" stroke={ink} strokeWidth="1.6" {...c} />
              <path d="M298 60c0-10-5-16-10-19" stroke={coral} strokeWidth="1.6" {...c} />
              <path d="M328 42l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="24" y="90" fill={ink} fontSize="11" {...txt}>
              light shaft IMU
            </text>
            <text x="150" y="51" fill={blue} fontSize="10.5" {...txt}>
              IMU + BT
            </text>
            <text x="146" y="90" fill={pencil} fontSize="11" {...txt}>
              no swing drag
            </text>
            <text x="274" y="90" fill={mint} fontSize="11" {...txt}>
              speed + angle ✓
            </text>
          </>
        );

      default:
        return (
          <>
            <g className="pencil-sketch-layer">
              <PencilMarginDoodles />
              <IdeaBulbGlyph x={16} y={10} />
              <SketchBox x={44} y={34} w={52} h={30} stroke={ink} hatch />
              <SketchArrow d="M108 48c18-6 30-6 46 0" tip="M148 44l6 4-6 4" color={blue} />
              <SketchBox x={164} y={34} w={56} h={30} stroke={blue} hatch />
              <SketchArrow d="M232 48c18 6 30 6 46 0" tip="M272 44l6 4-6 4" color={coral} />
              <SketchCircle cx={308} cy={49} r={16} stroke={coral} />
              <path d="M300 49l6 6 12-12" stroke={mint} strokeWidth="2" {...c} />
            </g>
            <text x="52" y="53" fill={ink} fontSize="11" {...txt}>
              concept
            </text>
            <text x="176" y="53" fill={blue} fontSize="11" {...txt}>
              plan
            </text>
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 380 110" className="h-full w-full" role="img" aria-label={`Concept and planning doodle for ${project.title}`}>
      {renderBody()}
    </svg>
  );
}

export const ProjectBrainstormDoodle = memo(function ProjectBrainstormDoodle({
  project,
}: {
  project: EngineeringProject;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center px-1">
      <div className="h-full max-h-[128px] w-full sm:max-h-[156px] lg:max-h-[184px]">
        <ProjectConceptDoodleSvg project={project} />
      </div>
    </div>
  );
});
