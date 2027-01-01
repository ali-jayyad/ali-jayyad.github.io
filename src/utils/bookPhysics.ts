export const CURVE_STRIPS = 12;

export interface ClosedHoverPose {
  rotX: number;
  rotY: number;
  coverFlexDeg: number;
  cornerLiftPx: number;
  liftZ: number;
  sheenX: number;
  sheenY: number;
}

export interface FlipStripKinematics {
  rootAngle: number;
  deltaAngles: number[];
  tiltDeg: number;
  bendIntensity: number;
  archLiftZ: number;
  stripShades: number[];
  stripHighlights: number[];
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function clampClosedRotation(rotX: number, rotY: number): {rotX: number; rotY: number} {
  return {
    rotX: clamp(rotX, -52, 52),
    rotY: clamp(rotY, -175, 175),
  };
}

/**
 * Computes responsive 3D tilt, subtle leather cover flex/bend, and specular sheen position
 * when hovering over the closed Builder Journal.
 */
export function computeHoverPose(
  nx: number,
  ny: number,
  isHovered: boolean,
  isBackCover = false,
): ClosedHoverPose {
  if (!isHovered) {
    return {
      rotX: 0,
      rotY: 0,
      coverFlexDeg: 0,
      cornerLiftPx: 0,
      liftZ: 0,
      sheenX: 35,
      sheenY: 28,
    };
  }

  const cx = clamp(nx, -1, 1);
  const cy = clamp(ny, -1, 1);

  // Responsive physical tilt following the cursor
  const rotY = cx * 10.5;
  const rotX = -cy * 7.5;

  // Front cover flexes open slightly as pointer moves toward the fore-edge
  const foreEdgeFactor = isBackCover ? clamp((-cx + 1) * 0.5, 0, 1) : clamp((cx + 1) * 0.5, 0, 1);
  const coverFlexDeg = 3.6 + foreEdgeFactor * 8.4;
  const cornerLiftPx = 3.5 + foreEdgeFactor * 10;

  return {
    rotX,
    rotY,
    coverFlexDeg,
    cornerLiftPx,
    liftZ: 12,
    sheenX: 50 + cx * 32,
    sheenY: 50 + cy * 32,
  };
}

/**
 * Computes physically motivated 3D multi-strip S-curve kinematics and per-strip key-light shading
 * for turning paper pages or rigid leather covers.
 */
export function computeFlipStripKinematics(
  progress: number,
  direction: 'next' | 'prev',
  tiltBias: number,
  isRigidCover: boolean,
  stripCount = CURVE_STRIPS,
): FlipStripKinematics {
  const p = clamp(progress, 0, 1);
  const bendIntensity = Math.sin(p * Math.PI);
  const sign = direction === 'next' ? -1 : 1;

  // Smooth cubic-like acceleration near spine lift and cushioned landing
  const easedProgress = p < 0.5
    ? 2 * p * p * (1 - 0.12 * (1 - 2 * p))
    : 1 - Math.pow(-2 * p + 2, 2) / 2;

  const baseHinge = sign * easedProgress * 180;
  const lagWave = Math.cos(p * Math.PI);

  // S-curve: inner strips near spine gently exit the valley (+sign), outer strips curl gracefully (-sign)
  const totalCurl = (isRigidCover ? 4.5 : 54) * bendIntensity;
  const deltaAngles: number[] = [0];

  for (let i = 1; i < stripCount; i++) {
    const t = i / (stripCount - 1);
    if (isRigidCover) {
      // Heavy leather cover stays nearly rigid with subtle flex near fore-edge
      deltaAngles.push(sign * totalCurl * (0.08 + t * 0.14) * (0.35 + 0.65 * lagWave));
    } else {
      // Authentic S-curve: strips 1..2 counter-arch slightly from the stitched spine, strips 3..N bow cleanly
      const spineCounter = t < 0.22 ? -0.35 * (1 - t / 0.22) : 0;
      const bowProfile = Math.sin(t * Math.PI * 0.85) * 0.22;
      const dynamicCurl = (bowProfile * (0.55 + 0.45 * lagWave)) + spineCounter * 0.55;
      deltaAngles.push(sign * totalCurl * dynamicCurl);
    }
  }

  const springLag = (isRigidCover ? 1.5 : 14) * bendIntensity * lagWave;
  const rootAngle = baseHinge - sign * springLag * 0.35;
  const tiltDeg = -clamp(tiltBias, -1, 1) * (isRigidCover ? 1.4 : 4.2) * bendIntensity;
  const archLiftZ = (isRigidCover ? 4 : 18) * bendIntensity;

  // Compute per-strip diffuse shadow & specular highlight from accumulated world angle
  const stripShades: number[] = [];
  const stripHighlights: number[] = [];
  let accumAngle = rootAngle;

  for (let i = 0; i < stripCount; i++) {
    if (i > 0) accumAngle += deltaAngles[i];
    const rad = (accumAngle * Math.PI) / 180;
    // Key light shines from upper-left (-35 deg from vertical normal)
    const normalDotLight = Math.cos(rad + 0.48);
    const shade = clamp((1 - normalDotLight) * 0.24 * (0.35 + 0.65 * bendIntensity), 0, 0.42);
    const crestSpec = Math.pow(clamp(Math.sin(rad + 0.35), 0, 1), 3) * (isRigidCover ? 0.12 : 0.24) * bendIntensity;

    stripShades.push(shade);
    stripHighlights.push(crestSpec);
  }

  return {
    rootAngle,
    deltaAngles,
    tiltDeg,
    bendIntensity,
    archLiftZ,
    stripShades,
    stripHighlights,
  };
}

/**
 * Returns the per-page flip duration (ms) scaled by how many pages remain to jump.
 * Single-page turns glide deliberately; multi-page jumps riffle rapidly and accelerate
 * with distance before easing onto the destination spread.
 */
export function computeFlipStepDurationMs(
  remainingPages: number,
  isRigidCover: boolean,
): number {
  const dist = Math.max(1, Math.abs(Math.round(remainingPages)));
  if (dist === 1) {
    return isRigidCover ? 820 : 740;
  }
  if (dist === 2) return 310;
  if (dist === 3) return 245;
  if (dist === 4) return 195;
  // Fast riffling for large jumps (e.g. page 1 -> 10 or 1 -> 30)
  return Math.round(clamp(920 / dist, 95, 165));
}

/**
 * Picks the next page index during a multi-page animated jump so short/medium jumps
 * riffle page-by-page while very large jumps skip evenly and always land on targetPage.
 */
export function computeNextFlipStepPage(
  currentPage: number,
  targetPage: number,
): number {
  const diff = targetPage - currentPage;
  const dist = Math.abs(diff);
  if (dist === 0) return currentPage;
  const sign = diff > 0 ? 1 : -1;
  if (dist <= 12) {
    return currentPage + sign;
  }
  const stride = Math.ceil(dist / 10);
  const next = currentPage + sign * stride;
  return sign > 0 ? Math.min(targetPage, next) : Math.max(targetPage, next);
}

export interface SmoothPaperCurve {
  rootAngle: number;
  deltaAngles: number[];
  tiltDeg: number;
  archLiftZ: number;
  stripShades: number[];
  stripSpecs: number[];
  liftingShadowOpacity: number;
  liftingShadowScaleX: number;
  landingShadowOpacity: number;
  landingShadowScaleX: number;
  offsetPct: number;
}

export interface PageTurnSpringState {
  progress: number;
  velocity: number;
  settled: boolean;
}

export interface PageTurnSpringOptions {
  stiffness?: number;
  damping?: number;
  isRigidCover?: boolean;
  settlePosEps?: number;
  settleVelEps?: number;
}

/**
 * Normalizes instantaneous page drag velocity (progress units / sec) into a subtle
 * bounded aerodynamic flex factor in [-1, 1] for curl depth and tilt modulation.
 */
export function computePageTurnVelocityBoost(velocityPerSec: number): number {
  if (!Number.isFinite(velocityPerSec)) return 0;
  return clamp(velocityPerSec / 3.2, -1, 1);
}

/**
 * Advances a critically-damped page-turn spring with sub-stepping so fast flicks
 * preserve momentum, tab-switch dt spikes never explode, and landings cushion
 * strictly inside [0, 1] without cartoon bounce.
 */
export function stepPageTurnSpring(
  state: Pick<PageTurnSpringState, 'progress' | 'velocity'>,
  target: 0 | 1,
  dtSec: number,
  options: PageTurnSpringOptions = {},
): PageTurnSpringState {
  const isRigid = Boolean(options.isRigidCover);
  const stiffness = options.stiffness ?? (isRigid ? 58 : 76);
  const damping = options.damping ?? (isRigid ? 15.2 : 17.4);
  const posEps = options.settlePosEps ?? 0.0014;
  const velEps = options.settleVelEps ?? 0.018;

  const safeDt = clamp(Number.isFinite(dtSec) ? dtSec : 0, 0, 0.05);
  if (safeDt <= 0) {
    const pos = clamp(state.progress, 0, 1);
    const settled = Math.abs(pos - target) <= posEps && Math.abs(state.velocity) <= velEps;
    return {progress: settled ? target : pos, velocity: settled ? 0 : state.velocity, settled};
  }

  const maxSubDt = 1 / 120;
  const steps = Math.max(1, Math.ceil(safeDt / maxSubDt));
  const subDt = safeDt / steps;

  let pos = clamp(state.progress, 0, 1);
  let vel = clamp(Number.isFinite(state.velocity) ? state.velocity : 0, -6.5, 6.5);

  for (let s = 0; s < steps; s++) {
    const displacement = pos - target;
    const accel = -stiffness * displacement - damping * vel;
    vel += accel * subDt;
    pos += vel * subDt;

    if (pos < 0) {
      pos = 0;
      if (vel < 0) vel = 0;
    } else if (pos > 1) {
      pos = 1;
      if (vel > 0) vel = 0;
    }
  }

  const settled = Math.abs(pos - target) <= posEps && Math.abs(vel) <= velEps;
  return {
    progress: settled ? target : pos,
    velocity: settled ? 0 : vel,
    settled,
  };
}

/**
 * Computes continuous C2-smooth cylindrical/S-curve page geometry for GPU-composited
 * multi-strip page flips (12 strips on desktop single turns, 8 strips on mobile,
 * 6 strips during rapid multi-page riffles).
 * Includes a traveling bend wave that peels at the outer fore-edge early, swells
 * through the mid-leaf crest, and rolls down from the stitched spine on landing,
 * clamped strictly inside the resting page planes ([-180, 0] / [0, 180]).
 */
export function computeSmoothPaperCurve(
  progress: number,
  direction: 'next' | 'prev',
  tiltBias: number,
  stripCount = 12,
  velocityBoost = 0,
): SmoothPaperCurve {
  const p = clamp(progress, 0, 1);
  const count = Math.max(3, Math.round(stripCount));
  const sign = direction === 'next' ? -1 : 1;
  const velFlex = Math.abs(clamp(velocityBoost, -1, 1));

  // Smooth bell envelope (sin^2) with zero value AND zero slope at both 0 and 1 so landings never jerk
  const sinPi = p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI);
  const arcWave = sinPi * sinPi;

