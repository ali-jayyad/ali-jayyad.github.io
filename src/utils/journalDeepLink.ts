import type {EngineeringProject} from '../types/journal';

export interface ParsedJournalHash {
  pageIndex: number;
  sheetProjectId: string | null;
}

export function parseJournalHash(
  rawHash: string,
  projects: EngineeringProject[],
  totalPages: number,
  projectStart = 4,
): ParsedJournalHash {
  const cleaned = rawHash.replace(/^#/, '').trim();
  const contactPage = projectStart + projects.length;
  const backCoverPage = Math.max(0, totalPages - 1);

  if (!cleaned) {
    return {pageIndex: 0, sheetProjectId: null};
  }

  const lower = cleaned.toLowerCase();
  if (lower === 'cover') return {pageIndex: 0, sheetProjectId: null};
  if (lower === 'intro') return {pageIndex: 1, sheetProjectId: null};
  if (lower === 'work' || lower === 'history') return {pageIndex: 2, sheetProjectId: null};
  if (lower === 'skills' || lower === 'stamps') return {pageIndex: 3, sheetProjectId: null};
  if (lower === 'contact' || lower === 'summary') {
    return {pageIndex: Math.min(contactPage, backCoverPage), sheetProjectId: null};
  }
  if (lower === 'back' || lower === 'back-cover') {
    return {pageIndex: backCoverPage, sheetProjectId: null};
  }

  if (lower.startsWith('sheet=')) {
    const id = decodeURIComponent(cleaned.slice('sheet='.length));
    const idx = projects.findIndex((p) => p.id.toLowerCase() === id.toLowerCase());
    if (idx !== -1) {
      return {pageIndex: projectStart + idx, sheetProjectId: projects[idx].id};
    }
    return {pageIndex: 0, sheetProjectId: null};
  }

  const projNumMatch = lower.match(/^(?:project-|p=)(\d+)$/);
  if (projNumMatch) {
    const num = Number.parseInt(projNumMatch[1], 10);
    const idx = projects.findIndex((p) => p.index === num);
    if (idx !== -1) {
      return {pageIndex: projectStart + idx, sheetProjectId: null};
    }
  }

  const pageMatch = lower.match(/^page=(\d+)$/);
  if (pageMatch) {
    const p = Number.parseInt(pageMatch[1], 10) - 1;
    const clamped = Math.max(0, Math.min(backCoverPage, p));
    return {pageIndex: clamped, sheetProjectId: null};
  }

  return {pageIndex: 0, sheetProjectId: null};
}

export function formatJournalHash(opts: {
  pageIndex: number;
  sheetProjectId: string | null;
  projects: EngineeringProject[];
  contactPage: number;
  backCoverPage: number;
  projectStart?: number;
}): string {
  const {pageIndex, sheetProjectId, projects, contactPage, backCoverPage, projectStart = 4} = opts;
  if (sheetProjectId) {
    return `#sheet=${encodeURIComponent(sheetProjectId)}`;
  }
  if (pageIndex <= 0) return '';
  if (pageIndex === 1) return '#intro';
  if (pageIndex === 2) return '#work';
  if (pageIndex === 3) return '#skills';
  if (pageIndex === contactPage) return '#contact';
  if (pageIndex >= backCoverPage) return '#back';

  const proj = projects[pageIndex - projectStart];
  if (proj) {
    return `#project-${String(proj.index).padStart(2, '0')}`;
  }
  return `#page=${pageIndex + 1}`;
}
