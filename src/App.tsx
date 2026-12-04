import { useState } from 'react';
import { FilterState } from './types/portfolio';
import { InteractiveBackground } from './components/InteractiveBackground';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

const INITIAL_FILTERS: FilterState = {
  search: '',
  domain: 'All',
  scope: 'All',
  technology: 'All',
  sort: 'index',
};

export default function App() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleSelectTechAndScroll = (techTag: string) => {
    setFilters({
      ...INITIAL_FILTERS,
      technology: techTag,
    });
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="relative min-h-screen bg-engineering-grid text-zinc-100">
      <InteractiveBackground onOpenProject={setSelectedProjectId} />
      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <ProjectsSection
            filters={filters}
            selectedProjectId={selectedProjectId}
            onSelectProjectId={setSelectedProjectId}
            onChangeFilters={setFilters}
            onResetFilters={handleResetFilters}
          />
          <ExperienceSection onSelectSkillFilter={handleSelectTechAndScroll} />
          <ContactSection />
        </main>
        <Footer />
      </div>
    </div>
  );
}
