import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_FIELD_ICON_KINDS,
  canSelectIcon,
  evaluateIconNetwork,
  FIELD_ICON_CATALOG,
  FieldIconKind,
  IconStatus,
  MAX_SELECTED_ICONS,
  NetworkEvaluation,
  toggleSelectedIcon,
} from '../utils/iconNetwork';

interface ViaNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface HiddenFieldIcon {
  kind: FieldIconKind;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  spinPhase: number;
  scale: number;
  hoverIntensity: number;
  pulseBurst: number;
}

interface SignalPulse {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  cornerX: number;
  cornerY: number;
  progress: number;
  speed: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  emerald?: boolean;
}

const CURATED_POSITIONS: Record<FieldIconKind, [number, number]> = {
  drone: [0.74, 0.27],
  battery: [0.85, 0.43],
  flight_controller: [0.64, 0.42],
  gimbal: [0.63, 0.19],
  camera: [0.76, 0.13],
  lidar: [0.90, 0.21],
  gps: [0.93, 0.56],
  bldc_esc: [0.74, 0.57],
  mcu: [0.56, 0.64],
  can_bus: [0.85, 0.72],
  usb_pd: [0.94, 0.37],
  solar: [0.94, 0.85],
  load_cell: [0.68, 0.84],
  ecg_sensor: [0.43, 0.85],
  ble_beacon: [0.28, 0.86],
  wifi_cloud: [0.14, 0.85],
  lora_radio: [0.82, 0.85],
  vehicle: [0.56, 0.33],
  obd_car: [0.50, 0.19],
};

function isBlockedElementTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'a, button, input, select, textarea, label, [role="button"], [role="dialog"], .tactile-card, .tactile-card-interactive'
    )
  );
}

