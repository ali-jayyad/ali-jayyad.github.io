import {memo, useEffect, useMemo, useRef} from 'react';
import {WorkbenchLiveEffects} from './WorkbenchLiveEffects';
import type {LampLiveState} from '../utils/lampKinematics';
import {computePropGlint} from '../utils/deskProps';

import desktopWorkbenchUnlitUrl from '../assets/images/workbench_desktop_nolamp_unlit.webp';
import desktopWorkbenchLitUrl from '../assets/images/workbench_desktop_nolamp_lit.webp';
import mobileWorkbenchUrl from '../assets/images/workbench_mobile.webp';

export const DESKTOP_PHOTO_ASPECT = 16 / 9;
export const MOBILE_PHOTO_ASPECT = 9 / 16;

const MASK_W = 1600;
const MASK_H = 900;

export interface WorkbenchCoverRect {
  renderedW: number;
  renderedH: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Exact CSS object-cover rect of the workbench photograph inside the viewport.
 * Shared with Book3DStage and DeskLamp3D so the closed leather journal and 3D lamp
 * align seamlessly with the workbench at every desktop resolution.
 */
export function computeCoverRect(
  viewportW: number,
  viewportH: number,
  photoAspect: number,
): WorkbenchCoverRect {
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const vpAspect = safeW / safeH;

  let renderedW: number;
  let renderedH: number;
  if (vpAspect >= photoAspect) {
    renderedW = safeW;
    renderedH = safeW / photoAspect;
  } else {
    renderedH = safeH;
    renderedW = safeH * photoAspect;
  }

  return {
    renderedW,
    renderedH,
    offsetX: (safeW - renderedW) / 2,
    offsetY: (safeH - renderedH) / 2,
  };
}

/** Key physical workbench props that cast directional soft shadows when the lamp beam sweeps past them. */
const SHADOW_CASTERS: ReadonlyArray<{
  id: string;
  u: number;
  v: number;
  rx: number;
  ry: number;
  heightScale: number;
  strength: number;
}> = [
  {id: 'stm32', u: 0.319, v: 0.443, rx: 46, ry: 82, heightScale: 0.42, strength: 0.62},
  {id: 'multimeter', u: 0.692, v: 0.77, rx: 66, ry: 98, heightScale: 0.52, strength: 0.68},
  {id: 'mug', u: 0.916, v: 0.818, rx: 72, ry: 72, heightScale: 0.88, strength: 0.78},
  {id: 'spool', u: 0.703, v: 0.252, rx: 48, ry: 48, heightScale: 0.55, strength: 0.56},
  {id: 'psu', u: 0.582, v: 0.135, rx: 108, ry: 106, heightScale: 0.72, strength: 0.58},
];

/** Reflective metallic & glass desk props that flare with crisp specular catchlights as the 3D lamp sweeps past. */
const PROP_GLINTS: ReadonlyArray<{
  id: string;
  u: number;
  v: number;
  widthPx: number;
  heightPx: number;
  radiusPx: number;
  strength: number;
  kind: 'glass' | 'metal' | 'ceramic';
}> = [
  {id: 'scope', u: 0.352, v: 0.135, widthPx: 148, heightPx: 94, radiusPx: 390, strength: 0.88, kind: 'glass'},
  {id: 'psu', u: 0.582, v: 0.135, widthPx: 162, heightPx: 88, radiusPx: 410, strength: 0.82, kind: 'glass'},
  {id: 'stm32', u: 0.319, v: 0.443, widthPx: 96, heightPx: 132, radiusPx: 340, strength: 0.9, kind: 'metal'},
  {id: 'multimeter', u: 0.692, v: 0.77, widthPx: 112, heightPx: 134, radiusPx: 380, strength: 0.94, kind: 'glass'},
  {id: 'solder', u: 0.835, v: 0.165, widthPx: 104, heightPx: 118, radiusPx: 390, strength: 0.92, kind: 'metal'},
  {id: 'tools', u: 0.835, v: 0.425, widthPx: 122, heightPx: 108, radiusPx: 360, strength: 0.84, kind: 'metal'},
  {id: 'mug', u: 0.916, v: 0.818, widthPx: 120, heightPx: 120, radiusPx: 420, strength: 0.86, kind: 'ceramic'},
];

export interface WorkbenchPhotoBackdropProps {
  viewportW: number;
  viewportH: number;
  isDesktop: boolean;
  /** Subtle depth zoom/soft-focus shift when the journal lifts off the bench */
  isBookFloating: boolean;
  /** Whether the magnifying lamp on the left bench is switched on */
  lampOn?: boolean;
  /** True during the brief startup ignition flicker for snappy on/off transitions */
  lampFlickering?: boolean;
  /** Shared imperative updater ref populated by backdrop so DeskLamp3D updates mask at 60fps */
  lampUpdateRef?: React.MutableRefObject<((state: LampLiveState) => void) | null>;
}

export const WorkbenchPhotoBackdrop = memo(function WorkbenchPhotoBackdrop({
  viewportW,
  viewportH,
  isDesktop,
  isBookFloating,
  lampOn = true,
  lampFlickering = false,
  lampUpdateRef,
}: WorkbenchPhotoBackdropProps) {
  const parallaxRef = useRef<HTMLDivElement>(null);
  const spotEllipseRef = useRef<SVGEllipseElement>(null);
  const coreEllipseRef = useRef<SVGEllipseElement>(null);
  const spillEllipseRef = useRef<SVGEllipseElement>(null);
  const litLayerRef = useRef<SVGImageElement>(null);
  const sheenPoolRef = useRef<HTMLDivElement>(null);
  const shadowRefs = useRef<Array<SVGEllipseElement | null>>([]);
  const glintRefs = useRef<Array<HTMLDivElement | null>>([]);
  const journalMaskShadowRef = useRef<SVGEllipseElement>(null);
  const floatingRef = useRef(isBookFloating);
  floatingRef.current = isBookFloating;
  const nudgeFrameRef = useRef<(() => void) | null>(null);

  const cover = useMemo(
    () =>
      computeCoverRect(
        viewportW,
        viewportH,
        isDesktop ? DESKTOP_PHOTO_ASPECT : MOBILE_PHOTO_ASPECT,
      ),
    [viewportW, viewportH, isDesktop],
  );

  // Register imperative 60fps updater so the 3D lamp drives the SVG lit-photo mask & prop shadows directly
  useEffect(() => {
    if (!lampUpdateRef || !isDesktop) return;

    let prevHitU = -1;
    let prevHitV = -1;
    let prevHeadU = -1;
    let prevHeadV = -1;
    let prevPower = -1;
    let prevFloating = !floatingRef.current;
    let prevHiddenProps = false;

    lampUpdateRef.current = (state: LampLiveState) => {
      const floating = floatingRef.current;
      const power = state.power;
      if (
        floating === prevFloating &&
        Math.abs(state.hitNormU - prevHitU) < 0.0004 &&
        Math.abs(state.hitNormV - prevHitV) < 0.0004 &&
        Math.abs(state.headNormU - prevHeadU) < 0.0004 &&
        Math.abs(state.headNormV - prevHeadV) < 0.0004 &&
        Math.abs(power - prevPower) < 0.003
      ) {
        return;
      }
      prevHitU = state.hitNormU;
      prevHitV = state.hitNormV;
      prevHeadU = state.headNormU;
      prevHeadV = state.headNormV;
      prevPower = power;
      prevFloating = floating;

      const cx = state.hitNormU * MASK_W;
      const cy = state.hitNormV * MASK_H;
      const rx = (state.ellipseRxPx / Math.max(1, cover.renderedW)) * MASK_W;
      const ry = (state.ellipseRyPx / Math.max(1, cover.renderedH)) * MASK_H;
      const deg = (state.ellipseAngleRad * 180) / Math.PI;

      if (spotEllipseRef.current) {
        spotEllipseRef.current.setAttribute('rx', (rx * 0.94).toFixed(1));
        spotEllipseRef.current.setAttribute('ry', (ry * 0.88).toFixed(1));
        spotEllipseRef.current.setAttribute(
          'transform',
          `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg.toFixed(2)})`,
        );
        spotEllipseRef.current.setAttribute('opacity', Math.min(1, power * 1.08).toFixed(3));
      }

      if (coreEllipseRef.current) {
        // Tighter high-luminance optical core slightly centered on the impact point
        coreEllipseRef.current.setAttribute('rx', (rx * 0.62).toFixed(1));
        coreEllipseRef.current.setAttribute('ry', (ry * 0.56).toFixed(1));
        coreEllipseRef.current.setAttribute(
          'transform',
          `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${deg.toFixed(2)})`,
        );
        coreEllipseRef.current.setAttribute('opacity', Math.min(1, power * 0.92).toFixed(3));
      }

      if (spillEllipseRef.current) {
        // Restrained soft atmospheric tungsten spill bridging from lamp head toward pool
        const hx = state.headNormU * MASK_W;
        const hy = state.headNormV * MASK_H;
        const mx = hx * 0.28 + cx * 0.72;
        const my = hy * 0.28 + cy * 0.72;
        spillEllipseRef.current.setAttribute('rx', (rx * 1.28).toFixed(1));
        spillEllipseRef.current.setAttribute('ry', (ry * 1.18).toFixed(1));
        spillEllipseRef.current.setAttribute(
          'transform',
          `translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${deg.toFixed(2)})`,
        );
        spillEllipseRef.current.setAttribute('opacity', Math.min(0.42, power * 0.26).toFixed(3));
      }

      if (litLayerRef.current) {
        const floatingDim = floatingRef.current ? 0.64 : 1.0;
        const op = Math.max(0, Math.min(1, state.beamIntensity * floatingDim * 1.12));
        litLayerRef.current.style.opacity = op.toFixed(3);
      }

      const propsOff = power <= 0.008;
      if (propsOff && prevHiddenProps) {
        return;
      }
      prevHiddenProps = propsOff;

      // Dynamic subtractive cast shadows for key workbench props pointing strictly away from the lamp head
      const lx = state.headNormU * MASK_W;
      const ly = state.headNormV * MASK_H;
      for (let i = 0; i < SHADOW_CASTERS.length; i++) {
        const caster = SHADOW_CASTERS[i];
        const el = shadowRefs.current[i];
        if (!el) continue;
        if (propsOff) {
          el.setAttribute('opacity', '0');
          continue;
        }
        const px = caster.u * MASK_W;
        const py = caster.v * MASK_H;
        const dx = px - lx;
        const dy = py - ly;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const nx = dx / dist;
        const ny = dy / dist;
        const shift = Math.min(92, (dist * 0.095 + 16) * caster.heightScale);
        const angDeg = (Math.atan2(ny, nx) * 180) / Math.PI;
        const stretch = Math.min(2.1, 1.08 + shift / 90);
        el.setAttribute('rx', (caster.rx * stretch).toFixed(1));
        el.setAttribute('ry', (caster.ry * 0.96).toFixed(1));
        el.setAttribute(
          'transform',
          `translate(${(px + nx * shift * 0.72).toFixed(1)} ${(py + ny * shift * 0.72).toFixed(1)}) rotate(${angDeg.toFixed(1)})`,
        );
        el.setAttribute('opacity', (caster.strength * Math.min(1, power)).toFixed(3));
      }

      // Dynamic shadow cast by the closed resting leather journal onto the blue cutting mat
      if (journalMaskShadowRef.current) {
        const showJournalShadow = !floating && power > 0.05;
        if (!showJournalShadow) {
          journalMaskShadowRef.current.setAttribute('opacity', '0');
        } else {
          const jx = 0.5 * MASK_W;
          const jy = 0.6 * MASK_H;
          const dx = jx - lx;
          const dy = jy - ly;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const nx = dx / dist;
          const ny = dy / dist;
          const shift = Math.min(96, dist * 0.09 + 20);
          const angDeg = (Math.atan2(ny, nx) * 180) / Math.PI;
          journalMaskShadowRef.current.setAttribute(
            'transform',
            `translate(${(jx + nx * shift * 0.7).toFixed(1)} ${(jy + ny * shift * 0.7).toFixed(1)}) rotate(${angDeg.toFixed(1)})`,
          );
          journalMaskShadowRef.current.setAttribute(
            'opacity',
            (0.72 * Math.min(1, power)).toFixed(3),
          );
        }
      }

      // Warm optical specular sheen pool focused tightly on the beam impact ellipse
      if (sheenPoolRef.current) {
        if (propsOff) {
          sheenPoolRef.current.style.opacity = '0';
        } else {
          const floatingDim = floating ? 0.22 : 1.0;
          sheenPoolRef.current.style.opacity = (state.beamIntensity * 0.52 * floatingDim).toFixed(3);
          sheenPoolRef.current.style.transform = `translate3d(${(state.hitNormU * 100).toFixed(2)}%, ${(state.hitNormV * 100).toFixed(2)}%, 0) translate(-50%, -50%) rotate(${deg.toFixed(2)}deg) scale(${(rx / 270).toFixed(3)}, ${(ry / 270).toFixed(3)})`;
        }
      }

      // Live directional specular glints on metallic/glass desk props as the lamp sweeps across
      const glintDim = floating ? 0.25 : 1.0;
      for (let i = 0; i < PROP_GLINTS.length; i++) {
        const prop = PROP_GLINTS[i];
        const el = glintRefs.current[i];
        if (!el) continue;
        if (propsOff) {
          el.style.opacity = '0';
          continue;
        }
        const g = computePropGlint({
          propU: prop.u,
          propV: prop.v,
          propRadiusPx: prop.radiusPx,
          propBaseStrength: prop.strength,
          headU: state.headNormU,
          headV: state.headNormV,
          hitU: state.hitNormU,
          hitV: state.hitNormV,
          beamIntensity: state.beamIntensity,
          power,
          renderedW: cover.renderedW,
          renderedH: cover.renderedH,
        });
        el.style.opacity = (g.opacity * glintDim).toFixed(3);
        el.style.transform = `translate(-50%, -50%) translate3d(${g.shiftX.toFixed(1)}px, ${g.shiftY.toFixed(1)}px, 0) rotate(${g.angleDeg.toFixed(1)}deg) scale(${g.scale.toFixed(3)})`;
      }
    };

    return () => {
      lampUpdateRef.current = null;
    };
  }, [cover.renderedH, cover.renderedW, isDesktop, lampUpdateRef]);

  // Subtle GPU-accelerated camera parallax responding gently to pointer position
  useEffect(() => {
    if (!isDesktop) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    const apply = () => {
      rafId = 0;
      const floating = floatingRef.current;
      const activeScale = floating ? 1.018 : 1;
      currX += (targetX - currX) * 0.12;
      currY += (targetY - currY) * 0.12;

      if (parallaxRef.current) {
        const atRest =
          activeScale === 1 && Math.abs(currX) < 0.05 && Math.abs(currY) < 0.05;
        parallaxRef.current.style.transform = atRest
          ? 'none'
          : activeScale === 1
            ? `translate3d(${currX.toFixed(1)}px, ${currY.toFixed(1)}px, 0)`
            : `translate3d(${currX.toFixed(1)}px, ${currY.toFixed(1)}px, 0) scale(${activeScale})`;
      }

      if (Math.abs(targetX - currX) > 0.05 || Math.abs(targetY - currY) > 0.05) {
        rafId = requestAnimationFrame(apply);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };
    nudgeFrameRef.current = schedule;

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetX = -nx * 3.0;
      targetY = -ny * 2.0;
      schedule();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    schedule();

    window.addEventListener('pointermove', onMove, {passive: true});
    document.addEventListener('pointerleave', onLeave);
    return () => {
      nudgeFrameRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [isDesktop]);

  useEffect(() => {
    nudgeFrameRef.current?.();
  }, [isBookFloating]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[#1e1208]"
    >
      <div
        ref={parallaxRef}
        style={{
          transform: isBookFloating ? 'scale(1.018)' : 'none',
          willChange: isBookFloating ? 'transform' : 'auto',
        }}
        className="relative h-full w-full"
      >
        {/* Pixel-crisp overscanned cover photo layer — clean lamp-free aligned WebP pair */}
        <div
          style={{
            left: `${Math.round(cover.offsetX) - 6}px`,
            top: `${Math.round(cover.offsetY) - 6}px`,
            width: `${Math.round(cover.renderedW) + 12}px`,
            height: `${Math.round(cover.renderedH) + 12}px`,
          }}
          className="absolute overflow-hidden"
        >
          {isDesktop ? (
            <>
              <img
                src={desktopWorkbenchUnlitUrl}
                alt=""
                draggable={false}
                decoding="sync"
                fetchPriority="high"
                className="absolute inset-0 h-full w-full select-none object-cover"
              />

              {/* Dynamic SVG spotlight reveal of the warm 3400K lit desk photo + subtractive prop shadows */}
              <svg
                viewBox={`0 0 ${MASK_W} ${MASK_H}`}
                preserveAspectRatio="xMidYMid slice"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <radialGradient id="wb-spot-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="34%" stopColor="white" stopOpacity="0.96" />
                    <stop offset="58%" stopColor="white" stopOpacity="0.56" />
                    <stop offset="80%" stopColor="white" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="wb-core-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="52%" stopColor="white" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="wb-spill-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="white" stopOpacity="0.46" />
                    <stop offset="52%" stopColor="white" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="wb-shadow-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="black" stopOpacity="0.96" />
                    <stop offset="64%" stopColor="black" stopOpacity="0.68" />
                    <stop offset="100%" stopColor="black" stopOpacity="0" />
                  </radialGradient>

                  <mask id="wb-lamp-reveal-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={MASK_W} height={MASK_H}>
                    <rect x="0" y="0" width={MASK_W} height={MASK_H} fill="black" />
                    <ellipse
                      ref={spillEllipseRef}
                      cx="0"
                      cy="0"
                      rx="420"
                      ry="320"
                      fill="url(#wb-spill-grad)"
                      transform="translate(690 495) rotate(22)"
                      opacity={lampOn ? '0.26' : '0'}
                    />
                    <ellipse
                      ref={spotEllipseRef}
                      cx="0"
                      cy="0"
                      rx="315"
                      ry="230"
                      fill="url(#wb-spot-grad)"
                      transform="translate(800 540) rotate(22)"
                      opacity={lampOn ? '1' : '0'}
                    />
                    <ellipse
                      ref={coreEllipseRef}
                      cx="0"
                      cy="0"
                      rx="210"
                      ry="150"
                      fill="url(#wb-core-grad)"
                      transform="translate(800 540) rotate(22)"
                      opacity={lampOn ? '0.92' : '0'}
                    />

                    {/* Real-time directional cast shadows blocking the lamp beam */}
                    {SHADOW_CASTERS.map((caster, i) => (
                      <ellipse
                        key={caster.id}
                        ref={(el) => {
                          shadowRefs.current[i] = el;
                        }}
                        cx="0"
                        cy="0"
                        rx={caster.rx}
                        ry={caster.ry}
                        fill="url(#wb-shadow-grad)"
                        opacity="0"
                      />
                    ))}

                    <ellipse
                      ref={journalMaskShadowRef}
                      cx="0"
                      cy="0"
                      rx="182"
                      ry="232"
                      fill="url(#wb-shadow-grad)"
                      opacity="0"
                    />
                  </mask>
                </defs>

                <image
                  ref={litLayerRef}
                  href={desktopWorkbenchLitUrl}
                  x="0"
                  y="0"
                  width={MASK_W}
                  height={MASK_H}
                  preserveAspectRatio="xMidYMid slice"
                  mask="url(#wb-lamp-reveal-mask)"
                  style={{
                    opacity: lampOn ? 1 : 0,
                    transition: lampFlickering ? 'opacity 55ms ease-out' : undefined,
                  }}
                />
              </svg>

              {/* Subtle warm optical tungsten sheen pool centered on the moving beam hit point */}
              <div
                ref={sheenPoolRef}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: '480px',
                  height: '480px',
                  opacity: lampOn ? 0.36 : 0,
                  willChange: 'transform, opacity',
                  transformOrigin: 'center center',
                }}
                className="workbench-beam-sheen pointer-events-none"
              />

              {/* Live directional specular glints on metallic/glass workbench instruments */}
              {PROP_GLINTS.map((prop, i) => (
                <div
                  key={prop.id}
                  data-testid={`prop-glint-${prop.id}`}
                  ref={(el) => {
                    glintRefs.current[i] = el;
                  }}
                  style={{
                    left: `${(prop.u * 100).toFixed(2)}%`,
                    top: `${(prop.v * 100).toFixed(2)}%`,
                    width: `${prop.widthPx}px`,
                    height: `${prop.heightPx}px`,
                    opacity: 0,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`prop-live-glint ${
                    prop.kind === 'glass'
                      ? 'prop-live-glint-glass'
                      : prop.kind === 'ceramic'
                        ? 'prop-live-glint-ceramic'
                        : 'prop-live-glint-metal'
                  }`}
                />
              ))}
            </>
          ) : (
            <img
              src={mobileWorkbenchUrl}
              alt=""
              draggable={false}
              decoding="sync"
              fetchPriority="high"
              style={{transform: 'translate3d(0, 0, 0) scale(1.04)', contain: 'layout paint style'}}
              className="h-full w-full select-none object-cover blur-[2.5px] brightness-[0.68] saturate-[0.88]"
            />
          )}

          {/* Lightweight animated environmental wisps & coffee steam */}
          <WorkbenchLiveEffects isDesktop={isDesktop} lampOn={lampOn} />
        </div>
      </div>

      {/* Moody studio outer vignette */}
      <div className="workbench-lighting-grade pointer-events-none fixed inset-0" />
    </div>
  );
});
