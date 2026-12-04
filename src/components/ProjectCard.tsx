import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../types/portfolio';
import { ProjectBlueprintGraphic } from './ProjectBlueprintGraphic';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Inspect ${project.title} details, specifications, and photos`}
        className="tactile-card-interactive group flex h-full w-full flex-col overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C]"
      >
        {/* Custom CAD / Blueprint Graphic Icon (Full specs & real photos open inside ProjectModal) */}
        <ProjectBlueprintGraphic project={project} />

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-[15px] font-semibold leading-snug text-zinc-100 transition-colors group-hover:text-white line-clamp-2">
              {project.title}
            </h3>
            <ArrowUpRight
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E5A93C]"
              aria-hidden="true"
            />
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
            {project.summary}
          </p>
        </div>
      </button>
    </motion.article>
  );
}
