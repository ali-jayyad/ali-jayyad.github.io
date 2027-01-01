import type {EngineeringProject} from '../types/journal';

export interface ProjectNavState {
  currentIndex: number;
  total: number;
  prevProject: EngineeringProject | null;
  nextProject: EngineeringProject | null;
}

export function getProjectNavState(
  projects: EngineeringProject[],
  activeProjectId: string | null,
): ProjectNavState {
  const total = projects.length;
  if (!activeProjectId || total === 0) {
    return {currentIndex: -1, total, prevProject: null, nextProject: null};
  }
  const currentIndex = projects.findIndex((p) => p.id === activeProjectId);
  if (currentIndex === -1) {
    return {currentIndex: -1, total, prevProject: null, nextProject: null};
  }
  return {
    currentIndex,
    total,
    prevProject: currentIndex > 0 ? projects[currentIndex - 1] : null,
    nextProject: currentIndex < total - 1 ? projects[currentIndex + 1] : null,
  };
}
