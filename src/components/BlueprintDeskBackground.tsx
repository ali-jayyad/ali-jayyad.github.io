import {memo} from 'react';

const COLS = 20;
const ROWS = 12;
const X0 = 88;
const Y0 = 54;
const CELL = 64;
const GRID_W = COLS * CELL; // 1280
const GRID_H = ROWS * CELL; // 768

/**
 * Architectural light-blue drafting mat grid with millimeter edge ticks,
 * registration crosshairs, and numbered coordinate axes (1–19 / 1–11).
 */
export const BlueprintDeskBackground = memo(function BlueprintDeskBackground() {
  return (
    <div
      aria-hidden="true"
      style={{contain: 'strict', transform: 'translateZ(0)'}}
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <pattern
            id="cutting-mat-subgrid"
            width={CELL}
            height={CELL}
            patternUnits="userSpaceOnUse"
            x={X0}
            y={Y0}
          >
            {/* Faint half-cell subdivision lines */}
            <path
              d={`M ${CELL / 2} 0 V ${CELL} M 0 ${CELL / 2} H ${CELL}`}
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="0.6"
              fill="none"
            />
            {/* Main cell border lines */}
            <path
              d={`M ${CELL} 0 H 0 V ${CELL}`}
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="0.9"
              fill="none"
            />
            {/* Precision registration crosshair at each intersection */}
            <path
              d="M -3.5 0 H 3.5 M 0 -3.5 V 3.5"
              stroke="rgba(255, 255, 255, 0.44)"
              strokeWidth="0.9"
              fill="none"
            />
          </pattern>
        </defs>

        {/* Main inner grid fill */}
        <rect
          x={X0}
          y={Y0}
          width={GRID_W}
          height={GRID_H}
          fill="url(#cutting-mat-subgrid)"
        />

        {/* Crisp outer mat border frame */}
        <rect
          x={X0}
          y={Y0}
          width={GRID_W}
          height={GRID_H}
          fill="none"
          stroke="rgba(255, 255, 255, 0.48)"
          strokeWidth="1.4"
        />

        {/* Dense millimeter ruler ticks collapsed into a single SVG path for fast compositing */}
        <path
          d={[
            ...Array.from({length: COLS * 8 + 1}, (_, i) => {
              const x = X0 + i * (CELL / 8);
              const isMajor = i % 8 === 0;
              const isHalf = i % 4 === 0 && !isMajor;
              const len = isMajor ? 8 : isHalf ? 5.5 : 3.2;
              return `M${x} ${Y0}V${Y0 - len}M${x} ${Y0 + GRID_H}V${Y0 + GRID_H + len}`;
            }),
            ...Array.from({length: ROWS * 8 + 1}, (_, i) => {
              const y = Y0 + i * (CELL / 8);
              const isMajor = i % 8 === 0;
              const isHalf = i % 4 === 0 && !isMajor;
              const len = isMajor ? 8 : isHalf ? 5.5 : 3.2;
              return `M${X0} ${y}H${X0 - len}M${X0 + GRID_W} ${y}H${X0 + GRID_W + len}`;
            }),
          ].join('')}
          stroke="rgba(255, 255, 255, 0.40)"
          strokeWidth="0.8"
          fill="none"
        />

        {/* Coordinate numbers (1..19 horizontal, 1..11 vertical) */}
        <g
          fill="rgba(255, 255, 255, 0.66)"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10.5"
          textAnchor="middle"
        >
          {Array.from({length: COLS - 1}, (_, i) => {
            const x = X0 + (i + 1) * CELL;
            return (
              <g key={`xn-${i}`}>
                <text x={x} y={Y0 - 14}>
                  {i + 1}
                </text>
                <text x={x} y={Y0 + GRID_H + 22}>
                  {i + 1}
                </text>
              </g>
            );
          })}
          {Array.from({length: ROWS - 1}, (_, i) => {
            const y = Y0 + (i + 1) * CELL + 3.5;
            return (
              <g key={`yn-${i}`}>
                <text x={X0 - 20} y={y}>
                  {i + 1}
                </text>
                <text x={X0 + GRID_W + 20} y={y}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </g>

        {/* Quiet lower-left mat stencil label */}
        <text
          x={X0 + 8}
          y={Y0 + GRID_H + 40}
          fill="rgba(255, 255, 255, 0.56)"
          fontFamily="Barlow Condensed, sans-serif"
          fontSize="13"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          MUHAMMAD ALI JAYYAD
        </text>
      </svg>
    </div>
  );
});
