import {memo} from 'react';
import type {EngineeringProject} from '../types/journal';
import {ProjectBrainstormDoodle} from './ProjectBrainstormDoodle';
import {ProjectSketchCard} from './ProjectSketchCard';

export const ProjectLeftPage = memo(function ProjectLeftPage({
  project,
}: {
  project: EngineeringProject;
  totalProjects?: number;
  spreadNumber?: number;
}) {
  const variant = (project.index - 1) % 4;

  const leftTheme =
    variant === 0
      ? {
          bg: 'paper-grain-cobalt text-white',
          title: 'text-[#E9C44B]',
          muted: 'text-white/90',
          badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
          rule: 'border-white/28',
        }
      : variant === 1
        ? {
            bg: 'paper-grain-coral text-[#1D1E1C]',
            title: 'text-[#1D1E1C]',
            muted: 'text-[#1D1E1C]/88',
            badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
            rule: 'border-[#1D1E1C]/28',
          }
        : variant === 2
          ? {
              bg: 'paper-grain-gold text-[#1D1E1C]',
              title: 'text-[#1D1E1C]',
              muted: 'text-[#1D1E1C]/88',
              badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
              rule: 'border-[#1D1E1C]/28',
            }
          : {
              bg: 'paper-grain-cream text-[#1D1E1C]',
              title: 'text-[#3C53E6]',
              muted: 'text-[#5A574E]',
              badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
              rule: 'border-[#CFC8B8]',
            };

  return (
    <div
      className={`${leftTheme.bg} relative flex h-full w-full flex-col justify-between overflow-hidden p-5 max-[959px]:h-auto max-[959px]:justify-start max-[959px]:overflow-visible max-[959px]:px-5 max-[959px]:py-5 sm:p-6 xl:p-7`}
    >
      {/* Realistic subtle outer paper edge highlight & inner spine-gutter curvature shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-5 bg-gradient-to-r from-black/[0.08] via-black/[0.02] to-transparent min-[960px]:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-9 bg-gradient-to-l from-black/[0.18] via-black/[0.06] to-transparent min-[960px]:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-white/25"
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col max-[959px]:flex-none">
        <div className="shrink-0 flex items-baseline justify-between gap-2">
          <span
            className={`font-display-condensed text-[1.78rem] font-extrabold leading-none tracking-tight sm:text-[2.15rem] ${leftTheme.title}`}
          >
            Project #{String(project.index).padStart(2, '0')}
          </span>
          {project.period ? (
            <span className={`font-mono-tech text-[13.5px] tracking-wider sm:text-[14.5px] ${leftTheme.muted}`}>
              {project.period}
            </span>
          ) : null}
        </div>

        <div className="mt-2 shrink-0">
          <span className={`font-mono-tech text-[13px] font-semibold uppercase tracking-[0.09em] sm:text-[13.5px] ${leftTheme.muted}`}>
            {project.domain}
          </span>
        </div>

        <h2
          className={`mt-1.5 shrink-0 font-display-condensed text-[1.92rem] font-extrabold leading-[1.03] tracking-tight sm:text-[2.25rem] text-balance ${leftTheme.title}`}
        >
          {project.title}
        </h2>
        <p className={`mt-1.5 shrink-0 font-serif-book text-[16.5px] leading-[1.3] sm:text-[17.5px] ${leftTheme.muted}`}>
          {project.subtitle}
        </p>

        <div className="my-3 flex min-h-0 flex-1 items-center max-[959px]:my-4 max-[959px]:h-[168px] max-[959px]:flex-none">
          <ProjectSketchCard project={project} />
        </div>
      </div>

      <div className={`relative z-10 mt-2 shrink-0 border-t ${leftTheme.rule} pt-2.5 space-y-1.5`}>
        <div className="flex items-baseline justify-between gap-3 text-[14.5px] min-[960px]:text-[15.5px] sm:text-[15px]">
          <span className={`shrink-0 font-mono-tech text-[12px] tracking-[0.06em] min-[960px]:text-[12.5px] ${leftTheme.muted}`}>PRIMARY SILICON</span>
          <span className="font-mono-tech text-right font-semibold">{project.primaryMcu}</span>
        </div>
        <div className="flex items-baseline justify-between gap-3 text-[14.5px] min-[960px]:text-[15.5px] sm:text-[15px]">
          <span className={`shrink-0 font-mono-tech text-[12px] tracking-[0.06em] min-[960px]:text-[12.5px] ${leftTheme.muted}`}>BUS &amp; LINKS</span>
          <span className="font-mono-tech text-right max-[959px]:whitespace-normal min-[960px]:max-w-[65%] min-[960px]:truncate">{project.connectivityLabel}</span>
        </div>
        {project.organization ? (
          <div className="flex items-baseline justify-between gap-3 text-[14.5px] min-[960px]:text-[15.5px] sm:text-[15px]">
            <span className={`shrink-0 font-mono-tech text-[12px] tracking-[0.06em] min-[960px]:text-[12.5px] ${leftTheme.muted}`}>ORGANIZATION</span>
            <span className="font-serif-book text-right max-[959px]:whitespace-normal min-[960px]:truncate">{project.organization}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
});

export const ProjectRightPage = memo(function ProjectRightPage({
  project,
  totalProjects,
  nextProject,
  onPrev,
  onNext,
  onOpenFullSheet,
}: {
  project: EngineeringProject;
  totalProjects: number;
  nextProject?: EngineeringProject | null;
  onPrev: () => void;
  onNext: () => void;
  onOpenFullSheet: (project: EngineeringProject) => void;
}) {
  const nextLabel = nextProject
    ? `Project #${String(nextProject.index).padStart(2, '0')} →`
    : project.index < totalProjects
      ? `Project #${String(project.index + 1).padStart(2, '0')} →`
      : 'Summary & Contact →';

  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col justify-between overflow-hidden p-5 text-[#1D1E1C] max-[959px]:h-auto max-[959px]:justify-start max-[959px]:overflow-visible max-[959px]:px-5 max-[959px]:pt-5 max-[959px]:pb-6 sm:p-5 xl:p-7">
      {/* Realistic open-book inner spine-gutter shadow & subtle outer right paper edge shade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-9 bg-gradient-to-r from-[#2D2114]/[0.16] via-[#2D2114]/[0.05] to-transparent min-[960px]:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-4 bg-gradient-to-l from-[#3C2E1E]/[0.08] to-transparent min-[960px]:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-white/45"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-8 right-3 font-mono-tech text-[12px] tracking-[0.22em] text-[#7D796E]/80 vertical-perforation"
      >
        PROJECT {String(project.index).padStart(2, '0')}
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col pr-0 max-[959px]:flex-none sm:pl-2 sm:pr-7">
        <div className="shrink-0 flex flex-col gap-0.5">
          <span className="font-mono-tech text-[13.5px] font-semibold leading-snug tracking-[0.09em] text-[#3C53E6] sm:text-[14.5px] xl:text-[15.5px]">
            {project.roleLabel.toUpperCase()}
          </span>
          {project.evidenceStatus ? (
            <span className="font-mono-tech text-[12px] leading-snug text-[#646056] xl:text-[12.5px]">
              {project.evidenceStatus}
            </span>
          ) : null}
        </div>

        <p className="mt-2.5 shrink-0 font-serif-book text-[17.5px] leading-[1.46] text-[#1D1E1C] min-[960px]:text-[20.5px] min-[960px]:leading-[1.42] xl:mt-3 xl:text-[22.5px] xl:leading-[1.44]">
          {project.summary}
        </p>

        <div className="mt-3 shrink-0 grid grid-cols-2 gap-x-5 gap-y-2.5 border-y border-[#D3CCBC] py-2.5 xl:mt-3.5 xl:gap-y-2.5 xl:py-3">
          {project.metrics.slice(0, 4).map((m) => (
            <div key={m.label} className="min-w-0">
              <span className="block font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#6C685D] min-[960px]:text-[11.5px] xl:text-[12.5px]">
                {m.label}
              </span>
              <span className="mt-0.5 block font-mono-tech text-[15px] font-semibold leading-snug text-[#1D1E1C] tabular-nums min-[960px]:text-[15.5px] xl:text-[17.5px]">
                {m.value}
              </span>
            </div>
          ))}
        </div>

        {/* Unique hand-drawn project planning, functionality flow & challenge doodles */}
        <div className="mt-2.5 flex min-h-0 flex-1 items-center max-[959px]:my-3 max-[959px]:h-[126px] max-[959px]:flex-none xl:mt-3">
          <ProjectBrainstormDoodle project={project} />
        </div>
      </div>

      <div className="relative z-10 mt-2 shrink-0 flex flex-wrap items-center justify-between gap-2 border-t border-[#D3CCBC] pt-2.5 pb-0.5 sm:pl-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex min-h-[42px] items-center rounded px-2 font-mono-tech text-[14.5px] text-[#5B5850] transition-colors hover:text-[#1D1E1C] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6] min-[960px]:min-h-0 min-[960px]:px-0"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => onOpenFullSheet(project)}
            className="inline-flex min-h-[42px] items-center rounded border border-[#1D1E1C]/26 bg-white/88 px-3.5 py-1.5 font-mono-tech text-[14px] font-medium text-[#1D1E1C] shadow-[0_1px_2px_rgba(24,18,12,0.08)] transition-all hover:border-[#3C53E6] hover:text-[#3C53E6] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6] min-[960px]:min-h-0 min-[960px]:px-3 min-[960px]:py-1"
          >
            Full Tech Sheet
          </button>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex min-h-[42px] items-center px-1 font-mono-tech text-[15px] font-semibold text-[#1D1E1C] underline decoration-[#3C53E6] decoration-2 underline-offset-4 transition-colors hover:text-[#3C53E6] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3C53E6] min-[960px]:min-h-0 min-[960px]:px-0"
        >
          {nextLabel}
        </button>
      </div>
    </div>
  );
});
