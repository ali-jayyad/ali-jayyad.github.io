export interface BookSectionTabDef {
  id: 'intro' | 'work' | 'skills' | 'projects' | 'contact';
  label: string;
  targetPage: number;
  endPage: number;
  bgColor: string;
  textColor: string;
  topPct: number;
}

export interface BookSectionTabState extends BookSectionTabDef {
  isActive: boolean;
  side: 'left' | 'right';
}

export function buildBookSectionTabs(
  projectStartPage: number,
  contactPage: number,
): BookSectionTabDef[] {
  const projectsEnd = Math.max(projectStartPage, contactPage - 1);
  return [
    {
      id: 'intro',
      label: 'INTRO',
      targetPage: 1,
      endPage: 1,
      bgColor: '#E5DCCB',
      textColor: '#231D16',
      topPct: 16,
    },
    {
      id: 'work',
      label: 'WORK',
      targetPage: 2,
      endPage: 2,
      bgColor: '#DF6461',
      textColor: '#1E1512',
      topPct: 31,
    },
    {
      id: 'skills',
      label: 'SKILLS',
      targetPage: 3,
      endPage: 3,
      bgColor: '#E4BF4B',
      textColor: '#241B08',
      topPct: 46,
    },
    {
      id: 'projects',
      label: 'PROJECTS',
      targetPage: projectStartPage,
      endPage: projectsEnd,
      bgColor: '#3C53E6',
      textColor: '#F7F5EE',
      topPct: 61,
    },
    {
      id: 'contact',
      label: 'CONTACT',
      targetPage: contactPage,
      endPage: contactPage,
      bgColor: '#438976',
      textColor: '#F6F2E9',
      topPct: 76,
    },
  ];
}

/**
 * Computes which fore-edge each physical section tab rests on based on the
 * currently open page spread, mimicking real cut index tabs on a bound journal.
 */
export function computeSectionTabsState(
  pageIndex: number,
  projectStartPage: number,
  contactPage: number,
): BookSectionTabState[] {
  const defs = buildBookSectionTabs(projectStartPage, contactPage);
  return defs.map((tab) => {
    const isActive = pageIndex >= tab.targetPage && pageIndex <= tab.endPage;
    // Active tab stays docked on the right (facing the reader); tabs flipped past move left.
    const side: 'left' | 'right' = pageIndex > tab.endPage ? 'left' : 'right';
    return {
      ...tab,
      isActive,
      side,
    };
  });
}
