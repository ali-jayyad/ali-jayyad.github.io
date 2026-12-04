import { Project } from '../types/portfolio';

interface ProjectSchematicProps {
  project: Project;
}

function cleanHardwareLabel(value: string, maxLen: number): string {
  const simplified = value.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return simplified.length > maxLen ? `${simplified.slice(0, maxLen - 1)}…` : simplified;
}

export function ProjectSchematic({ project }: ProjectSchematicProps) {
  const sensorOrPeripheral = project.hardware[1] ?? project.features[0] ?? 'Peripheral I/O';
  const secondaryHardware = project.hardware[2] ?? project.domain;
  const endpoint =
    project.cloud?.[0] ??
    project.mobileApp?.[0] ??
    project.designTools?.[0] ??
    project.connectivityLabel;

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#0B0C0F] p-4">
      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-400">
        <span>System Architecture Block Diagram</span>
        <span className="text-[#E5A93C]">{project.connectivityLabel}</span>
      </div>

      <svg
        viewBox="0 0 680 132"
        className="h-auto w-full"
        role="img"
        aria-label={`${project.title} hardware and software architecture block diagram`}
      >
        <defs>
          <marker
            id="arrow-gold"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#E5A93C" />
          </marker>
        </defs>

        {/* Bus Connectors */}
        <line
          x1="184"
          y1="66"
          x2="234"
          y2="66"
          stroke="#E5A93C"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          markerEnd="url(#arrow-gold)"
        />
        <line
          x1="444"
          y1="66"
          x2="494"
          y2="66"
          stroke="#E5A93C"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          markerEnd="url(#arrow-gold)"
        />

        {/* Block 1: Sensors / Peripherals / Power */}
        <rect
          x="8"
          y="20"
          width="176"
          height="92"
          rx="8"
          fill="#14171C"
          stroke="rgba(255,255,255,0.14)"
        />
        <text x="20" y="43" fill="#A1A1AA" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          HARDWARE / I/O
        </text>
        <text x="20" y="66" fill="#F4F4F5" fontSize="11.5" fontFamily="Outfit, sans-serif" fontWeight="600">
          {cleanHardwareLabel(sensorOrPeripheral, 22)}
        </text>
        <text x="20" y="88" fill="#8E929B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          {cleanHardwareLabel(secondaryHardware, 24)}
        </text>

        {/* Block 2: Core MCU & Firmware */}
        <rect
          x="238"
          y="14"
          width="206"
          height="104"
          rx="8"
          fill="#181B22"
          stroke="#E5A93C"
          strokeOpacity="0.65"
          strokeWidth="1.25"
        />
        <text x="252" y="38" fill="#E5A93C" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          CORE CONTROLLER
        </text>
        <text x="252" y="64" fill="#FAFAFA" fontSize="13.5" fontFamily="Outfit, sans-serif" fontWeight="600">
          {cleanHardwareLabel(project.primaryMcu, 22)}
        </text>
        <text x="252" y="88" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
          FW: {cleanHardwareLabel(project.firmware.join(', '), 24)}
        </text>

        {/* Block 3: Connectivity / Cloud / App */}
        <rect
          x="498"
          y="20"
          width="174"
          height="92"
          rx="8"
          fill="#14171C"
          stroke="rgba(255,255,255,0.14)"
        />
        <text x="510" y="43" fill="#A1A1AA" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          INTERFACE / CLOUD
        </text>
        <text x="510" y="66" fill="#F4F4F5" fontSize="11.5" fontFamily="Outfit, sans-serif" fontWeight="600">
          {cleanHardwareLabel(endpoint, 22)}
        </text>
        <text x="510" y="88" fill="#8E929B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          {cleanHardwareLabel(project.technologies.slice(0, 2).join(' · '), 24)}
        </text>
      </svg>
    </div>
  );
}