function drawFieldIcon(
  ctx: CanvasRenderingContext2D,
  icon: HiddenFieldIcon,
  reveal: number,
  timeSec: number,
  isSelected: boolean,
  isCompatible: boolean,
  hasAnySelection: boolean,
  selectionFull: boolean,
  status: IconStatus | undefined
) {
  const hover = icon.hoverIntensity;
  const burst = icon.pulseBurst;
  const isActive = Boolean(status?.active);
  const isWaiting = isSelected && !isActive;
  const isBlocked = hasAnySelection && !isSelected && !isCompatible;

  const baseAlpha = isSelected
    ? 0.94
    : isBlocked
      ? 0.025 + reveal * 0.07
      : Math.min(0.95, 0.048 + reveal * 0.42 + hover * 0.45 + burst * 0.25);

  const primaryRgb = isSelected && isActive ? '52, 211, 153' : isBlocked ? '161, 161, 170' : '229, 169, 60';
  const brightRgb = isSelected && isActive ? '110, 231, 183' : isBlocked ? '161, 161, 170' : '252, 211, 77';

  const strokeMain = `rgba(${primaryRgb}, ${baseAlpha})`;
  const strokeAccent = `rgba(${brightRgb}, ${Math.min(0.98, baseAlpha * 1.1)})`;
  const strokeMuted = `rgba(238, 236, 229, ${
    isSelected ? 0.68 : isBlocked ? 0.03 + reveal * 0.05 : Math.min(0.8, 0.04 + reveal * 0.34 + hover * 0.36)
  })`;

  ctx.save();
  ctx.translate(icon.x, icon.y);
  ctx.rotate(icon.angle);
  ctx.scale(icon.scale, icon.scale);
  ctx.lineWidth = isSelected ? 1.55 : 1.35;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isSelected) {
    const b = 22;
    const t = 6;
    ctx.strokeStyle = isActive ? 'rgba(52, 211, 153, 0.85)' : 'rgba(229, 169, 60, 0.78)';
    ctx.lineWidth = 1.4;
    if (isWaiting) ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(-b, -b + t);
    ctx.lineTo(-b, -b);
    ctx.lineTo(-b + t, -b);
    ctx.moveTo(b - t, -b);
    ctx.lineTo(b, -b);
    ctx.lineTo(b, -b + t);
    ctx.moveTo(-b, b - t);
    ctx.lineTo(-b, b);
    ctx.lineTo(-b + t, b);
    ctx.moveTo(b - t, b);
    ctx.lineTo(b, b);
    ctx.lineTo(b, b - t);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 1.5;
  } else if (!isBlocked && (hover > 0.18 || burst > 0.1)) {
    ctx.beginPath();
    ctx.setLineDash([3, 3]);
    ctx.arc(0, 0, 21 + burst * 8, timeSec * 1.2, timeSec * 1.2 + Math.PI * 2);
    ctx.strokeStyle = `rgba(229, 169, 60, ${(hover * 0.38 + burst * 0.45).toFixed(3)})`;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  switch (icon.kind) {
    case 'drone': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-11, -11);
      ctx.lineTo(11, 11);
      ctx.moveTo(11, -11);
      ctx.lineTo(-11, 11);
      ctx.stroke();

      ctx.fillStyle = '#0B0B0A';
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.rect(-4.5, -5.5, 9, 11);
      ctx.fill();
      ctx.stroke();

      const armCoords = [
        [-11, -11],
        [11, -11],
        [-11, 11],
        [11, 11],
      ];
      for (let i = 0; i < armCoords.length; i++) {
        const [rx, ry] = armCoords[i];
        ctx.beginPath();
        ctx.arc(rx, ry, 5.2, 0, Math.PI * 2);
        ctx.strokeStyle = isActive ? strokeMain : strokeMuted;
        ctx.stroke();

        // Stationary blades unless Battery is connected (`isActive === true`)
        const bladeAng = isActive ? icon.spinPhase * (i % 2 === 0 ? 1 : -1) + i : i * 0.78 + 0.35;
        const bx = Math.cos(bladeAng) * 4.6;
        const by = Math.sin(bladeAng) * 4.6;
        ctx.beginPath();
        ctx.moveTo(rx - bx, ry - by);
        ctx.lineTo(rx + bx, ry + by);
        ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
        ctx.stroke();
      }
      break;
    }

    case 'battery': {
      ctx.strokeStyle = strokeMuted;
      ctx.strokeRect(-12, -7, 22, 14);
      ctx.fillStyle = strokeMain;
      ctx.fillRect(10, -3.5, 3, 7);

      const activeBars = isActive ? 1 + (Math.floor(timeSec * 3.5) % 3) : 2;
      for (let b = 0; b < 3; b++) {
        ctx.fillStyle =
          b < activeBars
            ? isActive || (!isBlocked && hover > 0.2)
              ? strokeAccent
              : strokeMain
            : 'rgba(238, 236, 229, 0.08)';
        ctx.fillRect(-9 + b * 6, -4, 4, 8);
      }
      break;
    }

    case 'flight_controller': {
      ctx.strokeStyle = strokeMain;
      ctx.strokeRect(-10, -10, 20, 20);
      const roll = isActive ? Math.sin(timeSec * 2.2) * 0.32 : 0;
      ctx.save();
      ctx.rotate(roll);
      ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-2.5, 0);
      ctx.moveTo(2.5, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? strokeAccent : strokeMuted;
      ctx.fill();
      break;
    }

    case 'gimbal': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-8, -12);
      ctx.lineTo(8, -12);
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -8);
      ctx.stroke();

      const pan = isActive ? Math.sin(timeSec * 2.4) * 0.25 : 0;
      ctx.save();
      ctx.rotate(pan);
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.moveTo(-9, -6);
      ctx.lineTo(-9, 7);
      ctx.quadraticCurveTo(0, 12, 9, 7);
      ctx.lineTo(9, -6);
      ctx.stroke();

      ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
      ctx.strokeRect(-5, -4, 10, 8);
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'bldc_esc': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.rotate(isActive ? icon.spinPhase * 0.85 : 0);
      ctx.strokeStyle = isActive ? strokeAccent : strokeMain;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
        ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? strokeAccent : strokeMuted;
      ctx.fill();
      break;
    }

    case 'mcu': {
      ctx.strokeStyle = strokeMain;
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.strokeStyle = strokeMuted;
      ctx.strokeRect(-4, -4, 8, 8);

      const activePin = isActive ? Math.floor(timeSec * 8) % 3 : -1;
      for (let p = -1; p <= 1; p++) {
        const offset = p * 4.5;
        ctx.strokeStyle = isActive && p + 1 === activePin ? strokeAccent : strokeMuted;
        ctx.beginPath();
        ctx.moveTo(offset, -8);
        ctx.lineTo(offset, -13);
        ctx.moveTo(offset, 8);
        ctx.lineTo(offset, 13);
        ctx.moveTo(-8, offset);
        ctx.lineTo(-13, offset);
        ctx.moveTo(8, offset);
        ctx.lineTo(13, offset);
        ctx.stroke();
      }
      break;
    }

    case 'lidar': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.stroke();

      const sweep = isActive ? icon.spinPhase * 0.75 : -Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweep) * 12, Math.sin(sweep) * 12);
      ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
      ctx.stroke();

      if (isActive) {
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, sweep - 0.65, sweep);
        ctx.strokeStyle = strokeAccent;
        ctx.stroke();
      }
      break;
    }

    case 'gps': {
      ctx.strokeStyle = strokeMain;
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.arc(0, 0, 12, -Math.PI * 0.9, -Math.PI * 0.1);
      ctx.stroke();

      const satAng = isActive ? -Math.PI * 0.5 + Math.sin(timeSec * 1.8) * 0.65 : -Math.PI * 0.5;
      ctx.beginPath();
      ctx.arc(Math.cos(satAng) * 12, Math.sin(satAng) * 12, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? strokeAccent : strokeMuted;
      ctx.fill();
      break;
    }

    case 'camera': {
      ctx.strokeStyle = strokeMuted;
      ctx.strokeRect(-12, -9, 24, 18);
      const irisRadius = isActive ? 5.8 + Math.sin(timeSec * 3) * 1.1 : 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, irisRadius, 0, Math.PI * 2);
      ctx.strokeStyle = isActive ? strokeAccent : strokeMain;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? strokeAccent : strokeMuted;
      ctx.fill();
      break;
    }

    case 'ecg_sensor': {
      ctx.strokeStyle = strokeMuted;
      ctx.strokeRect(-14, -10, 28, 20);
      ctx.beginPath();
      ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
      if (isActive) {
        const shift = timeSec * 4.8;
        for (let sx = -11; sx <= 11; sx += 2) {
          const u = ((sx + shift) % 12 + 12) % 12;
          const sy = u > 4 && u < 6 ? -6.5 : u >= 6 && u < 8 ? 5.2 : Math.sin(u) * 1.2;
          if (sx === -11) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
      } else {
        ctx.moveTo(-11, 0);
        ctx.lineTo(11, 0);
      }
      ctx.stroke();
      break;
    }

    case 'ble_beacon': {
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.moveTo(-2, -11);
      ctx.lineTo(6, -4);
      ctx.lineTo(-6, 5);
      ctx.moveTo(-2, -11);
      ctx.lineTo(-2, 11);
      ctx.lineTo(6, 4);
      ctx.lineTo(-6, -5);
      ctx.stroke();

      if (isActive) {
        const r = 10 + ((timeSec * 12) % 8);
        ctx.beginPath();
        ctx.arc(0, 0, r, -0.55, 0.55);
        ctx.strokeStyle = strokeAccent;
        ctx.stroke();
      }
      break;
    }

    case 'wifi_cloud': {
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.arc(-5, 2, 5.5, Math.PI * 0.5, Math.PI * 1.6);
      ctx.arc(1, -2, 6.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(6.5, 2.5, 5, -Math.PI * 0.4, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();

      const dy = isActive ? -((timeSec * 8) % 6) : 0;
      ctx.beginPath();
      ctx.moveTo(0, 10 + dy * 0.4);
      ctx.lineTo(0, 2 + dy * 0.4);
      ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
      ctx.stroke();
      break;
    }

    case 'lora_radio': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-6, 13);
      ctx.lineTo(0, -6);
      ctx.lineTo(6, 13);
      ctx.moveTo(-3.5, 6);
      ctx.lineTo(3.5, 6);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -8, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? strokeAccent : strokeMain;
      ctx.fill();

      const wavePhase = isActive ? (timeSec * 2.5) % 1 : 0;
      for (let w = 0; w < 2; w++) {
        const rad = 6 + w * 4.8 + wavePhase * 4;
        ctx.beginPath();
        ctx.arc(0, -8, rad, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.strokeStyle = isActive ? strokeAccent : strokeMuted;
        ctx.stroke();
      }
      break;
    }

    case 'obd_car': {
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.moveTo(-13, -7);
      ctx.lineTo(13, -7);
      ctx.lineTo(10, 7);
      ctx.lineTo(-10, 7);
      ctx.closePath();
      ctx.stroke();

      const litPin = isActive ? Math.floor(timeSec * 6) % 4 : -1;
      for (let p = 0; p < 4; p++) {
        const px = -7.5 + p * 5;
        ctx.fillStyle = p === litPin ? strokeAccent : strokeMuted;
        ctx.fillRect(px - 1, -3, 2, 2.2);
        ctx.fillRect(px - 1, 1.2, 2, 2.2);
      }
      break;
    }

    case 'vehicle': {
      // Side-profile vehicle silhouette with OBD power bus & rotating wheels when active
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-14, -2);
      ctx.lineTo(-10, -2);
      ctx.lineTo(-6, -8);
      ctx.lineTo(5, -8);
      ctx.lineTo(10, -2);
      ctx.lineTo(14.5, -1);
      ctx.lineTo(14.5, 4);
      ctx.lineTo(11.5, 4);
      ctx.moveTo(4.5, 4);
      ctx.lineTo(-4.5, 4);
      ctx.moveTo(-11.5, 4);
      ctx.lineTo(-14, 4);
      ctx.stroke();

      // Cabin window divider
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-0.5, -8);
      ctx.lineTo(-0.5, -2);
      ctx.moveTo(-10, -2);
      ctx.lineTo(10, -2);
      ctx.stroke();

      // Front headlight beam & 12V OBD dash indicator when powered
      if (isActive) {
        ctx.strokeStyle = strokeAccent;
        ctx.beginPath();
        ctx.moveTo(15.5, 0);
        ctx.lineTo(18.5, -1);
        ctx.moveTo(15.5, 1.8);
        ctx.lineTo(18.5, 2.5);
        ctx.stroke();
      }

      // Front & rear wheels with spokes spinning when vehicle telemetry is active
      const wheelXs = [-8, 8];
      for (let w = 0; w < wheelXs.length; w++) {
        const wx = wheelXs[w];
        const wy = 4.5;
        ctx.beginPath();
        ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#0B0B0A';
        ctx.fill();
        ctx.strokeStyle = isActive ? strokeAccent : strokeMain;
        ctx.stroke();

        const spokeAng = isActive ? icon.spinPhase * 0.9 : 0.4;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(spokeAng) * 2.4, wy - Math.sin(spokeAng) * 2.4);
        ctx.lineTo(wx + Math.cos(spokeAng) * 2.4, wy + Math.sin(spokeAng) * 2.4);
        ctx.strokeStyle = strokeMuted;
        ctx.stroke();
      }
      break;
    }

    case 'can_bus': {
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      for (let x = -13; x <= 13; x += 2) {
        const y1 = Math.sin(x * 0.45 - (isActive ? timeSec * 5 : 0)) * 4;
        if (x === -13) ctx.moveTo(x, y1);
        else ctx.lineTo(x, y1);
      }
      ctx.stroke();
      ctx.strokeStyle = isActive ? strokeAccent : strokeMain;
      ctx.beginPath();
      for (let x = -13; x <= 13; x += 2) {
        const y2 = -Math.sin(x * 0.45 - (isActive ? timeSec * 5 : 0)) * 4;
        if (x === -13) ctx.moveTo(x, y2);
        else ctx.lineTo(x, y2);
      }
      ctx.stroke();
      break;
    }

    case 'load_cell': {
      ctx.strokeStyle = strokeMuted;
      ctx.strokeRect(-13, -9, 26, 18);
      ctx.beginPath();
      ctx.strokeStyle = isActive ? strokeAccent : strokeMain;
      const amp = isActive ? 4.5 + Math.sin(timeSec * 4) * 2 : 1;
      ctx.moveTo(-9, 5);
      ctx.lineTo(-3, 5);
      ctx.lineTo(1, 5 - amp);
      ctx.lineTo(5, 5 - amp * 0.7);
      ctx.lineTo(9, 5 - amp * 1.15);
      ctx.stroke();
      break;
    }

    case 'usb_pd': {
      ctx.strokeStyle = strokeMain;
      ctx.beginPath();
      ctx.roundRect(-13, -6.5, 26, 13, 6.5);
      ctx.stroke();
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
      ctx.fillStyle = isActive ? strokeAccent : strokeMain;
      ctx.beginPath();
      ctx.moveTo(1, -13);
      ctx.lineTo(-3, -7);
      ctx.lineTo(0, -7);
      ctx.lineTo(-1, -2);
      ctx.lineTo(3, -8);
      ctx.lineTo(0, -8);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'solar': {
      ctx.strokeStyle = strokeMain;
      ctx.strokeRect(-12, -9, 24, 18);
      ctx.strokeStyle = strokeMuted;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.moveTo(-4, -9);
      ctx.lineTo(-4, 9);
      ctx.moveTo(4, -9);
      ctx.lineTo(4, 9);
      ctx.stroke();
      if (isActive) {
        ctx.beginPath();
        ctx.arc(0, -13, 2, 0, Math.PI * 2);
        ctx.fillStyle = strokeAccent;
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();

  // Direct on-canvas labels: never relies on a popup card
  if (isSelected || (!isBlocked && (reveal > 0.28 || hover > 0.2)) || (isBlocked && hover > 0.35)) {
    const labelAlpha = isSelected
      ? 0.94
      : isBlocked
        ? 0.45
        : Math.min(0.88, Math.max(0, (reveal - 0.22) * 0.9 + hover * 0.4));

    ctx.save();
    ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isSelected
      ? isActive
        ? `rgba(110, 231, 183, ${labelAlpha})`
        : `rgba(252, 211, 77, ${labelAlpha})`
      : isBlocked
        ? `rgba(161, 161, 170, ${labelAlpha})`
        : `rgba(228, 228, 231, ${labelAlpha})`;

    const subText = isSelected && status?.reason
      ? status.reason
      : isBlocked && hover > 0.35
        ? selectionFull
          ? 'Max 4 selected'
          : 'Not compatible'
        : '';

    ctx.fillText(
      FIELD_ICON_CATALOG[icon.kind].shortLabel,
      icon.x,
      icon.y + 29 * icon.scale
    );

    if (subText) {
      ctx.font = '400 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = isSelected
        ? isActive
          ? 'rgba(110, 231, 183, 0.72)'
          : 'rgba(252, 211, 77, 0.78)'
        : 'rgba(161, 161, 170, 0.68)';
      ctx.fillText(subText, icon.x, icon.y + 40 * icon.scale);
    }
    ctx.restore();
  }
}

interface InteractiveBackgroundProps {
  onOpenProject?: (projectId: string) => void;
}

interface PromptBox {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  projectId: string;
  label: string;
}

function distToSegmentSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 0.0001) return (px - ax) ** 2 + (py - ay) ** 2;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  const cx = ax + t * vx;
  const cy = ay + t * vy;
  return (px - cx) ** 2 + (py - cy) ** 2;
}

