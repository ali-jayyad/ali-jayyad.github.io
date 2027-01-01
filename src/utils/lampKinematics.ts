export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LampCoverRect {
  renderedW: number;
  renderedH: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Shared world space for the 16:9 overhead workbench photograph:
 * Desk plane is z = 0, X runs [-8, +8] left-to-right, Y runs [-4.5, +4.5] bottom-to-top,
 * and +Z rises straight up from the wood desk toward the overhead DSLR camera.
 */
export const DESK_WORLD_W = 16;
export const DESK_WORLD_H = 9;

/** Anchor position where the magnifying lamp's C-clamp mounts beside the parts drawer (visible at 1440x900 and 16:9). */
export const LAMP_MOUNT_NORM = {u: 0.098, v: 0.305} as const;
export const LAMP_MOUNT_Z = 0.22;

/** Default journal resting center inside the cleared blue cutting-mat bay. */
export const JOURNAL_DEFAULT_NORM = {u: 0.5, v: 0.6} as const;

/** Physical articulated arm segment lengths in desk world units. */
export const LAMP_LOWER_ARM_LEN = 1.92;
export const LAMP_UPPER_ARM_LEN = 1.98;
export const LAMP_HEAD_RADIUS = 0.98;

/** Live mutable state published by DeskLamp3D without React re-renders. */
export interface LampLiveState {
  active: boolean;
  power: number; // 0..1 including startup flicker / fade
  headScreenX: number; // viewport px
  headScreenY: number; // viewport px
  headScreenR: number; // viewport px
  headNormU: number; // 0..1 in photo cover rect
  headNormV: number; // 0..1 in photo cover rect
  hitScreenX: number; // viewport px
  hitScreenY: number; // viewport px
  hitNormU: number; // 0..1 in photo cover rect
  hitNormV: number; // 0..1 in photo cover rect
  ellipseRxPx: number;
  ellipseRyPx: number;
  ellipseAngleRad: number;
  beamIntensity: number; // 0..1 based on distance/height/power
  aimDirX: number; // unit vector pointing from head toward desk hit (screen coords, +x right, +y down)
  aimDirY: number;
  bookShadowDx: number; // px offset for closed journal cast shadow
  bookShadowDy: number; // px offset
  bookShadowScaleX: number;
  bookShadowScaleY: number;
  bookShadowOpacity: number;
  bookRimAngleDeg: number; // CSS gradient angle pointing from lamp toward journal
  bookRimStrength: number; // 0..1
  bookSpotX: number; // % inside closed book face
  bookSpotY: number; // % inside closed book face
  bookSpotIntensity: number; // 0..1
}

export interface SpringVec3 {
  pos: Vec3;
  vel: Vec3;
}

export interface LampIKSolution {
  shoulderPos: Vec3;
  elbowPos: Vec3;
  wristPos: Vec3;
  lowerLen: number;
  upperLen: number;
  clampedReach: boolean;
}

export interface LampTargetPose {
  /** Desired 3D position of the lamp head center above the desk. */
  headPos: Vec3;
  /** Desired 3D point on the desk plane (z=0) that the lamp lens aims toward. */
  aimTarget: Vec3;
  /** Normalized desk coordinates of the aim target (0..1). */
  aimNormU: number;
  aimNormV: number;
}

export interface LampProjectionResult {
  hitWorld: Vec3;
  hitNormU: number;
  hitNormV: number;
  ellipseRxWorld: number;
  ellipseRyWorld: number;
  ellipseAngleRad: number; // angle in photo/screen space (+x right, +y down)
  intensity: number; // 0..1
  distanceToHit: number;
}

export interface JournalLampLighting {
  shadowDx: number;
  shadowDy: number;
  shadowScaleX: number;
  shadowScaleY: number;
  shadowOpacity: number;
  rimAngleDeg: number;
  rimStrength: number;
  spotX: number; // 0..100%
  spotY: number; // 0..100%
  spotIntensity: number; // 0..1
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function normToWorld(u: number, v: number, z = 0): Vec3 {
  return {
    x: (u - 0.5) * DESK_WORLD_W,
    y: (0.5 - v) * DESK_WORLD_H,
    z,
  };
}

export function worldToNorm(x: number, y: number): {u: number; v: number} {
  return {
    u: x / DESK_WORLD_W + 0.5,
    v: 0.5 - y / DESK_WORLD_H,
  };
}

export function screenToCoverNorm(
  clientX: number,
  clientY: number,
  cover: LampCoverRect,
): {u: number; v: number} {
  return {
    u: (clientX - cover.offsetX) / Math.max(1, cover.renderedW),
    v: (clientY - cover.offsetY) / Math.max(1, cover.renderedH),
  };
}

export function coverNormToScreen(
  u: number,
  v: number,
  cover: LampCoverRect,
): {x: number; y: number} {
  return {
    x: cover.offsetX + u * cover.renderedW,
    y: cover.offsetY + v * cover.renderedH,
  };
}

export function getLampMountWorld(): Vec3 {
  return normToWorld(LAMP_MOUNT_NORM.u, LAMP_MOUNT_NORM.v, LAMP_MOUNT_Z);
}

/**
 * Computes the natural ergonomic articulated pose for the magnifying lamp head
 * when aiming toward normalized desk coordinate (targetU, targetV).
 *
 * The arm stays physically tethered inside a realistic reach arc on the left
 * workbench while swinging smoothly toward the cursor and pitching its circular
 * head to project light accurately onto the target point.
 */
/** Minimum horizontal desk coordinate on the upper/back side of the lamp so it never swings behind its neck/clamp. */
export const LAMP_MIN_AIM_U = 0.28;
/** Minimum exclusion radius (in desk world units) around the clamp mount base so the beam/head stay clear of the base. */
export const LAMP_BASE_EXCLUSION_RADIUS = 2.05;
/** Maximum upward-forward swing angle (deg) from +X relative to the clamp mount (keeps beam off parts drawer behind lamp). */
export const LAMP_MAX_UP_ANGLE_DEG = 26;

/**
 * Computes the natural ergonomic articulated pose for the magnifying lamp head
 * when aiming toward normalized desk coordinate (targetU, targetV).
 *
 * Allows sweeping smoothly all the way into the lower bottom-left corner while
 * restricting motion close to the lamp's clamp base and behind its back side.
 */
export function computeLampTargetPose(
  targetU: number,
  targetV: number,
  isDefaultResting = false,
): LampTargetPose {
  if (isDefaultResting) {
    const restU = clamp(targetU, LAMP_MIN_AIM_U, 0.96);
    const restV = clamp(targetV, 0.08, 0.95);
    // Slightly lowered classic side-3/4 pose aimed straight at the closed journal
    const restHead = normToWorld(0.222, 0.392, 2.24);
    return {
      headPos: restHead,
      aimTarget: normToWorld(restU, restV, 0),
      aimNormU: restU,
      aimNormV: restV,
    };
  }

  const rawU = clamp(targetU, 0.05, 0.96);
  const rawV = clamp(targetV, 0.08, 0.95);

  // Relax the left horizontal clamp smoothly below the lamp's neck row (v: 0.44 -> 0.66)
  // so the user can sweep cleanly into the lower bottom-left corner while keeping the back side blocked.
  const lowerT = clamp((rawV - 0.44) / 0.22, 0, 1);
  const smoothLowerT = lowerT * lowerT * (3 - 2 * lowerT);
  const minAllowedU = LAMP_MIN_AIM_U + (0.06 - LAMP_MIN_AIM_U) * smoothLowerT;
  const clampedU = Math.max(rawU, minAllowedU);

  const mountWorld = getLampMountWorld();
  const rawAimWorld = normToWorld(clampedU, rawV, 0);
  let wx = rawAimWorld.x - mountWorld.x;
  let wy = rawAimWorld.y - mountWorld.y;

  // Keep upper-side motion from swinging backward above the lamp into the rear parts drawer
  if (wy > 0) {
    wx = Math.max(0.95, wx);
    const maxUpTan = Math.tan((LAMP_MAX_UP_ANGLE_DEG * Math.PI) / 180);
    wy = Math.min(wy, wx * maxUpTan);
  }

  // Enforce circular exclusion buffer around the lamp's base/clamp so head & beam stay clear of it
  const baseDist = Math.hypot(wx, wy);
  if (baseDist < LAMP_BASE_EXCLUSION_RADIUS) {
    if (baseDist < 1e-3) {
      wx = LAMP_BASE_EXCLUSION_RADIUS * 0.92;
      wy = -LAMP_BASE_EXCLUSION_RADIUS * 0.39;
    } else {
      const scale = LAMP_BASE_EXCLUSION_RADIUS / baseDist;
      wx *= scale;
      wy *= scale;
    }
    // If pushed radially onto the back/upper quadrant, nudge forward away from the clamp
    if (wy > -0.35 && wx < 1.35) {
      wx = 1.35;
      wy = Math.min(wy, wx * Math.tan((LAMP_MAX_UP_ANGLE_DEG * Math.PI) / 180));
    }
  }

  const clampedAimWorld = {x: mountWorld.x + wx, y: mountWorld.y + wy, z: 0};
  const safeNorm = worldToNorm(clampedAimWorld.x, clampedAimWorld.y);
  const safeU = clamp(safeNorm.u, smoothLowerT > 0.5 ? 0.05 : minAllowedU, 0.96);
  const safeV = clamp(safeNorm.v, 0.08, 0.95);

  const du = safeU - LAMP_MOUNT_NORM.u;
  const dv = safeV - LAMP_MOUNT_NORM.v;

  // Allow gentle downward-left reach toward the bottom-left corner, while keeping the upper/back side clear of the base
  const minHeadU = 0.195 - 0.03 * smoothLowerT;
  const headU = clamp(0.145 + du * 0.22, minHeadU, 0.295);
  const headV = clamp(0.32 + dv * 0.46, 0.29, 0.58);

  // Lowered natural operating height so the lamp hovers closer to the workbench surface
  const distNorm = Math.hypot(du, dv);
  const headZ = clamp(2.02 + distNorm * 0.62, 2.02, 2.52);

  const headPos = normToWorld(headU, headV, headZ);

  // Keep upper-row beams strictly in front (+X) of the head; allow lower-left targets to aim into the bottom-left corner
  const finalAimX =
    safeV <= 0.48 ? Math.max(clampedAimWorld.x, headPos.x + 0.55) : clampedAimWorld.x;
  const finalAimY = clampedAimWorld.y;
  const finalNorm = worldToNorm(finalAimX, finalAimY);

  return {
    headPos,
    aimTarget: {x: finalAimX, y: finalAimY, z: 0},
    aimNormU: clamp(finalNorm.u, 0.05, 0.96),
    aimNormV: safeV,
  };
}

/**
 * Relaxed head-down parked pose when the lamp is switched off:
 * tucks slightly lower toward the left workbench and nods nearly straight down
 * toward the table surface so it looks powered down and asleep.
 */
export function computeLampParkedPose(): LampTargetPose {
  const headPos = normToWorld(0.195, 0.408, 1.92);
  const aimTarget = {x: headPos.x + 0.34, y: headPos.y - 0.12, z: 0};
  const aimNorm = worldToNorm(aimTarget.x, aimTarget.y);
  return {
    headPos,
    aimTarget,
    aimNormU: aimNorm.u,
    aimNormV: aimNorm.v,
  };
}

/**
 * Analytic 2-bone 3D inverse kinematics solver for the articulated pantograph arm.
 * Bends the elbow naturally upward (+Z) and slightly outward (-Y/away from desk center)
 * like a real benchtop magnifying lamp so the arms never dip through the desk surface.
 */
export function solveLampArmIK(
  shoulderPos: Vec3,
  wristPos: Vec3,
  lowerLen = LAMP_LOWER_ARM_LEN,
  upperLen = LAMP_UPPER_ARM_LEN,
): LampIKSolution {
  const vx = wristPos.x - shoulderPos.x;
  const vy = wristPos.y - shoulderPos.y;
  const vz = wristPos.z - shoulderPos.z;
  const rawDist = Math.hypot(vx, vy, vz);

  const maxReach = (lowerLen + upperLen) * 0.985;
  const minReach = Math.max(0.45, Math.abs(lowerLen - upperLen) + 0.15);
  const clampedReach = rawDist > maxReach || rawDist < minReach;
  const d = clamp(rawDist, minReach, maxReach);

  const invRaw = rawDist > 1e-5 ? 1 / rawDist : 0;
  const dirX = rawDist > 1e-5 ? vx * invRaw : 1;
  const dirY = rawDist > 1e-5 ? vy * invRaw : 0;
  const dirZ = rawDist > 1e-5 ? vz * invRaw : 0;

  const effectiveWrist: Vec3 = clampedReach
    ? {
        x: shoulderPos.x + dirX * d,
        y: shoulderPos.y + dirY * d,
        z: shoulderPos.z + dirZ * d,
      }
    : {x: wristPos.x, y: wristPos.y, z: wristPos.z};

  // Law of cosines for distance along shoulder->wrist axis
  const a = clamp((lowerLen * lowerLen - upperLen * upperLen + d * d) / (2 * d), -lowerLen, lowerLen);
  const h = Math.sqrt(Math.max(0, lowerLen * lowerLen - a * a));

  // Preferred elbow bend direction: arches gracefully upward (+Z) and moderately back-up
  // across the dark parts organizer drawer so the entire dual-bar pantograph arm, coil springs,
  // and elbow knuckle stay clearly visible inside the viewport without crowding the top edge.
  const prefX = 0.06;
  const prefY = 0.42;
  const prefZ = 0.90;

  // Gram-Schmidt orthogonalize preferred vector against dir
  const dotPD = prefX * dirX + prefY * dirY + prefZ * dirZ;
  let perpX = prefX - dotPD * dirX;
  let perpY = prefY - dotPD * dirY;
  let perpZ = prefZ - dotPD * dirZ;
  let perpLen = Math.hypot(perpX, perpY, perpZ);

  if (perpLen < 1e-4) {
    // Degenerate fallback: perpendicular in XY plane
    perpX = -dirY;
    perpY = dirX;
    perpZ = 0.5;
    perpLen = Math.hypot(perpX, perpY, perpZ);
  }

  perpX /= perpLen;
  perpY /= perpLen;
  perpZ /= perpLen;

  // Ensure elbow never drops below the mounting clamp height
  const elbowX = shoulderPos.x + dirX * a + perpX * h;
  const elbowY = shoulderPos.y + dirY * a + perpY * h;
  const elbowZ = Math.max(shoulderPos.z + 0.55, shoulderPos.z + dirZ * a + perpZ * h);

  return {
    shoulderPos: {...shoulderPos},
    elbowPos: {x: elbowX, y: elbowY, z: elbowZ},
    wristPos: effectiveWrist,
    lowerLen,
    upperLen,
    clampedReach,
  };
}

/**
 * Second-order spring-damped integrator with semi-implicit Euler stability.
 * Clamps dt so tab switches never explode velocities.
 */
export function stepLampSpring(
  state: SpringVec3,
  target: Vec3,
  dtSeconds: number,
  stiffness = 22,
  damping = 9.8,
): SpringVec3 {
  const dt = clamp(dtSeconds, 0.001, 0.05);
  const substeps = dt > 0.02 ? 2 : 1;
  const h = dt / substeps;

  let {x, y, z} = state.pos;
  let {x: vx, y: vy, z: vz} = state.vel;

  for (let i = 0; i < substeps; i++) {
    const ax = (target.x - x) * stiffness - vx * damping;
    const ay = (target.y - y) * stiffness - vy * damping;
    const az = (target.z - z) * stiffness - vz * damping;

    vx += ax * h;
    vy += ay * h;
    vz += az * h;

    x += vx * h;
    y += vy * h;
    z += vz * h;
  }

  return {
    pos: {x, y, z},
    vel: {x: vx, y: vy, z: vz},
  };
}

/**
 * Projects the circular magnifying lamp's cone of light onto the desk plane (z = 0),
 * computing exact elliptical footprint dimensions, foreshortening, rotation, and attenuation.
 */
export function computeLampProjection(
  headPos: Vec3,
  aimTarget: Vec3,
  power = 1,
): LampProjectionResult {
  const dx = aimTarget.x - headPos.x;
  const dy = aimTarget.y - headPos.y;
  const dz = Math.min(-0.35, aimTarget.z - headPos.z);

  // Intersect ray with z = 0
  const t = -headPos.z / dz;
  const hitX = headPos.x + dx * t;
  const hitY = headPos.y + dy * t;
  const hitWorld: Vec3 = {x: hitX, y: hitY, z: 0};

  const horizDist = Math.hypot(hitX - headPos.x, hitY - headPos.y);
  const distanceToHit = Math.hypot(horizDist, headPos.z);

  // Focused task-lamp beam (~22 deg half-angle) with crisp falloff outside the lit pool
  const cosTilt = clamp(headPos.z / Math.max(0.5, distanceToHit), 0.24, 1);
  const baseRadius = 1.18 + distanceToHit * 0.28;

  // Foreshortened major axis along beam projection direction; minor axis perpendicular
  const ellipseRyWorld = clamp(baseRadius, 1.45, 3.35);
  const stretch = clamp(1 / Math.pow(cosTilt, 0.68), 1.0, 1.92);
  const ellipseRxWorld = clamp(ellipseRyWorld * stretch, 1.75, 5.4);

  // Screen-space angle (+x right, +y down so invert dy)
  const ellipseAngleRad = Math.atan2(-(hitY - headPos.y), hitX - headPos.x);

  const hitNorm = worldToNorm(hitX, hitY);
  // Subtle inverse-distance falloff keeping far reaches rich & cinematic
  const distanceFalloff = clamp(1.0 - (distanceToHit - 3.2) * 0.048, 0.68, 1.0);
  const intensity = clamp(power * distanceFalloff, 0, 1);

  return {
    hitWorld,
    hitNormU: hitNorm.u,
    hitNormV: hitNorm.v,
    ellipseRxWorld,
    ellipseRyWorld,
    ellipseAngleRad,
    intensity,
    distanceToHit,
  };
}

/**
 * Computes physically grounded directional shadow vector, rim light angle,
 * and surface spotlight pool for the closed leather journal resting at (bookU, bookV).
 */
export function computeJournalLampLighting(
  headPos: Vec3,
  aimTarget: Vec3,
  bookCenterU = JOURNAL_DEFAULT_NORM.u,
  bookCenterV = JOURNAL_DEFAULT_NORM.v,
  power = 1,
): JournalLampLighting {
  const bookWorld = normToWorld(bookCenterU, bookCenterV, 0.2);

  // Vector from lamp head to journal in world space (XY plane)
  const ldx = bookWorld.x - headPos.x;
  const ldy = bookWorld.y - headPos.y;
  const ldz = Math.max(0.4, headPos.z - bookWorld.z);
  const horizDist = Math.max(0.01, Math.hypot(ldx, ldy));

  // Shadow falls strictly opposite the lamp head direction (screen space: +x right, +y down)
  const dirScreenX = ldx / horizDist;
  const dirScreenY = -ldy / horizDist;

  // Lower lamp or wider horizontal angle -> longer dramatic cast shadow
  const shadowReach = clamp((horizDist / ldz) * 14.5, 6, 38);
  const shadowDx = dirScreenX * shadowReach;
  const shadowDy = dirScreenY * shadowReach + 4; // subtle natural downward weight
  const shadowScaleX = clamp(1.0 + Math.abs(dirScreenX) * 0.06, 1.0, 1.08);
  const shadowScaleY = clamp(1.0 + Math.abs(dirScreenY) * 0.05, 1.0, 1.06);

  // Check how directly the beam hits the journal
  const proj = computeLampProjection(headPos, aimTarget, power);
  const bookToHit = Math.hypot(bookWorld.x - proj.hitWorld.x, bookWorld.y - proj.hitWorld.y);
  const hitRadius = Math.max(1.8, (proj.ellipseRxWorld + proj.ellipseRyWorld) * 0.56);
  const beamAlignment = clamp(1 - Math.pow(bookToHit / (hitRadius * 1.45), 1.65), 0, 1);

  const shadowOpacity = clamp(0.42 + beamAlignment * 0.52 * power, 0.35, 0.98);

  // CSS linear-gradient angle from the lamp edge across the cover (0deg = up, 90deg = right)
  const rimAngleDeg = ((Math.atan2(dirScreenY, dirScreenX) * 180) / Math.PI + 90 + 360) % 360;
  const rimStrength = clamp((0.28 + beamAlignment * 0.72) * power, 0, 1);

  // Local highlight center inside the book cover rect (approximated)
  const hitNorm = proj.hitNormU;
  const hitNormV = proj.hitNormV;
  const spotX = clamp(50 + (hitNorm - bookCenterU) * 320, -25, 125);
  const spotY = clamp(50 + (hitNormV - bookCenterV) * 210, -25, 125);
  const spotIntensity = clamp(beamAlignment * power, 0, 1);

  return {
    shadowDx,
    shadowDy,
    shadowScaleX,
    shadowScaleY,
    shadowOpacity,
    rimAngleDeg,
    rimStrength,
    spotX,
    spotY,
    spotIntensity,
  };
}
