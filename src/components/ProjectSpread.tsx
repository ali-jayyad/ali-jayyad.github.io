import {useState} from 'react';
import type {EngineeringProject, ProjectDomain, SealMotif} from '../types/journal';
import {MotifGlyph} from './EngineeringSealSvg';

const DOMAIN_MOTIF: Record<ProjectDomain, SealMotif> = {
  'UAV & Autonomous': 'drone',
  'Power, Test & Industrial': 'battery',
  'Medical & Wearables': 'pulse',
  'Automotive & Fleet': 'actuator',
  'Sports & Fitness': 'wave',
  'Smart Home & IoT': 'cloud',
};

function DomainVectorDiagram({domain, accent}: {domain: ProjectDomain; accent: string}) {
  return (
    <div className="relative flex h-32 w-full items-center justify-between overflow-hidden rounded-xl border border-current/20 bg-black/15 px-5 py-3">
      <svg
        viewBox="0 0 240 100"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 72 H48 L66 44 H124 L142 22 H190 L208 54 H240"
          fill="none"
          stroke={accent}
          strokeWidth="2"
        />
        <circle cx="66" cy="44" r="3.5" fill={accent} />
        <circle cx="142" cy="22" r="3.5" fill={accent} />
        <circle cx="208" cy="54" r="3.5" fill={accent} />
      </svg>
      <div className="relative z-10 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-current/40 bg-black/20">
          <MotifGlyph motif={DOMAIN_MOTIF[domain]} color={accent} />
        </div>
        <div>
          <span className="block font-mono-tech text-[10px] tracking-wider opacity-80">
            HARDWARE ARCHITECTURE
          </span>
          <span className="mt-0.5 block font-display-condensed text-xl font-bold tracking-tight">
            {domain}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ProjectLeftPage({
  project,
  totalProjects,
  spreadNumber,
}: {
  project: EngineeringProject;
  totalProjects: number;
  spreadNumber: number;
}) {
  const [imgErr, setImgErr] = useState(false);
  const variant = (project.index - 1) % 4;

  const leftTheme =
    variant === 0
      ? {
          bg: 'paper-grain-cobalt text-white',
          title: 'text-[#E9C44B]',
          muted: 'text-white/80',
          badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
          rule: 'border-white/25',
          accent: '#E9C44B',
        }
      : variant === 1
        ? {
            bg: 'paper-grain-coral text-[#1D1E1C]',
            title: 'text-[#1D1E1C]',
            muted: 'text-[#1D1E1C]/80',
            badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
            rule: 'border-[#1D1E1C]/25',
            accent: '#F2EFE8',
          }
        : variant === 2
          ? {
              bg: 'paper-grain-gold text-[#1D1E1C]',
              title: 'text-[#1D1E1C]',
              muted: 'text-[#1D1E1C]/80',
              badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
              rule: 'border-[#1D1E1C]/25',
              accent: '#1D1E1C',
            }
          : {
              bg: 'paper-grain-cream text-[#1D1E1C]',
              title: 'text-[#3C53E6]',
              muted: 'text-[#5A574E]',
              badge: 'bg-[#1D1E1C] text-[#F2EFE8]',
              rule: 'border-[#D6D0C2]',
              accent: '#3C53E6',
            };

  return (
    <div
      className={`${leftTheme.bg} relative flex h-full w-full flex-col overflow-hidden p-6 sm:p-8`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-1">
        <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] tracking-wider">
          <div className="flex items-center gap-2">
            <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${leftTheme.badge}`}>
              № {String(spreadNumber).padStart(2, '0')}
            </span>
            <span>
              PROJECT {String(project.index).padStart(2, '0')} OF {totalProjects}
            </span>
          </div>
          {project.period ? <span className={leftTheme.muted}>{project.period}</span> : null}
        </div>

        <div className="mt-3.5 flex items-baseline gap-3">
          <span
            className={`font-display-condensed text-5xl font-extrabold leading-none sm:text-6xl ${leftTheme.title}`}
          >
            #{String(project.index).padStart(2, '0')}
          </span>
          <span className={`font-mono-tech text-[11px] uppercase tracking-wider ${leftTheme.muted}`}>
            {project.domain}
          </span>
        </div>

        <h2
          className={`mt-2 font-display-condensed text-3xl font-extrabold leading-[1.02] tracking-tight sm:text-[2.05rem] text-balance ${leftTheme.title}`}
        >
          {project.title}
        </h2>
        <p className={`mt-1.5 font-serif-book text-sm ${leftTheme.muted}`}>{project.subtitle}</p>

        <div className="my-4">
          {project.imageUrl && !imgErr ? (
            <div className="overflow-hidden rounded-xl border-2 border-white/30 bg-black/20 shadow-lg">
              <img
                src={project.imageUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                draggable={false}
                decoding="async"
                onError={() => setImgErr(true)}
                className="h-36 w-full object-cover sm:h-40"
              />
            </div>
          ) : (
            <DomainVectorDiagram domain={project.domain} accent={leftTheme.accent} />
          )}
        </div>
      </div>

      <div className={`mt-3 shrink-0 border-t ${leftTheme.rule} pt-3 space-y-1.5`}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className={`font-mono-tech text-[10px] ${leftTheme.muted}`}>PRIMARY SILICON</span>
          <span className="font-mono-tech font-semibold">{project.primaryMcu}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className={`font-mono-tech text-[10px] ${leftTheme.muted}`}>BUS &amp; LINKS</span>
          <span className="font-mono-tech truncate max-w-[65%]">{project.connectivityLabel}</span>
        </div>
        {project.organization ? (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className={`font-mono-tech text-[10px] ${leftTheme.muted}`}>ORGANIZATION</span>
            <span className="font-serif-book truncate">{project.organization}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ProjectRightPage({
  project,
  totalProjects,
  onPrev,
  onNext,
  onOpenFullSheet,
}: {
  project: EngineeringProject;
  totalProjects: number;
  onPrev: () => void;
  onNext: () => void;
  onOpenFullSheet: (project: EngineeringProject) => void;
}) {
  return (
    <div className="paper-grain-cream relative flex h-full w-full flex-col overflow-hidden p-6 text-[#1D1E1C] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-8 right-3 font-mono-tech text-[11px] text-[#7D796E] vertical-perforation"
      >
        PROJECT {String(project.index).padStart(2, '0')}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto journal-page-scroll pr-0 sm:pr-7">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-[#3C53E6]">
            {project.roleLabel.toUpperCase()}
          </span>
          {project.evidenceStatus ? (
            <span className="font-mono-tech text-[10px] text-[#626058] truncate">
              {project.evidenceStatus}
            </span>
          ) : null}
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#2D2C28] sm:text-[13px]">
          {project.summary}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-[#D6D0C2] py-2.5">
          {project.metrics.slice(0, 4).map((m) => (
            <div key={m.label}>
              <span className="block font-mono-tech text-[9px] uppercase tracking-wider text-[#6A675F]">
                {m.label}
              </span>
              <span className="block font-mono-tech text-xs font-semibold text-[#1D1E1C]">
                {m.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3.5 text-[11px] leading-relaxed text-[#4A4740] space-y-1.5">
          <p>
            <span className="font-mono-tech text-[10px] font-semibold text-[#1D1E1C]">
              HARDWARE:{' '}
            </span>
            {project.hardware.join(' · ')}
          </p>
          <p>
            <span className="font-mono-tech text-[10px] font-semibold text-[#1D1E1C]">
              STACK:{' '}
            </span>
            {project.firmware.join(' · ')} · {project.technologies.join(' · ')}
          </p>
        </div>

        {project.features.length > 0 ? (
          <div className="mt-3 border-t border-[#D6D0C2] pt-2.5 pb-2">
            <span className="font-mono-tech text-[10px] font-semibold text-[#1D1E1C]">
              DELIVERABLES
            </span>
            <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[#3A3832]">
              {project.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#3C53E6]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="mt-3 shrink-0 flex items-end justify-between gap-3 border-t border-[#D6D0C2] pt-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="font-mono-tech text-xs text-[#5B5850] hover:text-[#1D1E1C]"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => onOpenFullSheet(project)}
            className="rounded border border-[#1D1E1C]/25 bg-white/75 px-2.5 py-1 font-mono-tech text-[10px] font-medium text-[#1D1E1C] hover:border-[#3C53E6] hover:text-[#3C53E6]"
          >
            Full Tech Sheet
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex rotate-[-5deg] items-center gap-1.5 rounded border-2 border-dashed border-[#3C53E6]/70 bg-[#3C53E6]/5 px-2.5 py-1 font-mono-tech text-[9px] font-semibold text-[#3C53E6]">
            <span>{project.primaryMcu}</span>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="font-mono-tech text-xs font-semibold text-[#1D1E1C] underline decoration-[#3C53E6] decoration-2 underline-offset-4 hover:text-[#3C53E6]"
          >
            {project.index < totalProjects
              ? `Project #${String(project.index + 1).padStart(2, '0')} →`
              : 'Summary & Contact →'}
          </button>
        </div>
      </div>
    </div>
  );
}