  // Subtle air-drag asymmetry: leaf opens into a fuller bow early, then relaxes softly onto the opposite stack
  const phaseLag = Math.cos(p * Math.PI);
  const dragEnvelope = 0.64 + 0.36 * Math.max(-0.52, phaseLag);

  // Spine leads slightly ahead toward sign * 180 while the free fore-edge trails behind softly
  const baseAngle = sign * p * 180;
  const spineLeadDeg = (15 + velFlex * 3.5) * arcWave * (0.58 + 0.42 * (1 - Math.abs(p - 0.36)));
  const rawRoot = baseAngle + sign * spineLeadDeg;
  const rootAngle = direction === 'next' ? clamp(rawRoot, -180, 0) : clamp(rawRoot, 0, 180);

  const tiltDeg = -clamp(tiltBias, -1, 1) * (3.6 + velFlex * 1.1) * arcWave;
  const archLiftZ = (19 + velFlex * 3.5) * arcWave;

  // Traveling bend wave: peak curvature migrates from outer fore-edge (~0.70) to spine belly (~0.36)
  const waveCenter = 0.70 - 0.34 * p;
  const maxTotalCurlDeg = 74 + velFlex * 10;
  const deltaAngles: number[] = [0];
  const rawWeights: number[] = [];
  let weightSum = 0;

