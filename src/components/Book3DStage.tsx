import {memo, type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  computeFlipStepDurationMs,
  computeHoverPose,
  computeNextFlipStepPage,
  computeSmoothPaperCurve,
} from '../utils/bookPhysics';
import {WorkbenchDustParticles} from './WorkbenchDustParticles';
import {
  computeCoverRect,
  DESKTOP_PHOTO_ASPECT,
  WorkbenchPhotoBackdrop,
} from './WorkbenchPhotoBackdrop';

export interface Book3DStageProps {
  pageIndex: number;
  totalPages: number;
  renderLeft: (idx: number) => ReactNode;
  renderRight: (idx: number) => ReactNode;
  onCommitPage: (nextIndex: number) => void;
  onRequestCloseToDesk?: () => void;
  externalFlipRequest: {direction: 'next' | 'prev'; nonce: number} | null;
  jumpRequest?: {targetPage: number; nonce: number; mode?: 'riffle' | 'directCover' | 'flipBook'} | null;
}

interface FlipSession {
  direction: 'next' | 'prev';
  fromPage: number;
  toPage: number;
  isRigidCover: boolean;
  stripCount: number;
}

interface PaperStripRefs {
  bones: Array<HTMLDivElement | null>;
  frontShades: Array<HTMLDivElement | null>;
  backShades: Array<HTMLDivElement | null>;
}

const BOOK_THICKNESS_PX = 26;
const CLOSED_REST_Z = 4 - BOOK_THICKNESS_PX / 2;
const CLOSED_HOVER_SCALE = 0.98;
// Empty cutting-mat bay center in the 16:9 workbench photograph (right of STM32 PCB, left of pen, above ruler)
const MAT_BAY_ANCHOR_U = 0.555;
const MAT_BAY_ANCHOR_V = 0.605;
const SMOOTH_PAPER_STRIPS = 8;
const FAST_RIFFLE_STRIPS = 5;
const REST_SHEEN_TX = '-7.5%';
const REST_SHEEN_TY = '-11.0%';

const MemoSlice = memo(function MemoSlice({content}: {content: ReactNode}) {
  return <div className="h-full w-full overflow-hidden">{content}</div>;
});

interface CurvedPaperRibbonProps {
  index: number;
  total: number;
  direction: 'next' | 'prev';
  pageWidthPx: number;
  pageHeightPx: number;
  frontContent: ReactNode;
  backContent: ReactNode;
  refs: PaperStripRefs;
}

/**
 * High-precision adaptive nested GPU ribbon (8 strips for silky single turns,
 * 5 strips for rapid multi-page riffles). Clips strictly to strip bounds and uses
 * GPU-only transform + gradient overlay opacity so flips run locked at 60fps
 * with zero full-page texture bloat or visible polygon seams.
 */
