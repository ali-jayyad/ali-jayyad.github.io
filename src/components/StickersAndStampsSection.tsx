import {useState} from 'react';
import type {EngineeringProject, JournalSeal} from '../types/journal';
import {EngineeringSealCard, MotifGlyph} from './EngineeringSealSvg';

interface StickersAndStampsSectionProps {
  seals: JournalSeal[];
  projects: EngineeringProject[];
  selectedSealId: string;
  onSelectSealId: (id: string) => void;
  onInspectProject: (project: EngineeringProject) => void;
}

export function StickersAndStampsSection({
  seals,
  projects,
  selectedSealId,
  onSelectSealId,
  onInspectProject,
}: StickersAndStampsSectionProps) {
  const [filterKind, setFilterKind] = useState<'all' | 'sticker' | 'stamp'>('all');

  const visibleSeals = seals.filter((s) => filterKind === 'all' || s.kind === filterKind);
  const activeSeal = seals.find((s) => s.id === selectedSealId) ?? visibleSeals[0] ?? seals[0];

  return (
    <section id="stamps" className="border-t border-white/[0.1] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
              BENCH MILESTONES · HARDWARE STICKERS &amp; INK STAMPS
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl text-balance">
              Engineering Stickers &amp; Technical Stamps
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#B6C4E0] sm:text-base">
              Every sticker and ink stamp records a verified engineering milestone—from STM32H7 UAV
              gimbals and 100V BMS audits to multi-layer Altium PCBs and LoRaWAN deployments.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 self-start rounded-lg border border-white/[0.12] bg-[#101A32] p-1">
            {(['all', 'sticker', 'stamp'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setFilterKind(kind)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filterKind === kind
                    ? 'bg-[#E5B85C] text-[#0A1224] font-semibold'
                    : 'text-[#B6C4E0] hover:text-white'
                }`}
              >
                {kind === 'all' ? `All (${seals.length})` : kind === 'sticker' ? 'Stickers' : 'Ink Stamps'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            {visibleSeals.map((seal) => (
              <EngineeringSealCard
                key={seal.id}
                seal={seal}
                selected={activeSeal?.id === seal.id}
                onClick={() => onSelectSealId(seal.id)}
              />
            ))}
          </div>

          {activeSeal ? (
            <aside className="journal-guilloche sticky top-24 rounded-2xl border border-[#E5B85C]/35 bg-[#101A32] p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/[0.1] pb-4">
                <span className="font-mono-tech text-xs text-[#E5B85C]">
                  {activeSeal.kind === 'sticker' ? 'ENGINEERING STICKER' : 'TECHNICAL INK STAMP'}
                </span>
                <span className="font-mono-tech text-xs text-[#9DB0D4]">{activeSeal.period}</span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#E5B85C]/30 bg-[#0A1224]">
                  <MotifGlyph motif={activeSeal.motif} color="#E5B85C" />
                </div>
                <div>
                  <p className="font-mono-tech text-xs text-[#9DB0D4]">{activeSeal.code}</p>
                  <h3 className="mt-0.5 font-display text-xl font-bold text-white">
                    {activeSeal.title}
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-xs font-medium text-[#E5B85C]">{activeSeal.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{activeSeal.story}</p>

              <div className="mt-6 border-t border-white/[0.1] pt-5">
                <p className="font-mono-tech text-[11px] text-[#8CA0C7]">
                  CONNECTED JOURNAL ENTRIES
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {activeSeal.linkedProjectIds.map((pid) => {
                    const project = projects.find((p) => p.id === pid);
                    if (!project) return null;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onInspectProject(project)}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.1] bg-[#0A1224]/75 px-3.5 py-2.5 text-left text-xs text-[#E2E8F5] transition-colors hover:border-[#E5B85C] hover:text-white"
                      >
                        <span className="truncate font-medium">
                          #{String(project.index).padStart(2, '0')} · {project.title}
                        </span>
                        <span className="shrink-0 font-mono-tech text-[#E5B85C]">View →</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}
