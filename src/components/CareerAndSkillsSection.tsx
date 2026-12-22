import {ArrowUpRight, Check, Copy, Mail, MapPin, Phone} from 'lucide-react';
import {useState} from 'react';
import type {JournalData} from '../types/journal';

interface CareerAndSkillsSectionProps {
  data: JournalData;
  onDownloadCard: () => void;
}

export function CareerAndSkillsSection({data, onDownloadCard}: CareerAndSkillsSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <>
      {/* Career & Technical Matrix */}
      <section id="career" className="border-t border-white/[0.1] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
            CAREER LEDGER · {data.profile.issueSpan}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
            Experience, Education &amp; Core Stack
          </h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Timeline */}
            <div className="space-y-6">
              {data.experience.map((exp) => (
                <article
                  key={exp.id}
                  className="rounded-2xl border border-white/[0.1] bg-[#101A32] p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-white">{exp.role}</h3>
                    <span className="font-mono-tech text-xs text-[#E5B85C]">{exp.period}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#9DB0D4]">
                    {exp.companyUrl ? (
                      <a
                        href={exp.companyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 hover:text-white transition-colors"
                      >
                        {exp.company}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      exp.company
                    )}
                    {exp.companyDetail ? ` · ${exp.companyDetail}` : ''}
                  </p>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {exp.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Skill Matrix + Education + Certifications */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/[0.1] bg-[#101A32] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Engineering Skill Matrix
                </h3>
                <div className="mt-5 space-y-5">
                  {data.skillGroups.map((group) => (
                    <div key={group.id} className="border-t border-white/[0.08] pt-4 first:border-t-0 first:pt-0">
                      <p className="font-mono-tech text-xs text-[#E5B85C]">{group.title}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#D1DCF0]">
                        {group.items.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#101A32] p-6">
                <h3 className="font-display text-lg font-semibold text-white">Education</h3>
                <div className="mt-4 space-y-4">
                  {data.education.map((edu) => (
                    <div key={edu.degree} className="border-t border-white/[0.08] pt-3 first:border-t-0 first:pt-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{edu.degree}</p>
                        <span className="font-mono-tech text-xs text-[#E5B85C] shrink-0">
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#9DB0D4]">{edu.institution}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#101A32] p-6">
                <h3 className="font-display text-lg font-semibold text-white">
                  Industrial Certifications
                </h3>
                <div className="mt-4 space-y-3">
                  {data.certifications.map((cert) => (
                    <div key={cert.title} className="border-t border-white/[0.08] pt-3 first:border-t-0 first:pt-0">
                      <p className="text-sm font-medium text-white">{cert.title}</p>
                      <p className="mt-0.5 text-xs text-[#9DB0D4]">{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Contact */}
      <section id="contact" className="border-t border-white/[0.1] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="journal-guilloche grid items-center gap-8 rounded-2xl border border-[#E5B85C]/30 bg-[#101A32] p-8 sm:p-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
                DIRECT DISPATCH · {data.profile.location.toUpperCase()}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
                Build Safety-Critical Hardware &amp; Firmware Together
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                {data.profile.objective}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${data.profile.email}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5B85C] px-5 py-2.5 text-xs font-semibold text-[#0A1224] transition-colors hover:bg-[#F3CF7A]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email {data.profile.shortName}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.16] bg-[#0A1224]/70 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#E5B85C]"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  {copiedEmail ? 'Email Copied' : 'Copy Email'}
                </button>
                <button
                  type="button"
                  onClick={onDownloadCard}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.16] bg-[#0A1224]/70 px-4 py-2.5 text-xs font-medium text-[#E5B85C] transition-colors hover:border-[#E5B85C]"
                >
                  Download Journal Card (PNG)
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-white/[0.1] bg-[#0A1224]/85 p-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B85C]" aria-hidden="true" />
                <div>
                  <span className="block font-mono-tech text-[10px] text-[#8CA0C7]">EMAIL</span>
                  <a
                    href={`mailto:${data.profile.email}`}
                    className="text-[#F1F4FA] hover:text-[#E5B85C] transition-colors"
                  >
                    {data.profile.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B85C]" aria-hidden="true" />
                <div>
                  <span className="block font-mono-tech text-[10px] text-[#8CA0C7]">PHONE</span>
                  <a
                    href={`tel:${data.profile.phone.replace(/\s+/g, '')}`}
                    className="font-mono-tech text-[#F1F4FA] hover:text-[#E5B85C] transition-colors"
                  >
                    {data.profile.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B85C]" aria-hidden="true" />
                <div>
                  <span className="block font-mono-tech text-[10px] text-[#8CA0C7]">LOCATION &amp; LANGUAGES</span>
                  <p className="text-[#F1F4FA]">
                    {data.profile.location} · {data.profile.languages.join(', ')}
                  </p>
                </div>
              </div>
              <div className="border-t border-white/[0.08] pt-3">
                <a
                  href={data.profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#E5B85C] hover:underline"
                >
                  linkedin.com/in/{data.profile.linkedinHandle}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
