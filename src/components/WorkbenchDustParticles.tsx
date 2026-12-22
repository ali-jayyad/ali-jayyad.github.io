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
  if (tierRoll < 0.55) {
    r = 0.8 + Math.random() * 0.9; // 0.8–1.7px fine dust
    depth = 0.25 + Math.random() * 0.3;
  } else if (tierRoll < 0.87) {
    r = 1.9 + Math.random() * 1.5; // 1.9–3.4px medium golden specks
    depth = 0.55 + Math.random() * 0.25;
  } else {
    r = 4.0 + Math.random() * 3.0; // 4.0–7.0px larger soft foreground bokeh orbs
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

export interface WorkbenchDustParticlesProps {
  isDesktop: boolean;
  /** True while the journal rests closed on the desk (particles float in front); false when zoomed/opened (particles move behind the journal while staying above the dim scrim). */
  inFront: boolean;
}

/**
 * Lightweight 2D-canvas overlay rendering realistic sunlit dust motes drifting
 * continuously across the entire workbench without resetting when layering shifts.
 */
export const WorkbenchDustParticles = memo(function WorkbenchDustParticles({
  isDesktop,
  inFront,
}: WorkbenchDustParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const prefersReduced = Boolean(mq?.matches);

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetCount = isDesktop
      ? Math.min(108, Math.max(72, Math.round((width * height) / 14500)))
      : 44;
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

      // Upper-left overhead workshop lamp beam center (matches real photo shadows)
      const beamX = width * 0.30;
      const beamY = height * 0.24;
      const beamRadius = Math.hypot(width, height) * 0.85;
      const interactRadius = isDesktop ? 155 : 105;
      const lampBoostRadius = 260;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        let lampBoost = 0;

        if (ptrX !== null && ptrY !== null) {
          const dx = m.x - ptrX;
          const dy = m.y - ptrY;
          const dist = Math.hypot(dx, dy);

          // Motes catch the warm interactive cursor lamp light as they float through the pool
          if (dist < lampBoostRadius) {
            const k = 1 - dist / lampBoostRadius;
            lampBoost = k * k * 0.38;
          }

          if (advance && dist < interactRadius && dist > 0.01) {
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
            const spd = Math.hypot(m.impX, m.impY);
            const maxSpd = 6.5 + m.depth * 3.5;
            if (spd > maxSpd) {
              const s = maxSpd / spd;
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

        // Dust glows richer gold in the upper-left lamp beam and blooms brightest inside the mouse lamp pool
        const distBeam = Math.hypot(m.x - beamX, m.y - beamY);
        const beamFactor = Math.max(0.62, 1 - (distBeam / beamRadius) * 0.4);
        const twinkle = 0.68 + 0.32 * Math.sin(t * m.twinkleSpeed + m.phase * 2.1);
        const isBokeh = m.r >= 3.8;
        const alphaBase = isBokeh ? 0.32 + m.depth * 0.26 : 0.42 + m.depth * 0.52;
        const alpha = Math.min(0.98, alphaBase * beamFactor * twinkle + lampBoost);

        // Rich warm amber-gold palette with champagne-gold highlight core
        const haloR = 255;
        const haloG = Math.round(182 + m.warmth * 34); // 182–216 rich gold
        const haloB = Math.round(52 + m.warmth * 54);  // 52–106 deep amber to honey gold
        const coreR = 255;
        const coreG = Math.round(224 + m.warmth * 22);
        const coreB = Math.round(138 + m.warmth * 44);

        if (m.r > 1.6) {
          const outerR = (isBokeh ? m.r * 2.15 : m.r * 2.45) * (1 + lampBoost * 0.25);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, outerR);
          grad.addColorStop(0, `rgba(${coreR}, ${coreG}, ${coreB}, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(${haloR}, ${haloG}, ${haloB}, ${(alpha * 0.72).toFixed(3)})`);
          grad.addColorStop(0.56, `rgba(${haloR}, ${haloG}, ${haloB}, ${(alpha * 0.28).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${haloR}, ${haloG}, ${haloB}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, outerR, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Crisp sparkling micro-mote with tiny golden rim glow
          const glowR = m.r * 2.1 * (1 + lampBoost * 0.3);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, glowR);
          grad.addColorStop(0, `rgba(${coreR}, ${coreG}, ${coreB}, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(${haloR}, ${haloG}, ${haloB}, ${(alpha * 0.55).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${haloR}, ${haloG}, ${haloB}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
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

    const tick = (now: number) => {
      if (hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      drawFrame(now * 0.001, dt, true);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('resize', resize, {passive: true});
    window.addEventListener('pointermove', onPointerMove, {passive: true});
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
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
