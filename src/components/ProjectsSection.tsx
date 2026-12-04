import { useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { RotateCcw, SearchX } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { FilterState } from '../types/portfolio';
import { filterProjects, getDomainCounts } from '../utils/filterProjects';
import { ProjectFilters } from './ProjectFilters';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';

interface ProjectsSectionProps {
  filters: FilterState;
  selectedProjectId: string | null;
  onSelectProjectId: (id: string | null) => void;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
}

export function ProjectsSection({
  filters,
  selectedProjectId,
  onSelectProjectId,
  onChangeFilters,
  onResetFilters,
}: ProjectsSectionProps) {
  const domainCounts = useMemo(() => getDomainCounts(PROJECTS), []);
  const filteredProjects = useMemo(
    () => filterProjects(PROJECTS, filters),
    [filters]
  );
  const selectedProject = useMemo(
    () => PROJECTS.find((p) => p.id === selectedProjectId) ?? null,
    [selectedProjectId]
  );

  const handleStepModal = (direction: -1 | 1) => {
    if (!selectedProject || filteredProjects.length === 0) return;
    const currentIdx = filteredProjects.findIndex((p) => p.id === selectedProject.id);
    const baseIdx = currentIdx === -1 ? 0 : currentIdx;
    const nextIdx =
      (baseIdx + direction + filteredProjects.length) % filteredProjects.length;
    onSelectProjectId(filteredProjects[nextIdx].id);
  };

  const handleFilterFromModal = (tag: string) => {
    onSelectProjectId(null);
    onChangeFilters({
      ...filters,
      search: '',
      domain: 'All',
      scope: 'All',
      technology: tag,
    });
  };

  return (
    <section id="projects" className="border-b border-white/[0.08] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-medium tracking-wide text-[#E5A93C]">
              Engineering Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl text-balance">
              Selected Embedded &amp; IoT Systems
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Search across microcontrollers, wireless stacks, PCB design, and firmware architectures, or inspect any project for its full hardware schematic.
          </p>
        </div>

        <div className="mt-10">
          <ProjectFilters
            filters={filters}
            domainCounts={domainCounts}
            matchedCount={filteredProjects.length}
            totalCount={PROJECTS.length}
            onChange={onChangeFilters}
            onReset={onResetFilters}
          />
        </div>

        {/* Project Grid or Empty State */}
        {filteredProjects.length > 0 ? (
          <div
            data-testid="projects-grid"
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onSelect={(proj) => onSelectProjectId(proj.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div
            data-testid="projects-empty-state"
            className="mt-10 flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#121418] px-6 py-16 text-center"
          >
            <SearchX className="h-8 w-8 text-zinc-500" aria-hidden="true" />
            <h3 className="mt-4 font-display text-lg font-semibold text-zinc-100">
              No matching systems found
            </h3>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              Try clearing one of your active filters or searching for another MCU, protocol, or domain such as STM32, ESP32, BLE, or LoRaWAN.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-[#F0B84D]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset all filters</span>
            </button>
          </div>
        )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => onSelectProjectId(null)}
        onPrev={() => handleStepModal(-1)}
        onNext={() => handleStepModal(1)}
        onFilterByTag={handleFilterFromModal}
      />
    </section>
  );
}
