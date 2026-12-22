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

  // Subtle physical tilt following the cursor
  const rotY = cx * 9.5;
  const rotX = -cy * 7.0;

  // Front cover flexes open slightly as pointer moves toward the fore-edge
  const foreEdgeFactor = isBackCover ? clamp((-cx + 1) * 0.5, 0, 1) : clamp((cx + 1) * 0.5, 0, 1);
  const coverFlexDeg = 3.2 + foreEdgeFactor * 7.6;
  const cornerLiftPx = 3 + foreEdgeFactor * 9;

  return {
    rotX,
    rotY,
    coverFlexDeg,
    cornerLiftPx,
    liftZ: 10,
    sheenX: 50 + cx * 30,
    sheenY: 50 + cy * 30,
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
    return isRigidCover ? 760 : 660;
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

/**
 * Computes continuous C2-smooth cylindrical/S-curve page geometry for GPU-composited
 * multi-strip page flips (e.g. 8 strips for lush single turns, 5 strips for rapid riffles).
 * Uses zero abrupt angle jumps between adjacent strips and produces synchronized
 * lighting and sweeping ground-shadow kinematics.
 */
export function computeSmoothPaperCurve(
  progress: number,
  direction: 'next' | 'prev',
  tiltBias: number,
  stripCount = 8,
): SmoothPaperCurve {
  const p = clamp(progress, 0, 1);
  const count = Math.max(3, Math.round(stripCount));
  const sign = direction === 'next' ? -1 : 1;

  // Smooth bell envelope that rises gracefully on lift and vanishes identically at 0 and 1
  const sinPi = p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI);
  const arcWave = sinPi === 0 ? 0 : Math.pow(sinPi, 0.88);
  // Subtle air-drag asymmetry: bends stronger early, relaxes gently as it kisses the opposite stack
  const phaseLag = Math.cos(p * Math.PI);
  const dragEnvelope = 0.62 + 0.38 * phaseLag;

  // Smooth root hinge rotation with slight spring lag behind the spine crease
  const rootAngle = sign * p * 180 + sign * 11.5 * arcWave * (0.38 + 0.62 * phaseLag);
  const tiltDeg = -clamp(tiltBias, -1, 1) * 2.8 * arcWave;
  const archLiftZ = 14 * arcWave;

  // Total angular curl across the leaf normalized so 5-strip and 8-strip curves match silhouette
  const maxTotalCurlDeg = 52;
  const deltaAngles: number[] = [0];
  const rawWeights: number[] = [];
  let weightSum = 0;

  for (let i = 1; i < count; i++) {
    // Normalized joint coordinate across the width of the leaf (0..1)
    const u = (i - 0.5) / (count - 1);
    // Smooth parabolic/sine arch peaking smoothly through mid-leaf with slight inner spine tension
    const spineTension = u < 0.24 ? -0.14 * Math.sin((u / 0.24) * Math.PI) * (0.4 + 0.6 * Math.abs(phaseLag)) : 0;
    const archWeight = Math.sin(Math.pow(u, 0.88) * Math.PI * 0.92);
    const w = archWeight + spineTension;
    rawWeights.push(w);
    weightSum += Math.max(0.01, Math.abs(w));
  }

  // Counter-sign trailing bow so outer edge trails naturally behind the spine across the arc
  const curlAmount = maxTotalCurlDeg * arcWave * dragEnvelope;
  const norm = weightSum > 0 ? curlAmount / weightSum : 0;

  // Slight dynamic flip-over whip past vertical so the corner lands smoothly instead of stiffly
  const whipAdjust = p > 0.5 ? (p - 0.5) * 0.32 * sinPi : 0;

  for (let i = 1; i < count; i++) {
    const rawDelta = -sign * rawWeights[i - 1] * norm;
    const settledDelta = rawDelta * (1 - whipAdjust);
    deltaAngles.push(settledDelta);
  }

  // Continuous diffuse shade & warm crest specular sheen derived from each strip's world normal
  const stripShades: number[] = [];
  const stripSpecs: number[] = [];
  let worldAngle = rootAngle;

  for (let i = 0; i < count; i++) {
    if (i > 0) worldAngle += deltaAngles[i];
    const rad = (worldAngle * Math.PI) / 180;
    // Key light shines from upper-left (-30 deg from straight-on normal)
    const normalDotLight = Math.cos(rad + 0.52);
    const shade = clamp((1 - normalDotLight) * 0.22 * (0.28 + 0.72 * arcWave), 0, 0.34);
    const spec =
      Math.pow(clamp(Math.sin(rad + 0.36), 0, 1), 2.6) * 0.16 * arcWave;

    stripShades.push(shade);
    stripSpecs.push(spec);
  }

  // Synchronized sweeping ground shadows anchored at the center spine
  const liftScale = clamp(1 - p * 0.9, 0.12, 1);
  const landScale = clamp(p * 0.95 + 0.08, 0.12, 1);

  return {
    rootAngle,
    deltaAngles,
    tiltDeg,
    archLiftZ,
    stripShades,
    stripSpecs,
    liftingShadowOpacity: clamp(arcWave * 0.44 * (1 - p * 0.25), 0, 0.46),
    liftingShadowScaleX: liftScale,
    landingShadowOpacity: clamp(arcWave * 0.34 * (0.35 + p * 0.65), 0, 0.36),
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

