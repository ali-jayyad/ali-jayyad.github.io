import {Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import type {EngineeringProject, ProjectDomain} from '../types/journal';
import {ProjectCardVisual} from './ProjectCardVisual';

const DOMAIN_FILTERS: Array<'All' | ProjectDomain> = [
  'All',
  'UAV & Autonomous',
  'Power, Test & Industrial',
  'Medical & Wearables',
  'Automotive & Fleet',
  'Sports & Fitness',
  'Smart Home & IoT',
];

interface ProjectsManifestProps {
  projects: EngineeringProject[];
  onSelectProject: (project: EngineeringProject) => void;
}

export function ProjectsManifest({projects, onSelectProject}: ProjectsManifestProps) {
  const [activeDomain, setActiveDomain] = useState<'All' | ProjectDomain>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const domainMatch = activeDomain === 'All' || p.domain === activeDomain;
      if (!domainMatch) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.subtitle,
        p.primaryMcu,
        p.connectivityLabel,
        p.summary,
        ...p.technologies,
        ...p.hardware,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, activeDomain, query]);

  return (
    <section id="projects" className="border-t border-white/[0.1] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
              ENGINEERING ARCHIVE · {projects.length} DOCUMENTED BUILDS
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Hardware, Firmware &amp; IoT Manifest
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#B6C4E0] sm:text-base">
              Filter by engineering domain or search by MCU, fieldbus, or radio stack. Click any
              project entry to inspect hardware BOM, firmware stack, and deliverables.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8CA0C7]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search STM32, CAN, LoRa, BMS…"
              aria-label="Search engineering projects"
              className="h-10 w-full rounded-lg border border-white/[0.14] bg-[#101A32] pr-9 pl-10 text-sm text-white placeholder:text-[#7E92B8] focus:border-[#E5B85C] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear project search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#8CA0C7] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Segmented Filter Controls */}
        <div
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#101A32]/90 p-1.5"
          role="tablist"
          aria-label="Filter projects by engineering domain"
        >
          {DOMAIN_FILTERS.map((domain) => {
            const count =
              domain === 'All'
                ? projects.length
                : projects.filter((p) => p.domain === domain).length;
            const active = activeDomain === domain;
            return (
              <button
                key={domain}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDomain(domain)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#E5B85C] text-[#0A1224] font-semibold'
                    : 'text-[#B6C4E0] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {domain} ({count})
              </button>
            );
          })}
        </div>

        {/* Bento Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/[0.1] bg-[#101A32] p-12 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No matching engineering builds found
            </p>
            <p className="mt-1.5 text-sm text-[#9DB0D4]">
              Try clearing your search query or switching back to All domains.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveDomain('All');
                setQuery('');
              }}
              className="mt-5 rounded-lg bg-[#E5B85C] px-4 py-2 text-xs font-semibold text-[#0A1224]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => {
              const isWide = Boolean(project.featured && activeDomain === 'All' && !query);
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101A32] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E5B85C]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B85C] ${
                    isWide ? 'md:col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <ProjectCardVisual project={project} tall={Boolean(project.imageUrl)} />

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-tech text-[11px] text-[#8CA0C7]">
                        <span className="text-[#E5B85C]">{project.domain}</span>
                        {project.period ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.period}</span>
                          </>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-white group-hover:text-[#F3CF7A] transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#9DB0D4]">{project.subtitle}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] line-clamp-3">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5 text-xs">
                      <span className="font-mono-tech text-[11px] text-[#9DB0D4] truncate">
                        {project.metrics[0]?.label}: {project.metrics[0]?.value}
                      </span>
                      <span className="font-mono-tech text-[11px] font-medium text-[#E5B85C] shrink-0">
                        Inspect →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
