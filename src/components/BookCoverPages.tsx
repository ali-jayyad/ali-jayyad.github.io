import {memo} from 'react';
import type {JournalProfile} from '../types/journal';

export const FrontCoverPage = memo(function FrontCoverPage({
  profile,
  onOpen,
}: {
  profile: JournalProfile;
  onOpen?: () => void;
}) {
  return (
    <div
      onClick={onOpen}
      role={onOpen ? 'button' : undefined}
      tabIndex={onOpen ? 0 : undefined}
      onKeyDown={
        onOpen
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
      aria-label="Open Muhammad Ali Jayyad Journal"
      className="group leather-cover relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-r-[18px] rounded-l-[4px] border border-[#9E704B]/38 px-5 py-6 text-left shadow-[inset_0_1px_1.5px_rgba(255,228,195,0.26),inset_-4px_-4px_14px_rgba(16,8,4,0.62)] transition-transform duration-150 ease-out min-[960px]:active:scale-[0.992] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E3C48E] max-[959px]:rounded-[13px] max-[959px]:border-0 max-[959px]:ring-[4px] max-[959px]:ring-inset max-[959px]:ring-[#3E2517] max-[959px]:px-6 max-[959px]:py-7 max-[959px]:shadow-[inset_0_1px_2px_rgba(255,234,204,0.24),inset_-2px_-3px_12px_rgba(16,8,4,0.42)] sm:px-7 sm:py-7"
    >
      {/* Subtle GPU-composited sheen reacting to mouse hover */}
      <div
        aria-hidden="true"
        style={{
          transform: 'translate3d(var(--sheen-tx, -7.5%), var(--sheen-ty, -11%), 0)',
        }}
        className="pointer-events-none absolute -inset-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,224,184,0.21)_0%,rgba(196,136,86,0.08)_36%,transparent_66%)] transition-transform duration-200 ease-out max-[959px]:bg-[radial-gradient(circle_at_center,rgba(255,232,198,0.32)_0%,rgba(218,158,104,0.14)_42%,transparent_72%)]"
      />

      {/* Pressed Bookbinding Brown Leather Spine Hinge & Dual Crease Grooves (Desktop left spine) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#24130A]/92 via-[#593520]/44 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 left-5 w-[2.5px] bg-gradient-to-r from-[#1A0D06]/92 via-[#2E190D]/80 to-[#B8845A]/44"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 left-7.5 w-[2px] bg-gradient-to-r from-[#1E0F07]/78 via-[#8A5D3E]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 left-0 w-[1.5px] bg-gradient-to-b from-[#F5DCBA]/28 via-[#D4A676]/14 to-transparent"
      />
      {/* Top Binding Shadow Seam under Wire Rings (Mobile only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#24130A]/65 via-[#593520]/22 to-transparent min-[960px]:hidden"
      />

      {/* Subtle outer edge highlights, leather corner patina & recessed saddle stitching */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute top-0 right-0 h-16 w-16 rounded-tr-[18px] bg-gradient-to-bl from-[#f0c794]/14 via-[#c98b54]/5 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute right-0 bottom-0 h-16 w-16 rounded-br-[18px] bg-gradient-to-tl from-[#120703]/45 via-[#2a1308]/16 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-3 right-2.5 left-9 rounded-r-[12px] border border-l-0 border-dashed border-[#d9aa78]/18 max-[959px]:top-9 max-[959px]:bottom-2.5 max-[959px]:inset-x-2.5 max-[959px]:rounded-[8px] max-[959px]:border-l max-[959px]:border-[#eab985]/26"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-r-[18px] rounded-l-[4px] bg-[radial-gradient(ellipse_82%_76%_at_48%_44%,transparent_54%,rgba(16,7,3,0.28)_100%)] max-[959px]:rounded-[12px] max-[959px]:bg-[radial-gradient(ellipse_86%_80%_at_50%_42%,rgba(255,224,186,0.12)_0%,transparent_58%,rgba(16,7,3,0.16)_100%)]"
      />

      {/* Lamp-coupled tungsten left-spine rim sheen & unlit cool ambient falloff */}
      <div
        aria-hidden="true"
        data-testid="book-lamp-rim"
        className="book-lamp-rim pointer-events-none absolute inset-0 z-[5] rounded-r-[18px] rounded-l-[4px] max-[959px]:rounded-[12px]"
      />
      <div
        aria-hidden="true"
        className="book-hover-rim-sweep pointer-events-none absolute inset-0 z-[5] rounded-r-[18px] rounded-l-[4px] max-[959px]:rounded-[12px]"
      />
      <div
        aria-hidden="true"
        data-testid="book-lamp-off-dim"
        className="book-lamp-off-dim pointer-events-none absolute inset-0 z-[6] rounded-r-[18px] rounded-l-[4px] max-[959px]:rounded-[12px]"
      />

      {/* Top Blind-Debossed Header Row */}
      <div className="leather-deboss-meta relative z-10 flex items-center justify-between gap-2 pl-6 pt-0.5 max-[959px]:pl-0 max-[959px]:pt-7 font-cover-mono text-[14px] font-semibold tracking-[0.14em] max-[959px]:text-[#241106]/95 max-[959px]:[text-shadow:0_1px_0_rgba(244,204,158,0.68),0_-0.8px_0.8px_rgba(4,1,0,0.95)] sm:text-[17px] sm:tracking-[0.16em]">
        <span>MAJ STUDIO</span>
        <span>2026</span>
      </div>

      {/* Natural Heat-Stamped Blind-Debossed Leather Title */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pl-4 max-[959px]:pl-0 text-center">
        <div className="relative inline-block">
          {/* Recessed bevel shadow & catchlight rim stamped directly into the hide */}
          <h1 className="leather-deboss-title font-cover-display text-[44px] font-extrabold leading-[0.91] tracking-[0.025em] min-[400px]:text-[50px] sm:text-[68px] xl:text-[74px]">
            <span className="block whitespace-nowrap">MUHAMMAD ALI</span>
            <span className="block">JAYYAD</span>
          </h1>
          {/* Subtle top-to-bottom interior cavity shading so real leather grain breathes through */}
          <div
            aria-hidden="true"
            className="leather-deboss-title-fill pointer-events-none absolute inset-0 select-none font-cover-display text-[44px] font-extrabold leading-[0.91] tracking-[0.025em] min-[400px]:text-[50px] sm:text-[68px] xl:text-[74px]"
          >
            <span className="block whitespace-nowrap">MUHAMMAD ALI</span>
            <span className="block">JAYYAD</span>
          </div>
        </div>

        {/* Pressed blind-tooled hairline rule */}
        <div
          aria-hidden="true"
          className="mt-4 h-[2px] w-28 rounded-full bg-[#180B04]/72 shadow-[0_1px_0_rgba(212,158,108,0.28),0_-0.5px_0.5px_rgba(6,2,0,0.85)] max-[959px]:bg-[#180B04]/82 max-[959px]:shadow-[0_1px_0_rgba(242,198,148,0.52),0_-0.6px_0.6px_rgba(6,2,0,0.92)]"
        />

        <p className="leather-deboss-sub mt-3.5 font-cover-serif text-[18px] font-semibold leading-snug tracking-[0.02em] max-[959px]:text-[#1e0c03]/95 sm:text-[23px]">
          {profile.title}
        </p>
      </div>

      {/* Quiet Bottom Blind-Debossed Colophon */}
      <div className="leather-deboss-meta relative z-10 flex items-center justify-between gap-3 pl-6 pb-0.5 max-[959px]:pl-0 font-cover-mono text-[12px] font-semibold tracking-[0.11em] max-[959px]:text-[#241106]/95 max-[959px]:[text-shadow:0_1px_0_rgba(244,204,158,0.68),0_-0.8px_0.8px_rgba(4,1,0,0.96)] sm:text-[16px] sm:tracking-[0.14em]">
        <span>{profile.journalSerial}</span>
        <span>{profile.issueSpan}</span>
      </div>
    </div>
  );
});

export const BackCoverPage = memo(function BackCoverPage({
  profile,
  onFlipBack,
  onRestart,
}: {
  profile: JournalProfile;
  onFlipBack?: () => void;
  onRestart?: () => void;
}) {
  return (
    <div className="leather-cover relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[18px] rounded-r-[4px] border border-[#9E704B]/35 px-7 py-7 shadow-[inset_0_1px_1.5px_rgba(255,228,195,0.22),inset_4px_-4px_14px_rgba(16,8,4,0.62)] max-[959px]:rounded-[13px] max-[959px]:border-0 max-[959px]:ring-[4px] max-[959px]:ring-inset max-[959px]:ring-[#3E2517] max-[959px]:px-6 max-[959px]:py-7 sm:px-9 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#24130A]/90 via-[#593520]/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[960px]:block absolute inset-y-0 right-5 w-[2.5px] bg-gradient-to-l from-[#1A0D06]/90 via-[#2E190D]/80 to-[#A3744F]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#24130A]/65 via-[#593520]/22 to-transparent min-[960px]:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-3 left-2.5 right-9 rounded-l-[12px] border border-r-0 border-dashed border-[#d9aa78]/16 max-[959px]:top-9 max-[959px]:bottom-2.5 max-[959px]:inset-x-2.5 max-[959px]:rounded-[8px] max-[959px]:border-r"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-l-[18px] rounded-r-[4px] bg-[radial-gradient(ellipse_82%_76%_at_52%_46%,transparent_54%,rgba(16,7,3,0.3)_100%)] max-[959px]:rounded-[12px]"
      />

      {/* Lamp-coupled tungsten left-edge rim sheen & unlit cool ambient falloff */}
      <div
        aria-hidden="true"
        data-testid="book-lamp-rim-back"
        className="book-lamp-rim pointer-events-none absolute inset-0 z-[5] rounded-l-[18px] rounded-r-[4px] max-[959px]:rounded-[12px]"
      />
      <div
        aria-hidden="true"
        className="book-lamp-off-dim pointer-events-none absolute inset-0 z-[6] rounded-l-[18px] rounded-r-[4px] max-[959px]:rounded-[12px]"
      />

      <div className="relative z-10 flex items-center justify-between pr-6 max-[959px]:pr-0 max-[959px]:pt-7 font-cover-mono text-[11px] tracking-[0.16em] text-[#E6CE9E]/85">
        <span>{profile.journalSerial}</span>
        <span>{profile.issueSpan}</span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 pr-4 max-[959px]:pr-0 text-center">
        <span className="font-cover-mono text-[13px] tracking-[0.18em] text-[#ECD4A6] [text-shadow:0_1px_2px_rgba(18,9,4,0.8)]">
          {profile.name.toUpperCase()} JOURNAL
        </span>
        {onFlipBack && onRestart ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onFlipBack}
              className="rounded-full border border-[#ECD4A6]/40 bg-black/20 px-4 py-1.5 font-cover-mono text-[12px] text-[#F7EAD2] transition-colors hover:bg-black/35"
            >
              <span className="min-[960px]:hidden">↓ Back Inside</span>
              <span className="hidden min-[960px]:inline">← Back Inside</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-full bg-[#ECD4A6] px-4 py-1.5 font-cover-mono text-[12px] font-semibold text-[#2E1A0E] shadow-sm transition-colors hover:bg-[#F5E4C3]"
            >
              Front Cover
            </button>
          </div>
        ) : null}
      </div>

      <div className="relative z-10 pr-6 max-[959px]:pr-0 text-center font-cover-mono text-[10.5px] tracking-[0.16em] text-[#DEC699]/65">
        {profile.location.toUpperCase()}
      </div>
    </div>
  );
});
