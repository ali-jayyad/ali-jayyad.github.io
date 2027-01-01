import {Printer, X} from 'lucide-react';
import {useEffect, useRef} from 'react';
import type {EngineeringProject, JournalData} from '../types/journal';

interface PrintSummaryModalProps {
  open: boolean;
  data: JournalData;
  onSelectProject?: (project: EngineeringProject) => void;
  onClose: () => void;
}

export function PrintSummaryModal({
  open,
  data,
  onSelectProject,
  onClose,
}: PrintSummaryModalProps) {
  const printBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement as HTMLElement | null;
    printBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevActive?.focus?.();
    };
  }, [onClose, open]);

  if (!open) return null;

  const {profile, keystoneMetrics, experience, skillGroups, projects, education, certifications} =
    data;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Printable portfolio summary"
      data-print-dossier-root="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#160D06]/82 p-3 sm:p-6 print:static print:block print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        className="paper-grain-cream relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#C9C0AD] text-[#1D1E1C] shadow-[0_26px_70px_rgba(0,0,0,0.52)] print:max-h-none print:max-w-none print:rounded-none print:border-0 print:bg-white print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full shrink-0 bg-[#462A1A] print:hidden" aria-hidden="true" />

        {/* Sticky Screen Toolbar */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#D6D0C2] bg-[#F1EDE4] px-5 py-3.5 sm:px-8 print:hidden">
          <div>
            <p className="font-mono-tech text-[12px] tracking-wider text-[#5C5950]">
              {profile.journalSerial} · PRINT-READY SUMMARY
            </p>
            <h2 className="font-display-condensed text-2xl font-extrabold tracking-tight text-[#1D1E1C] sm:text-3xl">
              {profile.name} — Engineering Dossier
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              ref={printBtnRef}
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1D1E1C] px-4 font-mono-tech text-[14px] font-semibold text-[#F2EFE8] transition-colors hover:bg-[#3C53E6] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print summary"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CEC6B6] bg-white/75 text-[#2E2C27] transition-colors hover:border-[#1D1E1C] hover:bg-white hover:text-[#1D1E1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="journal-page-scroll flex-1 min-h-0 overflow-y-auto px-6 py-6 sm:px-10 sm:py-8 print:overflow-visible print:p-6">
          <header className="border-b-2 border-[#1D1E1C] pb-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-tech text-[13.5px] font-semibold tracking-wider text-[#3C53E6]">
                  {profile.title} · {profile.organization}
                </p>
                <h1 className="mt-1 font-display-condensed text-4xl font-extrabold leading-none tracking-tight text-[#1D1E1C]">
                  {profile.name}
                </h1>
              </div>
              <div className="space-y-0.5 font-mono-tech text-[13.5px] text-[#3A3832] sm:text-right">
                <p>{profile.email}</p>
                <p>
                  {profile.phone} · {profile.location}
                </p>
                <p>linkedin.com/in/{profile.linkedinHandle}</p>
              </div>
            </div>
            <p className="mt-3 font-serif-book text-[16.5px] leading-relaxed text-[#2D2C28]">
              {profile.summary}
            </p>
          </header>

          {/* Keystone Summary Strip */}
          <section className="grid grid-cols-2 gap-4 border-b border-[#D6D0C2] py-4 sm:grid-cols-4">
            {keystoneMetrics.map((m) => (
              <div key={m.label}>
                <span className="block font-display-condensed text-3xl font-extrabold text-[#1D1E1C] tabular-nums">
                  {m.value}
                </span>
                <span className="block font-mono-tech text-[12.5px] font-semibold text-[#3C53E6]">
                  {m.label}
                </span>
                <span className="mt-0.5 block text-[13.5px] leading-snug text-[#5C5950]">
                  {m.detail}
                </span>
              </div>
            ))}
          </section>

          {/* Work Experience */}
          <section className="border-b border-[#D6D0C2] py-5">
            <h3 className="font-mono-tech text-[14px] font-semibold uppercase tracking-wider text-[#1D1E1C]">
              Work Experience
            </h3>
            <div className="mt-3 space-y-4">
              {experience.map((exp) => (
                <div key={exp.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display-condensed text-xl font-bold text-[#1D1E1C]">
                      {exp.role} — <span className="text-[#3C53E6]">{exp.company}</span>
                    </p>
                    <span className="font-mono-tech text-[13.5px] text-[#5C5950]">{exp.period}</span>
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[15px] leading-relaxed text-[#383631]">
                    {exp.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1D1E1C]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Core Technical Stack & Education */}
          <section className="grid gap-6 border-b border-[#D6D0C2] py-5 sm:grid-cols-2">
            <div>
              <h3 className="font-mono-tech text-[14px] font-semibold uppercase tracking-wider text-[#1D1E1C]">
                Technical Capabilities
              </h3>
              <div className="mt-2.5 space-y-2">
                {skillGroups.map((grp) => (
                  <p key={grp.id} className="text-[14.5px] leading-relaxed text-[#383631]">
                    <span className="font-mono-tech text-[12.5px] font-semibold text-[#1D1E1C]">
                      {grp.title}:{' '}
                    </span>
                    {grp.items.join(' · ')}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono-tech text-[14px] font-semibold uppercase tracking-wider text-[#1D1E1C]">
                Education &amp; Certifications
              </h3>
              <div className="mt-2.5 space-y-2 text-[14.5px] text-[#383631]">
                {education.map((edu) => (
                  <div key={edu.degree} className="flex items-baseline justify-between gap-2">
                    <span>
                      <strong className="text-[#1D1E1C]">{edu.degree}</strong> · {edu.institution}
                    </span>
                    <span className="shrink-0 font-mono-tech text-[12.5px] text-[#5C5950]">
                      {edu.period}
                    </span>
                  </div>
                ))}
                {certifications.map((cert) => (
                  <p key={cert.title} className="text-[14.5px] text-[#383631]">
                    <strong className="text-[#1D1E1C]">{cert.title}</strong> · {cert.issuer}
                  </p>
                ))}
              </div>
            </div>
          </section>

          {/* 24 Shipped & Audited Projects Index */}
          <section className="pt-5">
            <h3 className="font-mono-tech text-[14px] font-semibold uppercase tracking-wider text-[#1D1E1C]">
              Shipped Systems &amp; Engineering Builds ({projects.length})
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="break-inside-avoid rounded-lg border border-[#D6D0C2] bg-[#FAF7F2]/75 px-3.5 py-2.5 print:bg-white"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    {onSelectProject ? (
                      <button
                        type="button"
                        onClick={() => onSelectProject(p)}
                        className="text-left font-display-condensed text-[18px] font-bold leading-tight text-[#1D1E1C] hover:text-[#3C53E6] print:hover:text-[#1D1E1C]"
                      >
                        #{String(p.index).padStart(2, '0')} · {p.title}
                      </button>
                    ) : (
                      <span className="font-display-condensed text-[18px] font-bold leading-tight text-[#1D1E1C]">
                        #{String(p.index).padStart(2, '0')} · {p.title}
                      </span>
                    )}
                    <span className="shrink-0 font-mono-tech text-[12px] text-[#3C53E6]">
                      {p.primaryMcu}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-snug text-[#4A4740]">{p.subtitle}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
