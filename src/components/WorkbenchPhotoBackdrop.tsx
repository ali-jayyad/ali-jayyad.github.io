import {memo, useEffect, useMemo, useRef} from 'react';

import desktopWorkbenchUrl from '../assets/images/workbench_desktop_real_1797934005886.jpg';
import mobileWorkbenchUrl from '../assets/images/workbench_mobile_real_1797934006701.jpg';

const DESKTOP_WORKBENCH_URL = desktopWorkbenchUrl;
const MOBILE_WORKBENCH_URL = mobileWorkbenchUrl;

export const DESKTOP_PHOTO_ASPECT = 16 / 9;
export const MOBILE_PHOTO_ASPECT = 9 / 16;

export interface WorkbenchCoverRect {
  renderedW: number;
  renderedH: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Exact CSS object-cover rect of the workbench photograph inside the viewport.
 * Shared with Book3DStage so the closed leather journal always rests squarely
 * inside the empty cutting-mat bay at every desktop resolution.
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

export interface WorkbenchPhotoBackdropProps {
  viewportW: number;
  viewportH: number;
  isDesktop: boolean;
  /** Subtle depth zoom/soft-focus shift when the journal lifts off the bench */
  isBookFloating: boolean;
}

export const WorkbenchPhotoBackdrop = memo(function WorkbenchPhotoBackdrop({
  viewportW,
  viewportH,
  isDesktop,
  isBookFloating,
}: WorkbenchPhotoBackdropProps) {
  const parallaxRef = useRef<HTMLDivElement>(null);
  const litPhotoRef = useRef<HTMLImageElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);

  const cover = useMemo(
    () =>
      computeCoverRect(
        viewportW,
        viewportH,
        isDesktop ? DESKTOP_PHOTO_ASPECT : MOBILE_PHOTO_ASPECT,
      ),
    [viewportW, viewportH, isDesktop],
  );

  // Subtle GPU-accelerated camera parallax + real optical mouse-tracked desk lamp spotlight
  useEffect(() => {
    if (!isDesktop) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let targetLampX = window.innerWidth * 0.28;
    let targetLampY = window.innerHeight * 0.22;
    let currLampX = targetLampX;
    let currLampY = targetLampY;
    let targetGlow = 0.72;
    let currGlow = 0.72;
    const activeScale = isBookFloating ? 1.038 : 1.018;

    const apply = () => {
      rafId = 0;
      currX += (targetX - currX) * 0.12;
      currY += (targetY - currY) * 0.12;
      currLampX += (targetLampX - currLampX) * 0.16;
      currLampY += (targetLampY - currLampY) * 0.16;
      currGlow += (targetGlow - currGlow) * 0.11;

      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) scale(${activeScale})`;
      }

      if (litPhotoRef.current) {
        const vpW = window.innerWidth;
        const vpH = window.innerHeight;
        // Convert viewport lamp coordinates cleanly into the scaled/parallaxed cover image frame
        const maskX = (currLampX - vpW / 2 - currX) / activeScale + vpW / 2 - cover.offsetX;
        const maskY = (currLampY - vpH / 2 - currY) / activeScale + vpH / 2 - cover.offsetY;
        litPhotoRef.current.style.setProperty('--lamp-mx', `${maskX.toFixed(1)}px`);
        litPhotoRef.current.style.setProperty('--lamp-my', `${maskY.toFixed(1)}px`);
        litPhotoRef.current.style.opacity = Math.min(1, currGlow * (isBookFloating ? 0.52 : 1)).toFixed(3);
      }

      if (lampRef.current) {
        lampRef.current.style.setProperty('--lamp-x', `${currLampX.toFixed(1)}px`);
        lampRef.current.style.setProperty('--lamp-y', `${currLampY.toFixed(1)}px`);
        lampRef.current.style.opacity = (currGlow * (isBookFloating ? 0.35 : 0.78)).toFixed(3);
      }

      if (
        Math.abs(targetX - currX) > 0.05 ||
        Math.abs(targetY - currY) > 0.05 ||
        Math.abs(targetLampX - currLampX) > 0.35 ||
        Math.abs(targetLampY - currLampY) > 0.35 ||
        Math.abs(targetGlow - currGlow) > 0.01
      ) {
        rafId = requestAnimationFrame(apply);
      }
    };

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      targetX = -nx * 3.5;
      targetY = -ny * 2.5;
      targetLampX = e.clientX;
      targetLampY = e.clientY;
      targetGlow = 1.0;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      targetLampX = window.innerWidth * 0.28;
      targetLampY = window.innerHeight * 0.22;
      targetGlow = 0.65;
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    // Prime initial resting spotlight position immediately
    rafId = requestAnimationFrame(apply);

    window.addEventListener('pointermove', onMove, {passive: true});
    document.addEventListener('pointerleave', onLeave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [cover.offsetX, cover.offsetY, isDesktop, isBookFloating]);

  const imgSrc = isDesktop ? DESKTOP_WORKBENCH_URL : MOBILE_WORKBENCH_URL;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[#2b1a0c]"
    >
      <div
        ref={parallaxRef}
        style={{
          transform: `translate3d(0px, 0px, 0px) scale(${isBookFloating ? 1.038 : 1.018})`,
          filter: isBookFloating ? 'blur(3.5px)' : 'blur(0px)',
          transition:
            'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), filter 480ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform, filter',
        }}
        className="relative h-full w-full"
      >
        {/* Exact object-cover aligned photo layer */}
        <div
          style={{
            left: `${cover.offsetX}px`,
            top: `${cover.offsetY}px`,
            width: `${cover.renderedW}px`,
            height: `${cover.renderedH}px`,
          }}
          className="absolute"
        >
          <img
            src={imgSrc}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className="h-full w-full select-none object-cover brightness-[0.48] contrast-[1.16] saturate-[1.04]"
          />

          {/* Optical spotlight reveal pass: reveals crisp warm-lit real photo detail right under the cursor */}
          {isDesktop ? (
            <img
              ref={litPhotoRef}
              src={imgSrc}
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
              style={
                {
                  '--lamp-mx': '28%',
                  '--lamp-my': '22%',
                  opacity: 0.72,
                } as React.CSSProperties
              }
              className="workbench-lit-reveal pointer-events-none absolute inset-0 h-full w-full select-none object-cover brightness-[1.06] contrast-[1.06] saturate-[1.12] transition-opacity duration-300"
            />
          ) : null}

          {/* Subtle powered-on phosphor glow on the real oscilloscope & waveform generator displays */}
          {isDesktop ? (
            <>
              <div
                style={{
                  left: '11.5%',
                  top: '4%',
                  width: '22%',
                  height: '24%',
                  transform: 'rotate(-11deg)',
                }}
                className="scope-phosphor-glow pointer-events-none absolute rounded-xl"
              />
              <div
                style={{
                  left: '45.5%',
                  top: '10.5%',
                  width: '16.5%',
                  height: '13.5%',
                }}
                className="funcgen-lcd-glow pointer-events-none absolute rounded-lg"
              />
            </>
          ) : (
            <div
              style={{
                left: '9%',
                top: '5.5%',
                width: '49%',
                height: '16.5%',
                transform: 'rotate(-8deg)',
              }}
              className="scope-phosphor-glow pointer-events-none absolute rounded-xl"
            />
          )}
        </div>
      </div>

      {/* Subtle directional overhead studio lamp falloff matching the photo's upper-left key light */}
      <div className="workbench-lighting-grade pointer-events-none fixed inset-0" />

      {/* Interactive mouse-tracked warm desk lamp spotlight brightening the environment under cursor */}
      {isDesktop ? (
        <div
          ref={lampRef}
          style={
            {
              '--lamp-x': '28%',
              '--lamp-y': '22%',
              opacity: 0.58,
            } as React.CSSProperties
          }
          className="workbench-mouse-lamp pointer-events-none fixed inset-0 transition-opacity duration-300"
        />
      ) : null}
    </div>
  );
});