function pointInBox(px: number, py: number, box: PromptBox): boolean {
  return px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
}

/**
 * Full-viewport smart interactive PCB engineering background:
 * 19 unique embedded/UAV/IoT components revealed by the cursor flashlight.
 * Select up to 4 compatible components; incompatible combinations are blocked,
 * completed builds link directly to matching case studies, and clicking open
 * empty space deselects everything.
 */
export function InteractiveBackground({ onOpenProject }: InteractiveBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const redrawRef = useRef<() => void>(() => {});
  const onOpenProjectRef = useRef<((projectId: string) => void) | undefined>(onOpenProject);
  const [selectedKinds, setSelectedKinds] = useState<FieldIconKind[]>([]);
  const selectedRef = useRef<FieldIconKind[]>([]);

  const network: NetworkEvaluation = useMemo(
    () => evaluateIconNetwork(selectedKinds),
    [selectedKinds]
  );
  const networkRef = useRef<NetworkEvaluation>(network);

  useEffect(() => {
    onOpenProjectRef.current = onOpenProject;
  }, [onOpenProject]);

  useEffect(() => {
    selectedRef.current = selectedKinds;
    networkRef.current = network;
    redrawRef.current();
  }, [selectedKinds, network]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const GRID_STEP = 32;
    const NODE_SPACING = 116;

    let nodes: ViaNode[] = [];
    let hiddenIcons: HiddenFieldIcon[] = [];
    const pulses: SignalPulse[] = [];
    const ripples: ClickRipple[] = [];

    const pointer = {
      x: width * 0.74,
      y: height * 0.34,
      targetX: width * 0.74,
      targetY: height * 0.34,
      vx: 0,
      vy: 0,
      active: false,
      energy: 0.58,
      lastMoveAt: 0,
    };

    const rebuildField = () => {
      nodes = [];
      hiddenIcons = [];

      const cols = Math.ceil(width / NODE_SPACING) + 2;
      const rows = Math.ceil(height / NODE_SPACING) + 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const seed = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
          const frac = seed - Math.floor(seed);
          const seed2 = Math.sin(r * 39.346 + c * 11.135) * 24634.6345;
          const frac2 = seed2 - Math.floor(seed2);

          const bx = c * NODE_SPACING - NODE_SPACING * 0.25 + (frac - 0.5) * 30;
          const by = r * NODE_SPACING - NODE_SPACING * 0.25 + (frac2 - 0.5) * 30;

          nodes.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            radius: 1.5 + frac * 1.1,
          });
        }
      }

      const padX = width < 640 ? 44 : 58;
      const padTop = 88;
      const padBottom = 64;

      ALL_FIELD_ICON_KINDS.forEach((kind, idx) => {
        const [nx, ny] = CURATED_POSITIONS[kind];
        const bx = Math.max(padX, Math.min(width - padX, nx * width));
        const by = Math.max(padTop, Math.min(height - padBottom, ny * height));

        hiddenIcons.push({
          kind,
          baseX: bx,
          baseY: by,
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          angle: 0,
          angVel: 0,
          spinPhase: (idx * 0.9) % (Math.PI * 2),
          scale: 1,
          hoverIntensity: 0,
          pulseBurst: 0,
        });
      });

      const minSep = width < 640 ? 64 : 88;
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < hiddenIcons.length; i++) {
          for (let j = i + 1; j < hiddenIcons.length; j++) {
            const a = hiddenIcons[i];
            const b = hiddenIcons[j];
            const dx = b.baseX - a.baseX;
            const dy = b.baseY - a.baseY;
            const d = Math.hypot(dx, dy) || 1;
            if (d < minSep) {
              const push = (minSep - d) * 0.5;
              const ux = dx / d;
              const uy = dy / d;
              a.baseX = Math.max(padX, Math.min(width - padX, a.baseX - ux * push));
              a.baseY = Math.max(padTop, Math.min(height - padBottom, a.baseY - uy * push));
              b.baseX = Math.max(padX, Math.min(width - padX, b.baseX + ux * push));
              b.baseY = Math.max(padTop, Math.min(height - padBottom, b.baseY + uy * push));
              a.x = a.baseX;
              a.y = a.baseY;
              b.x = b.baseX;
              b.y = b.baseY;
            }
          }
        }
      }
    };

    const findIconAtPoint = (px: number, py: number, hitRadius = 40): HiddenFieldIcon | null => {
      let best: HiddenFieldIcon | null = null;
      let bestDist = hitRadius;
      for (let i = 0; i < hiddenIcons.length; i++) {
        const icon = hiddenIcons[i];
        const d = Math.hypot(icon.x - px, icon.y - py);
        if (d < bestDist) {
          bestDist = d;
          best = icon;
        }
      }
      return best;
    };

    let activePromptBox: PromptBox | null = null;

    const getActiveTraceHit = (px: number, py: number, maxDist = 11): boolean => {
      const currentNet = networkRef.current;
      if (!currentNet.allActive || !currentNet.matchedProjectId || currentNet.links.length === 0) {
        return false;
      }
      const iconByKind = new Map<FieldIconKind, HiddenFieldIcon>();
      for (let i = 0; i < hiddenIcons.length; i++) {
        iconByKind.set(hiddenIcons[i].kind, hiddenIcons[i]);
      }
      const maxSq = maxDist * maxDist;
      for (let l = 0; l < currentNet.links.length; l++) {
        const [ka, kb] = currentNet.links[l];
        const a = iconByKind.get(ka);
        const b = iconByKind.get(kb);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const diag = Math.min(Math.abs(dx), Math.abs(dy));
        const cornerX = a.x + Math.sign(dx) * diag;
        const cornerY = a.y + Math.sign(dy) * diag;
        if (
          distToSegmentSq(px, py, a.x, a.y, cornerX, cornerY) <= maxSq ||
          distToSegmentSq(px, py, cornerX, cornerY, b.x, b.y) <= maxSq
        ) {
          return true;
        }
      }
      return false;
    };

    const updateActivePromptBox = (
      currentNet: NetworkEvaluation,
      iconByKind: Map<FieldIconKind, HiddenFieldIcon>
    ): PromptBox | null => {
      if (
        !currentNet.allActive ||
        !currentNet.matchedProjectId ||
        !currentNet.matchedProjectTitle ||
        currentNet.links.length === 0
      ) {
        activePromptBox = null;
        return null;
      }

      const activeIcons: HiddenFieldIcon[] = [];
      for (let i = 0; i < currentNet.selected.length; i++) {
        const item = iconByKind.get(currentNet.selected[i]);
        if (item) activeIcons.push(item);
      }
      if (activeIcons.length < 2) {
        activePromptBox = null;
        return null;
      }

      let sumX = 0;
      let sumY = 0;
      for (let i = 0; i < activeIcons.length; i++) {
        sumX += activeIcons[i].x;
        sumY += activeIcons[i].y;
      }
      const centroidX = sumX / activeIcons.length;
      const centroidY = sumY / activeIcons.length;

      const label = `Inspect: ${currentNet.matchedProjectTitle} ↗`;
      ctx.save();
      ctx.font = '600 10.5px "JetBrains Mono", ui-monospace, monospace';
      const textWidth = ctx.measureText(label).width;
      ctx.restore();

      const w = Math.ceil(textWidth + 24);
      const h = 28;
      const halfW = w / 2;
      const minX = 18 + halfW;
      const maxX = Math.max(minX, width - 18 - halfW);
      const minY = 90;
      const maxY = Math.max(minY, height - 38);

      let px = Math.max(minX, Math.min(maxX, centroidX));
      let py = Math.max(minY, Math.min(maxY, centroidY));

      if (width >= 1024 && py > 150 && py < 640 && px < width * 0.56) {
        px = Math.max(minX, Math.min(maxX, width * 0.65));
      }

      const overlapsAnyIcon = (cx: number, cy: number) =>
        activeIcons.some(
          (ic) => Math.abs(ic.x - cx) < halfW + 26 && Math.abs(ic.y - cy) < 50
        );

      if (overlapsAnyIcon(px, py)) {
        const candidates: Array<[number, number]> = [
          [px, Math.max(minY, py - 56)],
          [px, Math.min(maxY, py + 56)],
          [Math.min(maxX, px + 110), py],
          [Math.max(minX, px - 110), py],
        ];
        for (let i = 0; i < candidates.length; i++) {
          if (!overlapsAnyIcon(candidates[i][0], candidates[i][1])) {
            px = candidates[i][0];
            py = candidates[i][1];
            break;
          }
        }
      }

      activePromptBox = {
        x: Math.round(px - halfW),
        y: Math.round(py - h / 2),
        w,
        h,
        cx: centroidX,
        cy: centroidY,
        projectId: currentNet.matchedProjectId,
        label,
      };
      return activePromptBox;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildField();
    };

    const spawnPulseNearPointer = (px: number, py: number) => {
      if (pulses.length > 20) return;
      const candidates: ViaNode[] = [];
      for (let i = 0; i < nodes.length; i++) {
        const dx = nodes[i].x - px;
        const dy = nodes[i].y - py;
        if (dx * dx + dy * dy < 230 * 230) {
          candidates.push(nodes[i]);
        }
      }
      if (candidates.length < 2) return;

      const a = candidates[Math.floor(Math.random() * candidates.length)];
      let bestB: ViaNode | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const b = candidates[i];
        if (b === a) continue;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > 48 && d < 200 && d < bestDist) {
          bestDist = d;
          bestB = b;
        }
      }
      if (!bestB) return;

      const dx = bestB.x - a.x;
      const dy = bestB.y - a.y;
      const diag = Math.min(Math.abs(dx), Math.abs(dy));
      pulses.push({
        ax: a.x,
        ay: a.y,
        bx: bestB.x,
        by: bestB.y,
        cornerX: a.x + Math.sign(dx) * diag,
        cornerY: a.y + Math.sign(dy) * diag,
        progress: 0,
        speed: 0.03 + Math.random() * 0.025,
      });
    };

    let lastPulseTime = 0;
    let rafId = 0;
    let lastDrawTime = 0;

    const scheduleFrame = () => {
      if (prefersReducedMotion || rafId !== 0) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.vx = e.clientX - pointer.targetX;
      pointer.vy = e.clientY - pointer.targetY;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      pointer.energy = 1;
      pointer.lastMoveAt = performance.now();

      if (!isBlockedElementTarget(e.target) && !document.querySelector('[role="dialog"]')) {
        const hit = findIconAtPoint(e.clientX, e.clientY, 42);
        if (hit) {
          const selectable = canSelectIcon(selectedRef.current, hit.kind);
          document.body.style.cursor = selectable ? 'pointer' : 'not-allowed';
        } else if (
          (activePromptBox && pointInBox(e.clientX, e.clientY, activePromptBox)) ||
          getActiveTraceHit(e.clientX, e.clientY, 11)
        ) {
          document.body.style.cursor = 'pointer';
        } else if (document.body.style.cursor === 'pointer' || document.body.style.cursor === 'not-allowed') {
          document.body.style.cursor = '';
        }
      } else if (document.body.style.cursor === 'pointer' || document.body.style.cursor === 'not-allowed') {
        document.body.style.cursor = '';
      }

      const speed = Math.hypot(pointer.vx, pointer.vy);
      if (!prefersReducedMotion && speed > 4 && pointer.lastMoveAt - lastPulseTime > 70) {
        lastPulseTime = pointer.lastMoveAt;
        spawnPulseNearPointer(e.clientX, e.clientY);
      }
      scheduleFrame();
    };

    const handleClick = (e: MouseEvent) => {
      if (isBlockedElementTarget(e.target) || document.querySelector('[role="dialog"]')) return;

      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      pointer.energy = 1;
      pointer.lastMoveAt = performance.now();

      const hit = findIconAtPoint(e.clientX, e.clientY, 44);
      if (hit) {
        const current = selectedRef.current;
        const alreadySelected = current.includes(hit.kind);
        if (!alreadySelected && !canSelectIcon(current, hit.kind)) {
          // Incompatible with current combination — refuse selection cleanly with subtle shake
          hit.vx += 4.2;
          hit.angVel += 0.24;
          scheduleFrame();
          return;
        }

        hit.pulseBurst = 1;
        hit.angVel += 0.16;

        const nextSelection = toggleSelectedIcon(current, hit.kind);
        selectedRef.current = nextSelection;
        const nextNet = evaluateIconNetwork(nextSelection);
        networkRef.current = nextNet;
        setSelectedKinds(nextSelection);

        ripples.push({
          x: hit.x,
          y: hit.y,
          radius: 10,
          alpha: 0.72,
          emerald: Boolean(nextNet.statuses[hit.kind]?.active),
        });
      } else if (
        activePromptBox &&
        (pointInBox(e.clientX, e.clientY, activePromptBox) ||
          getActiveTraceHit(e.clientX, e.clientY, 12))
      ) {
        onOpenProjectRef.current?.(activePromptBox.projectId);
        if (!prefersReducedMotion) {
          ripples.push({
            x: e.clientX,
            y: e.clientY,
            radius: 10,
            alpha: 0.78,
            emerald: true,
          });
        }
      } else {
        // Clicking empty open canvas space deselects everything cleanly
        if (selectedRef.current.length > 0) {
          selectedRef.current = [];
          networkRef.current = evaluateIconNetwork([]);
          setSelectedKinds([]);
        }
        if (!prefersReducedMotion) {
          ripples.push({
            x: e.clientX,
            y: e.clientY,
            radius: 8,
            alpha: 0.42,
          });
          spawnPulseNearPointer(e.clientX, e.clientY);
        }
      }
      scheduleFrame();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      if (document.body.style.cursor === 'pointer' || document.body.style.cursor === 'not-allowed') {
        document.body.style.cursor = '';
      }
    };

    const drawFrame = (nowMs: number) => {
      const timeSec = nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.targetX - pointer.x) * 0.22;
      pointer.y += (pointer.targetY - pointer.y) * 0.22;
      if (!pointer.active) {
        pointer.energy += (0.52 - pointer.energy) * 0.04;
      }

      const influenceRadius = 230;
      const influenceSq = influenceRadius * influenceRadius;
      const currentNet = networkRef.current;
      const selectedSet = new Set(currentNet.selected);
      const hasAnySelection = currentNet.selected.length > 0;
      const selectionFull = currentNet.selected.length >= MAX_SELECTED_ICONS;

      // 1. Cursor flashlight aura
      const glow = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        influenceRadius * 1.25
      );
      glow.addColorStop(0, `rgba(229, 169, 60, ${0.12 * pointer.energy})`);
      glow.addColorStop(0.5, `rgba(229, 169, 60, ${0.036 * pointer.energy})`);
      glow.addColorStop(1, 'rgba(11, 11, 10, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // 2. Crosshairs near cursor
      const minGx = Math.max(0, Math.floor((pointer.x - influenceRadius) / GRID_STEP) * GRID_STEP);
      const maxGx = Math.min(width, Math.ceil((pointer.x + influenceRadius) / GRID_STEP) * GRID_STEP);
      const minGy = Math.max(0, Math.floor((pointer.y - influenceRadius) / GRID_STEP) * GRID_STEP);
      const maxGy = Math.min(height, Math.ceil((pointer.y + influenceRadius) / GRID_STEP) * GRID_STEP);

      ctx.strokeStyle = `rgba(229, 169, 60, ${0.18 * pointer.energy})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = minGx; gx <= maxGx; gx += GRID_STEP) {
        for (let gy = minGy; gy <= maxGy; gy += GRID_STEP) {
          const dSq = (gx - pointer.x) ** 2 + (gy - pointer.y) ** 2;
          if (dSq < influenceSq * 0.72) {
            ctx.moveTo(gx - 3, gy + 0.5);
            ctx.lineTo(gx + 4, gy + 0.5);
            ctx.moveTo(gx + 0.5, gy - 3);
            ctx.lineTo(gx + 0.5, gy + 4);
          }
        }
      }
      ctx.stroke();

      // 3. Spring-physics via pads
      const activeNodes: Array<{ node: ViaNode; strength: number }> = [];
      let hasKineticActivity = false;

      ctx.fillStyle = 'rgba(238, 236, 229, 0.08)';
      ctx.beginPath();

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const dx = node.x - pointer.x;
        const dy = node.y - pointer.y;
        const distSq = dx * dx + dy * dy;

        if (!prefersReducedMotion && distSq < influenceSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / influenceRadius) * 0.75;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
        }

        node.vx += (node.baseX - node.x) * 0.08;
        node.vy += (node.baseY - node.y) * 0.08;
        node.vx *= 0.82;
        node.vy *= 0.82;
        node.x += node.vx;
        node.y += node.vy;

        if (Math.abs(node.vx) > 0.02 || Math.abs(node.vy) > 0.02) {
          hasKineticActivity = true;
        }

        const pDist = Math.hypot(node.x - pointer.x, node.y - pointer.y);
        const strength = pDist < influenceRadius ? (1 - pDist / influenceRadius) * pointer.energy : 0;

        if (strength > 0.05) {
          activeNodes.push({ node, strength });
        } else {
          ctx.moveTo(node.x + node.radius, node.y);
          ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      for (let i = 0; i < activeNodes.length; i++) {
        const { node, strength } = activeNodes[i];
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 0.6 * strength, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229, 169, 60, ${0.22 + strength * 0.62})`;
        ctx.fill();
      }

      // 4. Chamfered PCB traces between connected selected icons
      const iconByKind = new Map<FieldIconKind, HiddenFieldIcon>();
      for (let i = 0; i < hiddenIcons.length; i++) {
        iconByKind.set(hiddenIcons[i].kind, hiddenIcons[i]);
      }

      const promptBox = updateActivePromptBox(currentNet, iconByKind);
      const isPromptHovered = Boolean(
        promptBox &&
          pointer.active &&
          (pointInBox(pointer.targetX, pointer.targetY, promptBox) ||
            getActiveTraceHit(pointer.targetX, pointer.targetY, 11))
      );

      for (let l = 0; l < currentNet.links.length; l++) {
        const [ka, kb] = currentNet.links[l];
        const a = iconByKind.get(ka);
        const b = iconByKind.get(kb);
        if (!a || !b) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const diag = Math.min(Math.abs(dx), Math.abs(dy));
        const cornerX = a.x + Math.sign(dx) * diag;
        const cornerY = a.y + Math.sign(dy) * diag;

        const bothLive = Boolean(currentNet.statuses[ka]?.active && currentNet.statuses[kb]?.active);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(cornerX, cornerY);
        ctx.lineTo(b.x, b.y);
        if (bothLive) {
          ctx.strokeStyle = isPromptHovered
            ? 'rgba(110, 231, 183, 0.88)'
            : 'rgba(52, 211, 153, 0.58)';
          ctx.lineWidth = isPromptHovered ? 2.1 : 1.65;
          ctx.stroke();

          const u = (timeSec * 0.55 + l * 0.27) % 1;
          const d1 = Math.hypot(cornerX - a.x, cornerY - a.y);
          const d2 = Math.hypot(b.x - cornerX, b.y - cornerY);
          const tot = d1 + d2 || 1;
          const tDist = u * tot;
          let px = a.x;
          let py = a.y;
          if (tDist <= d1 && d1 > 0) {
            const k = tDist / d1;
            px = a.x + (cornerX - a.x) * k;
            py = a.y + (cornerY - a.y) * k;
          } else if (d2 > 0) {
            const k = (tDist - d1) / d2;
            px = cornerX + (b.x - cornerX) * k;
            py = cornerY + (b.y - cornerY) * k;
          }
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = '#6EE7B7';
          ctx.fill();
          hasKineticActivity = true;
        } else {
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = 'rgba(229, 169, 60, 0.42)';
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Update & render the 19 unique hidden icons with compatibility filtering
      let iconHovered = false;
      for (let i = 0; i < hiddenIcons.length; i++) {
        const icon = hiddenIcons[i];
        const isSelected = selectedSet.has(icon.kind);
        const isCompatible = !hasAnySelection || isSelected || currentNet.compatibleNext.has(icon.kind);
        const status = currentNet.statuses[icon.kind];
        const isActive = Boolean(status?.active);

        const dx = icon.x - pointer.x;
        const dy = icon.y - pointer.y;
        const dist = Math.hypot(dx, dy);

        const revealRadius = 225;
        const hoverRadius = 56;
        const reveal = dist < revealRadius ? (1 - dist / revealRadius) * pointer.energy : 0;
        const targetHover = dist < hoverRadius && pointer.active ? 1 - dist / hoverRadius : 0;

        icon.hoverIntensity += (targetHover - icon.hoverIntensity) * 0.2;
        icon.pulseBurst = Math.max(0, icon.pulseBurst - 0.035);

        if (!prefersReducedMotion) {
          if (dist < 62 && dist > 1 && pointer.active && isCompatible) {
            const proximity = 1 - dist / 62;
            icon.vx += (dx / dist) * proximity * 0.42;
            icon.vy += (dy / dist) * proximity * 0.42;
            icon.angVel += (pointer.vx * 0.005 - icon.angle * 0.05) * proximity;
            iconHovered = true;
          }

          if (isActive) {
            icon.spinPhase += 0.26;
            hasKineticActivity = true;
          }

          icon.vx += (icon.baseX - icon.x) * 0.1;
          icon.vy += (icon.baseY - icon.y) * 0.1;
          icon.vx *= 0.82;
          icon.vy *= 0.82;
          icon.x += icon.vx;
          icon.y += icon.vy;

          icon.angVel += -icon.angle * 0.08;
          icon.angVel *= 0.85;
          icon.angle += icon.angVel;

          const targetScale =
            1 +
            (isSelected ? 0.22 : isCompatible ? reveal * 0.14 : 0) +
            (isCompatible ? icon.hoverIntensity * 0.2 : 0) +
            icon.pulseBurst * 0.24;
          icon.scale += (targetScale - icon.scale) * 0.2;

          if (
            Math.abs(icon.vx) > 0.02 ||
            Math.abs(icon.vy) > 0.02 ||
            Math.abs(icon.angVel) > 0.002 ||
            icon.hoverIntensity > 0.05 ||
            icon.pulseBurst > 0.02
          ) {
            hasKineticActivity = true;
          }
        }

        drawFieldIcon(
          ctx,
          icon,
          reveal,
          timeSec,
          isSelected,
          isCompatible,
          hasAnySelection,
          selectionFull,
          status
        );
      }

      // 5b. Subtle interactive CAD project prompt rendered directly on the active circuit
      if (promptBox) {
        const boxCenterX = promptBox.x + promptBox.w / 2;
        const boxCenterY = promptBox.y + promptBox.h / 2;
        ctx.save();
        if (Math.hypot(boxCenterX - promptBox.cx, boxCenterY - promptBox.cy) > 12) {
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.42)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(promptBox.cx, promptBox.cy);
          ctx.lineTo(boxCenterX, boxCenterY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = isPromptHovered ? 'rgba(13, 28, 22, 0.96)' : 'rgba(11, 13, 16, 0.9)';
        ctx.strokeStyle = isPromptHovered
          ? 'rgba(110, 231, 183, 0.95)'
          : 'rgba(52, 211, 153, 0.58)';
        ctx.lineWidth = isPromptHovered ? 1.45 : 1.1;
        ctx.beginPath();
        ctx.roundRect(promptBox.x, promptBox.y, promptBox.w, promptBox.h, 5);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 10.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isPromptHovered ? '#A7F3D0' : '#6EE7B7';
        ctx.fillText(promptBox.label, boxCenterX, boxCenterY + 0.5);
        ctx.restore();
      }

      // 6. Bus signal pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.progress += p.speed;
        if (p.progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(p.ax, p.ay);
        ctx.lineTo(p.cornerX, p.cornerY);
        ctx.lineTo(p.bx, p.by);
        ctx.strokeStyle = `rgba(229, 169, 60, ${(1 - p.progress) * 0.26})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 7. Click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 6;
        rip.alpha *= 0.94;
        if (rip.alpha < 0.02 || rip.radius > 220) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = rip.emerald
          ? `rgba(52, 211, 153, ${rip.alpha})`
          : `rgba(229, 169, 60, ${rip.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      const pointerSettling =
        Math.abs(pointer.targetX - pointer.x) > 0.25 ||
        Math.abs(pointer.targetY - pointer.y) > 0.25;

      return (
        hasKineticActivity ||
        iconHovered ||
        pointerSettling ||
        pulses.length > 0 ||
        ripples.length > 0
      );
    };

    const tick = (now: number) => {
      rafId = 0;
      if (now - lastDrawTime < 24) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;
      const keepGoing = drawFrame(now);
      if (keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      resize();
      drawFrame(performance.now());
    };

    redrawRef.current = () => {
      const keepGoing = drawFrame(performance.now());
      if (keepGoing) scheduleFrame();
    };

    resize();
    drawFrame(performance.now());

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('click', handleClick);
    window.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      redrawRef.current = () => {};
      if (rafId) window.cancelAnimationFrame(rafId);
      if (document.body.style.cursor === 'pointer' || document.body.style.cursor === 'not-allowed') {
        document.body.style.cursor = '';
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="interactive-background"
      data-selected-icons={selectedKinds.join(',')}
      data-scenario={network.scenarioTitle}
      data-matched-project={network.matchedProjectId ?? ''}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