  for (let i = 1; i < count; i++) {
    const u = (i - 0.5) / (count - 1);
    const baseBell = Math.pow(Math.sin(Math.pow(u, 0.88) * Math.PI * 0.94), 1.04);
    const distFromWave = (u - waveCenter) / 0.44;
    const travelingGain = 0.74 + 0.42 * Math.exp(-(distFromWave * distFromWave));
    const gutterEase = 0.84 + 0.16 * Math.sin(u * Math.PI * 0.68);
    const archWeight = Math.max(0.02, baseBell * travelingGain * gutterEase);
    rawWeights.push(archWeight);
    weightSum += archWeight;
  }

  // Slight gentle reverse relaxation as the leaf passes vertical so the corner lands cushioned
  const settleFactor = p > 0.54 ? 1 - ((p - 0.54) / 0.46) * 0.28 * sinPi : 1;
  const desiredCurl = maxTotalCurlDeg * arcWave * dragEnvelope * settleFactor;

  // Guarantee no strip ever penetrates behind the lifting resting page plane (0 deg)
  const roomToStartPlane = Math.abs(rootAngle);
  const safeCurl = Math.min(desiredCurl, roomToStartPlane * 0.96);
  const norm = weightSum > 0 ? safeCurl / weightSum : 0;

  // Counter-sign trailing bow so the outer edge lags gracefully behind the leading spine
  let accumAngle = rootAngle;
  for (let i = 1; i < count; i++) {
    const rawDelta = -sign * rawWeights[i - 1] * norm;
    const candidate = accumAngle + rawDelta;
    const clampedWorld =
      direction === 'next' ? clamp(candidate, -180, 0) : clamp(candidate, 0, 180);
    const delta = clampedWorld - accumAngle;
    accumAngle = clampedWorld;
    deltaAngles.push(delta);
  }

