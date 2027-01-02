import {ChevronLeft, ChevronRight, List} from 'lucide-react';
import {memo, useCallback, useMemo, useRef, useState} from 'react';

export interface JournalScrubberProps {
  pageIndex: number;
  backCoverPage: number;
  totalPages: number;
  contactPage: number;
  projectPickerOpen: boolean;
  getPageLabel: (idx: number) => string;
  onFlipPrev: () => void;
  onFlipNext: () => void;
  onJumpDirect: (target: number) => void;
  onScrubToPage: (target: number) => void;
  onToggleIndex: () => void;
  onCloseIndex: () => void;
}

export const JournalScrubber = memo(function JournalScrubber({
  pageIndex,
  backCoverPage,
  totalPages,
  contactPage,
  projectPickerOpen,
  getPageLabel,
  onFlipPrev,
  onFlipNext,
  onJumpDirect,
  onScrubToPage,
  onToggleIndex,
  onCloseIndex,
}: JournalScrubberProps) {
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTargetPage, setScrubTargetPage] = useState<number | null>(null);
  const [hoverTickPage, setHoverTickPage] = useState<number | null>(null);
  const [mobileScrubberOpen, setMobileScrubberOpen] = useState(false);
  const scrubTrackRef = useRef<HTMLDivElement>(null);

  const clientXToPage = useCallback(
    (clientX: number, trackEl?: HTMLElement | null) => {
      const track = trackEl ?? scrubTrackRef.current;
      if (!track) return pageIndex;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return pageIndex;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return Math.round(ratio * backCoverPage);
    },
    [backCoverPage, pageIndex],
  );

  const requestAnimatedScrub = useCallback(
    (target: number) => {
      setScrubTargetPage(target);
      onCloseIndex();
      onScrubToPage(target);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            if (target === 0 || target === backCoverPage) navigator.vibrate(10);
          }
        } catch {
          // Ignore unsupported vibration
        }
      }
    },
    [backCoverPage, onCloseIndex, onScrubToPage],
  );

  const handleScrubPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      setIsScrubbing(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      requestAnimatedScrub(clientXToPage(e.clientX, e.currentTarget));
    },
    [clientXToPage, requestAnimatedScrub],
  );

  const handleScrubPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const p = clientXToPage(e.clientX, e.currentTarget);
      setHoverTickPage(p);
      if (!isScrubbing) return;
      e.stopPropagation();
      if (p !== scrubTargetPage) {
        requestAnimatedScrub(p);
      }
    },
    [clientXToPage, isScrubbing, requestAnimatedScrub, scrubTargetPage],
  );

  const handleScrubPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    setIsScrubbing(false);
    setScrubTargetPage(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  }, []);

  const handleScrubPointerLeave = useCallback(() => {
    if (!isScrubbing) {
      setHoverTickPage(null);
    }
  }, [isScrubbing]);

  // Precompute static tick positions & major flags once per totalPages / contactPage change
  const tickMeta = useMemo(
    () =>
      Array.from({length: totalPages}, (_, idx) => ({
        idx,
        pctStr: `${((idx / Math.max(1, backCoverPage)) * 100).toFixed(3)}%`,
        isMajor:
          idx === 0 ||
          idx === 1 ||
          idx === 2 ||
          idx === 3 ||
          idx === contactPage ||
          idx === backCoverPage,
      })),
    [backCoverPage, contactPage, totalPages],
  );

  const displayPage = isScrubbing && scrubTargetPage !== null ? scrubTargetPage : pageIndex;
  const displayRatio = (displayPage / Math.max(1, backCoverPage)) * 100;
  const tooltipPage = isScrubbing
    ? displayPage
    : hoverTickPage !== null
      ? hoverTickPage
      : null;
  const tooltipRatio =
    tooltipPage !== null ? (tooltipPage / Math.max(1, backCoverPage)) * 100 : 0;

  return (
    <nav
      aria-label="Journal page scroll bar"
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3 sm:bottom-4 sm:px-6"
    >
      <div className="pointer-events-auto relative flex w-full max-w-[548px] flex-col items-center gap-2">
        {/* Mobile expandable full-width thumb scrubber drawer */}
        {mobileScrubberOpen ? (
          <div
            data-testid="mobile-scrubber-drawer"
            className="w-full rounded-2xl border border-[#ebd09c]/36 bg-[#140c06]/92 px-4 pt-3 pb-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,244,218,0.16)] backdrop-blur-md min-[960px]:hidden"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate font-mono-tech text-[12px] font-medium text-[#f5e6ca]">
                {displayPage + 1} · {getPageLabel(displayPage)}
              </span>
              <button
                type="button"
                onClick={() => setMobileScrubberOpen(false)}
                className="shrink-0 rounded-full border border-[#e6c999]/28 px-2.5 py-0.5 font-mono-tech text-[11px] text-[#e6c999]/90 active:scale-95"
              >
                Done
              </button>
            </div>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Scroll through journal pages"
              aria-valuemin={1}
              aria-valuemax={totalPages}
              aria-valuenow={displayPage + 1}
              aria-valuetext={getPageLabel(displayPage)}
              data-testid="mobile-full-scrubber"
              onPointerDown={handleScrubPointerDown}
              onPointerMove={handleScrubPointerMove}
              onPointerUp={handleScrubPointerUp}
              onPointerCancel={handleScrubPointerUp}
              className="relative flex h-11 w-full cursor-pointer touch-none items-center"
            >
              <div className="h-[3px] w-full rounded-full bg-[#e6c999]/22" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {tickMeta.map(({idx, pctStr, isMajor}) => {
                  const isPassed = idx <= displayPage;
                  return (
                    <span
                      key={idx}
                      style={{left: pctStr}}
                      className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                        isMajor
                          ? `h-4 w-[2px] ${isPassed ? 'bg-[#ebd0a0]/90' : 'bg-[#e6c999]/45'}`
                          : `h-2 w-px ${isPassed ? 'bg-[#ebd0a0]/45' : 'bg-[#e6c999]/20'}`
                      }`}
                    />
                  );
                })}
              </div>
              <div
                style={{width: `${displayRatio.toFixed(2)}%`}}
                className="pointer-events-none absolute left-0 h-[3.5px] rounded-full bg-gradient-to-r from-[#b8843f] via-[#e4bc78] to-[#fff0cc] shadow-[0_0_12px_rgba(240,204,136,0.52)]"
              />
              <div
                style={{left: `${displayRatio.toFixed(2)}%`}}
                className={`pointer-events-none absolute h-5 w-5 -translate-x-1/2 rounded-full border border-[#fff7e8]/95 bg-gradient-to-b from-[#fff2d4] to-[#c9954b] ring-2 ring-[#120a05]/90 shadow-[0_3px_12px_rgba(0,0,0,0.7),0_0_12px_rgba(245,208,136,0.45)] transition-transform ${
                  isScrubbing ? 'scale-120' : ''
                }`}
              />
            </div>
          </div>
        ) : null}

        <div className="relative flex w-full items-center justify-between gap-2 rounded-full border border-[#ebd09c]/32 bg-[#120a05]/80 px-2.5 py-1.5 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,244,218,0.18),inset_0_-1px_0_rgba(0,0,0,0.4)] opacity-96 transition-all duration-200 hover:border-[#f2d6a0]/56 hover:bg-[#1a0f08]/88 hover:opacity-100 focus-within:border-[#f2d6a0]/56 focus-within:bg-[#1a0f08]/88 focus-within:opacity-100 md:gap-3.5 md:bg-[#120a05]/64 md:px-4.5 md:py-2 md:opacity-82">
          <button
            type="button"
            onClick={onFlipPrev}
            disabled={pageIndex <= 0}
            aria-label="Previous page"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 text-[#f0dec0] transition-colors hover:bg-[#362010] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 min-[960px]:hidden"
          >
            <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileScrubberOpen(false);
              onToggleIndex();
            }}
            aria-expanded={projectPickerOpen}
            aria-label="Open journal index"
            className="flex h-10 shrink-0 items-center gap-1 rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 px-3 font-mono-tech text-[12px] font-medium tracking-[0.06em] text-[#f4e4c7] transition-colors hover:bg-[#362010] active:scale-95 min-[960px]:hidden"
          >
            <List className="h-3.5 w-3.5 text-[#e3c48e]" aria-hidden="true" />
            <span>Index</span>
          </button>

          {/* Mobile clickable page pill opening the full-width thumb scrubber drawer */}
          <button
            type="button"
            onClick={() => {
              onCloseIndex();
              setMobileScrubberOpen((v) => !v);
            }}
            aria-expanded={mobileScrubberOpen}
            aria-label="Toggle full-width page scrubber"
            data-testid="mobile-page-pill"
            className="relative flex h-10 flex-1 flex-col items-center justify-center overflow-hidden rounded-full border border-[#e6c999]/28 bg-[#20130a]/78 px-3 transition-colors active:scale-[0.98] min-[960px]:hidden"
          >
            <span className="font-cover-mono text-[12px] font-medium tracking-[0.08em] text-[#f4e4c7] tabular-nums">
              {displayPage + 1} / {totalPages}
            </span>
            <span className="mt-1 h-[2.5px] w-full max-w-[92px] overflow-hidden rounded-full bg-[#e6c999]/20">
              <span
                style={{width: `${displayRatio.toFixed(2)}%`}}
                className="block h-full rounded-full bg-gradient-to-r from-[#b8843f] via-[#e4bc78] to-[#fff0cc]"
              />
            </span>
          </button>

          <span className="hidden w-4 shrink-0 font-mono-tech text-[12px] font-medium text-[#e8d5b5]/78 min-[960px]:inline">
            1
          </span>

          <div
            ref={scrubTrackRef}
            role="slider"
            tabIndex={0}
            aria-label="Scroll through journal pages"
            aria-valuemin={1}
            aria-valuemax={totalPages}
            aria-valuenow={displayPage + 1}
            aria-valuetext={getPageLabel(displayPage)}
            data-testid="page-scroll-slider"
            onPointerDown={handleScrubPointerDown}
            onPointerMove={handleScrubPointerMove}
            onPointerUp={handleScrubPointerUp}
            onPointerCancel={handleScrubPointerUp}
            onPointerLeave={handleScrubPointerLeave}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                e.stopPropagation();
                onFlipNext();
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                e.stopPropagation();
                onFlipPrev();
              } else if (e.key === 'Home') {
                e.preventDefault();
                e.stopPropagation();
                onJumpDirect(0);
              } else if (e.key === 'End') {
                e.preventDefault();
                e.stopPropagation();
                onJumpDirect(backCoverPage);
              }
            }}
            className="relative hidden h-6 flex-1 cursor-pointer touch-none items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3c48e]/60 min-[960px]:flex"
          >
            {/* Live hover / drag tooltip dynamically anchored inside the bar bounds */}
            {tooltipPage !== null ? (
              <div
                style={{
                  left: `${tooltipRatio.toFixed(2)}%`,
                  transform: `translateX(-${tooltipRatio.toFixed(1)}%)`,
                }}
                className="pointer-events-none absolute -top-9 max-w-[260px] truncate whitespace-nowrap rounded-full border border-[#d9b882]/25 bg-[#23150b]/92 px-3 py-1 font-mono-tech text-[12px] font-medium text-[#f6e8cf] shadow-md backdrop-blur-sm"
              >
                {tooltipPage + 1} · {getPageLabel(tooltipPage)}
              </div>
            ) : null}

            {/* Base track line */}
            <div className="h-[2px] w-full rounded-full bg-[#e6c999]/20" />

            {/* Individual page tick marks (taller major marks for section starts) */}
            <div
              aria-hidden="true"
              data-testid="page-scroll-marks"
              className="pointer-events-none absolute inset-0"
            >
              {tickMeta.map(({idx, pctStr, isMajor}) => {
                const isPassed = idx <= displayPage;
                return (
                  <span
                    key={idx}
                    style={{left: pctStr}}
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${
                      isMajor
                        ? `h-3 w-[1.5px] ${isPassed ? 'bg-[#ebd0a0]/85' : 'bg-[#e6c999]/40'}`
                        : `hidden h-1.5 w-px sm:block ${isPassed ? 'bg-[#ebd0a0]/45' : 'bg-[#e6c999]/18'}`
                    }`}
                  />
                );
              })}
            </div>

            {/* Warm brass progress fill */}
            <div
              style={{width: `${displayRatio.toFixed(2)}%`}}
              className="pointer-events-none absolute left-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#b8843f] via-[#e4bc78] to-[#fff0cc] shadow-[0_0_10px_rgba(240,204,136,0.48)]"
            />

            {/* Draggable thumb handle */}
            <div
              style={{left: `${displayRatio.toFixed(2)}%`}}
              className={`pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-[#fff7e8]/90 bg-gradient-to-b from-[#fff2d4] to-[#c9954b] ring-2 ring-[#120a05]/85 shadow-[0_2px_10px_rgba(0,0,0,0.6),0_0_10px_rgba(245,208,136,0.4)] transition-transform ${
                isScrubbing ? 'scale-125 cursor-grabbing' : 'cursor-grab hover:scale-115'
              }`}
            />
          </div>

          <span className="hidden w-11 shrink-0 text-right font-cover-mono text-[11px] font-medium tracking-[0.06em] text-[#f0dec0]/88 tabular-nums lg:inline">
            {pageIndex + 1}/{totalPages}
          </span>

          <button
            type="button"
            onClick={onFlipNext}
            disabled={pageIndex >= backCoverPage}
            aria-label="Next page"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6c999]/30 bg-[#24160b]/82 text-[#f0dec0] transition-colors hover:bg-[#362010] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 lg:hidden"
          >
            <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </nav>
  );
});
