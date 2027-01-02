import {lazy, memo, type ReactNode, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {
  FLAP_CURVE_STRIPS,
  computeFlapCurve,
  computeFlipStepDurationMs,
  computeHoverPose,
  computeMobileBoundaryPullOffset,
  computeMobileCoverFlipKinematics,
  computeMobileTiltSheen,
  computeNextFlipStepPage,
  computePageTurnVelocityBoost,
  computeSmoothPaperCurve,
  computeVerticalPaperCurve,
  computeWholeBookTurnPose,
  resolveJumpMode,
  shouldStartMobileVerticalSwipe,
  stepPageTurnSpring,
} from '../utils/bookPhysics';
import {WorkbenchDustParticles} from './WorkbenchDustParticles';
const DeskLamp3D = lazy(async () => {
  try {
    const mod = await import('./DeskLamp3D');
    return {default: mod.DeskLamp3D};
  } catch {
    await new Promise((r) => window.setTimeout(r, 350));
    try {
      const mod = await import('./DeskLamp3D');
      return {default: mod.DeskLamp3D};
    } catch {
      return {default: (() => null) as unknown as typeof import('./DeskLamp3D').DeskLamp3D};
    }
  }
});
import {
  computeCoverRect,
  DESKTOP_PHOTO_ASPECT,
  WorkbenchPhotoBackdrop,
} from './WorkbenchPhotoBackdrop';
import {
  buildStartupLampFlickerSchedule,
  computeLampHotspotBounds,
  resolveEffectiveLampOn,
  shouldRunStartupLampFlicker,
} from '../utils/workbenchLamp';
import {type LampLiveState} from '../utils/lampKinematics';
import {computeSectionTabsState} from '../utils/bookBinding';
const FoldedFlapCardstock = lazy(() =>
  import('./FoldedFlapCardstock').then((m) => ({default: m.FoldedFlapCardstock})),
);
const greenCardstockFallback = <div className="paper-grain-insert-fast h-full w-full rounded-l-[18px]" />;

export interface Book3DStageProps {
  pageIndex: number;
  totalPages: number;
  renderLeft: (idx: number) => ReactNode;
  renderRight: (idx: number) => ReactNode;
  onCommitPage: (nextIndex: number) => void;
  onRequestCloseToDesk?: () => void;
  externalFlipRequest: {direction: 'next' | 'prev'; nonce: number} | null;
  jumpRequest?: {targetPage: number; nonce: number; mode?: 'riffle' | 'directCover' | 'flipBook'} | null;
  rightFlap?: {pageIndex: number; content: ReactNode} | null;
  projectStartPage?: number;
  contactPage?: number;
  onJumpToPage?: (targetPage: number) => void;
}

interface FlipSession {
  direction: 'next' | 'prev';
  fromPage: number;
  toPage: number;
  isRigidCover: boolean;
  stripCount: number;
  fromScrollTop?: number;
}

interface PaperStripRefs {
  bones: Array<HTMLDivElement | null>;
  frontShades: Array<HTMLDivElement | null>;
  backShades: Array<HTMLDivElement | null>;
  frontSpecs: Array<HTMLDivElement | null>;
  backSpecs: Array<HTMLDivElement | null>;
}

interface FlapStripRefs {
  bones: Array<HTMLDivElement | null>;
  frontShades: Array<HTMLDivElement | null>;
  backShades: Array<HTMLDivElement | null>;
  frontSpecs: Array<HTMLDivElement | null>;
  backSpecs: Array<HTMLDivElement | null>;
}

const BOOK_THICKNESS_PX = 26;
const COVER_BOARD_THICKNESS_PX = 10;
const MOBILE_COVER_THICKNESS_PX = 9;
const CLOSED_REST_Z = 4 - BOOK_THICKNESS_PX / 2;
const CLOSED_HOVER_SCALE = 0.98;
// Centered inside the cleared blue cutting-mat space on the 16:9 bentch3 workbench photo
const MAT_BAY_ANCHOR_U = 0.5;
const MAT_BAY_ANCHOR_V = 0.6;
const SMOOTH_PAPER_STRIPS = 12;
const MOBILE_PAPER_STRIPS = 6;
const MOBILE_BINDING_MARGIN_PX = 28;
const MOBILE_HINGE_Y_PX = 14;
const MOBILE_RIBBON_BLEED_PX = 1.15;
const FAST_RIFFLE_STRIPS = 6;
const REST_SHEEN_TX = '-7.5%';
const REST_SHEEN_TY = '-11.0%';

const MemoSlice = memo(function MemoSlice({content}: {content: ReactNode}) {
  return <div className="isolate h-full w-full overflow-hidden">{content}</div>;
});

/**
 * Natural vertical scroll wrapper for stacked mobile spreads with a subtle bottom
 * fade gradient indicating more content below until the user scrolls to the end.
 */
const MobileStackedSpread = memo(function MobileStackedSpread({
  left,
  right,
  pageKey,
  staticLeaf = false,
  staticScrollTop = 0,
  getSavedScrollTop,
  onScrollChange,
}: {
  left: ReactNode;
  right: ReactNode;
  pageKey: number;
  staticLeaf?: boolean;
  staticScrollTop?: number;
  getSavedScrollTop?: (pageKey: number) => number;
  onScrollChange?: (pageKey: number, scrollTop: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  const updateScrollHint = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setHasMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 14);
  }, []);

  useLayoutEffect(() => {
    if (staticLeaf) return;
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = getSavedScrollTop ? getSavedScrollTop(pageKey) : 0;
    }
    const raf = requestAnimationFrame(updateScrollHint);
    return () => cancelAnimationFrame(raf);
  }, [getSavedScrollTop, pageKey, staticLeaf, updateScrollHint]);

  // Prevent browser native overscroll from stealing vertical flip swipes at scroll boundaries
  useEffect(() => {
    if (staticLeaf) return;
    const el = scrollRef.current;
    if (!el) return;
    let touchState: {
      startX: number;
      startY: number;
      isScrollable: boolean;
      atTop: boolean;
      atBottom: boolean;
      decided: 'scroll' | 'flip' | null;
    } | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const isScrollable = el.scrollHeight > el.clientHeight + 2;
      const atTop = el.scrollTop <= 8;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
      touchState = {
        startX: t.clientX,
        startY: t.clientY,
        isScrollable,
        atTop,
        atBottom,
        decided: null,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchState || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - touchState.startX;
      const dy = t.clientY - touchState.startY;
      if (touchState.decided === null && (Math.abs(dy) >= 8 || Math.abs(dx) >= 8)) {
        const swipe = shouldStartMobileVerticalSwipe({
          dx,
          dy,
          isScrollable: touchState.isScrollable,
          atTop: touchState.atTop,
          atBottom: touchState.atBottom,
          minDragPx: 8,
        });
        touchState.decided = swipe ? 'flip' : 'scroll';
      }
      if (touchState.decided === 'flip') {
        e.preventDefault();
      }
    };

    const onTouchEnd = () => {
      touchState = null;
    };

    el.addEventListener('touchstart', onTouchStart, {passive: true});
    el.addEventListener('touchmove', onTouchMove, {passive: false});
    el.addEventListener('touchend', onTouchEnd, {passive: true});
    el.addEventListener('touchcancel', onTouchEnd, {passive: true});
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [pageKey, staticLeaf]);

  if (staticLeaf) {
    return (
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F1ECE2]">
        {/* Perforated 28px top binding margin matching live sheet so scrolled text never enters punched holes */}
        <div
          aria-hidden="true"
          style={{height: `${MOBILE_BINDING_MARGIN_PX}px`}}
          className="paper-grain-cream relative w-full shrink-0 border-b border-[#D2C9B7]/75"
        >
          <div className="mobile-perf-line pointer-events-none absolute inset-x-2 bottom-[2px]" />
        </div>
        <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-[#F1ECE2]">
          <div
            data-testid="mobile-leaf-stack"
            style={{
              transform: `translate3d(0, -${staticScrollTop.toFixed(1)}px, 0)`,
            }}
            className="flex flex-col bg-[#F1ECE2]"
          >
            <div className="w-full shrink-0">{left}</div>
            <div className="w-full shrink-0 border-t border-[#D3CCBC] shadow-[inset_0_10px_14px_-12px_rgba(32,22,12,0.28)]">
              {right}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#F1ECE2]">
      {/* Fixed perforated top binding margin hosting punched holes threaded onto the brass twin-loop coils */}
      <div
        aria-hidden="true"
        style={{height: `${MOBILE_BINDING_MARGIN_PX}px`}}
        className="paper-grain-cream relative z-20 w-full shrink-0 touch-none border-b border-[#CFC5B2]/80 shadow-[0_3px_8px_-5px_rgba(24,14,6,0.34)]"
      >
        <MobilePunchHolesRow variant="paper" side="top" />
        <div className="mobile-perf-line pointer-events-none absolute inset-x-2 bottom-[2px]" />
      </div>
      <div className="relative min-h-0 w-full flex-1">
        <div
          ref={scrollRef}
          data-testid="mobile-page-scroll"
          onScroll={(e) => {
            onScrollChange?.(pageKey, e.currentTarget.scrollTop);
            updateScrollHint();
          }}
          className="flex h-full flex-col overflow-y-auto overscroll-y-contain journal-page-scroll bg-[#F1ECE2]"
        >
          <div className="w-full shrink-0">{left}</div>
          <div className="w-full shrink-0 border-t border-[#D3CCBC] shadow-[inset_0_10px_14px_-12px_rgba(32,22,12,0.28)]">
            {right}
          </div>
        </div>
        <div
          aria-hidden="true"
          data-testid="mobile-scroll-cue"
          style={{opacity: hasMoreBelow ? 1 : 0}}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex h-11 items-end justify-center bg-gradient-to-t from-[#E5DEC9]/95 via-[#F1EDE4]/82 to-transparent pb-1.5 transition-opacity duration-200"
        >
          <span className="h-1 w-8 rounded-full bg-[#3D3124]/22" />
        </div>
      </div>
    </div>
  );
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
 * High-precision adaptive nested GPU ribbon (10 strips for silky single turns,
 * 6 strips for rapid multi-page riffles). Clips strictly to strip bounds and uses
 * GPU-only transform + diffuse/specular overlay opacity so flips run locked at 60fps
 * with smooth cylindrical curvature and zero visible polygon seams.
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
    transform: 'translateZ(0.4px)',
    contain: 'layout paint style',
  };
  const backClip: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: isTip && direction === 'next' ? '0px' : isRoot && direction === 'prev' ? '0px' : `-${bleed}px`,
    right: isRoot && direction === 'next' ? '0px' : isTip && direction === 'prev' ? '0px' : `-${bleed}px`,
    transform: 'rotateY(180deg) translateZ(0.4px)',
    contain: 'layout paint style',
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
        className={`backface-hidden overflow-hidden bg-[#F1ECE2] ${frontRadius}`}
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
        <div
          ref={(el) => {
            refs.frontSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#FFFBF2]"
        />
        {isRoot ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 w-10 ${
              direction === 'next'
                ? 'left-0 bg-gradient-to-r from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent'
                : 'right-0 bg-gradient-to-l from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent'
            }`}
          />
        ) : null}
      </div>

      {/* Back Face */}
      <div
        className={`backface-hidden overflow-hidden bg-[#F1ECE2] ${backRadius}`}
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
        <div
          ref={(el) => {
            refs.backSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#FFFBF2]"
        />
        {isRoot ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 w-10 ${
              direction === 'next'
                ? 'right-0 bg-gradient-to-l from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent'
                : 'left-0 bg-gradient-to-r from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent'
            }`}
          />
        ) : null}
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

const MOBILE_RING_COUNT = 11;

function triggerMobileHaptic(ms: number) {
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported vibration errors
  }
}

/**
 * Rear dark wire-o coils anchored behind the pad top edge (`translateZ(-6px)`),
 * completing each twin-loop arch around the back of the paper stack.
 */
const MobileWireBindingBack = memo(function MobileWireBindingBack() {
  return (
    <div
      aria-hidden="true"
      style={{transform: 'translateZ(-6px)'}}
      className="pointer-events-none absolute inset-x-4 -top-[13px] z-[8] flex items-start justify-between px-1.5"
    >
      {Array.from({length: MOBILE_RING_COUNT}, (_, i) => (
        <div key={i} className="flex items-start gap-[2.5px]">
          <span className="block h-[27px] w-[4.2px] rounded-full border border-[#180C06]/90 bg-gradient-to-b from-[#2B190C] via-[#4A2E17] to-[#170B05] opacity-95 shadow-inner" />
          <span className="block h-[27px] w-[4.2px] rounded-full border border-[#180C06]/90 bg-gradient-to-b from-[#2B190C] via-[#4A2E17] to-[#170B05] opacity-95 shadow-inner" />
        </div>
      ))}
    </div>
  );
});

/**
 * Front brushed-brass twin-loop wire-o coils (`translateZ(18px)`).
 * Renders ONLY the metallic wire arches terminating dead-center at y = 14px inside
 * each cover/sheet's own real punched hole—no floating black hole stickers.
 */
const MobileWireBinding = memo(function MobileWireBinding({
  zClass = 'z-40',
  topOffsetClass = '-top-[11px]',
  insetXClass = 'inset-x-4',
  translateZPx = 11,
}: {
  zClass?: string;
  topOffsetClass?: string;
  insetXClass?: string;
  translateZPx?: number | null;
}) {
  return (
    <div
      aria-hidden="true"
      data-testid="mobile-wire-binding"
      style={translateZPx !== null ? {transform: `translateZ(${translateZPx}px)`} : undefined}
      className={`pointer-events-none absolute ${insetXClass} ${topOffsetClass} ${zClass} flex items-start justify-between px-1.5`}
    >
      {Array.from({length: MOBILE_RING_COUNT}, (_, i) => (
        <div key={i} className="relative flex flex-col items-center">
          {/* Twin cylindrical brass wires curving from behind top edge straight through hole center (y = 14px) */}
          <div className="flex items-start gap-[2.5px]">
            <span
              style={{
                backgroundPosition: 'var(--mobile-ring-glint, 50%) 0%',
              }}
              className="mobile-wire-loop block h-[27px] w-[4.2px] rounded-t-full rounded-b-[2px] border border-[#3B2210]/85 shadow-[0_3px_4px_rgba(0,0,0,0.58),inset_0_1px_0.5px_rgba(255,250,232,0.8)]"
            />
            <span
              style={{
                backgroundPosition: 'var(--mobile-ring-glint, 50%) 0%',
              }}
              className="mobile-wire-loop block h-[27px] w-[4.2px] rounded-t-full rounded-b-[2px] border border-[#3B2210]/85 shadow-[0_3px_4px_rgba(0,0,0,0.58),inset_0_1px_0.5px_rgba(255,250,232,0.8)]"
            />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Die-cut rectangular punch holes owned by each individual cover face or interior sheet,
 * centered exactly on the y = 14px twin-loop wire hinge axis so holes stay threaded on the coils.
 */
const MobilePunchHolesRow = memo(function MobilePunchHolesRow({
  side = 'top',
  variant = 'paper',
  offsetPx = 10,
}: {
  side?: 'top' | 'bottom';
  variant?: 'paper' | 'leather' | 'pastedown';
  offsetPx?: number;
}) {
  const holeClass =
    variant === 'leather'
      ? 'border-[#1E1008]/90 bg-[#0B0603]/94 shadow-[inset_0_2px_3px_rgba(0,0,0,0.95),0_1px_0_rgba(224,174,122,0.32)]'
      : variant === 'pastedown'
        ? 'border-[#7E6C52]/70 bg-[#120A06]/90 shadow-[inset_0_2px_3px_rgba(0,0,0,0.92),0_0.5px_0_rgba(255,250,238,0.65)]'
        : 'border-[#9B8D77]/75 bg-[#19110A]/90 shadow-[inset_0_2px_2.5px_rgba(0,0,0,0.9),0_0.5px_0_rgba(255,252,244,0.72)]';

  return (
    <div
      aria-hidden="true"
      data-testid={`mobile-punch-holes-${variant}`}
      style={side === 'top' ? {top: `${offsetPx}px`} : {bottom: `${offsetPx}px`}}
      className="pointer-events-none absolute inset-x-4 z-20 flex items-center justify-between px-1.5"
    >
      {Array.from({length: MOBILE_RING_COUNT}, (_, i) => (
        <span
          key={i}
          className={`block h-[8px] w-[13px] rounded-[3px] border ${holeClass}`}
        />
      ))}
    </div>
  );
});

interface CurvedVerticalPaperRibbonProps {
  index: number;
  total: number;
  pageWidthPx: number;
  pageHeightPx: number;
  frontContent: ReactNode;
  backContent: ReactNode;
  refs: PaperStripRefs;
}

/**
 * Recursively nested horizontal GPU strips hinged precisely along the punched-hole axis
 * (`center 14px` on Strip 0, `top center` on Strips 1..N-1) so mobile pages pivot around
 * the twin-loop brass coils with natural downward gravity curl.
 */
const CurvedVerticalPaperRibbon = memo(function CurvedVerticalPaperRibbon({
  index,
  total,
  pageWidthPx,
  pageHeightPx,
  frontContent,
  backContent,
  refs,
}: CurvedVerticalPaperRibbonProps) {
  const isRoot = index === 0;
  const isTip = index === total - 1;
  const stripH = pageHeightPx / total;
  const bleed = MOBILE_RIBBON_BLEED_PX;

  const frontSliceIdx = index;
  const backSliceIdx = total - 1 - index;

  const frontRadius = [
    isRoot ? 'rounded-t-[13px]' : '',
    isTip ? 'rounded-b-[13px]' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const backRadius = [
    isTip ? 'rounded-t-[13px]' : '',
    isRoot ? 'rounded-b-[13px]' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const posStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    height: `${stripH}px`,
    top: isRoot ? 0 : `${stripH}px`,
    transformOrigin: isRoot ? `center ${MOBILE_HINGE_Y_PX}px` : 'top center',
    willChange: isRoot ? 'transform' : undefined,
  };

  const frontClip: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    top: isRoot ? '0px' : `-${bleed}px`,
    bottom: isTip ? '0px' : `-${bleed}px`,
    transform: 'translateZ(0.4px)',
    contain: 'layout paint style',
  };
  const backClip: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    top: isTip ? '0px' : `-${bleed}px`,
    bottom: isRoot ? '0px' : `-${bleed}px`,
    transform: 'rotateX(180deg) translateZ(0.4px)',
    contain: 'layout paint style',
  };

  const frontTopBleed = isRoot ? 0 : bleed;
  const backTopBleed = isTip ? 0 : bleed;

  return (
    <div
      ref={(el) => {
        refs.bones[index] = el;
      }}
      style={posStyle}
      className="pointer-events-none preserve-3d"
    >
      <div
        className={`backface-hidden overflow-hidden bg-[#F1ECE2] ${frontRadius}`}
        style={frontClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${pageWidthPx}px`,
            height: `${pageHeightPx}px`,
            transform: `translate3d(0, ${(frontTopBleed - frontSliceIdx * stripH).toFixed(2)}px, 0)`,
          }}
        >
          <MemoSlice content={frontContent} />
        </div>
        <div
          ref={(el) => {
            refs.frontShades[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#2A1E14]"
        />
        <div
          ref={(el) => {
            refs.frontSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#FFF8EB]"
        />
        {isRoot ? (
          <>
            <MobilePunchHolesRow variant="paper" side="top" offsetPx={10} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#1C1208]/[0.18] via-[#1C1208]/[0.05] to-transparent"
            />
          </>
        ) : null}
      </div>

      <div
        className={`backface-hidden overflow-hidden bg-[#F1ECE2] ${backRadius}`}
        style={backClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${pageWidthPx}px`,
            height: `${pageHeightPx}px`,
            transform: `translate3d(0, ${(backTopBleed - backSliceIdx * stripH).toFixed(2)}px, 0)`,
          }}
        >
          <MemoSlice content={backContent} />
        </div>
        <div
          ref={(el) => {
            refs.backShades[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#2A1E14]"
        />
        <div
          ref={(el) => {
            refs.backSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#FFF8EB]"
        />
        {isRoot ? (
          <>
            {/* Offset by ribbon bleed so back-face punch holes mirror front-face holes dead-center at y = 14px */}
            <MobilePunchHolesRow
              variant="paper"
              side="bottom"
              offsetPx={10 + MOBILE_RIBBON_BLEED_PX}
            />
            <div
              aria-hidden="true"
              style={{bottom: `${MOBILE_BINDING_MARGIN_PX + MOBILE_RIBBON_BLEED_PX - 2}px`}}
              className="mobile-perf-line pointer-events-none absolute inset-x-2 opacity-80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#1C1208]/[0.18] via-[#1C1208]/[0.06] to-transparent"
            />
          </>
        ) : null}
      </div>

      {index + 1 < total ? (
        <CurvedVerticalPaperRibbon
          index={index + 1}
          total={total}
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

interface CurvedFlapRibbonProps {
  index: number;
  total: number;
  flapWidthPx: number;
  flapHeightPx: number;
  frontContent: ReactNode;
  backContent: ReactNode;
  refs: FlapStripRefs;
}

/**
 * Recursively nested GPU ribbon for the matte green Work History half-page insert.
 * Mirrors CurvedPaperRibbon's connected bone hierarchy with dual backface-hidden faces,
 * #3dbb6f edge fill (zero cream flashes), interior bleed overlap, and smooth diffuse +
 * specular shading overlays driven purely via DOM refs inside requestAnimationFrame.
 */
const CurvedFlapRibbon = memo(function CurvedFlapRibbon({
  index,
  total,
  flapWidthPx,
  flapHeightPx,
  frontContent,
  backContent,
  refs,
}: CurvedFlapRibbonProps) {
  const isRoot = index === 0;
  const isTip = index === total - 1;
  const stripW = flapWidthPx / total;
  const bleed = 1.15;

  const frontSliceIdx = index;
  const backSliceIdx = total - 1 - index;

  const frontRadius = isTip ? 'rounded-r-[18px]' : '';
  const backRadius = isTip ? 'rounded-l-[18px]' : '';

  const posStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: `${stripW}px`,
    left: isRoot ? 0 : `${stripW}px`,
    transformOrigin: 'left center',
    willChange: 'transform',
  };

  const frontClip: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: isRoot ? '0px' : `-${bleed}px`,
    right: isTip ? '0px' : `-${bleed}px`,
    transform: 'translateZ(0.45px)',
    contain: 'layout paint style',
  };

  const backClip: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: isTip ? '0px' : `-${bleed}px`,
    right: isRoot ? '0px' : `-${bleed}px`,
    transform: 'rotateY(180deg) translateZ(0.45px)',
    contain: 'layout paint style',
  };

  const frontLeftBleed = isRoot ? 0 : bleed;
  const backLeftBleed = isTip ? 0 : bleed;

  return (
    <div
      ref={(el) => {
        refs.bones[index] = el;
      }}
      style={posStyle}
      className="pointer-events-none preserve-3d"
    >
      {/* Front Face (green COMPANIES ledger) */}
      <div
        className={`backface-hidden overflow-hidden bg-[#3dbb6f] ${frontRadius}`}
        style={frontClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${flapWidthPx}px`,
            height: `${flapHeightPx}px`,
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
          className="pointer-events-none absolute inset-0 bg-[#0B2313]"
        />
        <div
          ref={(el) => {
            refs.frontSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#F4FFF7]"
        />
      </div>

      {/* Back Face (green cardstock + hand-drawn doodles) */}
      <div
        className={`backface-hidden overflow-hidden bg-[#3dbb6f] ${backRadius}`}
        style={backClip}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: `${flapWidthPx}px`,
            height: `${flapHeightPx}px`,
            transform: `translate3d(${(backLeftBleed - backSliceIdx * stripW).toFixed(2)}px, 0, 0)`,
          }}
        >
          {backContent}
        </div>
        <div
          ref={(el) => {
            refs.backShades[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#0B2313]"
        />
        <div
          ref={(el) => {
            refs.backSpecs[index] = el;
          }}
          style={{opacity: 0}}
          className="pointer-events-none absolute inset-0 bg-[#F4FFF7]"
        />
      </div>

      {index + 1 < total ? (
        <CurvedFlapRibbon
          index={index + 1}
          total={total}
          flapWidthPx={flapWidthPx}
          flapHeightPx={flapHeightPx}
          frontContent={frontContent}
          backContent={backContent}
          refs={refs}
        />
      ) : null}
    </div>
  );
});

export const Book3DStage = memo(function Book3DStage({
  pageIndex,
  totalPages,
  renderLeft,
  renderRight,
  onCommitPage,
  onRequestCloseToDesk,
  externalFlipRequest,
  jumpRequest = null,
  rightFlap = null,
  projectStartPage = 4,
  contactPage,
  onJumpToPage,
}: Book3DStageProps) {
  const lampHotspotCacheRef = useRef({l: -1, t: -1, d: -1});
  const lampCssCacheRef = useRef({ang: '', rim: '', sx: '', sy: '', sp: ''});
  const [flipSession, setFlipSession] = useState<FlipSession | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [reducedMotion, setReducedMotion] = useState(false);
  const [closedHovered, setClosedHovered] = useState(false);
  const [isTumblingToFront, setIsTumblingToFront] = useState(false);
  const [flapUnfolded, setFlapUnfolded] = useState(false);
  const [isPreClosingFlap, setIsPreClosingFlap] = useState(false);
  const [isDraggingFlap, setIsDraggingFlap] = useState(false);
  const [flapAnimActive, setFlapAnimActive] = useState(false);
  const isTumblingRef = useRef(false);
  isTumblingRef.current = isTumblingToFront;
  const closedHoveredRef = useRef(false);
  closedHoveredRef.current = closedHovered;
  const flapUnfoldedRef = useRef(false);
  flapUnfoldedRef.current = flapUnfolded;
  const rightFlapPageIdxRef = useRef<number | null>(null);
  rightFlapPageIdxRef.current = rightFlap ? rightFlap.pageIndex : null;
  const flapPreClosingRef = useRef(false);
  const flapPendingActionRef = useRef<(() => void) | null>(null);
  const flapRafRef = useRef<number | null>(null);
  const flapFallbackTimerRef = useRef<number | null>(null);
  const flapProgressRef = useRef(0);
  const flapDirRef = useRef<'open' | 'close'>('open');
  const flapElRef = useRef<HTMLDivElement | null>(null);
  const flapCastShadowRef = useRef<HTMLDivElement | null>(null);
  const flapStripRefs = useRef<FlapStripRefs>({
    bones: [],
    frontShades: [],
    backShades: [],
    frontSpecs: [],
    backSpecs: [],
  });
  const flapDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    wasOpen: boolean;
    startProgress: number;
    progress: number;
    flapScreenW: number;
    started: boolean;
    lastX: number;
    lastTime: number;
    velocityPxPerMs: number;
  } | null>(null);
  const suppressFlapClickUntilRef = useRef(0);
  const closedBeforeDragRef = useRef(false);
  const skipFlapAutoOpenRef = useRef(false);

  const isDesktop = viewport.w >= 960;
  const bookWidthPx = Math.round(Math.min(1040, Math.max(820, viewport.w - 112)) / 2) * 2;
  const bookHeightPx = Math.round(Math.min(720, Math.max(440, viewport.h - 108)));
  const halfWidthPx = bookWidthPx / 2;
  const innerPageWidthPx = halfWidthPx - 5;
  const innerPageHeightPx = bookHeightPx - 10;
  const flapWidthPx = Math.round(innerPageWidthPx * 0.46);
  const flapHeightPx = innerPageHeightPx - 8;
  const backCoverIdx = totalPages - 1;
  const mobileWidthPx = Math.round(Math.min(580, Math.max(280, viewport.w - 28)));
  const mobileHeightPx = Math.round(Math.min(840, Math.max(460, viewport.h - 134)));
  const isMobileCoverPage = pageIndex === 0 || pageIndex === backCoverIdx;
  // Keep outer pad geometry identical on every page (0..backCover) so brass rings never jump 4px on cover turns
  const mobileInnerW = mobileWidthPx;
  const mobileInnerH = mobileHeightPx;

  const resolvedContactPage = contactPage ?? Math.max(projectStartPage, backCoverIdx - 1);
  const isClosed = (pageIndex === 0 || pageIndex === backCoverIdx) && !flipSession;
  const sectionTabs = useMemo(
    () => computeSectionTabsState(pageIndex, projectStartPage, resolvedContactPage),
    [pageIndex, projectStartPage, resolvedContactPage],
  );

  // Compute exact resting scale and offset inside the real cutting-mat bay on the 16:9 photograph
  const restPlacement = useMemo(() => {
    if (!isDesktop) return {shiftX: 0, shiftY: 0, scale: 1};
    const cover = computeCoverRect(viewport.w, viewport.h, DESKTOP_PHOTO_ASPECT);
    const shiftX = (MAT_BAY_ANCHOR_U - 0.5) * cover.renderedW;
    const shiftY = (MAT_BAY_ANCHOR_V - 0.5) * cover.renderedH;
    const maxClosedH = cover.renderedH * 0.45;
    const maxClosedW = cover.renderedW * 0.24;
    const scale = Math.max(
      0.38,
      Math.min(0.62, maxClosedH / Math.max(1, bookHeightPx), maxClosedW / Math.max(1, halfWidthPx)),
    );
    return {shiftX, shiftY, scale};
  }, [isDesktop, viewport.w, viewport.h, bookHeightPx, halfWidthPx]);

  const startupFlickerEligibleRef = useRef<boolean | null>(null);
  if (startupFlickerEligibleRef.current === null) {
    const initialDesktop = typeof window !== 'undefined' ? window.innerWidth >= 960 : isDesktop;
    const prefersReducedMotion =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    startupFlickerEligibleRef.current = shouldRunStartupLampFlicker({
      isDesktop: initialDesktop,
      pageIndex,
      prefersReducedMotion,
    });
  }
  const startupFlickerDoneRef = useRef(!startupFlickerEligibleRef.current);
  const flickerTimersRef = useRef<number[]>([]);
  const flickerRafRef = useRef<number | null>(null);

  const [lampOn, setLampOn] = useState(() => !startupFlickerEligibleRef.current);
  const [lampFlickering, setLampFlickering] = useState(false);

  const clearFlickerTimers = useCallback(() => {
    for (const id of flickerTimersRef.current) {
      window.clearTimeout(id);
    }
    flickerTimersRef.current = [];
    if (flickerRafRef.current !== null) {
      window.cancelAnimationFrame(flickerRafRef.current);
      flickerRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (startupFlickerDoneRef.current) return;

    let cancelled = false;
    const schedule = buildStartupLampFlickerSchedule();

    const runStep = (idx: number) => {
      if (cancelled || startupFlickerDoneRef.current) return;
      const step = schedule[idx];
      if (!step) return;
      const delayMs = idx === 0 ? step.atMs : step.atMs - schedule[idx - 1].atMs;

      const timerId = window.setTimeout(() => {
        if (cancelled || startupFlickerDoneRef.current) return;
        setLampOn(step.lampOn);
        if (step.isFinal) {
          startupFlickerDoneRef.current = true;
          flickerTimersRef.current = [];
          setLampFlickering(false);
          return;
        }
        // Wait for at least one painted frame before arming the next flash
        flickerRafRef.current = window.requestAnimationFrame(() => {
          flickerRafRef.current = null;
          runStep(idx + 1);
        });
      }, delayMs);

      flickerTimersRef.current = [timerId];
    };

    const startFlicker = () => {
      if (cancelled || startupFlickerDoneRef.current) return;
      setLampFlickering(true);
      // Let the initial dark frame paint before starting the ignition sequence
      flickerRafRef.current = window.requestAnimationFrame(() => {
        if (cancelled || startupFlickerDoneRef.current) return;
        flickerRafRef.current = window.requestAnimationFrame(() => {
          flickerRafRef.current = null;
          runStep(0);
        });
      });
    };

    const handleLoad = () => {
      startFlicker();
    };

    if (document.readyState === 'complete') {
      startFlicker();
    } else {
      window.addEventListener('load', handleLoad, {once: true});
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', handleLoad);
      clearFlickerTimers();
    };
  }, [clearFlickerTimers]);

  // If the visitor hovers/opens the journal or shrinks to mobile mid-flicker, settle user preference lit
  useEffect(() => {
    if (lampFlickering && (!isDesktop || pageIndex !== 0 || closedHovered)) {
      clearFlickerTimers();
      startupFlickerDoneRef.current = true;
      setLampFlickering(false);
      setLampOn(true);
    }
  }, [lampFlickering, isDesktop, pageIndex, closedHovered, clearFlickerTimers]);

  const desktopCover = useMemo(
    () => computeCoverRect(viewport.w, viewport.h, DESKTOP_PHOTO_ASPECT),
    [viewport.w, viewport.h],
  );
  const lampHotspotBounds = useMemo(() => {
    if (!isDesktop) return null;
    return computeLampHotspotBounds(desktopCover);
  }, [isDesktop, desktopCover]);
  const handleToggleLamp = useCallback(() => {
    clearFlickerTimers();
    startupFlickerDoneRef.current = true;
    setLampFlickering(false);
    setLampOn((prev) => !prev);
  }, [clearFlickerTimers]);

  const restPlacementRef = useRef(restPlacement);
  restPlacementRef.current = restPlacement;

  const backdropLampUpdateRef = useRef<((state: LampLiveState) => void) | null>(null);
  const lampToggleBtnRef = useRef<HTMLButtonElement>(null);
  const lampLiveRef = useRef<LampLiveState>({
    active: false,
    power: !startupFlickerEligibleRef.current ? 1 : 0,
    headScreenX: 270,
    headScreenY: 320,
    headScreenR: 110,
    headNormU: 0.222,
    headNormV: 0.392,
    hitScreenX: 720,
    hitScreenY: 540,
    hitNormU: 0.5,
    hitNormV: 0.6,
    ellipseRxPx: 360,
    ellipseRyPx: 270,
    ellipseAngleRad: 0.38,
    beamIntensity: 0.85,
    aimDirX: 0.86,
    aimDirY: 0.5,
    bookShadowDx: 18,
    bookShadowDy: 24,
    bookShadowScaleX: 1.02,
    bookShadowScaleY: 1.02,
    bookShadowOpacity: 0.96,
    bookRimAngleDeg: 108,
    bookRimStrength: 0.9,
    bookSpotX: 46,
    bookSpotY: 48,
    bookSpotIntensity: 0.85,
  });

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
  const coverEdgeSpecRef = useRef<HTMLDivElement>(null);

  // Adaptive 10/6-strip curved paper leaf refs
  const stripRefs = useRef<PaperStripRefs>({
    bones: [],
    frontShades: [],
    backShades: [],
    frontSpecs: [],
    backSpecs: [],
  });

  const deskShadowRef = useRef<HTMLDivElement>(null);
  const spineFoldRef = useRef<HTMLDivElement>(null);
  const liftingShadowRef = useRef<HTMLDivElement>(null);
  const landingShadowRef = useRef<HTMLDivElement>(null);
  const mobileCoverRef = useRef<HTMLDivElement>(null);
  const mobileCoverShadeRef = useRef<HTMLDivElement>(null);
  const mobileCoverEdgeSpecRef = useRef<HTMLDivElement>(null);
  const mobileVerticalLeafRef = useRef<HTMLDivElement>(null);
  const mobilePadShellRef = useRef<HTMLDivElement>(null);
  const mobilePadWrapRef = useRef<HTMLDivElement>(null);
  const mobileTiltRef = useRef<{beta: number; gamma: number}>({beta: 36, gamma: 0});
  const mobileShadowRef = useRef<HTMLDivElement>(null);
  const mobileTumbleRef = useRef<HTMLDivElement>(null);
  const mobileTumbleShadowRef = useRef<HTMLDivElement>(null);
  const mobileScrollMapRef = useRef<Map<number, number>>(new Map());
  const getSavedMobileScrollTop = useCallback(
    (key: number) => mobileScrollMapRef.current.get(key) ?? 0,
    [],
  );
  const handleMobileScrollChange = useCallback((key: number, top: number) => {
    mobileScrollMapRef.current.set(key, top);
  }, []);
  const captureCurrentMobileScroll = useCallback((currPage: number): number => {
    if (isDesktopRef.current) return 0;
    const scroller = stageRef.current?.querySelector<HTMLElement>(
      '[data-testid="mobile-page-scroll"]',
    );
    const top = scroller ? scroller.scrollTop : (mobileScrollMapRef.current.get(currPage) ?? 0);
    mobileScrollMapRef.current.set(currPage, top);
    return top;
  }, []);

  const animFrameRef = useRef<number | null>(null);
  const dragRafRef = useRef<number | null>(null);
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
    velocityBias?: number;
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
    lastAxisPos: number;
    lastTime: number;
    velocityPxPerMs: number;
    startScrollable: boolean;
    startAtTop: boolean;
    startAtBottom: boolean;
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

      const liftBoost = active && closedHoveredRef.current ? 28 : 0;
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
        const live = lampLiveRef.current;
        const tx = resting ? (live.active ? live.bookShadowDx : 18) : -pose.rotY * 0.72 + 12;
        const ty = resting
          ? (live.active ? live.bookShadowDy : 24)
          : 44 + pose.rotX * 0.45 + pose.liftZ * 0.55;
        closedShadowRef.current.style.transform = `translateZ(${(
          -34 -
          pose.liftZ -
          liftBoost * 0.7
        ).toFixed(1)}px) translateX(${tx.toFixed(1)}px) translateY(${ty.toFixed(
          1,
        )}px) scale(${active ? '1.14' : (live.active ? live.bookShadowScaleX : 1.02).toFixed(3)})`;
        closedShadowRef.current.style.opacity = active
          ? '0.62'
          : (live.active ? live.bookShadowOpacity : 0.96).toFixed(3);
      }

      if (closedAoRef.current) {
        closedAoRef.current.style.transition = transitionVal;
        const resting = !active || !closedHoveredRef.current;
        const live = lampLiveRef.current;
        const aoDx = live.active ? live.bookShadowDx * 0.28 : 4;
        const aoDy = live.active ? live.bookShadowDy * 0.24 : 6;
        closedAoRef.current.style.opacity = resting ? '0.96' : '0.24';
        closedAoRef.current.style.transform = `translateZ(${(
          -30 -
          (resting ? 0 : pose.liftZ * 0.6 + 10)
        ).toFixed(1)}px) translateX(${(resting ? aoDx : 8).toFixed(1)}px) translateY(${(resting ? aoDy : 16).toFixed(1)}px)`;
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
    (session: FlipSession, progress: number, tiltBias: number, velocityBias = 0) => {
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
          // Rigid leather cover swings flat with bold perspective, thick-board Z clearance, and moving edge/face sheen
          const angle = sign * progress * 180;
          const edgeClearance = Math.min(1, progress * 14, (1 - progress) * 14);
          const liftZ =
            COVER_BOARD_THICKNESS_PX / 2 + 1.5 * edgeClearance + 8.5 * arcWave * arcWave;
          if (coverLeafRef.current) {
            coverLeafRef.current.style.transform = `translate3d(0, 0, ${liftZ.toFixed(
              2,
            )}px) rotateY(${angle.toFixed(3)}deg)`;
          }
          const frontDark = Math.max(0, Math.min(0.32, progress * 0.34 * arcWave));
          const backDark = Math.max(0, Math.min(0.32, (1 - progress) * 0.34 * arcWave));
          const spec = arcWave * 0.19;

          if (coverFrontShadeRef.current) coverFrontShadeRef.current.style.opacity = frontDark.toFixed(3);
          if (coverBackShadeRef.current) coverBackShadeRef.current.style.opacity = backDark.toFixed(3);
          if (coverFrontSpecRef.current) {
            coverFrontSpecRef.current.style.opacity = (spec * Math.max(0, 1 - Math.abs(progress - 0.3) * 2.1)).toFixed(3);
          }
          if (coverBackSpecRef.current) {
            coverBackSpecRef.current.style.opacity = (spec * Math.max(0, 1 - Math.abs(progress - 0.7) * 2.1)).toFixed(3);
          }
          if (coverEdgeSpecRef.current) {
            coverEdgeSpecRef.current.style.opacity = (arcWave * 0.58).toFixed(3);
          }
          if (liftingShadowRef.current) {
            liftingShadowRef.current.style.opacity = (arcWave * 0.44).toFixed(3);
            liftingShadowRef.current.style.transform = `translateZ(1px) scaleX(${Math.max(0.14, 1 - progress * 0.85).toFixed(3)})`;
          }
          if (landingShadowRef.current) {
            landingShadowRef.current.style.opacity = (arcWave * 0.34).toFixed(3);
            landingShadowRef.current.style.transform = `translateZ(1px) scaleX(${Math.max(0.14, progress * 0.9 + 0.1).toFixed(3)})`;
          }
        } else {
          // Interior paper page: continuous C2 S-curve with traveling bend wave and velocity-coupled flex
          const curve = computeSmoothPaperCurve(
            progress,
            session.direction,
            tiltBias,
            session.stripCount,
            velocityBias,
          );
          const edgeClearance = Math.min(1, progress * 14, (1 - progress) * 14);
          const baseZ = 1.2 * edgeClearance;
          const sRefs = stripRefs.current;

          for (let i = 0; i < session.stripCount; i++) {
            const bone = sRefs.bones[i];
            if (bone) {
              if (i === 0) {
                bone.style.transform = `translate3d(0, 0, ${(baseZ + curve.archLiftZ).toFixed(
                  2,
                )}px) rotateX(${curve.tiltDeg.toFixed(2)}deg) rotateY(${curve.rootAngle.toFixed(3)}deg)`;
              } else {
                bone.style.transform = `rotateY(${curve.deltaAngles[i].toFixed(3)}deg)`;
              }
            }

            const shade = curve.stripShades[i] ?? 0;
            const spec = curve.stripSpecs[i] ?? 0;
            const netShade = Math.max(0, Math.min(0.34, shade));
            const netSpec = Math.max(0, Math.min(0.26, spec));
            const fs = sRefs.frontShades[i];
            if (fs) fs.style.opacity = netShade.toFixed(3);
            const bs = sRefs.backShades[i];
            if (bs) bs.style.opacity = Math.max(0, Math.min(0.31, netShade * 0.92)).toFixed(3);
            const fsp = sRefs.frontSpecs[i];
            if (fsp) fsp.style.opacity = netSpec.toFixed(3);
            const bsp = sRefs.backSpecs[i];
            if (bsp) bsp.style.opacity = (netSpec * 0.85).toFixed(3);
          }

          if (liftingShadowRef.current) {
            liftingShadowRef.current.style.opacity = curve.liftingShadowOpacity.toFixed(3);
            liftingShadowRef.current.style.transform = `translateZ(1px) scaleX(${curve.liftingShadowScaleX.toFixed(3)})`;
          }
          if (landingShadowRef.current) {
            landingShadowRef.current.style.opacity = curve.landingShadowOpacity.toFixed(3);
            landingShadowRef.current.style.transform = `translateZ(1px) scaleX(${curve.landingShadowScaleX.toFixed(3)})`;
          }
        }
      } else {
        // Mobile vertical top ring-bound flip pad:
        // Front Cover (0 <-> 1) swings rigid leather cover up/down around top rings;
        // All interior & back transitions curl sheet-by-sheet vertically around top rings.
        const isFrontCoverTurn = session.fromPage === 0 || session.toPage === 0;

        const applyMobileSheenVars = (arc: number, bias: number) => {
          const stage = stageRef.current;
          if (!stage) return;
          const sheen = computeMobileTiltSheen(
            mobileTiltRef.current.beta,
            mobileTiltRef.current.gamma,
            arc,
            bias,
          );
          stage.style.setProperty('--book-lamp-spot-x', `${sheen.spotX.toFixed(1)}%`);
          stage.style.setProperty('--book-lamp-spot-y', `${sheen.spotY.toFixed(1)}%`);
          stage.style.setProperty('--book-lamp-angle', `${sheen.rimAngleDeg.toFixed(1)}deg`);
          stage.style.setProperty('--book-lamp-rim', sheen.rimStrength.toFixed(3));
          stage.style.setProperty('--book-lamp-spot', sheen.spotIntensity.toFixed(3));
          stage.style.setProperty('--mobile-ring-glint', `${sheen.ringShiftPct.toFixed(1)}%`);
          stage.style.setProperty('--mobile-ring-lift', arc.toFixed(3));
        };

        if (isFrontCoverTurn && mobileCoverRef.current) {
          const k = computeMobileCoverFlipKinematics({
            direction: session.direction,
            progress,
            tiltBias,
          });
          mobileCoverRef.current.style.transform = `translate3d(0, 0, ${k.liftZ.toFixed(
            2,
          )}px) scale(${k.perspTuck.toFixed(4)}) rotateY(${k.tiltDeg.toFixed(
            2,
          )}deg) rotateX(${k.angleDeg.toFixed(3)}deg)`;
          // Never set opacity on the preserve-3d leaf container itself, or Chromium flattens its 3D edge walls
          const fadeStr = k.edgeFade < 0.999 ? k.edgeFade.toFixed(3) : '';
          const children = mobileCoverRef.current.children;
          for (let i = 0; i < children.length; i++) {
            (children[i] as HTMLElement).style.opacity = fadeStr;
          }
          if (mobileCoverShadeRef.current) {
            mobileCoverShadeRef.current.style.opacity = k.shadeOpacity.toFixed(3);
          }
          if (mobileCoverEdgeSpecRef.current) {
            mobileCoverEdgeSpecRef.current.style.opacity = k.edgeSpecOpacity.toFixed(3);
          }
          if (mobileShadowRef.current) {
            mobileShadowRef.current.style.transformOrigin = 'top center';
            mobileShadowRef.current.style.opacity = k.shadowOpacity.toFixed(3);
            mobileShadowRef.current.style.transform = `translateZ(0.8px) scaleY(${k.shadowScaleY.toFixed(3)})`;
          }
          applyMobileSheenVars(k.arc, tiltBias);
        } else if (!isFrontCoverTurn) {
          const effProgress = session.direction === 'next' ? progress : 1 - progress;
          const curve = computeVerticalPaperCurve(
            effProgress,
            tiltBias,
            session.stripCount,
            session.direction === 'next' ? velocityBias : -velocityBias,
          );
          if (mobileVerticalLeafRef.current) {
            mobileVerticalLeafRef.current.style.visibility =
              curve.edgeFade <= 0.01 ? 'hidden' : 'visible';
          }
          const sRefs = stripRefs.current;
          for (let i = 0; i < session.stripCount; i++) {
            const bone = sRefs.bones[i];
            if (bone) {
              if (i === 0) {
                // Keep Strip 0 strictly locked on the brass wire-o coils (no Z lift, no rotateY twist)
                bone.style.transform = `translate3d(0, 0, 0.5px) scale(${curve.perspTuck.toFixed(
                  4,
                )}) rotateX(${curve.rootAngle.toFixed(3)}deg)`;
              } else if (i <= 3) {
                // Distribute diagonal corner peel twist cleanly below the punched top margin
                bone.style.transform = `rotateY(${(curve.tiltDeg / 3).toFixed(
                  2,
                )}deg) rotateX(${curve.deltaAngles[i].toFixed(3)}deg)`;
              } else {
                bone.style.transform = `rotateX(${curve.deltaAngles[i].toFixed(3)}deg)`;
              }
            }
            const shade = curve.stripShades[i] ?? 0;
            const spec = curve.stripSpecs[i] ?? 0;
            const netShade = Math.max(0, Math.min(0.34, shade));
            const netSpec = Math.max(0, Math.min(0.26, spec));
            const fs = sRefs.frontShades[i];
            if (fs) fs.style.opacity = netShade.toFixed(3);
            const bs = sRefs.backShades[i];
            if (bs) bs.style.opacity = Math.max(0, Math.min(0.32, netShade)).toFixed(3);
            const fsp = sRefs.frontSpecs[i];
            if (fsp) fsp.style.opacity = netSpec.toFixed(3);
            const bsp = sRefs.backSpecs[i];
            if (bsp) bsp.style.opacity = (netSpec * 0.85).toFixed(3);
          }
          // Never set opacity on preserve-3d Strip 0 bone itself, or Chromium/Safari flatten all 10 3D strips into 2D!
          const rootBone = sRefs.bones[0];
          if (rootBone && rootBone.style.opacity !== '') rootBone.style.opacity = '';
          if (mobileShadowRef.current) {
            mobileShadowRef.current.style.transformOrigin = 'top center';
            mobileShadowRef.current.style.opacity = curve.shadowOpacity.toFixed(3);
            mobileShadowRef.current.style.transform = `translateZ(0.8px) scaleY(${curve.shadowScaleY.toFixed(3)})`;
          }
          applyMobileSheenVars(Math.sin(effProgress * Math.PI), tiltBias);
        }
      }
    },
    [],
  );

  useLayoutEffect(() => {
    if (flipSession && flipLiveRef.current) {
      applyFlipToDom(
        flipSession,
        flipLiveRef.current.progress,
        flipLiveRef.current.tiltBias,
        flipLiveRef.current.velocityBias ?? 0,
      );
    }
  }, [applyFlipToDom, flipSession]);

  // Passive device-tilt sheen on mobile (no permission prompts; respects reduced motion)
  useEffect(() => {
    if (isDesktop || reducedMotion || typeof window === 'undefined') return;
    if (typeof window.DeviceOrientationEvent === 'undefined') return;
    let rafId: number | null = null;
    const onOrientation = (ev: DeviceOrientationEvent) => {
      if (ev.beta == null && ev.gamma == null) return;
      mobileTiltRef.current = {
        beta: ev.beta ?? 36,
        gamma: ev.gamma ?? 0,
      };
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const stage = stageRef.current;
        if (!stage) return;
        const sheen = computeMobileTiltSheen(
          mobileTiltRef.current.beta,
          mobileTiltRef.current.gamma,
          flipLiveRef.current ? 0.4 : 0,
          flipLiveRef.current?.tiltBias ?? 0,
        );
        stage.style.setProperty('--book-lamp-spot-x', `${sheen.spotX.toFixed(1)}%`);
        stage.style.setProperty('--book-lamp-spot-y', `${sheen.spotY.toFixed(1)}%`);
        stage.style.setProperty('--book-lamp-angle', `${sheen.rimAngleDeg.toFixed(1)}deg`);
        stage.style.setProperty('--book-lamp-rim', sheen.rimStrength.toFixed(3));
        stage.style.setProperty('--book-lamp-spot', sheen.spotIntensity.toFixed(3));
        stage.style.setProperty('--mobile-ring-glint', `${sheen.ringShiftPct.toFixed(1)}%`);
      });
    };
    window.addEventListener('deviceorientation', onOrientation, {passive: true});
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isDesktop, reducedMotion]);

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

  // Auto-open half-page insert when settling on its target spread, and auto-close on any turn away
  const isFlapTarget = Boolean(
    isDesktop && rightFlap && pageIndex === rightFlap.pageIndex && !flipSession,
  );
  const isFlapClosing = Boolean(
    isDesktop && rightFlap && flipSession && flipSession.fromPage === rightFlap.pageIndex,
  );
  const isFlapClosingNext = Boolean(isFlapClosing && flipSession?.direction === 'next');
  const isFlapClosingPrev = Boolean(isFlapClosing && flipSession?.direction === 'prev');
  const showRightFlapDom = isFlapTarget || isFlapClosing;

  const applyFlapCurveToDom = useCallback(
    (progress: number, motionDir: 'open' | 'close') => {
      const curve = computeFlapCurve(progress, FLAP_CURVE_STRIPS, motionDir);
      const sRefs = flapStripRefs.current;
      for (let i = 0; i < FLAP_CURVE_STRIPS; i++) {
        const bone = sRefs.bones[i];
        if (bone) {
          if (i === 0) {
            bone.style.transform = `translate3d(0, 0, ${(2 + curve.archLiftZ).toFixed(
              2,
            )}px) rotateY(${curve.rootAngle.toFixed(3)}deg)`;
          } else {
            bone.style.transform = `rotateY(${curve.deltaAngles[i].toFixed(3)}deg)`;
          }
        }
        const shade = (curve.stripShades[i] ?? 0).toFixed(3);
        const spec = (curve.stripSpecs[i] ?? 0).toFixed(3);
        const fs = sRefs.frontShades[i];
        if (fs) fs.style.opacity = shade;
        const bs = sRefs.backShades[i];
        if (bs) bs.style.opacity = shade;
        const fsp = sRefs.frontSpecs[i];
        if (fsp) fsp.style.opacity = spec;
        const bsp = sRefs.backSpecs[i];
        if (bsp) bsp.style.opacity = spec;
      }

      if (flapCastShadowRef.current) {
        flapCastShadowRef.current.style.opacity = curve.castShadowOpacity.toFixed(3);
        flapCastShadowRef.current.style.transform = `translateZ(1.5px) scaleX(${curve.castShadowScaleX.toFixed(3)})`;
      }
      if (flapElRef.current) {
        flapElRef.current.setAttribute('data-flap-progress', progress.toFixed(2));
      }
    },
    [],
  );

  const cancelFlapAnim = useCallback(() => {
    if (flapRafRef.current !== null) {
      cancelAnimationFrame(flapRafRef.current);
      flapRafRef.current = null;
    }
    if (flapFallbackTimerRef.current !== null) {
      window.clearTimeout(flapFallbackTimerRef.current);
      flapFallbackTimerRef.current = null;
    }
  }, []);

  const animateFlapTo = useCallback(
    (targetOpen: 0 | 1, durationMs: number, onDone?: () => void) => {
      cancelFlapAnim();
      const from = flapProgressRef.current;
      const dir: 'open' | 'close' = targetOpen >= from ? 'open' : 'close';
      flapDirRef.current = dir;

      if (reducedMotion || Math.abs(targetOpen - from) < 0.002) {
        flapProgressRef.current = targetOpen;
        applyFlapCurveToDom(targetOpen, dir);
        setFlapAnimActive(false);
        onDone?.();
        return;
      }

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        cancelFlapAnim();
        flapProgressRef.current = targetOpen;
        applyFlapCurveToDom(targetOpen, dir);
        setFlapAnimActive(false);
        onDone?.();
      };

      applyFlapCurveToDom(from, dir);
      setFlapAnimActive(true);
      const startTime = performance.now();

      const step = (now: number) => {
        if (finished) return;
        const rawT = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        // Opening uses a brisk lift + graceful cushioned landing; closing uses smooth ease-in-out
        const eased =
          dir === 'open'
            ? 1 - Math.pow(1 - rawT, 3)
            : rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

        const nextP = from + (targetOpen - from) * eased;
        flapProgressRef.current = nextP;
        applyFlapCurveToDom(nextP, dir);

        if (rawT < 1) {
          flapRafRef.current = requestAnimationFrame(step);
        } else {
          finish();
        }
      };

      flapRafRef.current = requestAnimationFrame(step);
      // Safety guard so throttled/backgrounded tabs never stall page navigation or flap settle
      flapFallbackTimerRef.current = window.setTimeout(finish, durationMs + 180);
    },
    [applyFlapCurveToDom, cancelFlapAnim, reducedMotion],
  );

  // Sync curved ribbon bones immediately before paint when switching into curved animation/drag
  const showFlapRibbon = isFlapTarget && (flapAnimActive || isDraggingFlap);
  useLayoutEffect(() => {
    if (showFlapRibbon && showRightFlapDom) {
      applyFlapCurveToDom(flapProgressRef.current, flapDirRef.current);
    }
  }, [applyFlapCurveToDom, showFlapRibbon, showRightFlapDom]);

  useEffect(() => {
    if (!isFlapTarget) {
      cancelFlapAnim();
      flapDragRef.current = null;
      flapProgressRef.current = 0;
      flapPreClosingRef.current = false;
      setIsDraggingFlap(false);
      setFlapAnimActive(false);
      setFlapUnfolded(false);
      return;
    }
    if (isPreClosingFlap) {
      return;
    }
    if (skipFlapAutoOpenRef.current) {
      skipFlapAutoOpenRef.current = false;
      return;
    }
    if (reducedMotion) {
      flapProgressRef.current = 1;
      setFlapAnimActive(false);
      setFlapUnfolded(true);
      return;
    }
    const timer = window.setTimeout(() => {
      if (flapDragRef.current || flapPreClosingRef.current) return;
      setFlapUnfolded(true);
      animateFlapTo(1, 600);
    }, 110);
    return () => window.clearTimeout(timer);
  }, [animateFlapTo, cancelFlapAnim, isFlapTarget, isPreClosingFlap, reducedMotion]);

  useEffect(() => () => cancelFlapAnim(), [cancelFlapAnim]);

  const scheduleAfterFlapFold = useCallback(
    (action: () => void) => {
      const targetIdx = rightFlapPageIdxRef.current;
      const shouldWaitForFold =
        !reducedMotion &&
        isDesktopRef.current &&
        targetIdx !== null &&
        pageIndexRef.current === targetIdx &&
        (flapUnfoldedRef.current || flapProgressRef.current > 0.02) &&
        !flipLiveRef.current;

      if (!shouldWaitForFold) {
        action();
        return;
      }

      flapPendingActionRef.current = action;
      if (flapPreClosingRef.current) return;
      flapPreClosingRef.current = true;
      flapDragRef.current = null;
      setIsDraggingFlap(false);

      setIsPreClosingFlap(true);
      setFlapUnfolded(false);
      animateFlapTo(0, 400, () => {
        flapPreClosingRef.current = false;
        const pending = flapPendingActionRef.current;
        flapPendingActionRef.current = null;
        if (pending) pending();
        setIsPreClosingFlap(false);
      });
    },
    [animateFlapTo, reducedMotion],
  );

  const handleFlapPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFlapTarget || isPreClosingFlap) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (flipLiveRef.current) return;
    e.stopPropagation();

    const startProgress = flapProgressRef.current;
    const wasOpen = startProgress > 0.5 || flapUnfoldedRef.current;
    const flapRect = flapElRef.current?.getBoundingClientRect();
    const flapScreenW = Math.max(120, flapRect && flapRect.width > 40 ? flapRect.width : flapWidthPx);
    flapDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      wasOpen,
      startProgress,
      progress: startProgress,
      flapScreenW,
      started: false,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityPxPerMs: 0,
    };
  };

  const handleFlapPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = flapDragRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    e.stopPropagation();

    const dx = e.clientX - meta.startX;
    const dy = e.clientY - meta.startY;
    if (!meta.started) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.25) {
        flapDragRef.current = null;
        return;
      }

      // When the half-page insert is already folded closed, grabbing & dragging left turns the full page next
      if (!meta.wasOpen && dx < 0) {
        cancelFlapAnim();
        flapDragRef.current = null;
        setFlapAnimActive(false);
        const currPage = pageIndexRef.current;
        if (currPage >= backCoverIdx || flipLiveRef.current) return;
        const rect = stageRef.current?.getBoundingClientRect();
        if (!rect) return;

        suppressFlapClickUntilRef.current = performance.now() + 260;
        closedBeforeDragRef.current = true;
        stopAnim();

        const toPage = currPage + 1;
        const relY = e.clientY - rect.top;
        const tiltBias = Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1));
        const halfWidth = isDesktop ? rect.width * 0.46 : Math.max(180, rect.width * 0.78);
        const progress = Math.max(0.01, Math.min(0.99, -dx / halfWidth));
        const isRigidCover =
          currPage === 0 || toPage === 0 || currPage === backCoverIdx || toPage === backCoverIdx;
        const session: FlipSession = {
          direction: 'next',
          fromPage: currPage,
          toPage,
          isRigidCover,
          stripCount: isDesktop ? SMOOTH_PAPER_STRIPS : MOBILE_PAPER_STRIPS,
        };

        dragMetaRef.current = {
          pointerId: e.pointerId,
          startX: meta.startX,
          startY: meta.startY,
          side: 'right',
          tiltBias,
          started: true,
          lastAxisPos: e.clientX,
          lastTime: performance.now(),
          velocityPxPerMs: 0,
          startScrollable: false,
          startAtTop: true,
          startAtBottom: true,
        };
        flipLiveRef.current = {session, progress, tiltBias, isDragging: true};
        setFlipSession(session);
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture failures on synthetic pointers
        }
        return;
      }

      cancelFlapAnim();
      meta.started = true;
      flapDirRef.current = dx >= 0 ? 'open' : 'close';
      setIsDraggingFlap(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic pointers
      }
    }

    const now = performance.now();
    const dt = Math.max(8, now - meta.lastTime);
    const instantVel = (e.clientX - meta.lastX) / dt;
    meta.velocityPxPerMs = meta.velocityPxPerMs * 0.45 + instantVel * 0.55;
    meta.lastX = e.clientX;
    meta.lastTime = now;

    const swingPx = Math.max(140, meta.flapScreenW * 1.8);
    const nextProgress = Math.max(0, Math.min(1, meta.startProgress + dx / swingPx));
    if (Math.abs(instantVel) > 0.04) {
      flapDirRef.current = instantVel > 0 ? 'open' : 'close';
    }
    meta.progress = nextProgress;
    flapProgressRef.current = nextProgress;
    applyFlapCurveToDom(nextProgress, flapDirRef.current);
  };

  const finishFlapDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = flapDragRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    flapDragRef.current = null;
    e.stopPropagation();

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (!meta.started) {
      if (!meta.wasOpen && e.type !== 'pointercancel') {
        setFlapUnfolded(true);
        animateFlapTo(1, 560);
      }
      return;
    }

    suppressFlapClickUntilRef.current = performance.now() + 260;

    const flickRight = meta.velocityPxPerMs > 0.35;
    const flickLeft = meta.velocityPxPerMs < -0.35;
    const nextOpen = meta.wasOpen
      ? !(meta.progress < 0.72 || flickLeft)
      : meta.progress > 0.28 || flickRight;

    const targetOpen: 0 | 1 = nextOpen ? 1 : 0;
    const remaining = Math.abs(targetOpen - meta.progress);
    const durationMs = Math.round(Math.max(160, (nextOpen ? 500 : 380) * Math.max(0.35, remaining)));

    setIsDraggingFlap(false);
    setFlapUnfolded(nextOpen);
    animateFlapTo(targetOpen, durationMs);
  };

  const handleFlapClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (performance.now() < suppressFlapClickUntilRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Flicker-free hover detection for resting closed journal -> float/zoom close -> rest back on mat
  useEffect(() => {
    if (!isClosed || !isDesktop) return;

    const handleWindowMove = (e: PointerEvent) => {
      if (
        isTumblingRef.current ||
        dragMetaRef.current !== null ||
        flipLiveRef.current !== null ||
        performance.now() < hoverArmedAtRef.current
      ) {
        return;
      }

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
    let resizeRaf = 0;
    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        closedRectRef.current = null;
        const w = Math.round(window.innerWidth);
        const h = Math.round(window.innerHeight);
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : {w, h}));
      });
    };
    window.addEventListener('resize', onResize, {passive: true});

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener('change', onMqChange);
      return () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        window.removeEventListener('resize', onResize);
        mq.removeEventListener('change', onMqChange);
      };
    }

    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const stopAnim = useCallback(() => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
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

  // Release detached DOM strip references cleanly after flip/flap animations finish
  useEffect(() => {
    if (flipSession) return;
    const s = stripRefs.current;
    s.bones.length = 0;
    s.frontShades.length = 0;
    s.backShades.length = 0;
    s.frontSpecs.length = 0;
    s.backSpecs.length = 0;
  }, [flipSession]);

  useEffect(() => {
    if (flapAnimActive || isDraggingFlap || isPreClosingFlap) return;
    const fs = flapStripRefs.current;
    fs.bones.length = 0;
    fs.frontShades.length = 0;
    fs.backShades.length = 0;
    fs.frontSpecs.length = 0;
    fs.backSpecs.length = 0;
  }, [flapAnimActive, isDraggingFlap, isPreClosingFlap]);

  // Cancel stale in-flight flips when pageIndex changes externally (e.g. URL hash navigation)
  useEffect(() => {
    const live = flipLiveRef.current;
    if (
      live &&
      !live.isDragging &&
      pageIndex !== live.session.fromPage &&
      pageIndex !== live.session.toPage
    ) {
      stopAnim();
      jumpTargetRef.current = null;
      flipLiveRef.current = null;
      setFlipSession(null);
    }
  }, [pageIndex, stopAnim]);

  const animateTo = useCallback(
    (
      session: FlipSession,
      startProgress: number,
      targetProgress: 0 | 1,
      initialTiltBias: number,
      durationOverrideMs?: number,
      initialVelocityPerSec = 0,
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
      let lastFrameTime = startTime;

      // Single-page turns and drag releases run through a critically-damped physical spring
      // so swipe momentum carries seamlessly into the arch and settles with zero snap.
      const usePhysicalSpring = !isMultiRiffle && durationOverrideMs === undefined;
      const springState = {
        progress: startProgress,
        velocity:
          initialVelocityPerSec !== 0
            ? initialVelocityPerSec
            : targetProgress > startProgress
              ? 0.28
              : -0.28,
      };
      const initVelBias = computePageTurnVelocityBoost(springState.velocity);

      const needsMount =
        !flipLiveRef.current ||
        flipLiveRef.current.session.fromPage !== session.fromPage ||
        flipLiveRef.current.session.toPage !== session.toPage ||
        flipLiveRef.current.session.direction !== session.direction;

      flipLiveRef.current = {
        session,
        progress: startProgress,
        tiltBias: initialTiltBias,
        velocityBias: initVelBias,
        isDragging: false,
      };

      if (needsMount) {
        setFlipSession(session);
      } else {
        applyFlipToDom(session, startProgress, initialTiltBias, initVelBias);
      }

      const finishTurn = () => {
        animFrameRef.current = null;
        applyFlipToDom(session, targetProgress, 0, 0);
        if (targetProgress === 1) {
          closedBeforeDragRef.current = false;
          mobileScrollMapRef.current.delete(session.fromPage);
          pageIndexRef.current = session.toPage;
          if (!isDesktopRef.current) {
            triggerMobileHaptic(10);
          }
          onCommitPage(session.toPage);

          // Continue fast animated cascade if user jumped multiple pages
          const pendingTarget = jumpTargetRef.current;
          if (pendingTarget !== null && pendingTarget !== session.toPage) {
            const nextTo = computeNextFlipStepPage(session.toPage, pendingTarget);
            const nextDir: 'next' | 'prev' = nextTo > session.toPage ? 'next' : 'prev';
            const nextRigid = isDesktopRef.current
              ? session.toPage === 0 ||
                nextTo === 0 ||
                session.toPage === backCoverIdxRef.current ||
                nextTo === backCoverIdxRef.current
              : session.toPage === 0 || nextTo === 0;
            const remainingAfter = Math.abs(pendingTarget - session.toPage);
            const nextSession: FlipSession = {
              direction: nextDir,
              fromPage: session.toPage,
              toPage: nextTo,
              isRigidCover: nextRigid,
              stripCount:
                remainingAfter > 2
                  ? FAST_RIFFLE_STRIPS
                  : isDesktopRef.current
                    ? SMOOTH_PAPER_STRIPS
                    : MOBILE_PAPER_STRIPS,
            };
            const nextDur = computeFlipStepDurationMs(remainingAfter, nextRigid);
            animateTo(nextSession, 0, 1, 0.12, nextDur);
            return;
          }
        } else {
          skipFlapAutoOpenRef.current = closedBeforeDragRef.current;
          closedBeforeDragRef.current = false;
        }
        jumpTargetRef.current = null;
        flipLiveRef.current = null;
        setFlipSession(null);
      };

      const step = (now: number) => {
        const dtSec = (now - lastFrameTime) / 1000;
        lastFrameTime = now;

        if (usePhysicalSpring) {
          const next = stepPageTurnSpring(springState, targetProgress, dtSec, {
            isRigidCover: session.isRigidCover,
          });
          springState.progress = next.progress;
          springState.velocity = next.velocity;
          const remainingRatio =
            distance > 0.001
              ? Math.max(0, Math.min(1, Math.abs(targetProgress - next.progress) / distance))
              : 0;
          const tilt = initialTiltBias * remainingRatio;
          const velBias = computePageTurnVelocityBoost(next.velocity);

          if (flipLiveRef.current) {
            flipLiveRef.current.progress = next.progress;
            flipLiveRef.current.tiltBias = tilt;
            flipLiveRef.current.velocityBias = velBias;
          }
          applyFlipToDom(session, next.progress, tilt, velBias);

          const timedOut = now - startTime > 1250;
          if (!next.settled && !timedOut) {
            animFrameRef.current = requestAnimationFrame(step);
          } else {
            finishTurn();
          }
          return;
        }

        const t = Math.min(1, Math.max(0, (now - startTime) / durationMs));
        // Fluid sine-blended easing for rapid riffles
        const sine = 0.5 - 0.5 * Math.cos(t * Math.PI);
        const cubic = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const eased = isMultiRiffle ? 0.2 * t + 0.8 * sine : 0.68 * cubic + 0.32 * sine;
        const pos = startProgress + (targetProgress - startProgress) * eased;
        const tilt = initialTiltBias * (1 - eased);
        const riffleVelBias = isMultiRiffle ? 0.42 * Math.sin(t * Math.PI) : 0;

        if (flipLiveRef.current) {
          flipLiveRef.current.progress = pos;
          flipLiveRef.current.tiltBias = tilt;
          flipLiveRef.current.velocityBias = riffleVelBias;
        }
        applyFlipToDom(session, pos, tilt, riffleVelBias);

        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          finishTurn();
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
    const isRigidCover = isDesktopRef.current
      ? curr === 0 || toPage === 0 || curr === backCoverIdx || toPage === backCoverIdx
      : curr === 0 || toPage === 0;
    const fromScrollTop = captureCurrentMobileScroll(curr);
    scheduleAfterFlapFold(() => {
      animateTo(
        {
          direction,
          fromPage: curr,
          toPage,
          isRigidCover,
          stripCount: isDesktopRef.current ? SMOOTH_PAPER_STRIPS : MOBILE_PAPER_STRIPS,
          fromScrollTop,
        },
        0,
        1,
        0.2,
      );
    });
  }, [animateTo, backCoverIdx, captureCurrentMobileScroll, externalFlipRequest, resetHoverImmediate, scheduleAfterFlapFold, totalPages]);

  // Animate flipping the entire closed 3D journal 180° around Y to show Front Cover
  const startWholeBookFlipToFront = useCallback(() => {
    stopAnim();
    resetHoverImmediate();
    if (reducedMotion) {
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
      if (isDesktopRef.current) {
        const pose = computeWholeBookTurnPose(t, CLOSED_REST_Z, 56, 0);
        if (closedBookRef.current) {
          closedBookRef.current.style.transition = 'none';
          closedBookRef.current.style.transform = `translateZ(${pose.liftZ.toFixed(1)}px) rotateX(${pose.rotX.toFixed(
            2,
          )}deg) rotateY(${pose.rotY.toFixed(2)}deg)`;
        }
        if (closedShadowRef.current) {
          closedShadowRef.current.style.transition = 'none';
          closedShadowRef.current.style.transform = `translateZ(${(-34 - pose.arc * 42).toFixed(
            1,
          )}px) translateX(${(18 + pose.arc * 10).toFixed(1)}px) translateY(${(24 + pose.arc * 22).toFixed(
            1,
          )}px) scaleX(${pose.shadowCosScale.toFixed(3)})`;
          closedShadowRef.current.style.opacity = (0.94 - pose.arc * 0.42).toFixed(3);
        }
        if (closedAoRef.current) {
          closedAoRef.current.style.transition = 'none';
          closedAoRef.current.style.opacity = Math.max(0, 1 - pose.arc * 1.6).toFixed(3);
        }
      } else {
        const pose = computeWholeBookTurnPose(t, 40, 260, 0.18);
        if (mobileTumbleRef.current) {
          mobileTumbleRef.current.style.transform = `translate3d(0, 0, ${pose.liftZ.toFixed(
            1,
          )}px) scale(${pose.scale.toFixed(4)}) rotateY(${pose.rotX.toFixed(2)}deg) rotateX(${pose.rotY.toFixed(2)}deg)`;
        }
        if (mobileTumbleShadowRef.current) {
          mobileTumbleShadowRef.current.style.transform = `translateZ(-340px) translateY(${(
            20 +
            pose.arc * 24
          ).toFixed(1)}px) scaleY(${pose.shadowCosScale.toFixed(3)})`;
          mobileTumbleShadowRef.current.style.opacity = (0.64 - pose.arc * 0.28).toFixed(3);
        }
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

    const resolvedMode = resolveJumpMode(curr, target, backCoverIdx, jumpRequest.mode);

    // Flip the entire closed 3D journal to face Front Cover instead of flipping all pages backwards
    if (resolvedMode === 'flipBook' && curr === backCoverIdx && target === 0) {
      jumpTargetRef.current = null;
      startWholeBookFlipToFront();
      return;
    }

    const fromScrollTop = captureCurrentMobileScroll(curr);

    // Direct single-cover close from any open spread straight to Front Cover without riffle flopping
    if (resolvedMode === 'directCover' && target === 0 && curr > 0 && curr < backCoverIdx) {
      jumpTargetRef.current = null;
      resetHoverImmediate();
      scheduleAfterFlapFold(() => {
        animateTo(
          {
            direction: 'prev',
            fromPage: curr,
            toPage: 0,
            isRigidCover: true,
            stripCount: isDesktopRef.current ? SMOOTH_PAPER_STRIPS : MOBILE_PAPER_STRIPS,
            fromScrollTop,
          },
          0,
          1,
          0.12,
          520,
        );
      });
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
    const isRigidCover = isDesktopRef.current
      ? curr === 0 || nextTo === 0 || curr === backCoverIdx || nextTo === backCoverIdx
      : curr === 0 || nextTo === 0;
    const dist = Math.abs(target - curr);
    const dur = computeFlipStepDurationMs(dist, isRigidCover);
    scheduleAfterFlapFold(() => {
      animateTo(
        {
          direction,
          fromPage: curr,
          toPage: nextTo,
          isRigidCover,
          stripCount: !isDesktopRef.current
            ? MOBILE_PAPER_STRIPS
            : dist > 2
              ? FAST_RIFFLE_STRIPS
              : SMOOTH_PAPER_STRIPS,
          fromScrollTop,
        },
        0,
        1,
        0.14,
        dur,
      );
    });
  }, [
    animateTo,
    backCoverIdx,
    captureCurrentMobileScroll,
    jumpRequest,
    resetHoverImmediate,
    scheduleAfterFlapFold,
    startWholeBookFlipToFront,
  ]);

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest('button, a, input, textarea, select, [role="dialog"], [role="slider"], [data-flap="true"]'),
    );
  };

  const handlePointerEnter = () => {
    if (isClosed && isDesktop && closedBookRef.current) {
      closedRectRef.current = closedBookRef.current.getBoundingClientRect();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (isDesktop && flapPreClosingRef.current) return;
    if (flipLiveRef.current && !flipLiveRef.current.isDragging) return;
    if (isInteractiveTarget(e.target)) return;

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const tiltBias = isDesktop
      ? Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1))
      : Math.max(-1, Math.min(1, (relX / rect.width) * 2 - 1));
    const side: 'left' | 'right' =
      !isDesktop
        ? 'right' // determined dynamically once vertical swipe direction is known
        : pageIndex === 0
          ? 'right'
          : pageIndex === backCoverIdx
            ? 'left'
            : relX >= rect.width / 2
              ? 'right'
              : 'left';

    if (isDesktop && side === 'right' && pageIndex >= backCoverIdx) return;
    if (isDesktop && side === 'left' && pageIndex <= 0) return;

    closedBeforeDragRef.current = Boolean(
      isDesktop &&
        side === 'right' &&
        rightFlapPageIdxRef.current === pageIndex &&
        !flapUnfoldedRef.current,
    );

    let startScrollable = false;
    let startAtTop = true;
    let startAtBottom = true;
    if (!isDesktop) {
      captureCurrentMobileScroll(pageIndex);
      const scroller = stageRef.current?.querySelector<HTMLElement>(
        '[data-testid="mobile-page-scroll"]',
      );
      if (scroller) {
        startScrollable = scroller.scrollHeight > scroller.clientHeight + 2;
        startAtTop = scroller.scrollTop <= 8;
        startAtBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 8;
      }
    }
    stopAnim();
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      side,
      tiltBias,
      started: false,
      lastAxisPos: isDesktop ? e.clientX : e.clientY,
      lastTime: performance.now(),
      velocityPxPerMs: 0,
      startScrollable,
      startAtTop,
      startAtBottom,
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
      if (isDesktop) {
        if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.1) {
          dragMetaRef.current = null;
          return;
        }
        if (isClosed) {
          // Only start opening drag in the valid direction (left on front cover, right on back cover)
          if (pageIndex === 0 && dx >= 0) return;
          if (pageIndex === backCoverIdx && dx <= 0) return;
          resetHoverImmediate();
        }
      } else {
        // Apply rubbery elastic pull feedback before the swipe threshold grabs the page leaf
        const pullOffset = computeMobileBoundaryPullOffset(
          dy,
          meta.startScrollable,
          meta.startAtTop,
          meta.startAtBottom,
          14,
        );
        const verticalSwipe = shouldStartMobileVerticalSwipe({
          dx,
          dy,
          isScrollable: meta.startScrollable,
          atTop: meta.startAtTop,
          atBottom: meta.startAtBottom,
          minDragPx: 10,
        });
        if (!verticalSwipe) {
          if (mobilePadWrapRef.current && !reducedMotion && Math.abs(pullOffset) > 0.4) {
            mobilePadWrapRef.current.style.transition = 'none';
            mobilePadWrapRef.current.style.transform = `translate3d(0, ${(pullOffset * 0.55).toFixed(1)}px, 0)`;
          }
          if (Math.abs(dy) >= 36 || Math.abs(dx) >= 26) {
            if (mobilePadWrapRef.current) {
              mobilePadWrapRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
              mobilePadWrapRef.current.style.transform = '';
            }
            dragMetaRef.current = null;
          }
          return;
        }
        if (mobilePadWrapRef.current) {
          mobilePadWrapRef.current.style.transition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';
          mobilePadWrapRef.current.style.transform = '';
        }
        if (verticalSwipe === 'next' && pageIndex >= backCoverIdx) {
          dragMetaRef.current = null;
          return;
        }
        if (verticalSwipe === 'prev' && pageIndex <= 0) {
          dragMetaRef.current = null;
          return;
        }
        meta.side = verticalSwipe === 'next' ? 'right' : 'left';
        if (!reducedMotion) triggerMobileHaptic(7);
      }

      // If the Work History half-page flap is still unfolded, fold it smoothly with its 6-strip curve FIRST
      // instead of abruptly snapping it closed under a dragging page leaf.
      if (
        isDesktop &&
        rightFlapPageIdxRef.current === pageIndex &&
        (flapUnfoldedRef.current || flapProgressRef.current > 0.02)
      ) {
        dragMetaRef.current = null;
        suppressClickUntilRef.current = performance.now() + 500;
        const shouldTurnAfterFold =
          (meta.side === 'right' && dx < -9) || (meta.side === 'left' && dx > 9);
        const turnDir: 'next' | 'prev' = meta.side === 'right' ? 'next' : 'prev';
        const turnTarget = turnDir === 'next' ? pageIndex + 1 : pageIndex - 1;
        if (shouldTurnAfterFold && turnTarget >= 0 && turnTarget < totalPages) {
          const isRigidCover =
            pageIndex === 0 ||
            turnTarget === 0 ||
            pageIndex === backCoverIdx ||
            turnTarget === backCoverIdx;
          scheduleAfterFlapFold(() => {
            animateTo(
              {
                direction: turnDir,
                fromPage: pageIndex,
                toPage: turnTarget,
                isRigidCover,
                stripCount: SMOOTH_PAPER_STRIPS,
              },
              0,
              1,
              meta.tiltBias,
            );
          });
        } else {
          skipFlapAutoOpenRef.current = true;
          scheduleAfterFlapFold(() => {});
        }
        return;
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
    const axisPos = isDesktop ? e.clientX : e.clientY;
    const instantVel = (axisPos - meta.lastAxisPos) / dt;
    meta.velocityPxPerMs = meta.velocityPxPerMs * 0.45 + instantVel * 0.55;
    meta.lastAxisPos = axisPos;
    meta.lastTime = now;

    if (isDesktop) {
      const relY = e.clientY - rect.top;
      meta.tiltBias = Math.max(-1, Math.min(1, (relY / rect.height) * 2 - 1));
    } else {
      const relX = e.clientX - rect.left;
      meta.tiltBias = Math.max(-1, Math.min(1, (relX / rect.width) * 2 - 1));
    }

    const dragSpan = isDesktop ? rect.width * 0.46 : Math.max(220, rect.height * 0.62);
    const direction = meta.side === 'right' ? 'next' : 'prev';
    const toPage = direction === 'next' ? pageIndex + 1 : pageIndex - 1;
    const deltaAlongAxis = isDesktop ? dx : dy;
    const rawProgress = direction === 'next' ? -deltaAlongAxis / dragSpan : deltaAlongAxis / dragSpan;
    const progress = Math.max(0.01, Math.min(0.99, rawProgress));

    const dragVelPerSec =
      direction === 'next'
        ? (-meta.velocityPxPerMs * 1000) / dragSpan
        : (meta.velocityPxPerMs * 1000) / dragSpan;
    const dragVelBias = computePageTurnVelocityBoost(dragVelPerSec);

    if (flipLiveRef.current) {
      flipLiveRef.current.progress = progress;
      flipLiveRef.current.tiltBias = meta.tiltBias;
      flipLiveRef.current.velocityBias = dragVelBias;
      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(() => {
          dragRafRef.current = null;
          const live = flipLiveRef.current;
          if (live && live.isDragging) {
            applyFlipToDom(live.session, live.progress, live.tiltBias, live.velocityBias ?? 0);
          }
        });
      }
    } else {
      const isRigidCover = isDesktop
        ? pageIndex === 0 || toPage === 0 || pageIndex === backCoverIdx || toPage === backCoverIdx
        : pageIndex === 0 || toPage === 0;
      const fromScrollTop = isDesktop
        ? 0
        : captureCurrentMobileScroll(pageIndex);
      const session: FlipSession = {
        direction,
        fromPage: pageIndex,
        toPage,
        isRigidCover,
        stripCount: isDesktop ? SMOOTH_PAPER_STRIPS : MOBILE_PAPER_STRIPS,
        fromScrollTop,
      };
      flipLiveRef.current = {
        session,
        progress,
        tiltBias: meta.tiltBias,
        velocityBias: dragVelBias,
        isDragging: true,
      };
      setFlipSession(session);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    if (mobilePadWrapRef.current) {
      mobilePadWrapRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      mobilePadWrapRef.current.style.transform = '';
    }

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
    const dragSpan = rect ? (isDesktop ? rect.width * 0.46 : Math.max(220, rect.height * 0.62)) : 420;
    const progressVelPerSec =
      curr.session.direction === 'next'
        ? (-meta.velocityPxPerMs * 1000) / dragSpan
        : (meta.velocityPxPerMs * 1000) / dragSpan;

    const flickForward = progressVelPerSec > (isDesktop ? 0.9 : 0.48);
    const flickBackward = progressVelPerSec < (isDesktop ? -0.9 : -0.48);
    const shouldCommit = !flickBackward && (curr.progress > (isDesktop ? 0.28 : 0.18) || flickForward);

    animateTo(
      curr.session,
      curr.progress,
      shouldCommit ? 1 : 0,
      curr.tiltBias,
      undefined,
      progressVelPerSec,
    );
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

  const rightFlapPageIndex = isDesktop && rightFlap ? rightFlap.pageIndex : null;
  const wrapRightWithFoldedFlap = useCallback(
    (node: ReactNode) => (
      <div className="relative h-full w-full">
        {node}
        <div
          data-testid="folded-flap-on-page"
          aria-hidden="true"
          style={{
            top: '4px',
            width: `${flapWidthPx}px`,
            height: `${flapHeightPx}px`,
          }}
          className="pointer-events-none absolute right-0 z-20"
        >
          <Suspense fallback={greenCardstockFallback}>
            <FoldedFlapCardstock />
          </Suspense>
        </div>
      </div>
    ),
    [flapHeightPx, flapWidthPx],
  );

  const leftBaseContent = useMemo(
    () => (showLeftUnderlay ? renderLeft(leftBaseIdx) : null),
    [leftBaseIdx, renderLeft, showLeftUnderlay],
  );
  const rightBaseContent = useMemo(() => {
    if (!showRightUnderlay) return null;
    const node = renderRight(rightBaseIdx);
    const shouldShowFoldedFlapOnBase =
      rightFlapPageIndex !== null &&
      flipSession !== null &&
      flipSession.direction === 'next' &&
      flipSession.toPage === rightFlapPageIndex &&
      rightBaseIdx === rightFlapPageIndex;
    return shouldShowFoldedFlapOnBase ? wrapRightWithFoldedFlap(node) : node;
  }, [flipSession, renderRight, rightBaseIdx, rightFlapPageIndex, showRightUnderlay, wrapRightWithFoldedFlap]);

  const flipFrontContent = useMemo(() => {
    if (!flipSession) return null;
    if (flipSession.direction === 'next') {
      const node = renderRight(flipSession.fromPage);
      return rightFlapPageIndex !== null && flipSession.fromPage === rightFlapPageIndex
        ? wrapRightWithFoldedFlap(node)
        : node;
    }
    return renderLeft(flipSession.fromPage);
  }, [flipSession, renderLeft, renderRight, rightFlapPageIndex, wrapRightWithFoldedFlap]);

  const flipBackContent = useMemo(() => {
    if (!flipSession) return null;
    if (flipSession.direction === 'next') {
      return renderLeft(flipSession.toPage);
    }
    const node = renderRight(flipSession.toPage);
    return rightFlapPageIndex !== null && flipSession.toPage === rightFlapPageIndex
      ? wrapRightWithFoldedFlap(node)
      : node;
  }, [flipSession, renderLeft, renderRight, rightFlapPageIndex, wrapRightWithFoldedFlap]);

  const renderMobileSinglePage = useCallback(
    (idx: number, staticLeaf = false, staticScrollTop = 0) => {
      if (idx === 0) {
        return (
          <div className="relative h-full w-full overflow-hidden">
            {renderRight(0)}
            <MobilePunchHolesRow variant="leather" side="top" offsetPx={10} />
          </div>
        );
      }
      if (idx === backCoverIdx) {
        return (
          <div className="relative h-full w-full overflow-hidden">
            {renderLeft(backCoverIdx)}
            <MobilePunchHolesRow variant="leather" side="top" offsetPx={10} />
          </div>
        );
      }
      return (
        <MobileStackedSpread
          pageKey={idx}
          staticLeaf={staticLeaf}
          staticScrollTop={staticScrollTop}
          getSavedScrollTop={getSavedMobileScrollTop}
          onScrollChange={handleMobileScrollChange}
          left={renderLeft(idx)}
          right={renderRight(idx)}
        />
      );
    },
    [backCoverIdx, getSavedMobileScrollTop, handleMobileScrollChange, renderLeft, renderRight],
  );

  const isMobileFrontCoverTurn = Boolean(
    flipSession && (flipSession.fromPage === 0 || flipSession.toPage === 0),
  );

  const mobileUnderlayIdx = flipSession
    ? isMobileFrontCoverTurn
      ? 1
      : flipSession.direction === 'next'
        ? flipSession.toPage
        : flipSession.fromPage
    : pageIndex;
  const mobileLeafIdx = flipSession
    ? isMobileFrontCoverTurn
      ? 0
      : flipSession.direction === 'next'
        ? flipSession.fromPage
        : flipSession.toPage
    : null;
  const mobileLeafScrollTop =
    flipSession && !isMobileFrontCoverTurn
      ? flipSession.direction === 'next'
        ? (flipSession.fromScrollTop ?? 0)
        : getSavedMobileScrollTop(flipSession.toPage)
      : 0;

  const mobileUnderlayContent = useMemo(
    () => renderMobileSinglePage(mobileUnderlayIdx, false, 0),
    [mobileUnderlayIdx, renderMobileSinglePage],
  );
  const mobileLeafContent = useMemo(
    () =>
      mobileLeafIdx !== null
        ? renderMobileSinglePage(mobileLeafIdx, true, mobileLeafScrollTop)
        : null,
    [mobileLeafIdx, mobileLeafScrollTop, renderMobileSinglePage],
  );
  const mobileTumbleFrontContent = useMemo(() => renderRight(0), [renderRight]);
  const mobileTumbleBackContent = useMemo(
    () => renderLeft(backCoverIdx),
    [backCoverIdx, renderLeft],
  );
  const mobileReversePaper = useMemo(
    () => (
      <div className="paper-grain-cream relative h-full w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, transparent 0px, transparent 27px, rgba(96,82,64,0.12) 27px, rgba(96,82,64,0.12) 28px)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#24130A]/24 via-[#24130A]/7 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-[#24130A]/14 to-transparent" />
      </div>
    ),
    [],
  );

  const stageIsOnTable = isClosed && isDesktop && !closedHovered;
  const flapExpandedNow = isFlapTarget && flapUnfolded && !isPreClosingFlap;
  const flapOpenFlat = isFlapTarget && flapExpandedNow && !showFlapRibbon;
  const flapClosedFlat = isFlapTarget && !flapExpandedNow && !showFlapRibbon;
  const flapRibbonFront = useMemo(
    () =>
      rightFlap ? (
        <div className="paper-grain-insert-fast h-full w-full overflow-hidden rounded-r-[18px] border border-l-0 border-[#1A2A1E]/25">
          {rightFlap.content}
        </div>
      ) : null,
    [rightFlap],
  );
  const flapRibbonBack = useMemo(
    () => (
      <Suspense fallback={greenCardstockFallback}>
        <FoldedFlapCardstock embedded />
      </Suspense>
    ),
    [],
  );
  const maxAllowedOpenW = viewport.w - 156;
  const totalWithFlap = bookWidthPx + flapWidthPx;
  const flapOpenScale =
    totalWithFlap > maxAllowedOpenW ? Math.max(0.74, maxAllowedOpenW / totalWithFlap) : 1;
  const flapOpenShiftX = -(flapWidthPx * flapOpenScale) / 2;

  const stageScale = !isDesktop
    ? 1
    : stageIsOnTable
      ? restPlacement.scale
      : isClosed
        ? CLOSED_HOVER_SCALE
        : flapExpandedNow
          ? flapOpenScale
          : 1;
  const stageShiftX = !isDesktop
    ? 0
    : stageIsOnTable
      ? restPlacement.shiftX
      : flapExpandedNow
        ? flapOpenShiftX
        : 0;
  const stageShiftY = !isDesktop ? 0 : stageIsOnTable ? restPlacement.shiftY : 0;
  const scrimActive = !isClosed || closedHovered;
  const effectiveLampOn = isDesktop
    ? resolveEffectiveLampOn({
        userLampOn: lampOn,
        isBookResting: stageIsOnTable,
      })
    : true;

  return (
    <div
      className={`relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden cutting-mat-bg px-2.5 sm:px-6 lg:px-14 ${
        isClosed
          ? 'pt-2.5 pb-[max(4.5rem,env(safe-area-inset-bottom))] min-[960px]:pt-14'
          : 'pt-2.5 pb-[max(4.5rem,env(safe-area-inset-bottom))] lg:pt-4 lg:pb-15'
      }`}
    >
      {/* Ultra-Realistic Overhead DSLR Electronics Workbench Photograph */}
      <WorkbenchPhotoBackdrop
        viewportW={viewport.w}
        viewportH={viewport.h}
        isDesktop={isDesktop}
        isBookFloating={scrimActive}
        lampOn={effectiveLampOn}
        lampFlickering={lampFlickering}
        lampUpdateRef={backdropLampUpdateRef}
      />

      {/* Soft Studio Vignette */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] canopy-shadows" />

      {/* Subtle Focus Dim Scrim when journal floats close or opens (kept below dust so particles stay visible) */}
      <div
        aria-hidden="true"
        style={{opacity: scrimActive ? 0.54 : 0}}
        className="pointer-events-none fixed inset-0 z-[3] bg-[#071110] transition-opacity duration-500 ease-out"
      />

      {/* Real-time Three.js 3D Articulated Magnifying Desk Lamp (desktop-only lazy chunk) */}
      {isDesktop ? (
        <Suspense fallback={null}>
          <DeskLamp3D
            cover={desktopCover}
            isDesktop={isDesktop}
            lampOn={effectiveLampOn}
            lampFlickering={lampFlickering}
            isBookResting={stageIsOnTable}
            isDimmedBehindBook={scrimActive}
            liveStateRef={lampLiveRef}
            onLampTick={(state) => {
              backdropLampUpdateRef.current?.(state);

              // Sync invisible clickable lamp toggle hotspot only when screen bounds change
              const btn = lampToggleBtnRef.current;
              if (btn) {
                const l = Math.round(state.headScreenX - state.headScreenR);
                const t = Math.round(state.headScreenY - state.headScreenR);
                const d = Math.round(state.headScreenR * 2);
                const hc = lampHotspotCacheRef.current;
                if (hc.l !== l || hc.t !== t || hc.d !== d) {
                  hc.l = l;
                  hc.t = t;
                  hc.d = d;
                  btn.style.left = `${l}px`;
                  btn.style.top = `${t}px`;
                  btn.style.width = `${d}px`;
                  btn.style.height = `${d}px`;
                }
              }

              // Drive live directional rim catchlight & cover spotlight ONLY while book rests on the workbench
              if (stageIsOnTable) {
                const stage = stageRef.current;
                if (stage) {
                  const ang = `${state.bookRimAngleDeg.toFixed(1)}deg`;
                  const rim = state.bookRimStrength.toFixed(3);
                  const sx = `${state.bookSpotX.toFixed(1)}%`;
                  const sy = `${state.bookSpotY.toFixed(1)}%`;
                  const sp = state.bookSpotIntensity.toFixed(3);
                  const cc = lampCssCacheRef.current;
                  if (cc.ang !== ang) {
                    cc.ang = ang;
                    stage.style.setProperty('--book-lamp-angle', ang);
                  }
                  if (cc.rim !== rim) {
                    cc.rim = rim;
                    stage.style.setProperty('--book-lamp-rim', rim);
                  }
                  if (cc.sx !== sx) {
                    cc.sx = sx;
                    stage.style.setProperty('--book-lamp-spot-x', sx);
                  }
                  if (cc.sy !== sy) {
                    cc.sy = sy;
                    stage.style.setProperty('--book-lamp-spot-y', sy);
                  }
                  if (cc.sp !== sp) {
                    cc.sp = sp;
                    stage.style.setProperty('--book-lamp-spot', sp);
                  }
                }

                // Dynamically swing and stretch the closed journal's grounded cast shadow when resting on the desk
                if (!closedHoveredRef.current && !hoverStateRef.current.active) {
                  if (closedShadowRef.current) {
                    closedShadowRef.current.style.transition = 'none';
                    closedShadowRef.current.style.transform = `translateZ(-34px) translateX(${state.bookShadowDx.toFixed(1)}px) translateY(${state.bookShadowDy.toFixed(1)}px) scale(${state.bookShadowScaleX.toFixed(3)}, ${state.bookShadowScaleY.toFixed(3)})`;
                    closedShadowRef.current.style.opacity = state.bookShadowOpacity.toFixed(3);
                  }
                  if (closedAoRef.current) {
                    closedAoRef.current.style.transition = 'none';
                    closedAoRef.current.style.transform = `translateZ(-30px) translateX(${(state.bookShadowDx * 0.28).toFixed(1)}px) translateY(${(state.bookShadowDy * 0.24).toFixed(1)}px)`;
                  }
                }
              }
            }}
          />
        </Suspense>
      ) : null}

      {/* Live Sunlit Airborne Dust Particles: in front while journal rests on desk, behind when hovered/zoomed or opened; paused mid-flip */}
      <WorkbenchDustParticles
        isDesktop={isDesktop}
        inFront={!scrimActive}
        lampOn={effectiveLampOn}
        lampLiveRef={lampLiveRef}
        paused={Boolean(flipSession) || flapAnimActive || isTumblingToFront}
      />

      {/* Invisible circular click target tracking the moving 3D magnifying lamp head */}
      {isDesktop && lampHotspotBounds ? (
        <button
          ref={lampToggleBtnRef}
          type="button"
          data-testid="workbench-lamp-toggle"
          aria-pressed={effectiveLampOn}
          aria-label={effectiveLampOn ? 'Turn off workbench lamp' : 'Turn on workbench lamp'}
          title={effectiveLampOn ? 'Click lamp to turn off' : 'Click lamp to turn on'}
          onClick={(e) => {
            e.stopPropagation();
            if (!stageIsOnTable) return;
            handleToggleLamp();
          }}
          style={{
            left: `${lampHotspotBounds.left}px`,
            top: `${lampHotspotBounds.top}px`,
            width: `${lampHotspotBounds.width}px`,
            height: `${lampHotspotBounds.height}px`,
          }}
          className={`fixed cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd98e]/75 ${
            isClosed ? 'z-[18]' : 'z-[7]'
          }`}
        />
      ) : null}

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
        data-lamp-on={effectiveLampOn ? 'true' : 'false'}
        data-lamp-flickering={lampFlickering ? 'true' : undefined}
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
            perspective: isDesktop ? '1950px' : undefined,
            width: isDesktop ? `${bookWidthPx}px` : '100%',
            transform: isDesktop
              ? `translate3d(${stageShiftX.toFixed(1)}px, ${stageShiftY.toFixed(1)}px, 0px) scale(${stageScale.toFixed(4)})`
              : undefined,
            transition: isDesktop && !reducedMotion
              ? 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
            willChange: isDesktop && (flipSession || isTumblingToFront || closedHovered) ? 'transform' : undefined,
            '--sheen-tx': REST_SHEEN_TX,
            '--sheen-ty': REST_SHEEN_TY,
            ...(!isDesktop
              ? {
                  '--book-lamp-angle': '114deg',
                  '--book-lamp-rim': '0.65',
                  '--book-lamp-spot-x': '42%',
                  '--book-lamp-spot-y': '36%',
                  '--book-lamp-spot': '0.58',
                  '--mobile-ring-glint': '50%',
                }
              : {}),
          } as React.CSSProperties
        }
        className={`relative z-10 mx-auto select-none${flipSession ? ' is-flipping' : ''}`}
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
                  key="closed-cast"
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
                    willChange: closedHovered || flipSession ? 'transform, opacity' : undefined,
                  }}
                  className="desk-closed-cast pointer-events-none absolute rounded-[36px]"
                />

                {/* Tight Ambient-Occlusion Contact Shadow kept outside rotated closedBookRef so it never overlaps the Back Cover */}
                <div
                  key="closed-ao"
                  ref={closedAoRef}
                  aria-hidden="true"
                  style={{
                    left: pageIndex === 0 ? `${halfWidthPx}px` : '0px',
                    width: `${halfWidthPx}px`,
                    top: '2px',
                    bottom: '0px',
                    transform: 'translateZ(-30px) translateX(4px) translateY(6px)',
                    opacity: 0.96,
                    willChange: closedHovered || flipSession ? 'transform, opacity' : undefined,
                  }}
                  className={`desk-closed-ao pointer-events-none absolute ${
                    pageIndex === 0 ? 'rounded-r-[18px] rounded-l-[4px]' : 'rounded-l-[18px] rounded-r-[4px]'
                  }`}
                />

                <div
                  key="closed-book"
                  ref={closedBookRef}
                  data-testid="closed-book-3d"
                  style={{
                    left: pageIndex === 0 ? `${halfWidthPx}px` : '0px',
                    top: '0px',
                    width: `${halfWidthPx}px`,
                    height: `${bookHeightPx}px`,
                    transformStyle: 'preserve-3d',
                    willChange: closedHovered || isTumblingToFront ? 'transform' : undefined,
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
                        style={{transform: `translateZ(${-COVER_BOARD_THICKNESS_PX}px)`}}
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
                        {/* Intermediate solid board-core slices keeping rounded corners thick on hover flex */}
                        <div
                          aria-hidden="true"
                          style={{transform: 'translateZ(-2.5px)'}}
                          className="pointer-events-none absolute inset-0 rounded-r-[18px] rounded-l-[4px] bg-[#5c3821]"
                        />
                        <div
                          aria-hidden="true"
                          style={{transform: 'translateZ(-5px)'}}
                          className="pointer-events-none absolute inset-0 rounded-r-[18px] rounded-l-[4px] bg-[#96714c]"
                        />
                        <div
                          aria-hidden="true"
                          style={{transform: 'translateZ(-7.5px)'}}
                          className="pointer-events-none absolute inset-0 rounded-r-[18px] rounded-l-[4px] bg-[#2e190d]"
                        />
                        {/* Thick leather fore-edge wall visible while hovering/lifting the closed front cover */}
                        <div
                          aria-hidden="true"
                          style={{
                            right: 0,
                            top: '13px',
                            bottom: '13px',
                            width: `${COVER_BOARD_THICKNESS_PX}px`,
                            transformOrigin: 'right center',
                            transform: `translateZ(${-COVER_BOARD_THICKNESS_PX}px) rotateY(90deg)`,
                            background:
                              'linear-gradient(90deg, #241208 0%, #6a4227 6%, #2d180c 16%, #744e30 26%, #ad855b 44%, #8a6441 58%, #2c170b 80%, #c4b59b 88%, #e8decb 100%)',
                          }}
                          className="pointer-events-none absolute border-y border-[#9a6b49]/35"
                        />
                        <div
                          style={{transform: `translateZ(${-COVER_BOARD_THICKNESS_PX}px) rotateY(180deg)`}}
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
                  key="open-cast"
                  ref={deskShadowRef}
                  aria-hidden="true"
                  style={{
                    left: '-3%',
                    right: '-3%',
                    transform: 'translateY(22px) translateZ(-32px) scaleX(1)',
                    willChange: flipSession ? 'transform' : undefined,
                  }}
                  className="desk-cast-shadow pointer-events-none absolute -inset-y-5 rounded-[36px]"
                />

                {/* Colored physical section tabs along left/right fore-edges (hidden during rigid cover swing & while flap covers right edge) */}
                {onJumpToPage ? (
                  <nav
                    key="open-tabs"
                    aria-label="Journal section tabs"
                    aria-hidden={flipSession?.isRigidCover ? true : undefined}
                    data-testid="book-section-tabs"
                    style={{opacity: flipSession?.isRigidCover ? 0 : 1}}
                    className="pointer-events-none absolute inset-0 z-[4] hidden transition-opacity duration-200 min-[960px]:block"
                  >
                    {sectionTabs.map((tab) => {
                      const hideForFlap = tab.side === 'right' && isFlapTarget && flapExpandedNow;
                      if (hideForFlap) return null;
                      const isLeft = tab.side === 'left';
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          data-testid={`section-tab-${tab.id}`}
                          aria-label={`Jump to ${tab.label.charAt(0) + tab.label.slice(1).toLowerCase()} section`}
                          aria-current={tab.isActive ? 'page' : undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!tab.isActive) onJumpToPage(tab.targetPage);
                          }}
                          style={{
                            top: `${tab.topPct}%`,
                            backgroundColor: tab.bgColor,
                            color: tab.textColor,
                            ...(isLeft
                              ? {left: '-26px', transformOrigin: 'right center'}
                              : {right: '-26px', transformOrigin: 'left center'}),
                          }}
                          className={`${
                            flipSession?.isRigidCover ? 'pointer-events-none' : 'pointer-events-auto'
                          } absolute flex h-[78px] w-[28px] cursor-pointer items-center justify-center border border-[#241810]/25 font-cover-mono text-[9px] font-bold tracking-[0.16em] shadow-[0_3px_10px_rgba(4,6,6,0.42)] transition-transform duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E3C48E] ${
                            isLeft
                              ? 'rounded-l-[7px] border-r-0 [writing-mode:vertical-rl] rotate-180 hover:-translate-x-[3px]'
                              : 'rounded-r-[7px] border-l-0 [writing-mode:vertical-rl] hover:translate-x-[3px]'
                          } ${
                            tab.isActive
                              ? isLeft
                                ? '-translate-x-[6px] shadow-[0_5px_14px_rgba(0,0,0,0.5)]'
                                : 'translate-x-[6px] shadow-[0_5px_14px_rgba(0,0,0,0.5)]'
                              : 'opacity-92 hover:opacity-100'
                          }`}
                        >
                          <span className="select-none leading-none">{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                ) : null}

                <div
                  key="open-spread"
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
                            <>
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#2D2012]/[0.06] via-white/[0.06] to-transparent"
                              />
                            </>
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
                                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#2D2012]/[0.06] via-white/[0.07] to-transparent"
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
                      className="pointer-events-none absolute inset-y-1 left-1/2 z-20 w-1.5 -translate-x-1/2 bg-gradient-to-r from-[#24130A]/38 via-[#54321E]/72 to-[#24130A]/38"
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
                  {flipSession && flipSession.isRigidCover ? (() => {
                    const leatherOnFront =
                      flipSession.fromPage === 0 || flipSession.fromPage === backCoverIdx;
                    const foreEdgeStops =
                      (flipSession.direction === 'next') === leatherOnFront
                        ? '#1e1008 0%, #6e452a 7%, #2b160b 17%, #734d2f 27%, #ad8458 45%, #825b38 60%, #26140a 81%, #c6b89e 89%, #e8decb 100%'
                        : '#e8decb 0%, #c6b89e 11%, #26140a 19%, #825b38 40%, #ad8458 55%, #734d2f 73%, #2b160b 83%, #6e452a 93%, #1e1008 100%';
                    const horizEdgeStops = leatherOnFront
                      ? '#e6dcc8 0%, #c4b49a 12%, #24130a 20%, #7d5736 42%, #a67e54 56%, #6a4428 74%, #281409 84%, #6a4227 94%, #1f1008 100%'
                      : '#1f1008 0%, #6a4227 6%, #281409 16%, #6a4428 26%, #a67e54 44%, #7d5736 58%, #24130a 80%, #c4b49a 88%, #e6dcc8 100%';
                    const slices = leatherOnFront
                      ? [
                          {z: COVER_BOARD_THICKNESS_PX * 0.3, bg: '#5d3820'},
                          {z: COVER_BOARD_THICKNESS_PX * 0.1, bg: '#9b744d'},
                          {z: -COVER_BOARD_THICKNESS_PX * 0.12, bg: '#724f33'},
                          {z: -COVER_BOARD_THICKNESS_PX * 0.32, bg: '#2c180c'},
                        ]
                      : [
                          {z: COVER_BOARD_THICKNESS_PX * 0.3, bg: '#2c180c'},
                          {z: COVER_BOARD_THICKNESS_PX * 0.1, bg: '#724f33'},
                          {z: -COVER_BOARD_THICKNESS_PX * 0.12, bg: '#9b744d'},
                          {z: -COVER_BOARD_THICKNESS_PX * 0.32, bg: '#5d3820'},
                        ];
                    return (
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
                        transform: `translateZ(${COVER_BOARD_THICKNESS_PX / 2}px) rotateY(0deg)`,
                      }}
                      className="pointer-events-none absolute z-30 preserve-3d"
                    >
                      {/* Solid layered hardcover board core slices filling the rounded corners seamlessly at every angle */}
                      {slices.map((slice, idx) => (
                        <div
                          key={idx}
                          aria-hidden="true"
                          style={{
                            transform: `translateZ(${slice.z.toFixed(2)}px)`,
                            backgroundColor: slice.bg,
                          }}
                          className={`pointer-events-none absolute inset-0 ${
                            flipSession.direction === 'next'
                              ? 'rounded-r-[18px] rounded-l-[4px]'
                              : 'rounded-l-[18px] rounded-r-[4px]'
                          }`}
                        />
                      ))}

                      <div
                        style={{
                          transform: `translateZ(${COVER_BOARD_THICKNESS_PX / 2}px)`,
                          contain: 'layout paint style',
                        }}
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
                                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#2D2012]/[0.06] via-white/[0.07] to-transparent"
                                />
                              </>
                            ) : (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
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
                        style={{
                          transform: `translateZ(${-COVER_BOARD_THICKNESS_PX / 2}px) rotateY(180deg)`,
                          contain: 'layout paint style',
                        }}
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
                        <div
                          className={`relative h-full w-full overflow-hidden ${
                            flipSession.toPage > 0 && flipSession.toPage < backCoverIdx
                              ? flipSession.direction === 'next'
                                ? 'rounded-l-[15px]'
                                : 'rounded-r-[15px]'
                              : ''
                          }`}
                        >
                          {flipBackContent}
                          {flipSession.toPage > 0 && flipSession.toPage < backCoverIdx ? (
                            flipSession.direction === 'next' ? (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
                              />
                            ) : (
                              <>
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#1C1208]/[0.14] via-[#1C1208]/[0.05] to-transparent"
                                />
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#2D2012]/[0.06] via-white/[0.07] to-transparent"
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

                      {/* Solid multi-layer burnished leather + kraft millboard fore-edge slab giving real hardcover thickness while swinging */}
                      <div
                        aria-hidden="true"
                        data-testid="cover-board-edge"
                        style={
                          flipSession.direction === 'next'
                            ? {
                                right: 0,
                                top: '13px',
                                bottom: '13px',
                                width: `${COVER_BOARD_THICKNESS_PX}px`,
                                transformOrigin: 'right center',
                                transform: `translateZ(${-COVER_BOARD_THICKNESS_PX / 2}px) rotateY(90deg)`,
                                background: `linear-gradient(90deg, ${foreEdgeStops})`,
                              }
                            : {
                                left: 0,
                                top: '13px',
                                bottom: '13px',
                                width: `${COVER_BOARD_THICKNESS_PX}px`,
                                transformOrigin: 'left center',
                                transform: `translateZ(${-COVER_BOARD_THICKNESS_PX / 2}px) rotateY(-90deg)`,
                                background: `linear-gradient(90deg, ${foreEdgeStops})`,
                              }
                        }
                        className="pointer-events-none absolute overflow-hidden border-y border-[#9a6b49]/35"
                      >
                        <div
                          ref={coverEdgeSpecRef}
                          style={{opacity: 0}}
                          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fff2d6]/45 via-[#f4c98e]/22 to-transparent"
                        />
                      </div>
                      {/* Top horizontal multi-layer burnished leather board edge */}
                      <div
                        aria-hidden="true"
                        style={{
                          top: 0,
                          left: flipSession.direction === 'next' ? '3px' : '13px',
                          right: flipSession.direction === 'next' ? '13px' : '3px',
                          height: `${COVER_BOARD_THICKNESS_PX}px`,
                          transformOrigin: 'top center',
                          transform: `translateZ(${-COVER_BOARD_THICKNESS_PX / 2}px) rotateX(90deg)`,
                          background: `linear-gradient(180deg, ${horizEdgeStops})`,
                        }}
                        className="pointer-events-none absolute"
                      />
                      {/* Bottom horizontal multi-layer burnished leather board edge */}
                      <div
                        aria-hidden="true"
                        style={{
                          bottom: 0,
                          left: flipSession.direction === 'next' ? '3px' : '13px',
                          right: flipSession.direction === 'next' ? '13px' : '3px',
                          height: `${COVER_BOARD_THICKNESS_PX}px`,
                          transformOrigin: 'bottom center',
                          transform: `translateZ(${-COVER_BOARD_THICKNESS_PX / 2}px) rotateX(-90deg)`,
                          background: `linear-gradient(0deg, ${horizEdgeStops})`,
                        }}
                        className="pointer-events-none absolute"
                      />
                    </div>
                    );
                  })() : null}

                  {/* ADAPTIVE 12/6-STRIP CONTINUOUS S-CURVE PAPER PAGE FLIP */}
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

                  {/* HINGED HALF-PAGE FOLD-OUT INSERT (curved 6-strip cardstock ribbon during auto-open, drag & pre-close; crisp flat interactive faces at rest) */}
                  {showRightFlapDom && rightFlap ? (
                    <>
                      {/* Dynamic cast shadow sweeping across page 2R beneath the curved cardstock */}
                      <div
                        ref={flapCastShadowRef}
                        data-testid="flap-cast-shadow"
                        aria-hidden="true"
                        style={{
                          right: '5px',
                          top: `${Math.round((bookHeightPx - flapHeightPx) / 2)}px`,
                          width: `${flapWidthPx}px`,
                          height: `${flapHeightPx}px`,
                          transformOrigin: 'right center',
                          transform: 'translateZ(1.5px) scaleX(0)',
                          opacity: 0,
                          willChange: 'transform, opacity',
                        }}
                        className="pointer-events-none absolute z-[24] rounded-l-[18px] bg-gradient-to-l from-[#071A0E]/55 via-[#071A0E]/20 to-transparent"
                      />

                      <div
                        ref={flapElRef}
                        data-testid="right-flap-insert"
                        data-flap="true"
                        data-flap-open={flapExpandedNow ? 'true' : 'false'}
                        data-flap-dragging={isDraggingFlap ? 'true' : 'false'}
                        data-flap-curving={showFlapRibbon ? 'true' : 'false'}
                        aria-hidden={isFlapClosing}
                        onPointerDown={handleFlapPointerDown}
                        onPointerMove={handleFlapPointerMove}
                        onPointerUp={finishFlapDrag}
                        onPointerCancel={finishFlapDrag}
                        onClickCapture={handleFlapClickCapture}
                        style={{
                          left: `${bookWidthPx - 5}px`,
                          top: `${Math.round((bookHeightPx - flapHeightPx) / 2)}px`,
                          width: `${flapWidthPx}px`,
                          height: `${flapHeightPx}px`,
                          transformOrigin: 'left center',
                          transformStyle: 'preserve-3d',
                          opacity: isFlapClosingNext || isFlapClosingPrev ? 0 : 1,
                          pointerEvents: 'none',
                          touchAction: 'pan-y',
                        }}
                        className="absolute z-[25] select-none preserve-3d"
                      >
                        {/* Connected 6-strip curved cardstock ribbon (mounted only during auto-open, drag & pre-close) */}
                        {showFlapRibbon && !isFlapClosing ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 preserve-3d"
                          >
                            <CurvedFlapRibbon
                              index={0}
                              total={FLAP_CURVE_STRIPS}
                              flapWidthPx={flapWidthPx}
                              flapHeightPx={flapHeightPx}
                              frontContent={flapRibbonFront}
                              backContent={flapRibbonBack}
                              refs={flapStripRefs.current}
                            />
                          </div>
                        ) : null}

                        {/* Resting flat front face (open to the right — crisp interactive buttons & scroll) */}
                        <div
                          title={isFlapTarget && flapOpenFlat ? 'Drag left to fold company list' : undefined}
                          style={{
                            transform: 'translateZ(2px)',
                            visibility: flapOpenFlat ? 'visible' : 'hidden',
                            pointerEvents: flapOpenFlat && !isPreClosingFlap ? 'auto' : 'none',
                          }}
                          className={`absolute inset-0 ${
                            isFlapTarget && !isPreClosingFlap ? 'cursor-grab active:cursor-grabbing' : ''
                          }`}
                        >
                          <div className="h-full w-full overflow-hidden rounded-r-[18px] border border-l-0 border-[#1A2A1E]/25 bg-[#3dbb6f] shadow-[14px_18px_36px_rgba(2,10,8,0.48),3px_5px_12px_rgba(2,10,8,0.28)]">
                            {rightFlap.content}
                          </div>
                        </div>

                        {/* Resting flat back face (folded shut left on page 2R — crisp doodles & left-drag page-turn handoff) */}
                        <div
                          aria-hidden={!flapClosedFlat}
                          title={
                            isFlapTarget && flapClosedFlat
                              ? 'Click or drag right to unfold company list'
                              : undefined
                          }
                          style={{
                            left: `-${flapWidthPx}px`,
                            width: `${flapWidthPx}px`,
                            transform: 'translateZ(2px)',
                            visibility: flapClosedFlat && !isFlapClosing ? 'visible' : 'hidden',
                            pointerEvents: flapClosedFlat && !isPreClosingFlap ? 'auto' : 'none',
                          }}
                          className={`absolute inset-y-0 ${
                            isFlapTarget && !isPreClosingFlap ? 'cursor-grab active:cursor-grabbing' : ''
                          }`}
                        >
                          <Suspense fallback={greenCardstockFallback}>
                            <FoldedFlapCardstock />
                          </Suspense>
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>
              </>
            )}
          </div>
        ) : (
          /* Mobile Vertical Top Ring-Bound 3D Flip Pad (plus vertical 3D pad turn Back Cover -> Front Cover) */
          isTumblingToFront ? (
            <div
              style={{
                width: `${mobileWidthPx}px`,
                height: `${mobileHeightPx}px`,
                perspective: '2600px',
              }}
              className="relative mx-auto -mt-3 preserve-3d"
            >
              <div
                ref={mobileTumbleShadowRef}
                aria-hidden="true"
                style={{
                  transform: 'translateZ(-340px) translateY(20px) scaleY(1)',
                  opacity: 0.64,
                  willChange: 'transform, opacity',
                }}
                className="desk-closed-cast pointer-events-none absolute -inset-3 rounded-[28px]"
              />
              <div
                ref={mobileTumbleRef}
                data-testid="mobile-tumble-book"
                style={{
                  width: `${mobileWidthPx}px`,
                  height: `${mobileHeightPx}px`,
                  transformOrigin: 'center center',
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                  transform: 'translate3d(0, 0, 40px) scale(1) rotateY(0.00deg) rotateX(180.00deg)',
                }}
                className="relative h-full w-full"
              >
                {/* Front Cover Face (at rotX = 0deg) */}
                <div
                  style={{
                    transform: 'translateZ(9px)',
                    contain: 'layout paint style',
                  }}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-[14px] bg-[#3E2517] shadow-[0_24px_56px_rgba(2,8,7,0.72)]"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[13px]">
                    {mobileTumbleFrontContent}
                    <MobilePunchHolesRow variant="leather" side="top" offsetPx={10} />
                  </div>
                </div>

                {/* Back Cover Face (upright when whole pad starts at rotX = 180deg) */}
                <div
                  style={{
                    transform: 'translateZ(-9px) rotateX(180deg)',
                    contain: 'layout paint style',
                  }}
                  className="backface-hidden absolute inset-0 overflow-hidden rounded-[14px] bg-[#3E2517] shadow-[0_24px_56px_rgba(2,8,7,0.72)]"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[13px]">
                    {mobileTumbleBackContent}
                    <MobilePunchHolesRow variant="leather" side="top" offsetPx={10} />
                  </div>
                </div>

                {/* Top wire-o ring binding spine wall sweeping vertically mid-turn */}
                <div
                  aria-hidden="true"
                  style={{
                    top: 0,
                    left: '4px',
                    width: `${mobileWidthPx - 8}px`,
                    height: '16px',
                    transformOrigin: 'top center',
                    transform: 'translateZ(-8px) rotateX(90deg)',
                  }}
                  className="leather-spine absolute flex items-center justify-between border-x border-[#9E704B]/40 px-6 shadow-inner"
                >
                  <span className="font-mono-tech text-[7px] font-semibold tracking-[0.2em] text-[#E6CE9E]/90">
                    MUHAMMAD ALI JAYYAD PAD · 2026
                  </span>
                </div>

                {/* Bottom fore-edge cream paper stack wall */}
                <div
                  aria-hidden="true"
                  style={{
                    bottom: '3px',
                    left: '7px',
                    right: '7px',
                    height: '14px',
                    transformOrigin: 'bottom center',
                    transform: 'translateZ(-7px) rotateX(-90deg)',
                  }}
                  className="page-stack-edges-h absolute border-x border-[#B8AE9A] shadow-inner"
                />

                {/* Twin-loop brass wire-o rings travel with the pad through the entire back-to-front tumble */}
                <MobileWireBinding zClass="z-40" topOffsetClass="-top-[11px]" translateZPx={11} />
              </div>
            </div>
          ) : (
            <div
              ref={mobilePadWrapRef}
              style={{
                width: `${mobileWidthPx}px`,
                height: `${mobileHeightPx}px`,
              }}
              className="relative mx-auto mt-2"
            >
            <div
              ref={mobilePadShellRef}
              style={{
                width: `${mobileWidthPx}px`,
                height: `${mobileHeightPx}px`,
                perspective: '2600px',
                touchAction:
                  pageIndex === 0 || pageIndex === backCoverIdx ? 'none' : 'pan-y',
              }}
              className="preserve-3d relative h-full w-full rounded-[14px] bg-transparent shadow-[0_26px_62px_rgba(2,8,7,0.78),0_6px_14px_rgba(0,0,0,0.48)]"
            >
              {/* Stiff leather backing board subtly peeking behind flush interior cream paper block */}
              {!isMobileCoverPage ? (
                <div
                  aria-hidden="true"
                  style={{transform: 'translate3d(0, 0, -3px)'}}
                  className="pointer-events-none absolute -inset-x-[3px] -top-[2px] -bottom-[7px] rounded-[16px] border border-[#241309]/85 bg-gradient-to-b from-[#4B2E1C] via-[#3A2214] to-[#26140A] shadow-[0_14px_30px_rgba(0,0,0,0.6)]"
                />
              ) : null}

              {/* Solid backing plane in 3D space so outer shell never bleeds through underlay */}
              <div
                aria-hidden="true"
                style={{transform: 'translate3d(0, 0, -0.5px)'}}
                className={`pointer-events-none absolute inset-0 rounded-[13px] ${
                  mobileUnderlayIdx === 0 || mobileUnderlayIdx === backCoverIdx
                    ? 'bg-[#3E2517]'
                    : 'bg-[#F1ECE2]'
                }`}
              />

              {/* Stacked bottom cream paper thickness ledge when pad pages remain beneath current view */}
              {rightStackPx > 2 && pageIndex < backCoverIdx ? (
                <div
                  aria-hidden="true"
                  style={{
                    height: `${Math.max(4, Math.round(rightStackPx * 0.85))}px`,
                    bottom: isMobileCoverPage ? '-6px' : `-${Math.max(3, Math.round(rightStackPx * 0.55))}px`,
                  }}
                  className={`page-stack-edges-h pointer-events-none absolute rounded-b-[11px] border-x border-b border-[#B8AE9A]/88 opacity-95 shadow-md ${
                    isMobileCoverPage ? 'inset-x-3' : 'inset-x-1'
                  }`}
                />
              ) : null}

              {/* Side paper stack striations peeking cleanly on flush interior pages */}
              {!isMobileCoverPage && rightStackPx > 3 ? (
                <>
                  <div
                    aria-hidden="true"
                    style={{width: '3px'}}
                    className="page-stack-edges pointer-events-none absolute inset-y-3 -left-[2.5px] rounded-l-[3px] opacity-85"
                  />
                  <div
                    aria-hidden="true"
                    style={{width: '3px'}}
                    className="page-stack-edges pointer-events-none absolute inset-y-3 -right-[2.5px] rounded-r-[3px] opacity-85"
                  />
                </>
              ) : null}

              {/* Rear dark wire-o loops behind turning pages for true depth occlusion */}
              <MobileWireBindingBack />

              {/* Flat stationary page revealed beneath the upward/downward folding leaf */}
              <div
                style={{transform: 'translate3d(0, 0, 0px)'}}
                className={`relative h-full w-full overflow-hidden rounded-[13px] ${
                  mobileUnderlayIdx === 0 || mobileUnderlayIdx === backCoverIdx
                    ? 'bg-[#3E2517]'
                    : 'bg-[#F1ECE2]'
                }`}
              >
                {mobileUnderlayContent}

                {/* Subtle top ring-margin crease shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-5 bg-gradient-to-b from-[#24130A]/24 via-[#24130A]/6 to-transparent"
                />

                {/* Subtle bottom-edge lift invitation & breathing peeled corner curl on mobile */}
                {!flipSession && pageIndex < backCoverIdx ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-5 bg-gradient-to-t from-[#1D150E]/16 via-white/14 to-transparent"
                    />
                    <div
                      aria-hidden="true"
                      data-testid="mobile-corner-curl"
                      className={`mobile-corner-curl pointer-events-none absolute right-0 bottom-0 z-20 ${
                        pageIndex === 0 ? 'mobile-corner-curl-leather' : 'mobile-corner-curl-paper'
                      }`}
                    />
                  </>
                ) : null}

                {/* Dynamic cast shadow sweeping downward/upward from the top ring hinge during fold */}
                {flipSession ? (
                  <div
                    ref={mobileShadowRef}
                    aria-hidden="true"
                    style={{
                      opacity: 0,
                      transformOrigin: 'top center',
                      transform: 'translateZ(0.8px) scaleY(1)',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-black/58 via-black/22 to-transparent"
                  />
                ) : null}
              </div>

              {/* Active 3D vertical folding leaf hinged at the top wire rings */}
              {flipSession && isMobileFrontCoverTurn ? (() => {
                const initK = computeMobileCoverFlipKinematics({
                  direction: flipSession.direction,
                  progress: flipLiveRef.current?.progress ?? 0,
                });
                return (
                  <div
                    ref={mobileCoverRef}
                    aria-hidden="true"
                    data-testid="mobile-cover-leaf"
                    data-cover-side="front"
                    style={{
                      left: 0,
                      right: 0,
                      top: 0,
                      width: `${mobileInnerW}px`,
                      height: `${mobileInnerH}px`,
                      transformOrigin: `center ${MOBILE_HINGE_Y_PX}px`,
                      willChange: 'transform',
                      transform: `translate3d(0, 0, ${initK.liftZ.toFixed(
                        2,
                      )}px) scale(${initK.perspTuck.toFixed(4)}) rotateY(${initK.tiltDeg.toFixed(
                        2,
                      )}deg) rotateX(${initK.angleDeg.toFixed(3)}deg)`,
                    }}
                    className="pointer-events-none absolute z-30 preserve-3d"
                  >
                    {/* Solid layered hardcover board slices filling rounded corners as the mobile cover swings upward */}
                    {[
                      {z: MOBILE_COVER_THICKNESS_PX * 0.28, bg: '#5d3820'},
                      {z: 0, bg: '#9b744d'},
                      {z: -MOBILE_COVER_THICKNESS_PX * 0.28, bg: '#2c180c'},
                    ].map((slice, idx) => (
                      <div
                        key={idx}
                        aria-hidden="true"
                        style={{
                          transform: `translateZ(${slice.z.toFixed(2)}px)`,
                          backgroundColor: slice.bg,
                        }}
                        className="pointer-events-none absolute inset-0 rounded-[13px]"
                      />
                    ))}

                    <div
                      style={{
                        transform: `translateZ(${MOBILE_COVER_THICKNESS_PX / 2}px)`,
                        contain: 'layout paint style',
                      }}
                      className="backface-hidden absolute inset-0 overflow-hidden rounded-[13px] shadow-[0_14px_30px_rgba(6,12,10,0.45)]"
                    >
                      {mobileLeafContent}
                      <div
                        ref={mobileCoverShadeRef}
                        style={{opacity: initK.shadeOpacity.toFixed(3)}}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/32 via-black/6 to-black/20"
                      />
                    </div>
                    <div
                      style={{
                        transform: `translateZ(${-MOBILE_COVER_THICKNESS_PX / 2}px) rotateX(180deg)`,
                        contain: 'layout paint style',
                      }}
                      className="backface-hidden paper-grain-cream absolute inset-0 overflow-hidden rounded-[13px] ring-[5px] ring-inset ring-[#3E2517] shadow-[0_14px_30px_rgba(6,12,10,0.45)]"
                    >
                      {/* Matching punched holes on the inner cream pastedown directly opposite the front leather holes */}
                      <MobilePunchHolesRow variant="pastedown" side="bottom" offsetPx={10} />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#1C1208]/18 via-[#1C1208]/6 to-transparent"
                      />
                    </div>
                    {/* Thick multi-layer burnished leather + kraft millboard bottom edge visible as mobile Front Cover swings upward */}
                    <div
                      aria-hidden="true"
                      data-testid="mobile-cover-board-edge"
                      style={{
                        bottom: 0,
                        left: '11px',
                        right: '11px',
                        height: `${MOBILE_COVER_THICKNESS_PX}px`,
                        transformOrigin: 'bottom center',
                        transform: `translateZ(${-MOBILE_COVER_THICKNESS_PX / 2}px) rotateX(-90deg)`,
                        background:
                          'linear-gradient(0deg, #e8decb 0%, #c6b89e 12%, #26140a 20%, #825b38 42%, #ad8458 56%, #734d2f 74%, #2b160b 84%, #6e452a 94%, #1e1008 100%)',
                      }}
                      className="pointer-events-none absolute overflow-hidden border-x border-[#9a6b49]/35"
                    >
                      <div
                        ref={mobileCoverEdgeSpecRef}
                        style={{opacity: initK.edgeSpecOpacity.toFixed(3)}}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#fff2d6]/55 to-transparent"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      style={{
                        left: 0,
                        top: '4px',
                        bottom: '11px',
                        width: `${MOBILE_COVER_THICKNESS_PX}px`,
                        transformOrigin: 'left center',
                        transform: `translateZ(${-MOBILE_COVER_THICKNESS_PX / 2}px) rotateY(-90deg)`,
                        background:
                          'linear-gradient(90deg, #e8decb 0%, #c6b89e 12%, #26140a 20%, #825b38 40%, #ad8458 54%, #734d2f 72%, #2b160b 82%, #6e452a 92%, #1e1008 100%)',
                      }}
                      className="pointer-events-none absolute"
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        right: 0,
                        top: '4px',
                        bottom: '11px',
                        width: `${MOBILE_COVER_THICKNESS_PX}px`,
                        transformOrigin: 'right center',
                        transform: `translateZ(${-MOBILE_COVER_THICKNESS_PX / 2}px) rotateY(90deg)`,
                        background:
                          'linear-gradient(90deg, #1e1008 0%, #6e452a 8%, #2b160b 18%, #734d2f 28%, #ad8458 46%, #825b38 60%, #26140a 80%, #c6b89e 88%, #e8decb 100%)',
                      }}
                      className="pointer-events-none absolute"
                    />
                  </div>
                );
              })() : null}

              {flipSession && !isMobileFrontCoverTurn ? (
                <div
                  ref={mobileVerticalLeafRef}
                  aria-hidden="true"
                  data-testid="mobile-vertical-paper-leaf"
                  style={{
                    left: 0,
                    top: 0,
                    width: `${mobileInnerW}px`,
                    height: `${mobileInnerH}px`,
                    willChange: 'transform',
                  }}
                  className="paper-flip-fast pointer-events-none absolute z-30 preserve-3d"
                >
                  <CurvedVerticalPaperRibbon
                    index={0}
                    total={flipSession.stripCount}
                    pageWidthPx={mobileInnerW}
                    pageHeightPx={mobileInnerH}
                    frontContent={mobileLeafContent}
                    backContent={mobileReversePaper}
                    refs={stripRefs.current}
                  />
                </div>
              ) : null}

              {/* Realistic metallic twin-wire ring binding inside preserve-3d at z = 10.5px so turning pages and covers naturally swing in front of and occlude the rings */}
              <MobileWireBinding
                zClass="z-20"
                topOffsetClass="-top-[11px]"
                insetXClass="inset-x-4"
                translateZPx={10.5}
              />

              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
});