  // Continuous diffuse shade & warm crest specular highlight scaled by arcWave so both settle smoothly to 0
  const stripShades: number[] = [];
  const stripSpecs: number[] = [];
  let worldAngle = rootAngle;

  for (let i = 0; i < count; i++) {
    if (i > 0) worldAngle += deltaAngles[i];
    const rad = (worldAngle * Math.PI) / 180;
    // Key light shines from upper-left (-28 deg from straight-on vertical normal)
    const normalDotLight = Math.cos(rad + 0.49);
    const shade = clamp((1 - normalDotLight) * 0.28 * arcWave, 0, 0.34);
    // Warm overhead lamp catchlight concentrated across the raised cylindrical crest
    const spec = Math.pow(clamp(Math.sin(Math.abs(rad) + 0.14), 0, 1), 2.0) * 0.25 * arcWave;

    stripShades.push(shade);
    stripSpecs.push(spec);
  }

  // Synchronized sweeping ground shadows anchored at the center spine
  const liftScale = clamp(1 - p * 0.88, 0.14, 1);
  const landScale = clamp(p * 0.92 + 0.08, 0.14, 1);

  return {
    rootAngle,
    deltaAngles,
    tiltDeg,
    archLiftZ,
    stripShades,
    stripSpecs,
    liftingShadowOpacity: clamp(arcWave * (0.5 + velFlex * 0.04) * (1 - p * 0.18), 0, 0.54),
    liftingShadowScaleX: liftScale,
    landingShadowOpacity: clamp(arcWave * (0.38 + velFlex * 0.04) * (0.36 + p * 0.64), 0, 0.42),
    landingShadowScaleX: landScale,
    offsetPct: 0,
  };
}

export interface WheelTurnInput {
  deltaX: number;
  deltaY: number;
  innerScrollable: boolean;
  atTop: boolean;
  atBottom: boolean;
  thresholdPx?: number;
}

/**
 * Resolves whether a trackpad/mouse wheel gesture should turn the journal page.
 * Favors horizontal two-finger swipes and respects vertical inner page scroll boxes
 * unless the user scrolls past the top or bottom boundary.
 */
export function computeWheelTurnDirection({
  deltaX,
  deltaY,
  innerScrollable,
  atTop,
  atBottom,
  thresholdPx = 28,
}: WheelTurnInput): 'next' | 'prev' | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  // Predominantly horizontal gesture (trackpad two-finger swipe)
  if (absX > absY * 1.15 && absX >= thresholdPx) {
    return deltaX > 0 ? 'next' : 'prev';
  }

  // Vertical gesture: only flip when there is no inner scroll room remaining
  if (absY >= thresholdPx) {
    if (innerScrollable) {
      if (deltaY > 0 && !atBottom) return null;
      if (deltaY < 0 && !atTop) return null;
    }
    return deltaY > 0 ? 'next' : 'prev';
  }

  return null;
}

export const FLAP_CURVE_STRIPS = 6;

export interface FlapCurve {
  rootAngle: number;
  deltaAngles: number[];
  archLiftZ: number;
  stripShades: number[];
  stripSpecs: number[];
  castShadowOpacity: number;
  castShadowScaleX: number;
  deskShadowOpacity: number;
}

