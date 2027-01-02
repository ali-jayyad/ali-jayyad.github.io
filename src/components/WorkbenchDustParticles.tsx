import {memo, useEffect, useRef} from 'react';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  impX: number;
  impY: number;
  depth: number;
  phase: number;
  twinkleSpeed: number;
  driftAmp: number;
  driftFreq: number;
  warmth: number;
  swirlDir: number;
}

function createMote(w: number, h: number): DustMote {
  const tierRoll = Math.random();
  // Varied three-tier size distribution: fine sparkles, medium specks, larger dreamy foreground bokeh orbs
  let r: number;
  let depth: number;
  if (tierRoll < 0.62) {
    r = 0.75 + Math.random() * 0.85; // 0.75–1.6px fine crisp dust
    depth = 0.25 + Math.random() * 0.3;
  } else if (tierRoll < 0.91) {
    r = 1.75 + Math.random() * 1.35; // 1.75–3.1px medium golden specks
    depth = 0.55 + Math.random() * 0.25;
  } else {
    r = 3.6 + Math.random() * 2.2; // 3.6–5.8px soft foreground bokeh orbs
    depth = 0.8 + Math.random() * 0.2;
  }
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    r,
    vx: (Math.random() - 0.35) * (0.16 + depth * 0.28), // gentle rightward convection from upper-left lamp
    vy: -(0.05 + Math.random() * 0.16) * (0.6 + depth * 0.8) + Math.random() * 0.08,
    impX: 0,
    impY: 0,
    depth,
    phase: Math.random() * Math.PI * 2,
    twinkleSpeed: 0.55 + Math.random() * 1.35,
    driftAmp: 0.18 + Math.random() * 0.44,
    driftFreq: 0.26 + Math.random() * 0.65,
    warmth: Math.random(),
    swirlDir: Math.random() < 0.5 ? 1 : -1,
  };
}

import type {LampLiveState} from '../utils/lampKinematics';

export interface WorkbenchDustParticlesProps {
  isDesktop: boolean;
  /** True while the journal rests closed on the desk (particles float in front); false when zoomed/opened (particles move behind the journal while staying above the dim scrim). */
  inFront: boolean;
  lampOn?: boolean;
  lampLiveRef?: React.MutableRefObject<LampLiveState>;
  /** Pauses canvas redraws mid-flip so 100% of GPU/CPU budget serves smooth 3D page curls. */
  paused?: boolean;
}

/**
 * Lightweight 2D-canvas overlay rendering realistic sunlit dust motes drifting
 * continuously across the entire workbench without resetting when layering shifts.
 */
