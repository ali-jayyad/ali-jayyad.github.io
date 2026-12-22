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
      className="group leather-cover relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-r-[18px] rounded-l-[4px] border border-[#9E704B]/35 px-7 py-7 text-left shadow-[inset_0_1px_1.5px_rgba(255,228,195,0.22),inset_-4px_-4px_14px_rgba(16,8,4,0.62)] sm:px-9 sm:py-8"
    >
      {/* Subtle GPU-composited sheen reacting to mouse hover */}
      <div
        aria-hidden="true"
        style={{
          transform: 'translate3d(var(--sheen-tx, -7.5%), var(--sheen-ty, -11%), 0)',
        }}
        className="pointer-events-none absolute -inset-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,220,180,0.18)_0%,rgba(190,130,82,0.06)_34%,transparent_64%)] transition-transform duration-150 ease-out"
      />

      {/* Pressed Bookbinding Brown Leather Spine Hinge & Dual Crease Grooves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-[#24130A]/90 via-[#593520]/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-5 w-[2.5px] bg-gradient-to-r from-[#1A0D06]/90 via-[#2E190D]/80 to-[#A3744F]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-7.5 w-[2px] bg-gradient-to-r from-[#1E0F07]/78 via-[#7C5236]/35 to-transparent"
      />

      {/* Subtle outer edge highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-14 w-14 rounded-tr-[18px] bg-gradient-to-bl from-amber-100/10 via-transparent to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-14 w-14 rounded-br-[18px] bg-gradient-to-tl from-black/35 via-transparent to-transparent"
      />

      {/* Top Foil-Stamped Header Row */}
      <div className="relative z-10 flex items-center justify-between gap-2 pl-6 pt-0.5 font-mono-tech text-[9.5px] font-semibold tracking-[0.18em] text-[#E6CE9E]/85">
        <span className="[text-shadow:0_1px_2px_rgba(18,9,4,0.85)]">MAJ STUDIO</span>
        <span className="[text-shadow:0_1px_2px_rgba(18,9,4,0.85)]">2026</span>
      </div>

      {/* Clean Logo-Free Embossed Journal Title */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center pl-5 text-center">
        <h1 className="font-display-condensed text-[38px] font-extrabold leading-[0.9] tracking-[0.02em] text-[#ECD4A6] [text-shadow:0_2px_3px_rgba(18,9,4,0.85)] sm:text-[44px]">
          <span className="block">MUHAMMAD ALI</span>
          <span className="block">JAYYAD JOURNAL</span>
        </h1>
        <p className="mt-4 font-serif-book text-[12px] tracking-wide text-[#DEC699]/80 [text-shadow:0_1px_2px_rgba(18,9,4,0.75)] sm:text-[13px]">
          {profile.title}
        </p>
      </div>

      {/* Quiet Bottom Foil Colophon */}
      <div className="relative z-10 flex items-center justify-between pl-6 pb-0.5 font-mono-tech text-[8.5px] tracking-[0.18em] text-[#DEC699]/68">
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
    <div className="leather-cover relative flex h-full w-full flex-col justify-between overflow-hidden rounded-l-[18px] rounded-r-[4px] border border-[#9E704B]/35 px-7 py-7 shadow-[inset_0_1px_1.5px_rgba(255,228,195,0.22),inset_4px_-4px_14px_rgba(16,8,4,0.62)] sm:px-9 sm:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#24130A]/90 via-[#593520]/42 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-5 w-[2.5px] bg-gradient-to-l from-[#1A0D06]/90 via-[#2E190D]/80 to-[#A3744F]/35"
      />

      <div className="relative z-10 flex items-center justify-between pr-6 font-mono-tech text-[9.5px] tracking-widest text-[#E6CE9E]/80">
        <span>{profile.journalSerial}</span>
        <span>{profile.issueSpan}</span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5 pr-4 text-center">
        <span className="font-mono-tech text-[10.5px] tracking-[0.2em] text-[#ECD4A6] [text-shadow:0_1px_2px_rgba(18,9,4,0.8)]">
          {profile.name.toUpperCase()} JOURNAL
        </span>
        {onFlipBack && onRestart ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onFlipBack}
              className="rounded-full border border-[#ECD4A6]/40 bg-black/20 px-4 py-1.5 font-mono-tech text-[11px] text-[#F7EAD2] transition-colors hover:bg-black/35"
            >
              ← Back Inside
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-full bg-[#ECD4A6] px-4 py-1.5 font-mono-tech text-[11px] font-semibold text-[#2E1A0E] shadow-sm transition-colors hover:bg-[#F5E4C3]"
            >
              Front Cover
            </button>
          </div>
        ) : null}
      </div>

      <div className="relative z-10 pr-6 text-center font-mono-tech text-[8.5px] tracking-[0.18em] text-[#DEC699]/55">
        {profile.location.toUpperCase()}
      </div>
    </div>
  );
});