const CurvedPaperRibbon = memo(function CurvedPaperRibbon({
  index,
  total,
  direction,
  pageWidthPx,
  pageHeightPx,
  frontContent,
  backContent,
  refs,
}: CurvedPaperRibbonProps) {
  const isRoot = index === 0;
  const isTip = index === total - 1;
  const stripW = pageWidthPx / total;
  const bleed = 1.15;

  const frontSliceIdx = direction === 'next' ? index : total - 1 - index;
  const backSliceIdx = direction === 'next' ? total - 1 - index : index;

  const frontRadius =
    isTip && direction === 'next'
      ? 'rounded-r-[15px]'
      : isTip && direction === 'prev'
        ? 'rounded-l-[15px]'
        : '';
  const backRadius =
    isTip && direction === 'next'
      ? 'rounded-l-[15px]'
      : isTip && direction === 'prev'
        ? 'rounded-r-[15px]'
        : '';

  const posStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: `${stripW}px`,
    ...(isRoot
      ? direction === 'next'
        ? {left: 0}
        : {right: 0}
      : direction === 'next'
        ? {left: `${stripW}px`}
        : {right: `${stripW}px`}),
    transformOrigin: direction === 'next' ? 'left center' : 'right center',
    willChange: 'transform',
  };

  const frontClip: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: isRoot && direction === 'next' ? '0px' : isTip && direction === 'prev' ? '0px' : `-${bleed}px`,
    right: isRoot && direction === 'prev' ? '0px' : isTip && direction === 'next' ? '0px' : `-${bleed}px`,
    contain: 'paint',
  };
  const backClip: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: isTip && direction === 'next' ? '0px' : isRoot && direction === 'prev' ? '0px' : `-${bleed}px`,
    right: isRoot && direction === 'next' ? '0px' : isTip && direction === 'prev' ? '0px' : `-${bleed}px`,
    transform: 'rotateY(180deg)',
    contain: 'paint',
  };

  const frontLeftBleed = isRoot && direction === 'next' ? 0 : isTip && direction === 'prev' ? 0 : bleed;
  const backLeftBleed = isTip && direction === 'next' ? 0 : isRoot && direction === 'prev' ? 0 : bleed;

  return (
    <div
      ref={(el) => {
        refs.bones[index] = el;
      }}
      style={posStyle}
      className="pointer-events-none preserve-3d"
    >
      {/* Front Face */}
      <div
        className={`backface-hidden overflow-hidden bg-[#F1EDE4] ${frontRadius}`}
        style={frontClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${pageWidthPx}px`,
            height: `${pageHeightPx}px`,
            transform: `translate3d(${(frontLeftBleed - frontSliceIdx * stripW).toFixed(2)}px, 0, 0)`,
          }}
        >
          <MemoSlice content={frontContent} />
        </div>
        <div
          ref={(el) => {
            refs.frontShades[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#1B1510]"
        />
      </div>

      {/* Back Face */}
      <div
        className={`backface-hidden overflow-hidden bg-[#F1EDE4] ${backRadius}`}
        style={backClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${pageWidthPx}px`,
            height: `${pageHeightPx}px`,
            transform: `translate3d(${(backLeftBleed - backSliceIdx * stripW).toFixed(2)}px, 0, 0)`,
          }}
        >
          <MemoSlice content={backContent} />
        </div>
        <div
          ref={(el) => {
            refs.backShades[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#1B1510]"
        />
      </div>

      {index + 1 < total ? (
        <CurvedPaperRibbon
          index={index + 1}
          total={total}
          direction={direction}
          pageWidthPx={pageWidthPx}
          pageHeightPx={pageHeightPx}
          frontContent={frontContent}
          backContent={backContent}
          refs={refs}
        />
      ) : null}
    </div>
  );
});

export function Book3DStage({
  pageIndex,
  totalPages,
  renderLeft,
  renderRight,
  onCommitPage,
  onRequestCloseToDesk,
  externalFlipRequest,
  jumpRequest = null,
}: Book3DStageProps) {
  const [flipSession, setFlipSession] = useState<FlipSession | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [reducedMotion, setReducedMotion] = useState(false);
  const [closedHovered, setClosedHovered] = useState(false);
  const [isTumblingToFront, setIsTumblingToFront] = useState(false);
  const isTumblingRef = useRef(false);
  isTumblingRef.current = isTumblingToFront;
  const closedHoveredRef = useRef(false);
  closedHoveredRef.current = closedHovered;

  const isDesktop = viewport.w >= 768;
  const bookWidthPx = Math.round(Math.min(960, Math.max(660, viewport.w - 136)) / 2) * 2;
  const bookHeightPx = Math.round(Math.min(600, Math.max(420, viewport.h - 178)));
  const halfWidthPx = bookWidthPx / 2;
  const innerPageWidthPx = halfWidthPx - 5;
  const innerPageHeightPx = bookHeightPx - 10;
  const mobileWidthPx = Math.round(Math.min(520, Math.max(280, viewport.w - 20)));
  const mobileHeightPx = Math.round(Math.min(760, Math.max(460, viewport.h - 132)));
  const mobileInnerW = mobileWidthPx - 10;
  const mobileInnerH = mobileHeightPx - 10;

  const backCoverIdx = totalPages - 1;
  const isClosed = (pageIndex === 0 || pageIndex === backCoverIdx) && !flipSession;

  // Compute exact resting scale and offset inside the real cutting-mat bay on the 16:9 photograph
  const restPlacement = useMemo(() => {
    if (!isDesktop) return {shiftX: 0, shiftY: 0, scale: 1};
    const cover = computeCoverRect(viewport.w, viewport.h, DESKTOP_PHOTO_ASPECT);
    const shiftX = (MAT_BAY_ANCHOR_U - 0.5) * cover.renderedW;
    const shiftY = (MAT_BAY_ANCHOR_V - 0.5) * cover.renderedH;
    const maxClosedH = cover.renderedH * 0.43;
    const maxClosedW = cover.renderedW * 0.225;
    const scale = Math.max(
      0.36,
      Math.min(0.62, maxClosedH / Math.max(1, bookHeightPx), maxClosedW / Math.max(1, halfWidthPx)),
    );
    return {shiftX, shiftY, scale};
  }, [isDesktop, viewport.w, viewport.h, bookHeightPx, halfWidthPx]);

  const restPlacementRef = useRef(restPlacement);
  restPlacementRef.current = restPlacement;

  const stageRef = useRef<HTMLDivElement>(null);
  const bookShiftRef = useRef<HTMLDivElement>(null);
  const closedBookRef = useRef<HTMLDivElement>(null);
  const closedShadowRef = useRef<HTMLDivElement>(null);
  const closedAoRef = useRef<HTMLDivElement>(null);
  const frontBoardRef = useRef<HTMLDivElement>(null);
  const backBoardRef = useRef<HTMLDivElement>(null);
  const endpaperShadowRef = useRef<HTMLDivElement>(null);

  // Rigid leather cover leaf refs
  const coverLeafRef = useRef<HTMLDivElement>(null);
  const coverFrontShadeRef = useRef<HTMLDivElement>(null);
  const coverFrontSpecRef = useRef<HTMLDivElement>(null);
  const coverBackShadeRef = useRef<HTMLDivElement>(null);
  const coverBackSpecRef = useRef<HTMLDivElement>(null);

  // Adaptive 8/5-strip curved paper leaf refs
  const stripRefs = useRef<PaperStripRefs>({
    bones: [],
    frontShades: [],
    backShades: [],
  });

  const deskShadowRef = useRef<HTMLDivElement>(null);
  const spineFoldRef = useRef<HTMLDivElement>(null);
  const liftingShadowRef = useRef<HTMLDivElement>(null);
  const landingShadowRef = useRef<HTMLDivElement>(null);
  const mobileCoverRef = useRef<HTMLDivElement>(null);
  const mobileCoverShadeRef = useRef<HTMLDivElement>(null);
  const mobileShadowRef = useRef<HTMLDivElement>(null);

  const animFrameRef = useRef<number | null>(null);
  const hoverRafRef = useRef<number | null>(null);
  const closedRectRef = useRef<DOMRect | null>(null);
  const hoverArmedAtRef = useRef<number>(0);
  const hoverStateRef = useRef<{nx: number; ny: number; active: boolean}>({
    nx: 0,
    ny: 0,
    active: false,
  });

  const flipLiveRef = useRef<{
    session: FlipSession;
    progress: number;
    tiltBias: number;
    isDragging: boolean;
  } | null>(null);

  const isDesktopRef = useRef(isDesktop);
  isDesktopRef.current = isDesktop;
  const pageIndexRef = useRef(pageIndex);
  pageIndexRef.current = pageIndex;
  const backCoverIdxRef = useRef(backCoverIdx);
  backCoverIdxRef.current = backCoverIdx;
  const jumpTargetRef = useRef<number | null>(null);
  const lastJumpNonceRef = useRef<number>(0);

  const suppressClickUntilRef = useRef(0);

  const dragMetaRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    side: 'left' | 'right';
    tiltBias: number;
    started: boolean;
    lastX: number;
    lastTime: number;
    velocityPxPerMs: number;
  } | null>(null);

  const applyHoverToDom = useCallback(
    (nx: number, ny: number, active: boolean, animateTransition = true) => {
      const isBack = pageIndexRef.current === backCoverIdxRef.current;
      const pose = computeHoverPose(nx, ny, active, isBack);
      // Rest pose matches the flat cover flip endpoint (rotateX 0deg, face at Z = +4px) so closing never snaps
      const totalRotX = pose.rotX;
      const totalRotY = (isBack ? 180 : 0) + pose.rotY;
      const transitionVal = animateTransition ? 'transform 150ms ease-out' : 'none';

      if (stageRef.current) {
        stageRef.current.dataset.hoverActive = active ? 'true' : 'false';
        stageRef.current.dataset.hoverRotX = pose.rotX.toFixed(2);
        stageRef.current.dataset.hoverRotY = pose.rotY.toFixed(2);
        stageRef.current.style.setProperty(
          '--sheen-tx',
          active ? `${((pose.sheenX - 50) * 0.5).toFixed(1)}%` : REST_SHEEN_TX,
        );
        stageRef.current.style.setProperty(
          '--sheen-ty',
          active ? `${((pose.sheenY - 50) * 0.5).toFixed(1)}%` : REST_SHEEN_TY,
        );
      }

      const liftBoost = active && closedHoveredRef.current ? 18 : 0;
      if (closedBookRef.current) {
        closedBookRef.current.style.transition = transitionVal;
        closedBookRef.current.style.transform = `translateZ(${(
          CLOSED_REST_Z +
          pose.liftZ +
          liftBoost
        ).toFixed(1)}px) rotateX(${totalRotX.toFixed(2)}deg) rotateY(${totalRotY.toFixed(2)}deg)`;
      }

      if (closedShadowRef.current) {
        closedShadowRef.current.style.transition = transitionVal;
        const resting = !active || !closedHoveredRef.current;
        const tx = resting ? 18 : -pose.rotY * 0.55 + 8;
        const ty = resting ? 24 : 34 + pose.rotX * 0.4 + pose.liftZ * 0.45;
        closedShadowRef.current.style.transform = `translateZ(${(
          -34 -
          pose.liftZ -
          liftBoost * 0.6
        ).toFixed(1)}px) translateX(${tx.toFixed(1)}px) translateY(${ty.toFixed(
          1,
        )}px) scale(${active ? '1.1' : '1.02'})`;
        closedShadowRef.current.style.opacity = active ? '0.68' : '0.96';
      }

      if (closedAoRef.current) {
        closedAoRef.current.style.transition = transitionVal;
        const resting = !active || !closedHoveredRef.current;
        closedAoRef.current.style.opacity = resting ? '0.96' : '0.24';
        closedAoRef.current.style.transform = `translateZ(${(
          -30 -
          (resting ? 0 : pose.liftZ * 0.6 + 10)
        ).toFixed(1)}px) translateX(${resting ? 4 : 8}px) translateY(${resting ? 6 : 16}px)`;
      }

      if (frontBoardRef.current) {
        frontBoardRef.current.style.transition = transitionVal;
        frontBoardRef.current.style.transform = `rotateY(${(
          -pose.coverFlexDeg * (pageIndexRef.current === 0 ? 1 : 0)
        ).toFixed(2)}deg)`;
      }

      if (backBoardRef.current) {
        backBoardRef.current.style.transition = transitionVal;
        backBoardRef.current.style.transform = `rotateY(${(
          pose.coverFlexDeg * (isBack ? 1 : 0)
        ).toFixed(2)}deg)`;
      }

      if (endpaperShadowRef.current) {
        endpaperShadowRef.current.style.opacity = Math.min(0.58, pose.coverFlexDeg / 14).toFixed(3);
      }
    },
    [],
  );

  const scheduleHoverFrame = useCallback(() => {
    if (hoverRafRef.current !== null) return;
    hoverRafRef.current = requestAnimationFrame(() => {
      hoverRafRef.current = null;
      const h = hoverStateRef.current;
      applyHoverToDom(h.nx, h.ny, h.active);
    });
  }, [applyHoverToDom]);

  const resetHoverImmediate = useCallback(() => {
    if (hoverRafRef.current !== null) {
      cancelAnimationFrame(hoverRafRef.current);
      hoverRafRef.current = null;
    }
    closedRectRef.current = null;
    if (
      hoverStateRef.current.active ||
      hoverStateRef.current.nx !== 0 ||
      hoverStateRef.current.ny !== 0
    ) {
      hoverStateRef.current = {nx: 0, ny: 0, active: false};
      applyHoverToDom(0, 0, false);
    }
  }, [applyHoverToDom]);

  const applyFlipToDom = useCallback(
    (session: FlipSession, progress: number, tiltBias: number) => {
      if (isDesktopRef.current) {
        const backIdx = backCoverIdxRef.current;
        const isOpeningFromFront = session.fromPage === 0 && session.direction === 'next';
        const isClosingToFront = session.toPage === 0 && session.direction === 'prev';
        const isClosingToBack = session.fromPage === backIdx - 1 && session.direction === 'next';
        const isOpeningFromBack = session.fromPage === backIdx && session.direction === 'prev';

        let offsetPct = 0;
        if (isOpeningFromFront) offsetPct = -25 * (1 - progress);
        else if (isClosingToFront) offsetPct = -25 * progress;
        else if (isClosingToBack) offsetPct = 25 * progress;
        else if (isOpeningFromBack) offsetPct = 25 * (1 - progress);

        if (bookShiftRef.current) {
          bookShiftRef.current.style.transform = `translateX(${offsetPct.toFixed(3)}%)`;
        }

        // Smoothly morph the desk cast shadow between full-spread width (1.06W) and closed cover width (0.56W)
        if (deskShadowRef.current) {
          const closedRatio = 0.56 / 1.06;
          let shadowScaleX = 1;
          let shadowOrigin = 'center center';
          if (isOpeningFromFront) {
            shadowScaleX = closedRatio + (1 - closedRatio) * progress;
            shadowOrigin = 'right center';
          } else if (isClosingToFront) {
            shadowScaleX = 1 - (1 - closedRatio) * progress;
            shadowOrigin = 'right center';
          } else if (isClosingToBack) {
            shadowScaleX = 1 - (1 - closedRatio) * progress;
            shadowOrigin = 'left center';
          } else if (isOpeningFromBack) {
            shadowScaleX = closedRatio + (1 - closedRatio) * progress;
            shadowOrigin = 'left center';
          }
          deskShadowRef.current.style.transformOrigin = shadowOrigin;
          deskShadowRef.current.style.transform = `translateY(22px) translateZ(-32px) scaleX(${shadowScaleX.toFixed(4)})`;
        }

        // Smoothly fade center spine fold line as the cover closes or opens
        if (spineFoldRef.current) {
          let spineOpacity = 1;
          if (isClosingToFront || isClosingToBack) spineOpacity = Math.max(0, 1 - progress * 1.4);
          else if (isOpeningFromFront || isOpeningFromBack)
            spineOpacity = Math.max(0, Math.min(1, progress * 1.4));
          spineFoldRef.current.style.opacity = spineOpacity.toFixed(3);
        }

        const sign = session.direction === 'next' ? -1 : 1;
        const arcWave = progress <= 0 || progress >= 1 ? 0 : Math.sin(progress * Math.PI);

        if (session.isRigidCover) {
          // Rigid leather cover swings flat with bold perspective, subtle lift, and moving sheen
          const angle = sign * progress * 180;
          const liftZ = 6 * arcWave;
          if (coverLeafRef.current) {
            coverLeafRef.current.style.transform = `translate3d(0, 0, ${(4 + liftZ).toFixed(
              2,
            )}px) rotateY(${angle.toFixed(3)}deg)`;
          }
          const frontDark = Math.max(0, Math.min(0.32, progress * 0.34 * arcWave));
          const backDark = Math.max(0, Math.min(0.32, (1 - progress) * 0.34 * arcWave));
          const spec = arcWave * 0.18;

          if (coverFrontShadeRef.current) coverFrontShadeRef.current.style.opacity = frontDark.toFixed(3);
          if (coverBackShadeRef.current) coverBackShadeRef.current.style.opacity = backDark.toFixed(3);
          if (coverFrontSpecRef.current) {
            coverFrontSpecRef.current.style.opacity = (spec * Math.max(0, 1 - Math.abs(progress - 0.3) * 2.1)).toFixed(3);
          }
          if (coverBackSpecRef.current) {
            coverBackSpecRef.current.style.opacity = (spec * Math.max(0, 1 - Math.abs(progress - 0.7) * 2.1)).toFixed(3);
          }
          if (liftingShadowRef.current) {
            liftingShadowRef.current.style.opacity = (arcWave * 0.42).toFixed(3);
            liftingShadowRef.current.style.transform = `translateZ(2px) scaleX(${Math.max(0.14, 1 - progress * 0.85).toFixed(3)})`;
          }
          if (landingShadowRef.current) {
            landingShadowRef.current.style.opacity = (arcWave * 0.32).toFixed(3);
            landingShadowRef.current.style.transform = `translateZ(2px) scaleX(${Math.max(0.14, progress * 0.9 + 0.1).toFixed(3)})`;
          }
        } else {
          // Interior paper page: continuous C2 S-curve with synchronized lighting & sweeping shadows
          const curve = computeSmoothPaperCurve(
            progress,
            session.direction,
            tiltBias,
            session.stripCount,
          );
          const sRefs = stripRefs.current;

          for (let i = 0; i < session.stripCount; i++) {
            const bone = sRefs.bones[i];
            if (bone) {
              if (i === 0) {
                bone.style.transform = `translate3d(0, 0, ${(4 + curve.archLiftZ).toFixed(
                  2,
                )}px) rotateX(${curve.tiltDeg.toFixed(2)}deg) rotateY(${curve.rootAngle.toFixed(3)}deg)`;
              } else {
                bone.style.transform = `rotateY(${curve.deltaAngles[i].toFixed(3)}deg)`;
              }
            }

            const shade = curve.stripShades[i] ?? 0;
            // Subtract a subtle portion of crest specular sheen so lit crests brighten cleanly without extra layers
            const specLift = (curve.stripSpecs[i] ?? 0) * 0.45;
            const netShade = Math.max(0, Math.min(0.24, shade - specLift));
            const fs = sRefs.frontShades[i];
            if (fs) fs.style.opacity = netShade.toFixed(3);
            const bs = sRefs.backShades[i];
            if (bs) bs.style.opacity = Math.max(0, Math.min(0.22, netShade * 0.9)).toFixed(3);
          }

          if (liftingShadowRef.current) {
            liftingShadowRef.current.style.opacity = curve.liftingShadowOpacity.toFixed(3);
            liftingShadowRef.current.style.transform = `translateZ(2px) scaleX(${curve.liftingShadowScaleX.toFixed(3)})`;
          }
          if (landingShadowRef.current) {
            landingShadowRef.current.style.opacity = curve.landingShadowOpacity.toFixed(3);
            landingShadowRef.current.style.transform = `translateZ(2px) scaleX(${curve.landingShadowScaleX.toFixed(3)})`;
          }
        }
      } else {
        // Mobile single-page left-hinged 3D fold (both next & prev hinge along the left spine)
        const effProgress = session.direction === 'next' ? progress : 1 - progress;
        const arc = Math.sin(effProgress * Math.PI);

        if (session.isRigidCover && mobileCoverRef.current) {
          const angle = -effProgress * 180;
          const liftZ = 6 * arc;
          mobileCoverRef.current.style.transform = `translate3d(0, 0, ${(3 + liftZ).toFixed(
            2,
          )}px) rotateY(${angle.toFixed(3)}deg)`;
          if (mobileCoverShadeRef.current) {
            mobileCoverShadeRef.current.style.opacity = (arc * 0.34).toFixed(3);
          }
        } else if (!session.isRigidCover) {
          // Drive the proven curved paper strip ribbon as a single left-bound mobile leaf
          const curve = computeSmoothPaperCurve(
            effProgress,
            'next',
            tiltBias,
            session.stripCount,
          );
          const sRefs = stripRefs.current;
          for (let i = 0; i < session.stripCount; i++) {
            const bone = sRefs.bones[i];
            if (bone) {
              if (i === 0) {
                bone.style.transform = `translate3d(0, 0, ${(3 + curve.archLiftZ).toFixed(
                  2,
                )}px) rotateX(${curve.tiltDeg.toFixed(2)}deg) rotateY(${curve.rootAngle.toFixed(3)}deg)`;
              } else {
                bone.style.transform = `rotateY(${curve.deltaAngles[i].toFixed(3)}deg)`;
              }
            }
            const shade = curve.stripShades[i] ?? 0;
            const specLift = (curve.stripSpecs[i] ?? 0) * 0.45;
            const netShade = Math.max(0, Math.min(0.26, shade - specLift));
            const fs = sRefs.frontShades[i];
            if (fs) fs.style.opacity = netShade.toFixed(3);
            const bs = sRefs.backShades[i];
            if (bs) bs.style.opacity = Math.max(0, Math.min(0.26, netShade + 0.04)).toFixed(3);
          }
        }

        if (mobileShadowRef.current) {
          mobileShadowRef.current.style.opacity = (arc * 0.56).toFixed(3);
          mobileShadowRef.current.style.transform = `translateZ(1px) scaleX(${Math.max(
            0.12,
            1 - effProgress * 0.88,
          ).toFixed(3)})`;
        }
      }
    },
    [],
  );

  useLayoutEffect(() => {
    if (flipSession && flipLiveRef.current) {
      applyFlipToDom(flipSession, flipLiveRef.current.progress, flipLiveRef.current.tiltBias);
    }
  }, [applyFlipToDom, flipSession]);

  useEffect(() => {
    closedRectRef.current = null;
    if (pageIndex > 0 && pageIndex < backCoverIdx) {
      resetHoverImmediate();
      if (closedHoveredRef.current) {
        closedHoveredRef.current = false;
        setClosedHovered(false);
      }
    } else if (isClosed) {
      // Briefly defer hover tilting right after the cover lands so incidental pointer drift cannot jerk it
      hoverArmedAtRef.current = performance.now() + 280;
      hoverStateRef.current = {nx: 0, ny: 0, active: false};
      applyHoverToDom(0, 0, false, false);
    }
  }, [applyHoverToDom, backCoverIdx, isClosed, pageIndex, resetHoverImmediate]);

  // Flicker-free hover detection for resting closed journal -> float/zoom close -> rest back on mat
  useEffect(() => {
    if (!isClosed || !isDesktop) return;

    const handleWindowMove = (e: PointerEvent) => {
      if (isTumblingRef.current || performance.now() < hoverArmedAtRef.current) return;

      const rest = restPlacementRef.current;
      const cxRest = viewport.w / 2 + rest.shiftX;
      const cyRest = viewport.h / 2 + rest.shiftY;
      const cxZoom = viewport.w / 2;
      const cyZoom = viewport.h / 2;

      const isNowHovered = closedHoveredRef.current;
      const activeScale = isNowHovered ? CLOSED_HOVER_SCALE : rest.scale;
      const cx = isNowHovered ? cxZoom : cxRest;
      const cy = isNowHovered ? cyZoom : cyRest;
      const pad = isNowHovered ? 24 : 14;
      const hw = (halfWidthPx * activeScale) / 2 + pad;
      const hh = (bookHeightPx * activeScale) / 2 + pad;

      const inside =
        e.clientX >= cx - hw &&
        e.clientX <= cx + hw &&
        e.clientY >= cy - hh &&
        e.clientY <= cy + hh;

      if (inside !== isNowHovered) {
        closedHoveredRef.current = inside;
        setClosedHovered(inside);
        closedRectRef.current = null;
        if (!inside) {
          hoverStateRef.current = {nx: 0, ny: 0, active: false};
          scheduleHoverFrame();
        }
      }

      if (inside && !reducedMotion) {
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(1, hw)));
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(1, hh)));
        hoverStateRef.current = {nx, ny, active: true};
        scheduleHoverFrame();
      }
    };

    const handleWindowLeave = () => {
      if (closedHoveredRef.current) {
        closedHoveredRef.current = false;
        setClosedHovered(false);
        hoverStateRef.current = {nx: 0, ny: 0, active: false};
        scheduleHoverFrame();
      }
    };

    window.addEventListener('pointermove', handleWindowMove, {passive: true});
    document.addEventListener('pointerleave', handleWindowLeave);
    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      document.removeEventListener('pointerleave', handleWindowLeave);
    };
  }, [bookHeightPx, halfWidthPx, isClosed, isDesktop, reducedMotion, scheduleHoverFrame, viewport.h, viewport.w]);

  useEffect(() => {
    const onResize = () => {
      closedRectRef.current = null;
      setViewport({w: window.innerWidth, h: window.innerHeight});
    };
    window.addEventListener('resize', onResize, {passive: true});

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onMqChange);
      return () => {
        window.removeEventListener('resize', onResize);
        mq.removeEventListener('change', onMqChange);
      };
    }

    return () => window.removeEventListener('resize', onResize);
  }, []);

  const stopAnim = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      stopAnim();
      if (hoverRafRef.current !== null) {
        cancelAnimationFrame(hoverRafRef.current);
        hoverRafRef.current = null;
      }
    },
    [stopAnim],
  );

  const animateTo = useCallback(
    (
      session: FlipSession,
      startProgress: number,
      targetProgress: 0 | 1,
      initialTiltBias: number,
      durationOverrideMs?: number,
    ) => {
      stopAnim();

      if (reducedMotion) {
        const finalTarget =
          targetProgress === 1 && jumpTargetRef.current !== null
            ? jumpTargetRef.current
            : targetProgress === 1
              ? session.toPage
              : session.fromPage;
        jumpTargetRef.current = null;
        flipLiveRef.current = null;
        setFlipSession(null);
        if (targetProgress === 1) {
          pageIndexRef.current = finalTarget;
          onCommitPage(finalTarget);
        }
        return;
      }

      const distance = Math.abs(targetProgress - startProgress);
      const isMultiRiffle =
        targetProgress === 1 &&
        jumpTargetRef.current !== null &&
        Math.abs(jumpTargetRef.current - session.fromPage) > 1;
      const baseMs =
        durationOverrideMs ??
        computeFlipStepDurationMs(
          jumpTargetRef.current !== null
            ? Math.abs(jumpTargetRef.current - session.fromPage)
            : 1,
          session.isRigidCover,
        );
      const durationMs = Math.max(85, baseMs * Math.max(0.45, distance));
      const startTime = performance.now();

      const needsMount =
        !flipLiveRef.current ||
        flipLiveRef.current.session.fromPage !== session.fromPage ||
        flipLiveRef.current.session.toPage !== session.toPage ||
        flipLiveRef.current.session.direction !== session.direction;

      flipLiveRef.current = {
        session,
        progress: startProgress,
        tiltBias: initialTiltBias,
        isDragging: false,
      };

      if (needsMount) {
        setFlipSession(session);
      } else {
        applyFlipToDom(session, startProgress, initialTiltBias);
      }

      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        // Fluid sine-blended easing for rapid riffles; silky cushioned quart/cubic for single turns
        const eased = isMultiRiffle
          ? 0.2 * t + 0.8 * (0.5 - 0.5 * Math.cos(t * Math.PI))
          : t < 0.5
            ? 4 * t * t * t
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const pos = startProgress + (targetProgress - startProgress) * eased;
        const tilt = initialTiltBias * (1 - eased);

        if (flipLiveRef.current) {
          flipLiveRef.current.progress = pos;
          flipLiveRef.current.tiltBias = tilt;
        }
        applyFlipToDom(session, pos, tilt);

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
          if (targetProgress === 1) {
            pageIndexRef.current = session.toPage;
            onCommitPage(session.toPage);

            // Continue fast animated cascade if user jumped multiple pages
            const pendingTarget = jumpTargetRef.current;
            if (pendingTarget !== null && pendingTarget !== session.toPage) {
              const nextTo = computeNextFlipStepPage(session.toPage, pendingTarget);
              const nextDir: 'next' | 'prev' = nextTo > session.toPage ? 'next' : 'prev';
              const nextRigid =
                session.toPage === 0 ||
                nextTo === 0 ||
                session.toPage === backCoverIdxRef.current ||
                nextTo === backCoverIdxRef.current;
              const remainingAfter = Math.abs(pendingTarget - session.toPage);
              const nextSession: FlipSession = {
                direction: nextDir,
                fromPage: session.toPage,
                toPage: nextTo,
                isRigidCover: nextRigid,
                stripCount: remainingAfter > 2 ? FAST_RIFFLE_STRIPS : SMOOTH_PAPER_STRIPS,
              };
              const nextDur = computeFlipStepDurationMs(remainingAfter, nextRigid);
              animateTo(nextSession, 0, 1, 0.12, nextDur);
              return;
            }
          }
          jumpTargetRef.current = null;
          flipLiveRef.current = null;
          setFlipSession(null);
        }
      };

      animFrameRef.current = requestAnimationFrame(step);
    },
    [applyFlipToDom, onCommitPage, reducedMotion, stopAnim],
  );

  const lastNonceRef = useRef<number>(0);
  useEffect(() => {
    if (!externalFlipRequest || externalFlipRequest.nonce === lastNonceRef.current) return;
    lastNonceRef.current = externalFlipRequest.nonce;

    const {direction} = externalFlipRequest;
    const stepDelta = direction === 'next' ? 1 : -1;

    // Queue rapid Next/Prev taps onto the active flip cascade instead of dropping them
    if (flipLiveRef.current && !flipLiveRef.current.isDragging) {
      const base =
        jumpTargetRef.current !== null ? jumpTargetRef.current : flipLiveRef.current.session.toPage;
      jumpTargetRef.current = Math.max(0, Math.min(backCoverIdx, base + stepDelta));
      return;
    }

    const curr = pageIndexRef.current;
    const toPage = curr + stepDelta;
    if (toPage < 0 || toPage >= totalPages) return;
    jumpTargetRef.current = null;
    resetHoverImmediate();
    const isRigidCover =
      curr === 0 || toPage === 0 || curr === backCoverIdx || toPage === backCoverIdx;
    animateTo(
      {direction, fromPage: curr, toPage, isRigidCover, stripCount: SMOOTH_PAPER_STRIPS},
      0,
      1,
      0.2,
    );
  }, [animateTo, backCoverIdx, externalFlipRequest, resetHoverImmediate, totalPages]);

  // Animate flipping the entire closed 3D journal 180° around Y to show Front Cover
  const startWholeBookFlipToFront = useCallback(() => {
    stopAnim();
    resetHoverImmediate();
    if (reducedMotion || !isDesktopRef.current) {
      pageIndexRef.current = 0;
      onCommitPage(0);
      return;
    }

    isTumblingRef.current = true;
    setIsTumblingToFront(true);
    const durationMs = 680;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - startTime) / durationMs));
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const arc = Math.sin(t * Math.PI);
      const rotY = 180 * (1 - eased);
      const rotX = 6 * arc;
      const liftZ = CLOSED_REST_Z + 56 * arc;
      const cosScale = Math.max(0.18, Math.abs(Math.cos((rotY * Math.PI) / 180)));

      if (closedBookRef.current) {
        closedBookRef.current.style.transition = 'none';
        closedBookRef.current.style.transform = `translateZ(${liftZ.toFixed(1)}px) rotateX(${rotX.toFixed(
          2,
        )}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }
      if (closedShadowRef.current) {
        closedShadowRef.current.style.transition = 'none';
        closedShadowRef.current.style.transform = `translateZ(${(-34 - arc * 42).toFixed(
          1,
        )}px) translateX(${(18 + arc * 10).toFixed(1)}px) translateY(${(24 + arc * 22).toFixed(
          1,
        )}px) scaleX(${cosScale.toFixed(3)})`;
        closedShadowRef.current.style.opacity = (0.94 - arc * 0.42).toFixed(3);
      }
      if (closedAoRef.current) {
        closedAoRef.current.style.transition = 'none';
        closedAoRef.current.style.opacity = Math.max(0, 1 - arc * 1.6).toFixed(3);
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        isTumblingRef.current = false;
        hoverArmedAtRef.current = performance.now() + 260;
        pageIndexRef.current = 0;
        setIsTumblingToFront(false);
        onCommitPage(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, [onCommitPage, reducedMotion, resetHoverImmediate, stopAnim]);

  // Multi-page fast animated jump, direct single-cover close, or whole-book 3D flip
  useEffect(() => {
    if (!jumpRequest || jumpRequest.nonce === lastJumpNonceRef.current) return;
    lastJumpNonceRef.current = jumpRequest.nonce;

    const target = Math.max(0, Math.min(backCoverIdx, jumpRequest.targetPage));
    const curr = pageIndexRef.current;
    if (target === curr) {
      jumpTargetRef.current = null;
      return;
    }

    // Flip the entire closed 3D journal to face Front Cover instead of flipping all pages backwards
    if (jumpRequest.mode === 'flipBook' && curr === backCoverIdx && target === 0) {
      jumpTargetRef.current = null;
      startWholeBookFlipToFront();
      return;
    }

    // Direct single-cover close from any open spread straight to Front Cover without riffle flopping
    if (jumpRequest.mode === 'directCover' && target === 0 && curr > 0 && curr < backCoverIdx) {
      jumpTargetRef.current = null;
      resetHoverImmediate();
      animateTo(
        {
          direction: 'prev',
          fromPage: curr,
          toPage: 0,
          isRigidCover: true,
          stripCount: SMOOTH_PAPER_STRIPS,
        },
        0,
        1,
        0.12,
        520,
      );
      return;
    }

    jumpTargetRef.current = target;
    // If a flip cascade is already in flight, retarget smoothly on next step
    if (flipLiveRef.current && !flipLiveRef.current.isDragging) {
      return;
    }

    resetHoverImmediate();
    const nextTo = computeNextFlipStepPage(curr, target);
    const direction: 'next' | 'prev' = nextTo > curr ? 'next' : 'prev';
    const isRigidCover =
      curr === 0 || nextTo === 0 || curr === backCoverIdx || nextTo === backCoverIdx;
    const dist = Math.abs(target - curr);
    const dur = computeFlipStepDurationMs(dist, isRigidCover);
    animateTo(
      {
        direction,
        fromPage: curr,
        toPage: nextTo,
        isRigidCover,
        stripCount: dist > 2 ? FAST_RIFFLE_STRIPS : SMOOTH_PAPER_STRIPS,
      },
      0,
      1,
      0.14,
      dur,
    );
  }, [animateTo, backCoverIdx, jumpRequest, resetHoverImmediate, startWholeBookFlipToFront]);

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest('button, a, input, textarea, select, [role="dialog"], [role="slider"]'),
    );
  };

  const handlePointerEnter = () => {
    if (isClosed && isDesktop && closedBookRef.current) {
      closedRectRef.current = closedBookRef.current.getBoundingClientRect();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (flipLiveRef.current && !flipLiveRef.current.isDragging) return;
    if (isInteractiveTarget(e.target)) return;

    // Grab & rotate on closed cover remains disabled
    if (isClosed && isDesktop) {
      return;
    }

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const tiltBias = Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1));
    const side: 'left' | 'right' =
      !isDesktop
        ? 'right' // determined dynamically once horizontal swipe direction is known
        : pageIndex === 0
          ? 'right'
          : pageIndex === backCoverIdx
            ? 'left'
            : relX >= rect.width / 2
              ? 'right'
              : 'left';

    if (isDesktop && side === 'right' && pageIndex >= backCoverIdx) return;
    if (isDesktop && side === 'left' && pageIndex <= 0) return;

    stopAnim();
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      side,
      tiltBias,
      started: false,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityPxPerMs: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;

    // Closed-state lift/zoom and tilt are handled by the flicker-free window pointermove listener
    if (!meta && isClosed && isDesktop) return;

    if (!meta || meta.pointerId !== e.pointerId) return;

    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (!meta.started) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        dragMetaRef.current = null;
        return;
      }
      if (!isDesktop) {
        const swipeDir = dx < 0 ? 'right' : 'left';
        if (swipeDir === 'right' && pageIndex >= backCoverIdx) {
          dragMetaRef.current = null;
          return;
        }
        if (swipeDir === 'left' && pageIndex <= 0) {
          dragMetaRef.current = null;
          return;
        }
        meta.side = swipeDir;
      }
      meta.started = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    const now = performance.now();
    const dt = Math.max(8, now - meta.lastTime);
    const instantVel = (e.clientX - meta.lastX) / dt;
    meta.velocityPxPerMs = meta.velocityPxPerMs * 0.45 + instantVel * 0.55;
    meta.lastX = e.clientX;
    meta.lastTime = now;

    const relY = e.clientY - rect.top;
    meta.tiltBias = Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1));

    const halfWidth = isDesktop ? rect.width * 0.46 : Math.max(180, rect.width * 0.78);
    const direction = meta.side === 'right' ? 'next' : 'prev';
    const toPage = direction === 'next' ? pageIndex + 1 : pageIndex - 1;
    const rawProgress = direction === 'next' ? -dx / halfWidth : dx / halfWidth;
    const progress = Math.max(0.01, Math.min(0.99, rawProgress));

    if (flipLiveRef.current) {
      flipLiveRef.current.progress = progress;
      flipLiveRef.current.tiltBias = meta.tiltBias;
      applyFlipToDom(flipLiveRef.current.session, progress, meta.tiltBias);
    } else {
      const isRigidCover =
        pageIndex === 0 || toPage === 0 || pageIndex === backCoverIdx || toPage === backCoverIdx;
      const session: FlipSession = {
        direction,
        fromPage: pageIndex,
        toPage,
        isRigidCover,
        stripCount: isDesktop ? SMOOTH_PAPER_STRIPS : 6,
      };
      flipLiveRef.current = {session, progress, tiltBias: meta.tiltBias, isDragging: true};
      setFlipSession(session);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (meta.started) {
      suppressClickUntilRef.current = performance.now() + 180;
    }

    const curr = flipLiveRef.current;
    if (!curr) return;

    const rect = stageRef.current?.getBoundingClientRect();
    const halfWidth = rect ? (isDesktop ? rect.width * 0.46 : rect.width * 0.72) : 420;
    const progressVelPerSec =
      curr.session.direction === 'next'
        ? (-meta.velocityPxPerMs * 1000) / halfWidth
        : (meta.velocityPxPerMs * 1000) / halfWidth;

    const flickForward = progressVelPerSec > (isDesktop ? 0.9 : 0.65);
    const flickBackward = progressVelPerSec < (isDesktop ? -0.9 : -0.65);
    const shouldCommit = !flickBackward && (curr.progress > (isDesktop ? 0.28 : 0.22) || flickForward);

    animateTo(curr.session, curr.progress, shouldCommit ? 1 : 0, curr.tiltBias);
  };

  const activePage = flipSession ? flipSession.fromPage : pageIndex;
  const staticBookOffsetPct = !isDesktop ? 0 : pageIndex === 0 ? -25 : pageIndex === backCoverIdx ? 25 : 0;

  const leftStackRatio = Math.max(0, Math.min(1, activePage / backCoverIdx));
  const rightStackRatio = 1 - leftStackRatio;
  const leftStackPx = Math.round(3 + leftStackRatio * 9);
  const rightStackPx = Math.round(3 + rightStackRatio * 9);

  const showLeftUnderlay = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.fromPage > 0
      : flipSession.toPage > 0
    : pageIndex > 0;

  const showRightUnderlay = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.toPage < backCoverIdx
      : flipSession.fromPage < backCoverIdx
    : pageIndex < backCoverIdx;

  const leftBaseIdx = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.fromPage
      : flipSession.toPage
    : pageIndex;

  const rightBaseIdx = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.toPage
      : flipSession.fromPage
    : pageIndex;

  const leftBaseContent = useMemo(
    () => (showLeftUnderlay ? renderLeft(leftBaseIdx) : null),
    [leftBaseIdx, renderLeft, showLeftUnderlay],
  );
  const rightBaseContent = useMemo(
    () => (showRightUnderlay ? renderRight(rightBaseIdx) : null),
    [renderRight, rightBaseIdx, showRightUnderlay],
  );

  const flipFrontContent = useMemo(() => {
    if (!flipSession) return null;
    return flipSession.direction === 'next'
      ? renderRight(flipSession.fromPage)
      : renderLeft(flipSession.fromPage);
  }, [flipSession, renderLeft, renderRight]);

  const flipBackContent = useMemo(() => {
    if (!flipSession) return null;
    return flipSession.direction === 'next'
      ? renderLeft(flipSession.toPage)
      : renderRight(flipSession.toPage);
  }, [flipSession, renderLeft, renderRight]);

  const renderMobileSinglePage = useCallback(
    (idx: number) => {
      if (idx === 0) return renderRight(0);
      if (idx === backCoverIdx) return renderLeft(backCoverIdx);
      return (
        <div className="h-full overflow-y-auto journal-page-scroll divide-y divide-[#D7D1C3] bg-[#F1EDE4]">
          <div className="min-h-[320px]">{renderLeft(idx)}</div>
          <div className="min-h-[380px]">{renderRight(idx)}</div>
        </div>
      );
    },
    [backCoverIdx, renderLeft, renderRight],
  );

  const mobileUnderlayIdx = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.toPage
      : flipSession.fromPage
    : pageIndex;
  const mobileLeafIdx = flipSession
    ? flipSession.direction === 'next'
      ? flipSession.fromPage
      : flipSession.toPage
    : null;

  const mobileUnderlayContent = useMemo(
    () => renderMobileSinglePage(mobileUnderlayIdx),
    [mobileUnderlayIdx, renderMobileSinglePage],
  );
  const mobileLeafContent = useMemo(
    () => (mobileLeafIdx !== null ? renderMobileSinglePage(mobileLeafIdx) : null),
    [mobileLeafIdx, renderMobileSinglePage],
  );
  const mobileReversePaper = useMemo(
    () => (
      <div className="paper-grain-cream relative h-full w-full overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#24130A]/22 via-[#24130A]/6 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#24130A]/12 to-transparent" />
      </div>
    ),
    [],
  );

  const stageIsOnTable = isClosed && isDesktop && !closedHovered;
  const stageScale = !isDesktop ? 1 : stageIsOnTable ? restPlacement.scale : isClosed ? CLOSED_HOVER_SCALE : 1;
  const stageShiftX = !isDesktop ? 0 : stageIsOnTable ? restPlacement.shiftX : 0;
  const stageShiftY = !isDesktop ? 0 : stageIsOnTable ? restPlacement.shiftY : 0;
  const scrimActive = !isClosed || closedHovered;

  return (
    <div className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden cutting-mat-bg px-2.5 pt-15 pb-16 sm:px-14">
      {/* Ultra-Realistic Overhead DSLR Electronics Workbench Photograph */}
      <WorkbenchPhotoBackdrop
        viewportW={viewport.w}
        viewportH={viewport.h}
        isDesktop={isDesktop}
        isBookFloating={scrimActive}
      />

      {/* Soft Studio Vignette */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] canopy-shadows" />

      {/* Subtle Focus Dim Scrim when journal floats close or opens (kept below dust so particles stay visible) */}
      <div
        aria-hidden="true"
        style={{opacity: scrimActive ? 0.36 : 0}}
        className="pointer-events-none fixed inset-0 z-[3] bg-[#071110] transition-opacity duration-500 ease-out"
      />

      {/* Live Sunlit Airborne Dust Particles: in front while journal rests on desk, behind when hovered/zoomed or opened */}
      <WorkbenchDustParticles isDesktop={isDesktop} inFront={!scrimActive} />

      {/* Click anywhere outside the opened journal to close it and zoom back onto the desk */}
      {!isClosed && !flipSession && onRequestCloseToDesk ? (
        <div
          data-testid="desk-close-backdrop"
          title="Click outside to close journal"
          aria-label="Close journal and return to workbench"
          role="button"
          tabIndex={-1}
          onClick={() => {
            if (performance.now() < suppressClickUntilRef.current) return;
            onRequestCloseToDesk();
          }}
          className="fixed inset-0 z-[5] cursor-zoom-out"
        />
      ) : null}

      {/* 3D Perspective Stage */}
      <div
        ref={stageRef}
        data-testid="book-3d-stage"
        data-closed={isClosed ? 'true' : 'false'}
        data-resting-on-table={stageIsOnTable ? 'true' : 'false'}
        data-rot-x="0.0"
        data-rot-y="0.0"
        data-hover-active="false"
        onPointerEnter={handlePointerEnter}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={() => {
          if (!isClosed && hoverStateRef.current.active) {
            hoverStateRef.current = {nx: 0, ny: 0, active: false};
            scheduleHoverFrame();
          }
          closedRectRef.current = null;
        }}
        onClickCapture={(e) => {
          if (performance.now() < suppressClickUntilRef.current) {
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        style={
          {
            perspective: '1300px',
            width: isDesktop ? `${bookWidthPx}px` : '100%',
            transform: `translate3d(${stageShiftX.toFixed(1)}px, ${stageShiftY.toFixed(1)}px, 0px) scale(${stageScale.toFixed(4)})`,
            transition: reducedMotion
              ? 'none'
              : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
            '--sheen-tx': REST_SHEEN_TX,
            '--sheen-ty': REST_SHEEN_TY,
          } as React.CSSProperties
        }
        className="relative z-10 mx-auto select-none"
      >
        {isDesktop ? (
          <div
            ref={bookShiftRef}
            style={{
              width: `${bookWidthPx}px`,
              height: `${bookHeightPx}px`,
              transform: `translateX(${staticBookOffsetPct}%)`,
              transformStyle: 'preserve-3d',
            }}
            className="relative mx-auto"
          >
            {/* ================= CLOSED 3D BROWN LEATHER JOURNAL (HOVER TILT & COVER FLEX ONLY) ================= */}
            {isClosed ? (
              <>
                {/* Grounded elongated directional cast shadow (matches photo's upper-left key light) */}
                <div
                  ref={closedShadowRef}
                  aria-hidden="true"
                  style={{
                    left:
                      pageIndex === 0
                        ? `${halfWidthPx - bookWidthPx * 0.03}px`
                        : `${-bookWidthPx * 0.03}px`,
                    width: `${halfWidthPx + bookWidthPx * 0.06}px`,
                    top: '-18px',
                    bottom: '-22px',
                    transform: 'translateZ(-34px) translateX(18px) translateY(24px) scale(1.02)',
                    opacity: 0.96,
                    willChange: 'transform, opacity',
                  }}
                  className="desk-closed-cast pointer-events-none absolute rounded-[36px]"
                />

                {/* Tight Ambient-Occlusion Contact Shadow kept outside rotated closedBookRef so it never overlaps the Back Cover */}
                <div
                  ref={closedAoRef}
                  aria-hidden="true"
                  style={{
                    left: pageIndex === 0 ? `${halfWidthPx}px` : '0px',
                    width: `${halfWidthPx}px`,
                    top: '2px',
                    bottom: '0px',
                    transform: 'translateZ(-30px) translateX(4px) translateY(6px)',
                    opacity: 0.96,
                    willChange: 'transform, opacity',
                  }}
                  className={`desk-closed-ao pointer-events-none absolute ${
                    pageIndex === 0 ? 'rounded-r-[18px] rounded-l-[4px]' : 'rounded-l-[18px] rounded-r-[4px]'
                  }`}
                />

                <div
                  ref={closedBookRef}
                  data-testid="closed-book-3d"
                  style={{
                    left: pageIndex === 0 ? `${halfWidthPx}px` : '0px',
                    top: '0px',
                    width: `${halfWidthPx}px`,
                    height: `${bookHeightPx}px`,
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                    transform: `translateZ(${CLOSED_REST_Z.toFixed(1)}px) rotateX(0.00deg) rotateY(${(
                      pageIndex === backCoverIdx ? 180 : 0
                    ).toFixed(2)}deg)`,
                  }}
                  className="absolute cursor-pointer"
                >
                  {/* FRONT COVER BOARD (mounted on Front Cover OR during whole-book 180° tumble) */}
                  {pageIndex === 0 || isTumblingToFront ? (
                    <div
                      style={{
                        transform: `translateZ(${BOOK_THICKNESS_PX / 2}px)`,
                        transformStyle: 'preserve-3d',
                      }}
                      className="absolute inset-0"
                    >
                      <div
                        aria-hidden="true"
                        style={{transform: 'translateZ(-2px)'}}
                        className="backface-hidden paper-grain-cream pointer-events-none absolute inset-y-1.5 right-1 left-2 overflow-hidden rounded-r-[15px] border border-[#C8C0AF] shadow-inner"
                      >
                        <div className="pointer-events-none absolute top-10 right-3.5 font-mono-tech text-[11px] font-medium text-[#5A554A]/70 vertical-perforation">
                          MAJSTUDIO
                        </div>
                        <div
                          ref={endpaperShadowRef}
                          style={{opacity: 0}}
                          className="absolute inset-0 bg-gradient-to-l from-black/50 via-black/14 to-transparent transition-opacity duration-150"
                        />
                      </div>

                      <div
                        ref={frontBoardRef}
                        style={{
                          transformOrigin: 'left center',
                          transform: 'rotateY(0.00deg)',
                          transformStyle: 'preserve-3d',
                        }}
                        className="relative h-full w-full"
                      >
                        <div
                          style={{contain: 'layout paint style'}}
                          className="backface-hidden h-full w-full overflow-hidden rounded-r-[18px] rounded-l-[4px] shadow-[0_16px_34px_rgba(16,32,52,0.34)]"
                        >
                          {renderRight(0)}
                        </div>
                        <div
                          style={{transform: 'rotateY(180deg)'}}
                          className="backface-hidden paper-grain-cream absolute inset-0 rounded-l-[16px] border-[5px] border-[#3E2517]"
                        />
                      </div>
                    </div>
                  ) : null}

                  {/* BACK COVER BOARD (mounted only when on Back Cover) */}
                  {pageIndex === backCoverIdx ? (
                    <div
                      style={{
                        transform: `translateZ(${-BOOK_THICKNESS_PX / 2}px) rotateY(180deg)`,
                        transformStyle: 'preserve-3d',
                      }}
                      className="absolute inset-0"
                    >
                      <div
                        ref={backBoardRef}
                        style={{
                          transformOrigin: 'right center',
                          transform: 'rotateY(0.00deg)',
                          transformStyle: 'preserve-3d',
                        }}
                        className="h-full w-full"
                      >
                        <div
                          style={{contain: 'layout paint style'}}
                          className="backface-hidden h-full w-full overflow-hidden rounded-l-[18px] rounded-r-[4px] shadow-[0_16px_34px_rgba(16,32,52,0.34)]"
                        >
                          {renderLeft(backCoverIdx)}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* LEFT BROWN LEATHER SPINE WALL (inset 1.5px behind cover face planes to prevent GPU Z-fighting) */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: 0,
                      top: '1px',
                      width: `${BOOK_THICKNESS_PX - 3}px`,
                      height: `${bookHeightPx - 2}px`,
                      transformOrigin: 'left center',
                      transform: `translateZ(${-BOOK_THICKNESS_PX / 2 + 1.5}px) rotateY(-90deg)`,
                    }}
                    className="leather-spine absolute flex flex-col items-center justify-between border-y border-[#9E704B]/40 py-8 shadow-inner"
                  >
                    <div className="h-1 w-full border-y border-[#1A0D06]/60 bg-[#734A2F]/45" />
                    <span className="font-mono-tech text-[7.5px] font-semibold tracking-[0.2em] text-[#E6CE9E]/90 [writing-mode:vertical-rl]">
                      MUHAMMAD ALI JAYYAD JOURNAL · 2026
                    </span>
                    <div className="h-1 w-full border-y border-[#1A0D06]/60 bg-[#734A2F]/45" />
                  </div>

                  {/* RIGHT FORE-EDGE STRIATED PAPER BLOCK */}
                  <div
                    aria-hidden="true"
                    style={{
                      right: '4px',
                      top: '6px',
                      bottom: '6px',
                      width: `${BOOK_THICKNESS_PX - 5}px`,
                      transformOrigin: 'right center',
                      transform: `translateZ(${-BOOK_THICKNESS_PX / 2 + 2.5}px) rotateY(90deg)`,
                    }}
                    className="page-stack-edges absolute border-y border-[#B8AE9A] shadow-inner"
                  />

                  {/* TOP & BOTTOM PAPER BLOCK EDGES */}
                  <div
                    aria-hidden="true"
                    style={{
                      top: '6px',
                      left: '4px',
                      right: '4px',
                      height: `${BOOK_THICKNESS_PX - 5}px`,
                      transformOrigin: 'top center',
                      transform: `translateZ(${-BOOK_THICKNESS_PX / 2 + 2.5}px) rotateX(90deg)`,
                    }}
                    className="page-stack-edges-h absolute border-r border-[#B8AE9A]"
                  >
                    <div className="h-full w-2 bg-[#362013]" />
                  </div>
                  <div
                    aria-hidden="true"
                    style={{
                      bottom: '6px',
                      left: '4px',
                      right: '4px',
                      height: `${BOOK_THICKNESS_PX - 5}px`,
                      transformOrigin: 'bottom center',
                      transform: `translateZ(${-BOOK_THICKNESS_PX / 2 + 2.5}px) rotateX(-90deg)`,
                    }}
                    className="page-stack-edges-h absolute border-r border-[#B8AE9A]"
                  >
                    <div className="h-full w-2 bg-[#362013]" />
                  </div>
                </div>
              </>
            ) : (
              /* ================= OPEN JOURNAL SPREAD WITH SMOOTH CURVED PAGE FLIP ================= */
              <>
                <div
                  ref={deskShadowRef}
                  aria-hidden="true"
                  style={{
                    left: '-3%',
                    right: '-3%',
                    transform: 'translateY(22px) translateZ(-32px) scaleX(1)',
                    willChange: 'transform',
                  }}
                  className="desk-cast-shadow pointer-events-none absolute -inset-y-5 rounded-[36px]"
                />

                <div
                  style={{width: `${bookWidthPx}px`, height: `${bookHeightPx}px`}}
                  className="relative grid grid-cols-2 grid-rows-[minmax(0,1fr)] preserve-3d"
                >
                  {/* LEFT HALF BASE */}
                  <div className="relative h-full min-h-0 min-w-0 overflow-visible preserve-3d">
                    {showLeftUnderlay ? (
                      <div className="leather-cover relative h-full min-h-0 rounded-l-[20px] border-[5px] border-r-0 border-[#3E2517] shadow-[-10px_18px_32px_rgba(16,32,52,0.34),inset_1px_1px_0_rgba(255,228,195,0.16)]">
                        {leftBaseIdx > 0 && leftBaseIdx < backCoverIdx ? (
                          <div
                            aria-hidden="true"
                            style={{width: `${leftStackPx}px`}}
                            className="page-stack-edges absolute inset-y-1.5 left-0 z-10 rounded-l-md border-r border-[#C8C0AF] shadow-inner"
                          />
                        ) : null}

                        <div
                          style={{
                            width: `${innerPageWidthPx}px`,
                            height: `${innerPageHeightPx}px`,
                            contain: 'layout paint style',
                          }}
                          className="relative overflow-hidden rounded-l-[15px]"
                        >
                          {leftBaseContent}

                          {leftBaseIdx !== backCoverIdx ? (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-black/22 via-black/7 to-transparent"
                            />
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* RIGHT HALF BASE */}
                  <div className="relative h-full min-h-0 min-w-0 overflow-visible preserve-3d">
                    {showRightUnderlay ? (
                      <div className="leather-cover relative h-full min-h-0 rounded-r-[20px] border-[5px] border-l-0 border-[#3E2517] shadow-[10px_18px_32px_rgba(16,32,52,0.34),inset_-1px_1px_0_rgba(255,228,195,0.16)]">
                        {rightBaseIdx > 0 && rightBaseIdx < backCoverIdx ? (
                          <div
                            aria-hidden="true"
                            style={{width: `${rightStackPx}px`}}
                            className="page-stack-edges absolute inset-y-1.5 right-0 z-10 rounded-r-md border-l border-[#C8C0AF] shadow-inner"
                          />
                        ) : null}

                        <div
                          style={{
                            width: `${innerPageWidthPx}px`,
                            height: `${innerPageHeightPx}px`,
                            contain: 'layout paint style',
                          }}
                          className="relative overflow-hidden rounded-r-[15px]"
                        >
                          {rightBaseContent}

                          {rightBaseIdx !== 0 ? (
                            <>
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-black/22 via-black/7 to-transparent"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-black/[0.06] via-white/[0.08] to-transparent"
                              />
                            </>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* CRISP ESPRESSO BROWN CENTER SPINE FOLD LINE */}
                  {showLeftUnderlay || showRightUnderlay ? (
                    <div
                      ref={spineFoldRef}
                      aria-hidden="true"
                      style={{transform: 'translateZ(1px)', opacity: 1}}
                      className="pointer-events-none absolute inset-y-1 left-1/2 z-20 w-2 -translate-x-1/2 bg-gradient-to-r from-[#24130A]/55 via-[#5C3822]/85 to-[#24130A]/55"
                    />
                  ) : null}

                  {/* Dynamic Sweeping Cast Shadow Under Lifting Leaf (only when an underlying page exists) */}
                  {flipSession &&
                  (flipSession.direction === 'next' ? showRightUnderlay : showLeftUnderlay) ? (
                    <div
                      ref={liftingShadowRef}
                      aria-hidden="true"
                      style={{
                        left: flipSession.direction === 'next' ? '50%' : '0%',
                        width: '50%',
                        opacity: 0,
                        transformOrigin: flipSession.direction === 'next' ? 'left center' : 'right center',
                        transform: 'translateZ(2px) scaleX(1)',
                        willChange: 'transform, opacity',
                      }}
                      className={`pointer-events-none absolute inset-y-1.5 z-20 ${
                        flipSession.direction === 'next'
                          ? 'bg-gradient-to-r from-black/62 via-black/24 to-transparent'
                          : 'bg-gradient-to-l from-black/62 via-black/24 to-transparent'
                      }`}
                    />
                  ) : null}

                  {/* Receiving Page Landing Shadow (only when an underlying page exists) */}
                  {flipSession &&
                  (flipSession.direction === 'next' ? showLeftUnderlay : showRightUnderlay) ? (
                    <div
                      ref={landingShadowRef}
                      aria-hidden="true"
                      style={{
                        left: flipSession.direction === 'next' ? '0%' : '50%',
                        width: '50%',
                        opacity: 0,
                        transformOrigin: flipSession.direction === 'next' ? 'right center' : 'left center',
                        transform: 'translateZ(2px) scaleX(0.14)',
                        willChange: 'transform, opacity',
                      }}
                      className={`pointer-events-none absolute inset-y-1.5 z-20 ${
                        flipSession.direction === 'next'
                          ? 'bg-gradient-to-l from-black/55 via-black/20 to-transparent'
                          : 'bg-gradient-to-r from-black/55 via-black/20 to-transparent'
                      }`}
                    />
                  ) : null}

                  {/* RIGID LEATHER COVER BOARD FLIP */}
                  {flipSession && flipSession.isRigidCover ? (
                    <div
                      ref={coverLeafRef}
                      style={{
                        ...(flipSession.direction === 'next'
                          ? {left: `${halfWidthPx}px`, transformOrigin: 'left center'}
                          : {right: `${halfWidthPx}px`, transformOrigin: 'right center'}),
                        top: '0px',
                        width: `${halfWidthPx}px`,
                        height: `${bookHeightPx}px`,
                        willChange: 'transform',
                        transform: 'translateZ(4px) rotateY(0deg)',
                      }}
                      className="pointer-events-none absolute z-30 preserve-3d"
                    >
                      <div
                        style={{contain: 'layout paint style'}}
                        className={`backface-hidden absolute inset-0 overflow-hidden shadow-[0_16px_34px_rgba(16,32,52,0.34)] ${
                          flipSession.fromPage === 0 || flipSession.fromPage === backCoverIdx
                            ? flipSession.direction === 'next'
                              ? 'rounded-r-[18px] rounded-l-[4px]'
                              : 'rounded-l-[18px] rounded-r-[4px]'
                            : flipSession.direction === 'next'
                              ? 'rounded-r-[20px] border-[5px] border-l-0 border-[#3E2517] bg-[#3E2517]'
                              : 'rounded-l-[20px] border-[5px] border-r-0 border-[#3E2517] bg-[#3E2517]'
                        }`}
                      >
                        <div className="relative h-full w-full overflow-hidden">
                          {flipFrontContent}
                          {flipSession.fromPage > 0 && flipSession.fromPage < backCoverIdx ? (
                            flipSession.direction === 'next' ? (
                              <>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-black/22 via-black/7 to-transparent"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-black/[0.06] via-white/[0.08] to-transparent"
                                />
                              </>
                            ) : (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-black/22 via-black/7 to-transparent"
                              />
                            )
                          ) : null}
                        </div>
                        <div
                          ref={coverFrontShadeRef}
                          style={{opacity: 0}}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-black/6 to-black/18"
                        />
                        <div
                          ref={coverFrontSpecRef}
                          style={{opacity: 0}}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/38 to-transparent"
                        />
                      </div>
                      <div
                        style={{transform: 'rotateY(180deg)', contain: 'layout paint style'}}
                        className={`backface-hidden absolute inset-0 overflow-hidden shadow-[0_16px_34px_rgba(16,32,52,0.34)] ${
                          flipSession.toPage === 0 || flipSession.toPage === backCoverIdx
                            ? flipSession.direction === 'next'
                              ? 'rounded-l-[18px] rounded-r-[4px]'
                              : 'rounded-r-[18px] rounded-l-[4px]'
                            : flipSession.direction === 'next'
                              ? 'rounded-l-[20px] border-[5px] border-r-0 border-[#3E2517] bg-[#3E2517]'
                              : 'rounded-r-[20px] border-[5px] border-l-0 border-[#3E2517] bg-[#3E2517]'
                        }`}
                      >
                        <div className="relative h-full w-full overflow-hidden">
                          {flipBackContent}
                          {flipSession.toPage > 0 && flipSession.toPage < backCoverIdx ? (
                            flipSession.direction === 'next' ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-black/22 via-black/7 to-transparent"
                              />
                            ) : (
                              <>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-black/22 via-black/7 to-transparent"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-black/[0.06] via-white/[0.08] to-transparent"
                                />
                              </>
                            )
                          ) : null}
                        </div>
                        <div
                          ref={coverBackShadeRef}
                          style={{opacity: 0}}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/30 via-black/6 to-black/18"
                        />
                        <div
                          ref={coverBackSpecRef}
                          style={{opacity: 0}}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-white/38 to-transparent"
                        />
                      </div>
                    </div>
                  ) : null}

                  {/* ADAPTIVE 8/5-STRIP CONTINUOUS S-CURVE PAPER PAGE FLIP */}
                  {flipSession && !flipSession.isRigidCover ? (
                    <div
                      style={{
                        ...(flipSession.direction === 'next'
                          ? {left: `${halfWidthPx}px`}
                          : {right: `${halfWidthPx}px`}),
                        top: '5px',
                        width: `${innerPageWidthPx}px`,
                        height: `${innerPageHeightPx}px`,
                      }}
                      className="pointer-events-none absolute z-30 preserve-3d"
                    >
                      <CurvedPaperRibbon
                        index={0}
                        total={flipSession.stripCount}
                        direction={flipSession.direction}
                        pageWidthPx={innerPageWidthPx}
                        pageHeightPx={innerPageHeightPx}
                        frontContent={flipFrontContent}
                        backContent={flipBackContent}
                        refs={stripRefs.current}
                      />
                    </div>
                  ) : null}
                </div>
              </>
            )}
          </div>
        ) : (
          /* Mobile Full-Screen Single-Page 3D Folding Journal */
          <div
            style={{
              width: `${mobileWidthPx}px`,
              height: `${mobileHeightPx}px`,
              perspective: '1250px',
              touchAction: 'pan-y',
            }}
            className="leather-cover relative mx-auto rounded-[18px] border-[5px] border-[#3E2517] shadow-[0_22px_50px_rgba(2,8,7,0.68)] preserve-3d"
          >
            {/* Subtle left binding crease & spine depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1.5 left-0 z-10 w-3 bg-gradient-to-r from-[#24130A]/38 via-[#24130A]/10 to-transparent rounded-l-[12px]"
            />

            {/* Flat base page revealed beneath the folding leaf (or current stationary page) */}
            <div
              style={{contain: 'layout paint style'}}
              className="relative h-full w-full overflow-hidden rounded-[13px] bg-[#F1EDE4]"
            >
              {mobileUnderlayContent}

              {/* Subtle right-edge curl shadow inviting swipe/grab on interior pages */}
              {!flipSession && pageIndex > 0 && pageIndex < backCoverIdx ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-[#1D150E]/14 via-white/15 to-transparent"
                />
              ) : null}

              {/* Dynamic cast shadow sweeping across underlying page during fold */}
              {flipSession ? (
                <div
                  ref={mobileShadowRef}
                  aria-hidden="true"
                  style={{
                    opacity: 0,
                    transformOrigin: 'left center',
                    transform: 'translateZ(1px) scaleX(1)',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-black/58 via-black/22 to-transparent"
                />
              ) : null}
            </div>

            {/* Active 3D folding leaf (rigid leather cover for covers, 6-strip curved paper fold for interior pages) */}
            {flipSession && flipSession.isRigidCover ? (
              <div
                ref={mobileCoverRef}
                style={{
                  left: 0,
                  top: 0,
                  width: `${mobileInnerW}px`,
                  height: `${mobileInnerH}px`,
                  transformOrigin: 'left center',
                  willChange: 'transform',
                  transform:
                    flipSession.direction === 'next'
                      ? 'translate3d(0, 0, 3px) rotateY(0deg)'
                      : 'translate3d(0, 0, 3px) rotateY(-180deg)',
                }}
                className="pointer-events-none absolute z-30 preserve-3d"
              >
                <div
                  style={{contain: 'layout paint style'}}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-[13px] shadow-[0_14px_30px_rgba(6,12,10,0.45)]"
                >
                  {mobileLeafContent}
                  <div
                    ref={mobileCoverShadeRef}
                    style={{opacity: 0}}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/32 via-black/6 to-black/20"
                  />
                </div>
                <div
                  style={{transform: 'rotateY(180deg)', contain: 'layout paint style'}}
                  className="backface-hidden leather-cover absolute inset-0 overflow-hidden rounded-[13px] border border-[#9E704B]/30 shadow-[0_14px_30px_rgba(6,12,10,0.45)]"
                />
              </div>
            ) : null}

            {flipSession && !flipSession.isRigidCover ? (
              <div
                style={{
                  left: 0,
                  top: 0,
                  width: `${mobileInnerW}px`,
                  height: `${mobileInnerH}px`,
                }}
                className="pointer-events-none absolute z-30 preserve-3d"
              >
                <CurvedPaperRibbon
                  index={0}
                  total={flipSession.stripCount}
                  direction="next"
                  pageWidthPx={mobileInnerW}
                  pageHeightPx={mobileInnerH}
                  frontContent={mobileLeafContent}
                  backContent={mobileReversePaper}
                  refs={stripRefs.current}
                />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
