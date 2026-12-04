import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink, Filter, X } from 'lucide-react';
import { Project } from '../types/portfolio';
import { ProjectSchematic } from './ProjectSchematic';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onFilterByTag: (tag: string) => void;
}

export function ProjectModal({
  project,
  onClose,
  onPrev,
  onNext,
  onFilterByTag,
}: ProjectModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, onPrev, onNext]);

  const images = project?.images ?? [];
  const safeIdx = activeImageIdx < images.length ? activeImageIdx : 0;
  const activeImage = images[safeIdx];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-white/[0.12] bg-[#121418]"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  <span className="font-mono font-semibold text-[#E5A93C] tabular-nums">
                    Project {String(project.index).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span>{project.domain}</span>
                  {project.organization && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="text-zinc-200">{project.organization}</span>
                    </>
                  )}
                  {project.period && (
                    <>
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">{project.period}</span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-zinc-600">
                    ·
                  </span>
                  <span>{project.evidenceStatus ?? project.roleLabel}</span>
                </div>
                <h2
                  id="modal-project-title"
                  className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-zinc-50"
                >
                  {project.title}
                </h2>
                <p className="mt-0.5 text-sm text-zinc-400">{project.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] text-zinc-400 transition-colors hover:border-white/25 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <p className="text-sm leading-relaxed text-zinc-200">{project.summary}</p>

              {/* Engineering Metrics Strip */}
              {project.metrics && project.metrics.length > 0 && (
                <div
                  data-testid="project-metrics-strip"
                  className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                >
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-lg border border-white/[0.08] bg-[#0B0C0F] px-3 py-2.5"
                    >
                      <div className="font-mono text-[10px] tracking-wide text-zinc-400">
                        {metric.label}
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold text-[#E5A93C] tabular-nums">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Hardware & Product Gallery */}
              {activeImage && !failedSrcs[activeImage.src] && (
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#0B0C0F]">
                    <div className="flex h-[260px] w-full items-center justify-center bg-[#0B0C0F] sm:h-[320px]">
                      <img
                        src={activeImage.src}
                        alt={activeImage.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedSrcs((prev) => ({ ...prev, [activeImage.src]: true }))
                        }
                        className="h-full w-full object-contain p-2"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] bg-[#0E1014] px-4 py-2.5 text-xs text-zinc-300">
                      <span className="truncate">{activeImage.caption}</span>
                      {images.length > 1 && (
                        <span className="font-mono text-zinc-400 shrink-0 tabular-nums">
                          {String(safeIdx + 1).padStart(2, '0')} /{' '}
                          {String(images.length).padStart(2, '0')}
                        </span>
                      )}
                    </div>
                  </div>

                  {images.length > 1 && (
                    <div
                      className="flex flex-wrap gap-2"
                      role="group"
                      aria-label="Project hardware and product gallery thumbnails"
                    >
                      {images.map((img, idx) => {
                        const isActive = idx === safeIdx;
                        return (
                          <button
                            key={img.src}
                            type="button"
                            onClick={() => setActiveImageIdx(idx)}
                            aria-label={`View image ${idx + 1}: ${img.caption}`}
                            aria-pressed={isActive}
                            className={`h-14 w-20 overflow-hidden rounded-md border bg-[#0B0C0F] transition-all duration-150 ${
                              isActive
                                ? 'border-[#E5A93C] ring-1 ring-[#E5A93C]/50'
                                : 'border-white/[0.1] opacity-65 hover:border-white/25 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={img.src}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <ProjectSchematic project={project} />

              {/* Problem -> Engineering Fix Callout */}
              {project.problemFix && (
                <div
                  data-testid="project-problem-fix"
                  className="grid grid-cols-1 gap-3 md:grid-cols-2"
                >
                  <div className="rounded-lg border border-amber-400/20 bg-amber-400/[0.04] p-4">
                    <div className="font-mono text-[11px] font-semibold tracking-wide text-[#E5A93C]">
                      Problem / Bring-Up Constraint
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                      {project.problemFix.problem}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/[0.05] p-4">
                    <div className="font-mono text-[11px] font-semibold tracking-wide text-emerald-300">
                      Engineering Fix &amp; Outcome
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                      {project.problemFix.fix}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Key Features */}
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-zinc-400">
                    Key Capabilities &amp; Features
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {project.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300"
                      >
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E5A93C]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Hardware, Firmware & Cloud Specs */}
                <div className="space-y-5">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-zinc-400">
                      Hardware &amp; Silicon
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-zinc-200">
                      {project.hardware.map((item) => (
                        <li
                          key={item}
                          className="border-b border-white/[0.05] pb-1.5 last:border-b-0"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4">
                    <div>
                      <h4 className="text-xs font-medium text-zinc-400">Firmware &amp; RTOS</h4>
                      <p className="mt-1 font-mono text-xs text-zinc-100">
                        {project.firmware.join(', ')}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-medium text-zinc-400">Cloud / Companion</h4>
                      <p className="mt-1 font-mono text-xs text-zinc-100">
                        {[...(project.cloud ?? []), ...(project.mobileApp ?? [])].join(', ') ||
                          'Standalone Embedded'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-medium text-zinc-400">Technologies Used</h4>
                    <p className="mt-1.5 font-mono text-xs leading-relaxed text-zinc-300">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0E1014] px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {project.filterTags[0] && (
                  <button
                    type="button"
                    onClick={() => onFilterByTag(project.filterTags[0])}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#E5A93C]/50 hover:text-[#E5A93C]"
                  >
                    <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Filter by {project.filterTags[0]}</span>
                  </button>
                )}

                {project.externalUrl && (
                  <a
                    href={project.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-[#F0B84D]"
                  >
                    <span>Visit Product Site</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
