export interface CoverRect {
  renderedW: number;
  renderedH: number;
  offsetX: number;
  offsetY: number;
}

export interface LampHotspotBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Exact normalized center & diameter of the circular magnifying lamp head
 * in the 16:9 desktop workbench photograph (cx=16.8%, cy=36.3%, d=13.4% x 23.8%).
 */
export const DESKTOP_LAMP_HEAD_NORM = {
  cx: 0.168,
  cy: 0.363,
  diameterX: 0.136,
  diameterY: 0.24,
} as const;

export function computeLampHotspotBounds(cover: CoverRect): LampHotspotBounds {
  const width = Math.max(0, cover.renderedW * DESKTOP_LAMP_HEAD_NORM.diameterX);
  const height = Math.max(0, cover.renderedH * DESKTOP_LAMP_HEAD_NORM.diameterY);
  const centerX = cover.offsetX + cover.renderedW * DESKTOP_LAMP_HEAD_NORM.cx;
  const centerY = cover.offsetY + cover.renderedH * DESKTOP_LAMP_HEAD_NORM.cy;

  return {
    left: Math.round(centerX - width / 2),
    top: Math.round(centerY - height / 2),
    width: Math.round(width),
    height: Math.round(height),
  };
}

export interface LampFlickerStep {
  atMs: number;
  lampOn: boolean;
  isFinal: boolean;
}

/**
 * Relative delays (ms) for the desk lamp's startup ignition flicker after page load.
 * Alternates on/off three times before stabilizing on so the lamp reads as interactive.
 */
export const STARTUP_LAMP_FLICKER_DELAYS: ReadonlyArray<{delayMs: number; lampOn: boolean}> = [
  {delayMs: 260, lampOn: true},
  {delayMs: 85, lampOn: false},
  {delayMs: 110, lampOn: true},
  {delayMs: 70, lampOn: false},
  {delayMs: 125, lampOn: true},
  {delayMs: 155, lampOn: false},
  {delayMs: 80, lampOn: true},
];

export function buildStartupLampFlickerSchedule(): LampFlickerStep[] {
  let elapsed = 0;
  return STARTUP_LAMP_FLICKER_DELAYS.map((entry, idx, arr) => {
    elapsed += entry.delayMs;
    return {
      atMs: elapsed,
      lampOn: entry.lampOn,
      isFinal: idx === arr.length - 1,
    };
  });
}

export function shouldRunStartupLampFlicker(params: {
  isDesktop: boolean;
  pageIndex: number;
  prefersReducedMotion: boolean;
}): boolean {
  return params.isDesktop && params.pageIndex === 0 && !params.prefersReducedMotion;
}

/**
 * Resolves the effective live power state of the 3D workbench lamp.
 * When the journal is zoomed in / lifted off the desk (`!isBookResting`), the lamp
 * automatically turns off and rests head-down. When the journal returns to the desk,
 * it only turns back on if the user had not manually switched it off (`userLampOn`).
 */
export function resolveEffectiveLampOn(params: {
  userLampOn: boolean;
  isBookResting: boolean;
}): boolean {
  return params.userLampOn && params.isBookResting;
}
