import {Cpu, Layers, Wrench, X} from 'lucide-react';
import {useEffect, useRef} from 'react';
import type {EngineeringProject} from '../types/journal';

interface ProjectLightboxProps {
  project: EngineeringProject | null;
  onClose: () => void;
}

export function ProjectLightbox({project, onClose}: ProjectLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevActive = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      prevActive?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} engineering details`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B16]/85 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/[0.14] bg-[#101A32] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/[0.1] bg-[#101A32]/95 px-6 py-4 backdrop-blur-md">
          <div className="min-w-0">
            <p className="font-mono-tech text-xs text-[#9DB0D4] truncate">
              <span>Entry #{String(project.index).padStart(2, '0')}</span>
              <span className="mx-2 text-[#475569]" aria-hidden="true">·</span>
              <span className="text-[#E5B85C]">{project.domain}</span>
              {project.period ? (
                <>
                  <span className="mx-2 text-[#475569]" aria-hidden="true">·</span>
                  <span>{project.period}</span>
                </>
              ) : null}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl truncate">
              {project.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.14] bg-[#0A1224] text-[#CBD5E1] transition-colors hover:border-[#E5B85C] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-7 p-6 sm:p-8">
          {project.imageUrl ? (
            <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#0A1224]">
              <img
                src={project.imageUrl}
                alt={project.title}
                referrerPolicy="no-referrer"
                className="max-h-80 w-full object-cover"
              />
            </div>
          ) : null}

          <div>
            <p className="text-sm font-medium text-[#E5B85C]">
              {project.subtitle}
              {project.organization ? ` · ${project.organization}` : ''}
              {project.evidenceStatus ? ` · ${project.evidenceStatus}` : ''}
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#D7E0F2]">{project.summary}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-y border-white/[0.1] py-5 sm:grid-cols-4">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono-tech text-[11px] text-[#8CA0C7]">{metric.label}</p>
                <p className="mt-1 font-mono-tech text-sm font-semibold text-white">{metric.value}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Key Engineering Deliverables</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#CBD5E1]">
              {project.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5B85C]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-5 border-t border-white/[0.1] pt-6 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#E5B85C]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>Hardware Architecture</span>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#B6C4E0]">
                {project.hardware.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#60A5FA]">
                <Wrench className="h-4 w-4" aria-hidden="true" />
                <span>Firmware & Stack</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#B6C4E0]">
                {project.firmware.join(' · ')}
              </p>
              <p className="mt-2 font-mono-tech text-xs text-[#8CA0C7]">
                Primary MCU: {project.primaryMcu}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#5EEAD4]">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Protocols & Technologies</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#B6C4E0]">
                {project.technologies.join(' · ')}
              </p>
              <p className="mt-2 font-mono-tech text-xs text-[#8CA0C7]">{project.connectivityLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
