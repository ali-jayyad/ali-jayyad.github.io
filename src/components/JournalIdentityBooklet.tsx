import {BookOpen, Cpu, ShieldCheck} from 'lucide-react';
import {useState} from 'react';
import type {JournalData, JournalSeal} from '../types/journal';
import {MotifGlyph} from './EngineeringSealSvg';

interface JournalIdentityBookletProps {
  data: JournalData;
  onSelectSeal: (seal: JournalSeal) => void;
  onOpenWrapped: () => void;
}

export function JournalIdentityBooklet({data, onSelectSeal, onOpenWrapped}: JournalIdentityBookletProps) {
  const [viewMode, setViewMode] = useState<'identity' | 'cover'>('identity');
  const [tilt, setTilt] = useState({rx: 0, ry: 0});
  const [imgFailed, setImgFailed] = useState(false);

  const {profile, seals} = data;
  const coverStickers = seals.slice(0, 2);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({rx: Number((-py * 5).toFixed(2)), ry: Number((px * 6).toFixed(2))});
  };

  const resetTilt = () => setTilt({rx: 0, ry: 0});

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="font-mono-tech text-xs text-[#9DB0D4]">
          {profile.journalSerial} · {profile.issueSpan}
        </span>

        <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#101A32] p-1">
          <button
            type="button"
            onClick={() => setViewMode('identity')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'identity' ? 'bg-[#E5B85C] text-[#0A1224]' : 'text-[#A9B9D9] hover:text-white'
            }`}
          >
            Identity Page
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cover')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'cover' ? 'bg-[#E5B85C] text-[#0A1224]' : 'text-[#A9B9D9] hover:text-white'
            }`}
          >
            Journal Cover
          </button>
        </div>
      </div>

      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        style={{
          transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        className="relative flex-1 overflow-hidden rounded-2xl border border-[#E5B85C]/30 bg-[#101A32] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] transition-transform duration-200 ease-out"
      >
        {viewMode === 'cover' ? (
          <div className="journal-guilloche relative flex h-full min-h-[430px] flex-col justify-between p-7 sm:p-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 to-transparent" />

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-[0.2em] text-[#E5B85C]">
                  ENGINEERING RECORD · EDITION 2026
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#E5B85C] sm:text-4xl">
                  BUILDER JOURNAL
                </h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5B85C]/40 bg-[#0A1224]/70 text-[#E5B85C]">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>

            <div className="my-6 flex flex-col items-center justify-center py-4">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-2 border-[#E5B85C]/45 bg-[#0A1224]/65 shadow-[inset_0_0_28px_rgba(229,184,92,0.14)]">
                <div className="absolute inset-2 rounded-full border border-dashed border-[#E5B85C]/35" />
                <Cpu className="h-14 w-14 text-[#E5B85C]" strokeWidth={1.5} />
              </div>
              <p className="mt-5 font-serif-editorial text-xl italic text-[#F1F4FA]">
                {profile.archetypeTitle}
              </p>
              <p className="mt-1 text-center font-mono-tech text-xs text-[#9DB0D4]">
                {profile.name} · {profile.organization}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5B85C]/20 pt-5">
              <div className="flex items-center gap-2.5">
                {coverStickers.map((seal) => (
                  <button
                    key={seal.id}
                    type="button"
                    onClick={() => onSelectSeal(seal)}
                    title={`Inspect ${seal.title}`}
                    className="flex items-center gap-2 rounded-xl border border-[#E5B85C]/40 bg-[#0A1224]/85 px-3 py-1.5 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#E5B85C]"
                  >
                    <MotifGlyph motif={seal.motif} color="#E5B85C" />
                    <span className="font-mono-tech text-[11px] text-[#F3CF7A] whitespace-nowrap">
                      {seal.code}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenWrapped}
                className="font-mono-tech text-xs font-medium text-[#E5B85C] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
              >
                Open Wrapped Recap →
              </button>
            </div>
          </div>
        ) : (
          <div className="journal-guilloche relative flex h-full min-h-[430px] flex-col justify-between p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-white/[0.1] pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#E5B85C]" aria-hidden="true" />
                <span className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
                  BUILDER JOURNAL · HOLDER RECORD
                </span>
              </div>
              <span className="font-mono-tech text-xs text-[#9DB0D4]">PK / LHE</span>
            </div>

            <div className="my-5 grid grid-cols-1 gap-5 sm:grid-cols-[124px_1fr]">
              <div className="relative h-36 w-28 overflow-hidden rounded-xl border border-[#E5B85C]/35 bg-[#0A1224] sm:h-40 sm:w-full">
                {!imgFailed && profile.portraitUrl ? (
                  <img
                    src={profile.portraitUrl}
                    alt={`${profile.name} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#162340] to-[#0A1224] p-3 text-center">
                    <span className="font-display text-2xl font-bold text-[#E5B85C]">
                      {profile.shortName
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </span>
                    <span className="mt-1 font-mono-tech text-[10px] text-[#9DB0D4]">Portrait</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div className="col-span-2">
                  <span className="block font-mono-tech text-[10px] tracking-wider text-[#8CA0C7]">
                    FULL NAME
                  </span>
                  <span className="mt-0.5 block font-display text-base font-semibold text-white">
                    {profile.name}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block font-mono-tech text-[10px] tracking-wider text-[#8CA0C7]">
                    DISCIPLINE & ORGANIZATION
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-[#E2E8F5]">
                    {profile.title} · {profile.organization}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tech text-[10px] tracking-wider text-[#8CA0C7]">
                    BASE LOCATION
                  </span>
                  <span className="mt-0.5 block text-sm text-[#D1DCF0]">{profile.location}</span>
                </div>
                <div>
                  <span className="block font-mono-tech text-[10px] tracking-wider text-[#8CA0C7]">
                    ACTIVE SPAN
                  </span>
                  <span className="mt-0.5 block font-mono-tech text-sm text-[#E5B85C]">
                    {profile.issueSpan}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="block font-mono-tech text-[10px] tracking-wider text-[#8CA0C7]">
                    BUILDER ARCHETYPE
                  </span>
                  <span className="mt-0.5 block font-serif-editorial text-sm italic text-[#F3CF7A]">
                    {profile.archetypeTitle}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0A1224]/85 px-4 py-3 font-mono-tech text-[11px] leading-relaxed tracking-wider text-[#9DB0D4] select-all overflow-x-auto">
              <div className="whitespace-nowrap">
                JRNL&lt;PAK&lt;&lt;JAYYAD&lt;MUHAMMAD&lt;ALI&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
              </div>
              <div className="whitespace-nowrap text-[#E5B85C]/90">
                {profile.journalSerial}&lt;24PRJ&lt;09YRS&lt;STM32H7&lt;ALTIUM&lt;PX4
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
