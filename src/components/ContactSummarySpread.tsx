import {ArrowUpRight, Check, Copy, Download, Mail, Phone, Printer} from 'lucide-react';
import {memo, useState} from 'react';
import type {JournalData} from '../types/journal';

export const ContactLeftPage = memo(function ContactLeftPage({
  data,
  spreadNumber,
}: {
  data: JournalData;
  spreadNumber: number;
}) {
  const {projects, experience} = data;

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] max-[959px]:h-auto max-[959px]:overflow-visible max-[959px]:p-4 sm:p-8">
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1 max-[959px]:overflow-visible">
        <div className="flex items-center gap-2 font-mono-tech text-[13.5px] tracking-wider min-[960px]:text-[14px]">
          <span className="rounded bg-[#1D1E1C] px-2.5 py-0.5 text-[12px] font-semibold text-[#F2EFE8] min-[960px]:text-[12.5px]">
            № {String(spreadNumber).padStart(2, '0')}
          </span>
          <span className="font-semibold">SUMMARY &amp; CONTACT</span>
        </div>

        <h2 className="mt-3 font-serif-book text-[1.65rem] font-medium leading-[1.15] text-[#1D1E1C] min-[960px]:mt-5 min-[960px]:text-[2.5rem] xl:text-[2.75rem]">
          Engineering career,
          <br />
          by the numbers.
        </h2>

        <div className="mt-3.5 divide-y divide-[#D6D0C2] border-y border-[#D6D0C2] min-[960px]:mt-6">
          <div className="flex items-center justify-between py-2.5 min-[960px]:py-4 xl:py-5">
            <span className="font-display-condensed text-[2.5rem] font-extrabold leading-none text-[#1D1E1C] tabular-nums min-[960px]:text-[3.8rem] xl:text-[4.6rem]">
              {projects.length}
            </span>
            <span className="rounded-md bg-[#C85B63] px-3 py-1 font-serif-book text-[15px] font-semibold text-white min-[960px]:px-4 min-[960px]:py-1.5 min-[960px]:text-[18px] xl:text-[20px]">
              projects built
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5 min-[960px]:py-4 xl:py-5">
            <span className="font-display-condensed text-[2.5rem] font-extrabold leading-none text-[#1D1E1C] tabular-nums min-[960px]:text-[3.8rem] xl:text-[4.6rem]">
              9+
            </span>
            <span className="rounded-md bg-[#DFC34B] px-3 py-1 font-serif-book text-[15px] font-semibold text-[#1D1E1C] min-[960px]:px-4 min-[960px]:py-1.5 min-[960px]:text-[18px] xl:text-[20px]">
              years embedded
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5 min-[960px]:py-4 xl:py-5">
            <span className="font-display-condensed text-[2.5rem] font-extrabold leading-none text-[#1D1E1C] tabular-nums min-[960px]:text-[3.8rem] xl:text-[4.6rem]">
              {experience.length}
            </span>
            <span className="rounded-md bg-[#56B89D] px-3 py-1 font-serif-book text-[15px] font-semibold text-[#1D1E1C] min-[960px]:px-4 min-[960px]:py-1.5 min-[960px]:text-[18px] xl:text-[20px]">
              engineering roles
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

export const ContactRightPage = memo(function ContactRightPage({
  data,
  onDownloadCard,
  onOpenPrintSummary,
  onNext,
}: {
  data: JournalData;
  onDownloadCard: () => void;
  onOpenPrintSummary?: () => void;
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
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] max-[959px]:h-auto max-[959px]:overflow-visible max-[959px]:p-4 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-8 right-3 font-mono-tech text-[11px] text-[#7D796E] vertical-perforation"
      >
        BUILDER JOURNAL
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 max-[959px]:overflow-visible sm:pr-7">
        <h2 className="font-display-condensed text-[2.45rem] font-extrabold leading-[0.9] tracking-tight text-[#D95353] min-[960px]:text-6xl sm:text-5xl">
          LET&apos;S BUILD
          <br />
          TOGETHER?
        </h2>

        <div className="mt-3.5 space-y-1.5 border-t border-[#D6D0C2] pt-3 text-[15px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-[36px] items-center gap-2 break-all font-mono-tech font-medium text-[#1D1E1C] hover:text-[#3C53E6] sm:break-normal lg:min-h-0"
            >
              <Mail className="h-4 w-4 shrink-0 text-[#3C53E6]" />
              {profile.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label={`Copy email address ${profile.email}`}
              className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[#1D1E1C]/15 bg-white/70 px-2.5 py-1 font-mono-tech text-[12.5px] text-[#5C5950] hover:text-[#1D1E1C] lg:min-h-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0"
            >
              {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#2C8C7C]" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedEmail ? 'Copied' : 'Copy'}
            </button>
          </div>

          <a
            href={`tel:${profile.phone.replace(/\s+/g, '')}`}
            className="flex min-h-[36px] items-center gap-2 font-mono-tech text-[#1D1E1C] hover:text-[#3C53E6] lg:min-h-0"
          >
            <Phone className="h-4 w-4 shrink-0 text-[#3C53E6]" />
            {profile.phone}
          </a>

          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 font-mono-tech text-[#3C53E6] hover:underline lg:min-h-0"
          >
            linkedin.com/in/{profile.linkedinHandle}
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </a>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownloadCard}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1D1E1C] px-3.5 py-2 font-mono-tech text-[14px] font-semibold text-[#F2EFE8] transition-colors hover:bg-[#3C53E6] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6] lg:min-h-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Journal Card (PNG)
          </button>
          {onOpenPrintSummary ? (
            <button
              type="button"
              onClick={onOpenPrintSummary}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#1D1E1C]/25 bg-white/80 px-3 py-2 font-mono-tech text-[14px] font-medium text-[#1D1E1C] transition-colors hover:border-[#3C53E6] hover:text-[#3C53E6] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6] lg:min-h-0"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Summary
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-2.5 shrink-0 flex items-end justify-between gap-4 border-t border-[#D6D0C2] pt-2.5">
        <div className="rotate-[-6deg] rounded-sm border-2 border-[#1D1E1C] px-3 py-1.5 text-center font-mono-tech text-[#1D1E1C]">
          <span className="block text-[9.5px] tracking-wider">MUHAMMAD ALI JAYYAD</span>
          <span className="block font-display-condensed text-[18px] font-extrabold leading-none">
            OPEN TO BUILD
          </span>
          <span className="block text-[9.5px] tracking-wider">LAHORE · REMOTE</span>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[36px] items-center font-mono-tech text-[15.5px] font-semibold text-[#1D1E1C] underline decoration-[#D95353] decoration-2 underline-offset-4 hover:text-[#3C53E6] lg:min-h-0"
        >
          Close Back Cover →
        </button>
      </div>
    </div>
  );
});
