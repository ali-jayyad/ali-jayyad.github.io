import {ArrowUpRight, Check, Copy, Download, Mail, Phone} from 'lucide-react';
import {useState} from 'react';
import type {JournalData} from '../types/journal';
import {MotifGlyph} from './EngineeringSealSvg';

export function ContactLeftPage({
  data,
  spreadNumber,
}: {
  data: JournalData;
  spreadNumber: number;
}) {
  const {projects, experience} = data;

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] sm:p-8">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-wider">
          <span className="rounded bg-[#1D1E1C] px-1.5 py-0.5 text-[10px] font-semibold text-[#F2EFE8]">
            № {String(spreadNumber).padStart(2, '0')}
          </span>
          <span>SUMMARY &amp; CONTACT</span>
        </div>

        <h2 className="mt-4 font-serif-book text-2xl leading-snug text-[#1D1E1C]">
          Engineering career,
          <br />
          by the numbers.
        </h2>

        <div className="mt-4 divide-y divide-[#D6D0C2] border-y border-[#D6D0C2]">
          <div className="flex items-center justify-between py-2">
            <span className="font-display-condensed text-5xl font-bold text-[#1D1E1C] tabular-nums">
              {projects.length}
            </span>
            <span className="rounded-md bg-[#C85B63] px-3 py-1 font-serif-book text-xs font-medium text-white">
              projects built
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="font-display-condensed text-5xl font-bold text-[#1D1E1C] tabular-nums">
              9+
            </span>
            <span className="rounded-md bg-[#DFC34B] px-3 py-1 font-serif-book text-xs font-medium text-[#1D1E1C]">
              years embedded
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="font-display-condensed text-5xl font-bold text-[#1D1E1C] tabular-nums">
              {experience.length}
            </span>
            <span className="rounded-md bg-[#56B89D] px-3 py-1 font-serif-book text-xs font-medium text-[#1D1E1C]">
              engineering roles
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 shrink-0 rounded-md border border-[#D4CEC0] bg-white/80 p-3.5 shadow-sm">
        <div className="flex items-center justify-between font-mono-tech text-[9px] text-[#5C5950]">
          <span>CORE SILICON &amp; STACK</span>
          <span>● ● ● ●</span>
        </div>
        <div className="mt-2 flex items-center gap-2.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#3C53E6]/35 bg-[#3C53E6]/10">
            <MotifGlyph motif="microchip" color="#3C53E6" />
          </div>
          <div>
            <p className="font-display-condensed text-sm font-bold text-[#1D1E1C]">
              STM32H7 · ESP32 · nRF52 · TI AFE
            </p>
            <p className="font-mono-tech text-[9px] text-[#626058]">
              FreeRTOS · Zephyr · Altium · PX4 · AWS IoT
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactRightPage({
  data,
  onDownloadCard,
  onNext,
}: {
  data: JournalData;
  onDownloadCard: () => void;
  onNext: () => void;
}) {
  const {profile} = data;
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = profile.email;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
      } catch {
        // Ignore if clipboard access is fully blocked
      }
    }
  };

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-8 right-3 font-mono-tech text-[11px] text-[#7D796E] vertical-perforation"
      >
        BUILDER JOURNAL
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 sm:pr-7">
        <h2 className="font-display-condensed text-5xl font-extrabold leading-[0.9] tracking-tight text-[#D95353] sm:text-6xl">
          LET&apos;S BUILD
          <br />
          TOGETHER?
        </h2>

        <div className="mt-4 space-y-2 border-t border-[#D6D0C2] pt-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 font-mono-tech font-medium text-[#1D1E1C] hover:text-[#3C53E6]"
            >
              <Mail className="h-3.5 w-3.5 text-[#3C53E6]" />
              {profile.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy email address ${profile.email}`}
              className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#5C5950] hover:text-[#1D1E1C]"
            >
              {copiedEmail ? <Check className="h-3 w-3 text-[#2C8C7C]" /> : <Copy className="h-3 w-3" />}
              {copiedEmail ? 'Copied' : 'Copy'}
            </button>
          </div>

          <a
            href={`tel:${profile.phone.replace(/\s+/g, '')}`}
            className="flex items-center gap-2 font-mono-tech text-[#1D1E1C] hover:text-[#3C53E6]"
          >
            <Phone className="h-3.5 w-3.5 text-[#3C53E6]" />
            {profile.phone}
          </a>

          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tech text-[#3C53E6] hover:underline"
          >
            linkedin.com/in/{profile.linkedinHandle}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onDownloadCard}
            className="inline-flex items-center gap-2 rounded-md bg-[#1D1E1C] px-4 py-2 font-mono-tech text-xs font-semibold text-[#F2EFE8] hover:bg-[#3C53E6]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Journal Card (PNG)
          </button>
        </div>
      </div>

      <div className="mt-3 shrink-0 flex items-end justify-between gap-4 border-t border-[#D6D0C2] pt-3">
        <div className="rotate-[-6deg] rounded-sm border-2 border-[#1D1E1C] px-3 py-1.5 text-center font-mono-tech text-[#1D1E1C]">
          <span className="block text-[7px] tracking-widest">MUHAMMAD ALI JAYYAD</span>
          <span className="block font-display-condensed text-base font-extrabold leading-none">
            OPEN TO BUILD
          </span>
          <span className="block text-[7px] tracking-widest">LAHORE · REMOTE</span>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#B98D26] bg-gradient-to-br from-[#F4DB7D] via-[#D9AE42] to-[#A87D1D] text-center text-[#3D2C06] shadow-md">
            <span className="font-mono-tech text-[6px] font-bold tracking-wider">VERIFIED</span>
            <span className="font-display-condensed text-lg font-extrabold leading-none">2026</span>
            <span className="font-mono-tech text-[6px]">24 BUILDS</span>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="font-mono-tech text-xs font-semibold text-[#1D1E1C] underline decoration-[#D95353] decoration-2 underline-offset-4 hover:text-[#3C53E6]"
          >
            Close Back Cover →
          </button>
        </div>
      </div>
    </div>
  );
}