export const WorkbenchDustParticles = memo(function WorkbenchDustParticles({
  isDesktop,
  inFront,
  lampOn = true,
  lampLiveRef,
  paused = false,
}: WorkbenchDustParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lampOnRef = useRef(lampOn);
  lampOnRef.current = lampOn;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const resumeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!paused) {
      resumeLoopRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const prefersReduced = Boolean(mq?.matches);

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    const maxDpr = isDesktop ? 1.5 : 1;
    let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Pre-render 3 warm amber-gold particle sprites once so 60fps frames allocate zero gradients
    const createSprite = (warmth: number, soft: boolean): HTMLCanvasElement => {
      const size = 32;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (octx) {
        const half = size / 2;
        const haloR = 255;
        const haloG = Math.round(182 + warmth * 34);
        const haloB = Math.round(52 + warmth * 54);
        const coreR = 255;
        const coreG = Math.round(224 + warmth * 22);
        const coreB = Math.round(138 + warmth * 44);
        const grad = octx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(${coreR}, ${coreG}, ${coreB}, 1)`);
        grad.addColorStop(soft ? 0.24 : 0.45, `rgba(${haloR}, ${haloG}, ${haloB}, ${soft ? 0.72 : 0.55})`);
        if (soft) {
          grad.addColorStop(0.56, `rgba(${haloR}, ${haloG}, ${haloB}, 0.28)`);
        }
        grad.addColorStop(1, `rgba(${haloR}, ${haloG}, ${haloB}, 0)`);
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
      }
      return off;
    };

    const softSprites = [createSprite(0.15, true), createSprite(0.5, true), createSprite(0.85, true)];
    const crispSprites = [createSprite(0.15, false), createSprite(0.5, false), createSprite(0.85, false)];

    const targetCount = isDesktop
      ? Math.min(180, Math.max(132, Math.round((width * height) / 8600)))
      : 42;
    const motes: DustMote[] = Array.from({length: targetCount}, () => createMote(width, height));

    // Interactive pointer air-current physics: push, part & swirl nearby dust motes around cursor
    let ptrX: number | null = null;
    let ptrY: number | null = null;
    let ptrVx = 0;
    let ptrVy = 0;
    let ptrSpeed = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (ptrX !== null && ptrY !== null) {
        const dx = e.clientX - ptrX;
        const dy = e.clientY - ptrY;
        ptrVx = Math.max(-42, Math.min(42, dx * 0.85));
        ptrVy = Math.max(-42, Math.min(42, dy * 0.85));
        ptrSpeed = Math.hypot(ptrVx, ptrVy);
      }
      ptrX = e.clientX;
      ptrY = e.clientY;
    };
    const onPointerLeave = () => {
      ptrX = null;
      ptrY = null;
      ptrVx = 0;
      ptrVy = 0;
      ptrSpeed = 0;
    };

    const drawFrame = (t: number, dt: number, advance: boolean) => {
      const frameScale = dt * 60;
      const drag = Math.pow(0.925, frameScale);
      ptrVx *= Math.pow(0.82, frameScale);
      ptrVy *= Math.pow(0.82, frameScale);
      ptrSpeed *= Math.pow(0.82, frameScale);

      ctx.clearRect(0, 0, width, height);

      // Dynamic lamp beam segment from the real 3D articulated lamp (falls back gracefully when absent)
      const live = lampLiveRef?.current;
      const beamOn = lampOnRef.current && (!live?.active || live.power > 0.04);
      const beamPower = live?.active ? live.power : lampOnRef.current ? 1 : 0;
      const beamX = live?.active ? live.headScreenX : width * 0.19;
      const beamY = live?.active ? live.headScreenY : height * 0.42;
      const hitX = live?.active ? live.hitScreenX : width * 0.5;
      const hitY = live?.active ? live.hitScreenY : height * 0.6;
      const segDx = hitX - beamX;
      const segDy = hitY - beamY;
      const segLenSq = Math.max(1, segDx * segDx + segDy * segDy);
      const beamPoolR = live?.active ? Math.max(160, (live.ellipseRxPx + live.ellipseRyPx) * 0.62) : 340;
      const interactRadius = isDesktop ? 155 : 105;
      const interactRadiusSq = interactRadius * interactRadius;
      const lampBoostRadius = 260;
      const lampBoostRadiusSq = lampBoostRadius * lampBoostRadius;
      const beamPoolRSq = beamPoolR * beamPoolR;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        let lampBoost = 0;

        if (ptrX !== null && ptrY !== null) {
          const dx = m.x - ptrX;
          const dy = m.y - ptrY;
          const distSq = dx * dx + dy * dy;

          // Motes catch extra shimmer when passing near the cursor inside the lamp pool
          if (beamOn && distSq < lampBoostRadiusSq) {
            const k = 1 - Math.sqrt(distSq) / lampBoostRadius;
            lampBoost = k * k * 0.34 * beamPower;
          }

          if (advance && distSq < interactRadiusSq && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / interactRadius;
            const strength = falloff * falloff * (0.45 + m.depth * 0.9);
            const nx = dx / dist;
            const ny = dy / dist;

            // 1) Gentle radial parting so particles gracefully move around the pointer
            const push = (0.36 + Math.min(1.6, ptrSpeed * 0.065)) * strength;
            m.impX += nx * push;
            m.impY += ny * push;

            // 2) Cursor wake sweep following fast mouse movement
            if (ptrSpeed > 0.8) {
              const wake = 0.055 * strength;
              m.impX += ptrVx * wake;
              m.impY += ptrVy * wake;
            }

            // 3) Subtle perpendicular vortex swirl for realistic airborne eddy curl
            const swirl = (0.14 + Math.min(0.65, ptrSpeed * 0.024)) * strength * m.swirlDir;
            m.impX += -ny * swirl;
            m.impY += nx * swirl;

            // Clamp maximum velocity so particles always feel silky & weightless
            const spdSq = m.impX * m.impX + m.impY * m.impY;
            const maxSpd = 6.5 + m.depth * 3.5;
            if (spdSq > maxSpd * maxSpd) {
              const s = maxSpd / Math.sqrt(spdSq);
              m.impX *= s;
              m.impY *= s;
            }
          }
        }

        if (advance) {
          m.impX *= drag;
          m.impY *= drag;
          const curlX = Math.sin(t * m.driftFreq + m.phase) * m.driftAmp;
          const curlY = Math.cos(t * (m.driftFreq * 0.8) + m.phase * 1.3) * (m.driftAmp * 0.65);

          m.x += (m.vx + curlX * 0.32 + m.impX) * frameScale;
          m.y += (m.vy + curlY * 0.28 + m.impY) * frameScale;

          const pad = 18;
          if (m.x < -pad) m.x = width + pad;
          else if (m.x > width + pad) m.x = -pad;
          if (m.y < -pad) m.y = height + pad;
          else if (m.y > height + pad) m.y = -pad;
        }

        // Dust glows brightest inside the actual moving 3D lamp cone and desk pool
        let beamFactor = 0.44;
        if (beamOn) {
          const projT = Math.max(0, Math.min(1, ((m.x - beamX) * segDx + (m.y - beamY) * segDy) / segLenSq));
          const closestX = beamX + segDx * projT;
          const closestY = beamY + segDy * projT;
          const adx = m.x - closestX;
          const ady = m.y - closestY;
          const distAxisSq = adx * adx + ady * ady;
          const coneHalfW = 72 + projT * beamPoolR * 0.52;
          if (distAxisSq < coneHalfW * coneHalfW) {
            const k = 1 - Math.sqrt(distAxisSq) / coneHalfW;
            beamFactor = 0.44 + k * k * 0.66 * beamPower;
          }
          const hdx = m.x - hitX;
          const hdy = m.y - hitY;
          const distHitSq = hdx * hdx + hdy * hdy;
          if (distHitSq < beamPoolRSq) {
            const kh = 1 - Math.sqrt(distHitSq) / beamPoolR;
            lampBoost = Math.max(lampBoost, kh * kh * 0.28 * beamPower);
          }
        }
        const twinkle = 0.68 + 0.32 * Math.sin(t * m.twinkleSpeed + m.phase * 2.1);
        const isBokeh = m.r >= 3.8;
        const alphaBase = isBokeh ? 0.3 + m.depth * 0.24 : 0.4 + m.depth * 0.5;
        const alpha = Math.min(0.98, alphaBase * beamFactor * twinkle + lampBoost);
        if (alpha < 0.015) continue;
        const tier = m.warmth < 0.33 ? 0 : m.warmth < 0.66 ? 1 : 2;

        ctx.globalAlpha = alpha;
        if (m.r > 1.6) {
          const outerR = (isBokeh ? m.r * 2.15 : m.r * 2.45) * (1 + lampBoost * 0.25);
          ctx.drawImage(softSprites[tier], m.x - outerR, m.y - outerR, outerR * 2, outerR * 2);
        } else {
          const glowR = m.r * 2.1 * (1 + lampBoost * 0.3);
          ctx.drawImage(crispSprites[tier], m.x - glowR, m.y - glowR, glowR * 2, glowR * 2);
        }
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReduced) {
      drawFrame(0, 0, false);
      const onResizeReduced = () => {
        resize();
        drawFrame(0, 0, false);
      };
      window.addEventListener('resize', onResizeReduced, {passive: true});
      return () => {
        window.removeEventListener('resize', onResizeReduced);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;
    const minFrameMs = isDesktop ? 0 : 32;

    const tick = (now: number) => {
      rafId = 0;
      if (hidden || pausedRef.current) return;
      const elapsedMs = now - lastTime;
      if (minFrameMs > 0 && elapsedMs < minFrameMs) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.06, Math.max(0.001, elapsedMs / 1000));
      lastTime = now;
      drawFrame(now * 0.001, dt, true);
      rafId = requestAnimationFrame(tick);
    };

    const ensureRunning = () => {
      if (!hidden && !pausedRef.current && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    resumeLoopRef.current = ensureRunning;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) {
        ensureRunning();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize, {passive: true});
    if (isDesktop) {
      window.addEventListener('pointermove', onPointerMove, {passive: true});
      document.addEventListener('pointerleave', onPointerLeave);
    }
    document.addEventListener('visibilitychange', onVisibility);
    ensureRunning();

    return () => {
      resumeLoopRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (isDesktop) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isDesktop]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 ${inFront ? 'z-[15]' : 'z-[4]'}`}
    />
  );
});
