export interface GlintInput {
  propU: number;
  propV: number;
  propRadiusPx: number;
  propBaseStrength: number;
  headU: number;
  headV: number;
  hitU: number;
  hitV: number;
  beamIntensity: number;
  power: number;
  renderedW: number;
  renderedH: number;
}

export interface GlintResult {
  opacity: number;
  angleDeg: number;
  shiftX: number;
  shiftY: number;
  scale: number;
}

/**
 * Pure directional specular catchlight solver for metallic/glass desk props.
 * Peaks strongly when the 3D lamp beam sweeps across the prop and pivots the
 * sheen streak smoothly toward the lamp head's exact vector.
 */
export function computePropGlint(input: GlintInput): GlintResult {
  const dxHitPx = (input.propU - input.hitU) * input.renderedW;
  const dyHitPx = (input.propV - input.hitV) * input.renderedH;
  const distToBeamPx = Math.hypot(dxHitPx, dyHitPx);

  const reachPx = Math.max(120, input.propRadiusPx);
  const proximity = Math.max(0, 1 - distToBeamPx / reachPx);
  // Crisp squared falloff gives dramatic catchlight flares as the beam sweeps past
  const flare = proximity * proximity;
  const opacity = Math.min(
    1,
    Math.max(0, input.power * input.beamIntensity * input.propBaseStrength * (0.08 + flare * 1.15)),
  );

  const dxHeadPx = (input.headU - input.propU) * input.renderedW;
  const dyHeadPx = (input.headV - input.propV) * input.renderedH;
  const headDist = Math.max(1, Math.hypot(dxHeadPx, dyHeadPx));
  const nx = dxHeadPx / headDist;
  const ny = dyHeadPx / headDist;

  // Angle aligns the glint streak perpendicular/facing toward the moving lamp head
  const angleDeg = (Math.atan2(ny, nx) * 180) / Math.PI;
  const shiftMag = 10 * (0.35 + flare * 0.65);

  return {
    opacity,
    angleDeg,
    shiftX: nx * shiftMag,
    shiftY: ny * shiftMag,
    scale: 0.88 + flare * 0.34,
  };
}