/**
 * Computes C2-smooth nested cardstock curve kinematics for the Work History half-page
 * fold-out insert. `openProgress = 0` lays completely flat left (-180deg) on page 2R;
 * `openProgress = 1` lays completely flat right (0deg) beside the book.
 * Guarantees every strip stays strictly above the book plane ([-180, 0] world angle)
 * with exact zero curvature and zero lift at both resting endpoints.
 */
export function computeFlapCurve(
  openProgress: number,
  stripCount = FLAP_CURVE_STRIPS,
  motionDir: 'open' | 'close' = 'open',
): FlapCurve {
  const p = clamp(openProgress, 0, 1);
  const count = Math.max(3, Math.round(stripCount));

  if (p <= 0 || p >= 1) {
    const zeros = new Array<number>(count).fill(0);
    return {
      rootAngle: p >= 1 ? 0 : -180,
      deltaAngles: zeros,
      archLiftZ: 0,
      stripShades: zeros.slice(),
      stripSpecs: zeros.slice(),
      castShadowOpacity: 0,
      castShadowScaleX: 0,
      deskShadowOpacity: 0,
    };
  }

  const sinPi = Math.sin(p * Math.PI);
  const arcWave = Math.pow(sinPi, 0.85);
  const baseAngle = -180 * (1 - p);

  // Opening (0 -> 1): root leads toward 0deg (+1), free tip trails toward -180deg (-delta).
  // Closing (1 -> 0): root leads toward -180deg (-1), free tip trails toward 0deg (+delta).
  const dirSign = motionDir === 'open' ? 1 : -1;

  // Hinge leads gently while the heavy cardstock body bows smoothly behind it
  const rootLead = 15 * arcWave;
  const rootAngle = clamp(baseAngle + dirSign * rootLead, -179.6, -0.4);

  // Keep total curl bounded so even the outer tip never penetrates the resting plane
  const roomToRestPlane = dirSign > 0 ? rootAngle - -179.6 : -0.4 - rootAngle;
  const desiredCurlDeg = 44 * arcWave;
  const totalCurlDeg = Math.min(desiredCurlDeg, Math.max(0, roomToRestPlane));

  // Smooth traveling wave curvature weighting: taut near crease, graceful bow rolling across cardstock
  const flapWaveCenter = motionDir === 'open' ? 0.66 - 0.28 * p : 0.38 + 0.28 * p;
  const rawWeights: number[] = [];
  let weightSum = 0;
  for (let i = 1; i < count; i++) {
    const u = (i - 0.35) / (count - 1);
    const d = (u - flapWaveCenter) / 0.46;
    const w = Math.max(
      0.12,
      Math.sin(clamp(u, 0.05, 0.96) * Math.PI * 0.94) * (0.8 + 0.32 * Math.exp(-(d * d))),
    );
    rawWeights.push(w);
    weightSum += w;
  }

  const deltaAngles: number[] = [0];
  const norm = weightSum > 0 ? totalCurlDeg / weightSum : 0;
  for (let i = 1; i < count; i++) {
    deltaAngles.push(-dirSign * rawWeights[i - 1] * norm);
  }

  // Lift cleanly off page 2R while swinging so the curved cardstock never z-fights or clips
  const archLiftZ = 17 * arcWave;

  // Per-strip matte diffuse shading and soft upper-left key-light crest sheen
  const stripShades: number[] = [];
  const stripSpecs: number[] = [];
  let worldAngle = rootAngle;
  for (let i = 0; i < count; i++) {
    if (i > 0) worldAngle += deltaAngles[i];
    const rad = (worldAngle * Math.PI) / 180;
    const normalDotLight = Math.cos(rad + 0.45);
    const shade = clamp((1 - normalDotLight) * 0.2 * (0.25 + 0.75 * arcWave), 0, 0.28);
    const spec = Math.pow(clamp(Math.sin(rad + 0.4), 0, 1), 2.2) * 0.14 * arcWave;
    stripShades.push(shade);
    stripSpecs.push(spec);
  }

  // Soft cast shadow sweeping across page 2R as the flap passes over it
  const overPageFactor = clamp(1 - p * 1.15, 0, 1);
  const castShadowOpacity = clamp(arcWave * (0.17 + 0.28 * overPageFactor), 0, 0.44);
  const castShadowScaleX = clamp(0.24 + (1 - p) * 0.78, 0.2, 1.02);
  const deskShadowOpacity = clamp(arcWave * p * 0.48, 0, 0.48);

  return {
    rootAngle,
    deltaAngles,
    archLiftZ,
    stripShades,
    stripSpecs,
    castShadowOpacity,
    castShadowScaleX,
    deskShadowOpacity,
  };
}
