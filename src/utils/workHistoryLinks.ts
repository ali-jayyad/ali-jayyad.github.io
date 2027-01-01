import type {EngineeringProject, ExperienceEntry} from '../types/journal';

export function resolveRoleProjects(
  entry: ExperienceEntry | undefined | null,
  projects: EngineeringProject[],
): EngineeringProject[] {
  if (!entry?.linkedProjectIds?.length || projects.length === 0) {
    return [];
  }
  const byId = new Map(projects.map((p) => [p.id, p]));
  const seen = new Set<string>();
  const resolved: EngineeringProject[] = [];
  for (const pid of entry.linkedProjectIds) {
    if (seen.has(pid)) continue;
    const match = byId.get(pid);
    if (match) {
      seen.add(pid);
      resolved.push(match);
    }
  }
  return resolved;
}
