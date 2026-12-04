import { ReactNode } from 'react';
import { Project } from '../types/portfolio';

interface ProjectBlueprintGraphicProps {
  project: Project;
}

function renderProductSchematic(id: string): ReactNode {
  switch (id) {
    case 'iq-nano-gimbal':
      return (
        <g>
          {/* 3-Axis Gimbal Yoke + Roll/Pitch/Yaw Animated Assembly */}
          <path d="M 110 38 H 210 M 160 38 V 58" stroke="#E5A93C" strokeWidth="2" />
          <circle cx="160" cy="58" r="7" fill="#131417" stroke="#E5A93C" strokeWidth="1.6" />
          <g className="bp-pivot bp-gimbal-pan">
            <path
              d="M 118 68 V 118 C 118 134 134 142 160 142 C 186 142 202 134 202 118 V 68"
              fill="none"
              stroke="#D4D4D8"
              strokeWidth="1.75"
            />
            <g className="bp-pivot bp-gimbal-tilt">
              <rect
                x="136"
                y="76"
                width="48"
                height="44"
                rx="6"
                fill="#131417"
                stroke="#E5A93C"
                strokeWidth="1.8"
              />
              <circle cx="160" cy="98" r="13" fill="#0B0B0A" stroke="#D4D4D8" strokeWidth="1.6" />
              <circle cx="160" cy="98" r="5.5" fill="none" stroke="#E5A93C" strokeWidth="1.5" />
            </g>
            <circle cx="118" cy="98" r="5" fill="#E5A93C" />
            <circle cx="202" cy="98" r="5" fill="#E5A93C" />
          </g>
          {/* Roll/Pitch calibration arcs */}
          <path
            d="M 88 98 A 72 72 0 0 1 112 52"
            stroke="#71717A"
            strokeDasharray="4 3"
            strokeWidth="1.2"
            fill="none"
            className="bp-dash-flow"
          />
          <path
            d="M 232 98 A 72 72 0 0 0 208 52"
            stroke="#71717A"
            strokeDasharray="4 3"
            strokeWidth="1.2"
            fill="none"
            className="bp-dash-flow"
          />
        </g>
      );

    case 'iq-glider-control':
      return (
        <g>
          {/* Autonomous Marine Glider Hull + Twin Thrusters + Steering Fin */}
          <path
            d="M 52 102 L 106 72 H 236 L 266 94 L 236 122 H 106 Z"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.75"
          />
          <path d="M 106 72 L 160 54 L 210 72" fill="none" stroke="#E5A93C" strokeWidth="1.6" />
          <rect
            x="134"
            y="84"
            width="54"
            height="24"
            rx="4"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.5"
          />
          <line
            x1="142"
            y1="96"
            x2="180"
            y2="96"
            stroke="#E5A93C"
            strokeDasharray="4 3"
            strokeWidth="1.4"
            className="bp-dash-flow"
          />
          {/* Articulated Propulsion Steering Fin & Hydrodynamic Wake */}
          <path
            d="M 244 82 L 268 62 V 126 L 244 108"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-fin-sweep"
          />
          <path
            d="M 274 86 Q 286 96 274 108 M 286 80 Q 300 96 286 114"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.3"
            className="bp-pivot bp-wave-out"
          />
        </g>
      );

    case 'gasoline-thrust-bench':
      return (
        <g>
          {/* Thrust Test Rig Frame + 300kg Shear Load Cell + Live Plotting Telemetry */}
          <line x1="60" y1="142" x2="260" y2="142" stroke="#D4D4D8" strokeWidth="2" />
          <path d="M 88 142 V 62 H 134 V 96" fill="none" stroke="#D4D4D8" strokeWidth="1.8" />
          <rect
            x="116"
            y="72"
            width="38"
            height="28"
            rx="3"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.6"
          />
          <line x1="154" y1="86" x2="174" y2="86" stroke="#D4D4D8" strokeWidth="2" />
          <ellipse
            cx="176"
            cy="86"
            rx="5"
            ry="34"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.8"
            className="bp-pivot bp-gimbal-tilt"
          />
          <rect
            x="82"
            y="102"
            width="24"
            height="20"
            rx="2"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.5"
            className="bp-pivot bp-pulse-glow"
          />
          {/* Live DAQ Graph Plotter */}
          <rect
            x="192"
            y="54"
            width="76"
            height="58"
            rx="4"
            fill="#131417"
            stroke="#71717A"
            strokeWidth="1.3"
          />
          <line x1="198" y1="100" x2="262" y2="100" stroke="#3F3F46" strokeWidth="1" />
          <polyline
            points="200,96 212,86 222,90 234,68 246,74 258,62"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="2"
            strokeDasharray="160"
            className="bp-plot-draw"
          />
          <circle cx="258" cy="62" r="2.6" fill="#FCD34D" className="bp-pivot bp-pulse-glow" />
        </g>
      );

    case 'hv-bms-design-review':
      return (
        <g>
          {/* 24S Battery Cell Stack + BQ79656-Q1 Active Balancing Bus */}
          <rect
            x="64"
            y="48"
            width="102"
            height="92"
            rx="6"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.75"
          />
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row}>
              <rect
                x="76"
                y={58 + row * 15}
                width="78"
                height="9"
                rx="1.5"
                fill="#0B0B0A"
                stroke="#E5A93C"
                strokeWidth="1.2"
                style={{ animationDelay: `${row * 160}ms` }}
                className="bp-seq-pulse"
              />
              <line
                x1="154"
                y1={62.5 + row * 15}
                x2="196"
                y2={62.5 + row * 15}
                stroke="#71717A"
                strokeWidth="1.2"
                strokeDasharray="4 3"
                className="bp-dash-flow"
              />
            </g>
          ))}
          <rect
            x="196"
            y="54"
            width="60"
            height="80"
            rx="4"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
          />
          <path
            d="M 228 74 L 218 96 H 230 L 222 114 L 238 92 H 226 Z"
            fill="#E5A93C"
            className="bp-pivot bp-pulse-glow"
          />
        </g>
      );

    case 'drone-attachment-machine':
      return (
        <g>
          {/* 8-Actuator Gantry Frame + Synchronized Clamping Actuators */}
          <rect
            x="74"
            y="46"
            width="172"
            height="96"
            rx="4"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <g className="bp-clamp-left">
            <path d="M 88 54 V 74 M 88 134 V 114" stroke="#E5A93C" strokeWidth="3" />
            <path d="M 88 74 L 118 88 M 88 114 L 118 100" stroke="#D4D4D8" strokeWidth="1.6" />
          </g>
          <g className="bp-clamp-right">
            <path d="M 232 54 V 74 M 232 134 V 114" stroke="#E5A93C" strokeWidth="3" />
            <path d="M 232 74 L 202 88 M 232 114 L 202 100" stroke="#D4D4D8" strokeWidth="1.6" />
          </g>
          <rect
            x="122"
            y="76"
            width="76"
            height="36"
            rx="6"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
          />
          <circle cx="136" cy="94" r="6" fill="none" stroke="#D4D4D8" strokeWidth="1.4" />
          <circle cx="184" cy="94" r="6" fill="none" stroke="#D4D4D8" strokeWidth="1.4" />
          <line
            x1="146"
            y1="94"
            x2="174"
            y2="94"
            stroke="#E5A93C"
            strokeWidth="1.4"
            className="bp-pivot bp-pulse-glow"
          />
        </g>
      );

    case 'drone-anc-feasibility':
      return (
        <g>
          {/* Spinning Propeller Shroud + Counter-Phase Acoustic Wave Cancellation */}
          <circle cx="140" cy="94" r="46" fill="none" stroke="#E5A93C" strokeWidth="2.2" />
          <circle
            cx="140"
            cy="94"
            r="36"
            fill="#131417"
            stroke="#71717A"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <g className="bp-pivot bp-spin-fast">
            <ellipse
              cx="140"
              cy="94"
              rx="30"
              ry="7"
              transform="rotate(-24 140 94)"
              fill="none"
              stroke="#D4D4D8"
              strokeWidth="1.6"
            />
          </g>
          <circle cx="140" cy="94" r="7" fill="#E5A93C" />
          <path
            d="M 200 78 Q 214 60 228 78 T 256 78"
            fill="none"
            stroke="#D4D4D8"
            strokeWidth="1.6"
            strokeDasharray="6 3"
            className="bp-dash-flow"
          />
          <path
            d="M 200 110 Q 214 128 228 110 T 256 110"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            strokeDasharray="6 3"
            className="bp-dash-flow"
          />
        </g>
      );

    case 'trescare':
      return (
        <g>
          {/* Medical Smartwatch Silhouette + Live Vital ECG Waveform Plotting */}
          <path d="M 134 36 H 186 L 190 58 H 130 Z" fill="#131417" stroke="#71717A" strokeWidth="1.5" />
          <path d="M 130 132 H 190 L 186 154 H 134 Z" fill="#131417" stroke="#71717A" strokeWidth="1.5" />
          <rect
            x="122"
            y="54"
            width="76"
            height="82"
            rx="14"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <rect
            x="131"
            y="63"
            width="58"
            height="64"
            rx="8"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.3"
          />
          <polyline
            points="136,96 146,96 152,78 159,112 166,86 172,96 184,96"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="2"
            strokeDasharray="160"
            className="bp-plot-draw"
          />
        </g>
      );

    case 'smarttee':
      return (
        <g>
          {/* Motorized Baseball Tee Elevating + Optical ToF + Ball Launch Arc */}
          <rect
            x="124"
            y="130"
            width="72"
            height="14"
            rx="3"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.6"
          />
          <g className="bp-lift">
            <rect
              x="152"
              y="78"
              width="16"
              height="52"
              fill="#131417"
              stroke="#E5A93C"
              strokeWidth="1.6"
            />
            <path d="M 148 78 H 172" stroke="#D4D4D8" strokeWidth="2.2" />
            <circle cx="160" cy="64" r="10" fill="#0B0B0A" stroke="#E5A93C" strokeWidth="1.8" />
          </g>
          <path
            d="M 192 130 L 166 74 M 192 130 L 222 88"
            stroke="#71717A"
            strokeDasharray="4 3"
            strokeWidth="1.2"
            className="bp-dash-flow"
          />
          <path
            d="M 174 60 Q 214 36 254 58"
            fill="none"
            stroke="#E5A93C"
            strokeDasharray="160"
            strokeWidth="1.7"
            className="bp-plot-draw"
          />
        </g>
      );

    case 'darkhive':
      return (
        <g>
          {/* Shrouded Pocket Tactical Quadcopter + Spinning Rotors + USB-C PD Pulse */}
          <rect
            x="108"
            y="48"
            width="104"
            height="92"
            rx="22"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.75"
          />
          {[
            [132, 72],
            [188, 72],
            [132, 116],
            [188, 116],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="16" fill="#0B0B0A" stroke="#71717A" strokeWidth="1.5" />
              <g className="bp-pivot bp-spin-fast">
                <line x1={cx - 11} y1={cy} x2={cx + 11} y2={cy} stroke="#E5A93C" strokeWidth="1.6" />
                <line x1={cx} y1={cy - 11} x2={cx} y2={cy + 11} stroke="#E5A93C" strokeOpacity="0.45" strokeWidth="1.2" />
              </g>
            </g>
          ))}
          <rect
            x="148"
            y="84"
            width="24"
            height="20"
            rx="3"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.6"
          />
          <path
            d="M 162 88 L 156 95 H 161 L 158 101 L 166 93 H 161 Z"
            fill="#E5A93C"
            className="bp-pivot bp-pulse-glow"
          />
        </g>
      );

    case 'smart-obd-tracker':
      return (
        <g>
          {/* OBD-II 16-Pin Connector + Pin Data Burst + GNSS Satellite Waves */}
          <path
            d="M 88 74 H 204 L 194 128 H 98 Z"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((pin) => (
            <g key={pin}>
              <circle
                cx={106 + pin * 11.5}
                cy="92"
                r="2.3"
                fill="#E5A93C"
                style={{ animationDelay: `${pin * 90}ms` }}
                className="bp-seq-pulse"
              />
              <circle cx={106 + pin * 11.5} cy="110" r="2.3" fill="#71717A" />
            </g>
          ))}
          <path
            d="M 224 98 A 18 18 0 0 0 224 72"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-wave-out"
          />
          <path
            d="M 234 106 A 30 30 0 0 0 234 64"
            fill="none"
            stroke="#D4D4D8"
            strokeWidth="1.4"
            style={{ animationDelay: '220ms' }}
            className="bp-pivot bp-wave-out"
          />
        </g>
      );

    case 'rv-automation':
      return (
        <g>
          {/* Capacitive RV Control Tablet + Relay Quadrant Cycling */}
          <rect
            x="86"
            y="48"
            width="148"
            height="92"
            rx="8"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <rect
            x="96"
            y="58"
            width="128"
            height="72"
            rx="3"
            fill="#0B0B0A"
            stroke="#71717A"
            strokeWidth="1.2"
          />
          <rect
            x="104"
            y="66"
            width="52"
            height="24"
            rx="2"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.4"
            className="bp-seq-pulse"
          />
          <rect
            x="164"
            y="66"
            width="52"
            height="24"
            rx="2"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.4"
            style={{ animationDelay: '250ms' }}
            className="bp-seq-pulse"
          />
          <rect
            x="104"
            y="96"
            width="52"
            height="24"
            rx="2"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.4"
            style={{ animationDelay: '500ms' }}
            className="bp-seq-pulse"
          />
          <rect
            x="164"
            y="96"
            width="52"
            height="24"
            rx="2"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.4"
            style={{ animationDelay: '750ms' }}
            className="bp-seq-pulse"
          />
        </g>
      );

    case 'custom-poe-switch':
      return (
        <g>
          {/* Multi-Port 802.3bt PoE Ethernet Switch + Sequential Port Negotiation */}
          <rect
            x="58"
            y="64"
            width="204"
            height="58"
            rx="5"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          {[0, 1, 2, 3, 4].map((port) => (
            <g
              key={port}
              style={{ animationDelay: `${port * 180}ms` }}
              className="bp-seq-pulse"
            >
              <rect
                x={74 + port * 36}
                y="80"
                width="24"
                height="24"
                rx="2"
                fill="#0B0B0A"
                stroke="#E5A93C"
                strokeWidth="1.5"
              />
              <line x1={80 + port * 36} y1="84" x2={80 + port * 36} y2="90" stroke="#D4D4D8" strokeWidth="1.2" />
              <line x1={86 + port * 36} y1="84" x2={86 + port * 36} y2="90" stroke="#D4D4D8" strokeWidth="1.2" />
              <line x1={92 + port * 36} y1="84" x2={92 + port * 36} y2="90" stroke="#D4D4D8" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );

    case 'reverse-engineering-pcb':
      return (
        <g>
          {/* QFP IC Footprint + Streaming Multi-Layer Altium Signal Fanout */}
          <rect
            x="128"
            y="64"
            width="64"
            height="64"
            rx="3"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
          />
          <rect
            x="144"
            y="80"
            width="32"
            height="32"
            rx="2"
            fill="#0B0B0A"
            stroke="#D4D4D8"
            strokeWidth="1.2"
            className="bp-pivot bp-pulse-glow"
          />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <line
                x1="92"
                y1={74 + i * 14}
                x2="128"
                y2={74 + i * 14}
                stroke="#E5A93C"
                strokeWidth="1.5"
                strokeDasharray="6 3"
                className="bp-dash-flow"
              />
              <line
                x1="192"
                y1={74 + i * 14}
                x2="228"
                y2={74 + i * 14}
                stroke="#D4D4D8"
                strokeWidth="1.5"
                strokeDasharray="6 3"
                className="bp-dash-flow"
              />
              <line x1={139 + i * 14} y1="42" x2={139 + i * 14} y2="64" stroke="#71717A" strokeWidth="1.4" />
              <line x1={139 + i * 14} y1="128" x2={139 + i * 14} y2="150" stroke="#E5A93C" strokeWidth="1.4" />
            </g>
          ))}
        </g>
      );

    case 'water-management-lorawan':
      return (
        <g>
          {/* Pipeline Flow Stream + LoRaWAN Long-Range RF Pulse */}
          <line x1="68" y1="124" x2="252" y2="124" stroke="#71717A" strokeWidth="3" />
          <line
            x1="68"
            y1="124"
            x2="252"
            y2="124"
            stroke="#E5A93C"
            strokeWidth="2"
            strokeDasharray="10 6"
            className="bp-dash-flow"
          />
          <rect
            x="136"
            y="106"
            width="48"
            height="32"
            rx="4"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
          />
          <line x1="160" y1="106" x2="160" y2="70" stroke="#D4D4D8" strokeWidth="2" />
          <circle cx="160" cy="66" r="5" fill="#E5A93C" className="bp-pivot bp-pulse-glow" />
          <path
            d="M 140 56 A 24 24 0 0 1 180 56"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.5"
            className="bp-pivot bp-wave-out"
          />
          <path
            d="M 126 46 A 42 42 0 0 1 194 46"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.4"
            style={{ animationDelay: '220ms' }}
            className="bp-pivot bp-wave-out"
          />
        </g>
      );

    case 'smart-cushion':
      return (
        <g>
          {/* Ergonomic Cushion Profile + Dynamic FSR Pressure Distribution Ripple */}
          <path
            d="M 88 64 C 88 50 232 50 232 64 V 118 C 232 134 88 134 88 118 Z"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.75"
          />
          {[0, 1, 2, 3].map((x) =>
            [0, 1, 2].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={118 + x * 28}
                cy={74 + y * 20}
                r={x >= 1 && x <= 2 && y === 1 ? '5' : '3'}
                fill={x >= 1 && x <= 2 ? '#E5A93C' : '#52525B'}
                style={{ animationDelay: `${(x + y) * 140}ms` }}
                className="bp-pivot bp-pulse-glow"
              />
            ))
          )}
        </g>
      );

    case 'wireless-coach-comms':
      return (
        <g>
          {/* Helmet Audio Transceiver + Full-Duplex RF Arcs */}
          <path
            d="M 102 126 V 90 C 102 58 128 46 160 46 C 194 46 212 66 212 94 H 184 L 164 114 H 138 V 126 Z"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <circle
            cx="136"
            cy="96"
            r="10"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.8"
            className="bp-pivot bp-pulse-glow"
          />
          <path
            d="M 224 78 A 22 22 0 0 1 224 108"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-wave-out"
          />
          <path
            d="M 236 68 A 36 36 0 0 1 236 118"
            fill="none"
            stroke="#71717A"
            strokeWidth="1.4"
            style={{ animationDelay: '220ms' }}
            className="bp-pivot bp-wave-out"
          />
        </g>
      );

    case 'robot-companion-pet':
      return (
        <g>
          {/* Mini Companion Robot Head + Blinking Eyes + Rolling Tracks */}
          <rect
            x="116"
            y="46"
            width="88"
            height="58"
            rx="14"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <rect
            x="128"
            y="58"
            width="64"
            height="32"
            rx="6"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.4"
          />
          <circle cx="146" cy="74" r="5" fill="#E5A93C" className="bp-pivot bp-eye-blink" />
          <circle cx="174" cy="74" r="5" fill="#E5A93C" className="bp-pivot bp-eye-blink" />
          <rect
            x="122"
            y="110"
            width="76"
            height="24"
            rx="10"
            fill="#131417"
            stroke="#71717A"
            strokeWidth="1.6"
          />
          <circle cx="140" cy="122" r="5" fill="none" stroke="#D4D4D8" strokeWidth="2" strokeDasharray="4 2" className="bp-pivot bp-spin-slow" />
          <circle cx="180" cy="122" r="5" fill="none" stroke="#D4D4D8" strokeWidth="2" strokeDasharray="4 2" className="bp-pivot bp-spin-slow" />
        </g>
      );

    case 'text-projection-ad':
      return (
        <g>
          {/* POV Rotating LED Fan Display Spinning Around Hub */}
          <circle
            cx="160"
            cy="94"
            r="48"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            className="bp-dash-flow"
          />
          <g className="bp-pivot bp-spin-fast">
            <line x1="160" y1="48" x2="160" y2="140" stroke="#D4D4D8" strokeWidth="2.4" />
            <line x1="114" y1="94" x2="206" y2="94" stroke="#71717A" strokeWidth="1.4" />
            {[62, 74, 114, 126].map((yPos) => (
              <circle key={yPos} cx="160" cy={yPos} r="2.2" fill="#E5A93C" />
            ))}
          </g>
          <circle cx="160" cy="94" r="9" fill="#0B0B0A" stroke="#E5A93C" strokeWidth="1.8" />
        </g>
      );

    case 'boxing-force-pad':
      return (
        <g>
          {/* Curved Thai-Pad Silhouette + Expanding Impact Shockwaves */}
          <path
            d="M 118 46 C 118 36 202 36 202 46 L 194 134 C 194 146 126 146 126 134 Z"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <circle
            cx="160"
            cy="88"
            r="24"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-impact-ring"
          />
          <circle
            cx="160"
            cy="88"
            r="14"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.4"
            strokeDasharray="3 2"
            style={{ animationDelay: '220ms' }}
            className="bp-pivot bp-impact-ring"
          />
          <circle cx="160" cy="88" r="5" fill="#E5A93C" className="bp-pivot bp-pulse-glow" />
        </g>
      );

    case 'bluetooth-emv-card':
      return (
        <g>
          {/* ISO-7816 Smart Card + EMV Contact Pads + Internal BLE Pulse */}
          <rect
            x="86"
            y="54"
            width="148"
            height="86"
            rx="8"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <rect
            x="106"
            y="78"
            width="34"
            height="26"
            rx="4"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.6"
          />
          <line x1="123" y1="78" x2="123" y2="104" stroke="#E5A93C" strokeWidth="1.2" />
          <line x1="106" y1="91" x2="140" y2="91" stroke="#E5A93C" strokeWidth="1.2" />
          <rect
            x="156"
            y="70"
            width="62"
            height="54"
            rx="4"
            fill="none"
            stroke="#71717A"
            strokeDasharray="5 3"
            strokeWidth="1.2"
            className="bp-dash-flow"
          />
          <path
            d="M 184 82 L 194 92 L 184 102 V 82 L 194 102 L 184 112"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.7"
            className="bp-pivot bp-pulse-glow"
          />
        </g>
      );

    case 'rgb-light-panels':
      return (
        <g>
          {/* Modular Hexagonal Light Panels Cycling Ambient RGB Scenes */}
          <polygon
            points="128,54 150,54 162,74 150,94 128,94 116,74"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
            className="bp-rgb-cycle"
          />
          <polygon
            points="168,78 190,78 202,98 190,118 168,118 156,98"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
            style={{ animationDelay: '350ms' }}
            className="bp-rgb-cycle"
          />
          <polygon
            points="128,100 150,100 162,120 150,140 128,140 116,120"
            fill="#131417"
            stroke="#71717A"
            strokeWidth="1.6"
            style={{ animationDelay: '700ms' }}
            className="bp-rgb-cycle"
          />
        </g>
      );

    case 'rgb-night-lamp':
      return (
        <g>
          {/* Minimalist Cordless Table Lamp + Breathing Warm Ambient Aura */}
          <circle
            cx="160"
            cy="84"
            r="44"
            fill="none"
            stroke="#E5A93C"
            strokeOpacity="0.55"
            strokeDasharray="3 3"
            strokeWidth="1.5"
            className="bp-pivot bp-wave-out"
          />
          <rect
            x="136"
            y="54"
            width="48"
            height="58"
            rx="10"
            fill="#131417"
            stroke="#E5A93C"
            strokeWidth="1.8"
            className="bp-rgb-cycle"
          />
          <rect
            x="126"
            y="112"
            width="68"
            height="24"
            rx="4"
            fill="#0B0B0A"
            stroke="#D4D4D8"
            strokeWidth="1.6"
          />
          <circle cx="160" cy="124" r="3" fill="#E5A93C" />
        </g>
      );

    case 'remote-equipment-control':
      return (
        <g>
          {/* Smart Industrial AC Outlet + Engaging Relay Contacts + Wi-Fi Signal */}
          <rect
            x="116"
            y="48"
            width="88"
            height="92"
            rx="10"
            fill="#131417"
            stroke="#D4D4D8"
            strokeWidth="1.8"
          />
          <circle
            cx="160"
            cy="96"
            r="24"
            fill="#0B0B0A"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-pulse-glow"
          />
          <line x1="150" y1="90" x2="150" y2="102" stroke="#D4D4D8" strokeWidth="2.4" />
          <line x1="170" y1="90" x2="170" y2="102" stroke="#D4D4D8" strokeWidth="2.4" />
          <path
            d="M 148 64 A 18 18 0 0 1 172 64"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="1.6"
            className="bp-pivot bp-wave-out"
          />
        </g>
      );

    case 'golf-swing-coach':
    default:
      return (
        <g>
          {/* Animated Golf Club Swing + Plotting Trajectory Arc */}
          <path
            d="M 92 64 C 122 138 198 144 234 94"
            fill="none"
            stroke="#E5A93C"
            strokeWidth="2"
            strokeDasharray="160"
            className="bp-plot-draw"
          />
          <g className="bp-pivot bp-swing-club">
            <line x1="126" y1="52" x2="160" y2="122" stroke="#D4D4D8" strokeWidth="2.2" />
            <rect
              x="154"
              y="118"
              width="22"
              height="10"
              rx="3"
              transform="rotate(-18 154 118)"
              fill="#131417"
              stroke="#E5A93C"
              strokeWidth="1.6"
            />
          </g>
          <circle cx="192" cy="124" r="6" fill="#0B0B0A" stroke="#D4D4D8" strokeWidth="1.6" />
        </g>
      );
  }
}

export function ProjectBlueprintGraphic({ project }: ProjectBlueprintGraphicProps) {
  const patternId = `bp-grid-${project.id}`;

  return (
    <div className="relative h-28 w-full overflow-hidden border-b border-white/[0.08] bg-[#0B0C0F]">
      <svg
        viewBox="0 0 320 185"
        preserveAspectRatio="xMidYMid meet"
        data-testid={`blueprint-${project.id}`}
        className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
        role="img"
        aria-label={`${project.title} hardware blueprint icon`}
      >
        <defs>
          <pattern id={patternId} width="16" height="16" patternUnits="userSpaceOnUse">
            <path
              d="M 16 0 L 0 0 0 16"
              fill="none"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>

        <rect width="320" height="185" fill={`url(#${patternId})`} />

        {/* Subtle technical corner registration ticks */}
        <path
          d="M 14 22 V 14 H 22 M 298 14 H 306 V 22 M 14 163 V 171 H 22 M 298 171 H 306 V 163"
          fill="none"
          stroke="rgba(229,169,60,0.38)"
          strokeWidth="1.2"
        />

        {/* Custom product CAD / blueprint vector */}
        {renderProductSchematic(project.id)}
      </svg>
    </div>
  );
}
