import {useState} from 'react';
import type {EngineeringProject, ProjectDomain} from '../types/journal';

const DOMAIN_STYLES: Record<ProjectDomain, {accent: string; grid: string}> = {
  'UAV & Autonomous': {accent: '#E5B85C', grid: 'from-[#182647] to-[#0B1429]'},
  'Power, Test & Industrial': {accent: '#FB7185', grid: 'from-[#261830] to-[#0D1326]'},
  'Medical & Wearables': {accent: '#2DD4BF', grid: 'from-[#112A36] to-[#0A1426]'},
  'Automotive & Fleet': {accent: '#60A5FA', grid: 'from-[#142342] to-[#0A1324]'},
  'Sports & Fitness': {accent: '#FBBF24', grid: 'from-[#262018] to-[#0C1324]'},
  'Smart Home & IoT': {accent: '#818CF8', grid: 'from-[#1B1D3C] to-[#0B1325]'},
};

export function ProjectCardVisual({project, tall = false}: {project: EngineeringProject; tall?: boolean}) {
  const [failed, setFailed] = useState(false);
  const style = DOMAIN_STYLES[project.domain];

  if (project.imageUrl && !failed) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#0A1224] ${tall ? 'h-56 sm:h-64' : 'h-44'}`}>
        <img
          src={project.imageUrl}
          alt={project.title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101A32] via-[#101A32]/25 to-transparent" />
        <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2 font-mono-tech text-[11px] text-[#E2E8F5]">
          <span className="truncate">{project.primaryMcu}</span>
          <span className="shrink-0 text-[#E5B85C]">#{String(project.index).padStart(2, '0')}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden border-b border-white/[0.08] bg-gradient-to-br ${style.grid} p-4 ${
        tall ? 'h-48' : 'h-36'
      }`}
    >
      <svg
        viewBox="0 0 280 90"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 64 H56 L74 42 H136 L154 24 H210 L230 48 H280"
          fill="none"
          stroke={style.accent}
          strokeWidth="1.5"
        />
        <path
          d="M0 24 H42 L60 56 H112 L134 72 H198 L216 32 H280"
          fill="none"
          stroke="#94AFE0"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle cx="74" cy="42" r="3" fill={style.accent} />
        <circle cx="154" cy="24" r="3" fill={style.accent} />
        <circle cx="230" cy="48" r="3" fill={style.accent} />
      </svg>

      <div className="relative flex items-center justify-between font-mono-tech text-[11px]">
        <span style={{color: style.accent}}>{project.primaryMcu}</span>
        <span className="text-[#9DB0D4]">#{String(project.index).padStart(2, '0')}</span>
      </div>

      <div className="relative font-mono-tech text-[11px] text-[#CBD5E1] truncate">
        {project.connectivityLabel}
      </div>
    </div>
  );
}
