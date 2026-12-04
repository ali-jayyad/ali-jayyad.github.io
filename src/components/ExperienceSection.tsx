import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { mapSkillToFilterTag } from '../utils/filterProjects';

interface ExperienceSectionProps {
  onSelectSkillFilter: (tag: string) => void;
}

export function ExperienceSection({ onSelectSkillFilter }: ExperienceSectionProps) {
  return (
    <>
      {/* Career Timeline: Sticky Role Index + Tactile Experience Cards */}
      <section id="experience" className="border-b border-white/[0.1] bg-[#0B0B0A]/45 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Sticky Index */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start space-y-8">
              <div>
                <p className="font-mono text-xs font-medium tracking-wide text-[#E5A93C]">
                  Experience
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 text-balance">
                  Where I&apos;ve Built
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  From early startup hardware prototyping to leading multidisciplinary firmware, PCB, and cloud teams delivering autonomous UAVs and production IoT devices.
                </p>
              </div>

              <nav aria-label="Career roles navigation" className="border-t border-white/[0.1] pt-5">
                <ul className="space-y-1.5">
                  {PROFILE.experience.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#role-${item.id}`}
                        className="group flex items-baseline justify-between gap-3 rounded-lg px-2.5 py-2 text-xs transition-colors hover:bg-white/[0.04]"
                      >
                        <span className="font-medium text-zinc-200 transition-colors group-hover:text-[#E5A93C] truncate">
                          {item.company}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500 shrink-0 tabular-nums">
                          {item.period}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            {/* Right Tactile Experience Cards */}
            <div className="lg:col-span-8 space-y-5">
              {PROFILE.experience.map((item, idx) => (
                <motion.article
                  key={item.id}
                  id={`role-${item.id}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="tactile-card scroll-mt-24 p-6 sm:p-7"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-zinc-50">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm font-medium text-[#E5A93C]">
                        {item.companyUrl ? (
                          <a
                            href={item.companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                          >
                            <span>{item.company}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <span>{item.company}</span>
                        )}
                        {item.companyDetail && (
                          <>
                            <span className="text-zinc-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs font-normal text-zinc-400">
                              {item.companyDetail}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-zinc-400 tabular-nums shrink-0">
                      {item.period}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
                    {item.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300"
                      >
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E5A93C]/70"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Toolbox / Core Technical Matrix */}
      <section id="skills" className="border-b border-white/[0.1] bg-[#0F1013]/55 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-[#E5A93C]">
                Toolbox
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
                What I Build With
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Select any technology below to filter the project archive by matching hardware and firmware implementations.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROFILE.skillGroups.map((group) => (
              <div key={group.id} className="tactile-card flex flex-col p-6">
                <h3 className="font-display text-base font-semibold text-zinc-100">
                  {group.title}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((skill) => {
                    const mappedTag = mapSkillToFilterTag(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => onSelectSkillFilter(mappedTag)}
                        className="group inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#191B21] px-2.5 py-1.5 font-mono text-xs text-zinc-200 transition-colors duration-150 hover:border-[#E5A93C]/70 hover:text-[#E5A93C]"
                      >
                        <span>{skill}</span>
                        <ArrowUpRight
                          className="h-3 w-3 text-zinc-500 transition-colors group-hover:text-[#E5A93C]"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Education, Training & Languages — Clean 3-Column Strip */}
      <section id="credentials" className="border-b border-white/[0.1] bg-[#0B0B0A]/45 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div>
            <p className="font-mono text-xs font-medium tracking-wide text-[#E5A93C]">
              Foundations
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
              Education, Industrial Training &amp; Languages
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-white/[0.1] pt-8 md:grid-cols-3">
            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wide text-zinc-400">
                Education
              </h3>
              <div className="mt-4 space-y-4">
                {PROFILE.education.map((edu) => (
                  <div key={edu.degree}>
                    <p className="text-sm font-medium text-zinc-100">{edu.degree}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">{edu.institution}</p>
                    <p className="mt-0.5 font-mono text-xs text-zinc-500 tabular-nums">
                      {edu.period}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wide text-zinc-400">
                Industrial Training
              </h3>
              <div className="mt-4 space-y-4">
                {PROFILE.certifications.map((cert) => (
                  <div key={cert.title}>
                    <p className="text-sm font-medium text-zinc-100">{cert.title}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wide text-zinc-400">
                Core Domains &amp; Languages
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                Autonomous UAV Systems · Medical Wearables · High-Voltage BMS · Fleet Telematics · Industrial LoRaWAN
              </p>
              <p className="mt-4 font-mono text-xs text-zinc-400">
                Languages: {PROFILE.languages.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
