import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FilterState, ProjectDomain, ProjectScope, SortOption } from '../types/portfolio';
import { PROJECT_DOMAINS, TECHNOLOGY_FILTERS } from '../utils/filterProjects';

interface ProjectFiltersProps {
  filters: FilterState;
  domainCounts: Record<string, number>;
  matchedCount: number;
  totalCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

const SCOPES: Array<ProjectScope | 'All'> = [
  'All',
  'Firmware',
  'Hardware & PCB',
  'Product Design',
  'Cloud & Mobile',
  'Audit & Research',
];

export function ProjectFilters({
  filters,
  domainCounts,
  matchedCount,
  totalCount,
  onChange,
  onReset,
}: ProjectFiltersProps) {
  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.domain !== 'All' ||
    filters.scope !== 'All' ||
    filters.technology !== 'All' ||
    filters.sort !== 'index';

  return (
    <div className="space-y-5">
      {/* Search + Scope + Sort Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <label htmlFor="project-search" className="sr-only">
            Search projects by title, MCU, sensor, or protocol
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            id="project-search"
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by MCU, protocol, sensor, or feature (e.g. STM32, BLE, Altium, LoRaWAN)..."
            className="h-11 w-full rounded-lg border border-white/[0.1] bg-[#121418] pr-10 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#E5A93C] focus:outline-none"
          />
          {filters.search.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...filters, search: '' })}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="scope-select" className="text-xs font-medium text-zinc-400 whitespace-nowrap">
              Scope
            </label>
            <select
              id="scope-select"
              value={filters.scope}
              onChange={(e) =>
                onChange({ ...filters, scope: e.target.value as ProjectScope | 'All' })
              }
              className="h-11 rounded-lg border border-white/[0.1] bg-[#121418] px-3 text-xs font-medium text-zinc-200 focus:border-[#E5A93C] focus:outline-none"
            >
              {SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {scope === 'All' ? 'All Scopes' : scope}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-zinc-400 whitespace-nowrap">
              Sort
            </label>
            <select
              id="sort-select"
              value={filters.sort}
              onChange={(e) => onChange({ ...filters, sort: e.target.value as SortOption })}
              className="h-11 rounded-lg border border-white/[0.1] bg-[#121418] px-3 text-xs font-medium text-zinc-200 focus:border-[#E5A93C] focus:outline-none"
            >
              <option value="index">Project Index (01–24)</option>
              <option value="title">Alphabetical (A–Z)</option>
              <option value="complexity">Hardware &amp; Feature Depth</option>
            </select>
          </div>
        </div>
      </div>

      {/* Domain Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.08] pb-4">
        {PROJECT_DOMAINS.map((domain) => {
          const isActive = filters.domain === domain;
          const count = domainCounts[domain] ?? 0;
          return (
            <button
              key={domain}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange({ ...filters, domain: domain as ProjectDomain | 'All' })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#E5A93C] text-[#090A0C] font-semibold'
                  : 'bg-[#121418] text-zinc-300 border border-white/[0.08] hover:border-white/20 hover:text-white'
              }`}
            >
              <span>{domain}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-[#090A0C]/80' : 'text-zinc-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Technology Stack Filter Row */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-medium text-zinc-400 whitespace-nowrap">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Technology:</span>
        </span>
        {TECHNOLOGY_FILTERS.map((tech) => {
          const isActive = filters.technology === tech;
          return (
            <button
              key={tech}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange({ ...filters, technology: tech })}
              className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors duration-150 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-zinc-100 text-[#090A0C] font-semibold'
                  : 'bg-transparent text-zinc-400 border border-white/[0.08] hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              {tech === 'All' ? 'All Stacks' : tech}
            </button>
          );
        })}
      </div>

      {/* Live Match Counter + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="font-mono text-xs text-zinc-400 tabular-nums" aria-live="polite">
          Showing <span className="text-zinc-100 font-semibold">{matchedCount}</span> of{' '}
          <span>{totalCount}</span> projects
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] transition-colors hover:text-[#F0B84D]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
