import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import type {EngineeringProject, JournalData, JournalSeal, ProjectDomain} from '../types/journal';
import {downloadJournalCardPng} from '../utils/journalCardExporter';
import {EngineeringSealCard, MotifGlyph} from './EngineeringSealSvg';

interface WrappedStoryModalProps {
  open: boolean;
  data: JournalData;
  onClose: () => void;
  onInspectProject: (project: EngineeringProject) => void;
}

const SLIDE_TITLES = [
  'Journal Cover',
  'Builder Archetype',
  'Silicon & Buses',
  'Flagship Builds',
  'Stickers & Stamps',
  'Share Journal Card',
];

export function WrappedStoryModal({
  open,
  data,
  onClose,
  onInspectProject,
}: WrappedStoryModalProps) {
  const [slide, setSlide] = useState(0);
  const [stampedCover, setStampedCover] = useState(true);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [selectedSeal, setSelectedSeal] = useState<JournalSeal>(data.seals[0]);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const featuredProjects = useMemo(
    () => data.projects.filter((p) => p.featured).slice(0, 4),
    [data.projects],
  );

  const domainCounts = useMemo(() => {
    const map = new Map<ProjectDomain, number>();
    data.projects.forEach((p) => {
      map.set(p.domain, (map.get(p.domain) ?? 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [data.projects]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlide((s) => Math.min(SLIDE_TITLES.length - 1, s + 1));
      if (e.key === 'ArrowLeft') setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentFeatured = featuredProjects[featuredIdx] ?? data.projects[0];

  const handleCopySummary = async () => {
    const text = `${data.profile.name} — ${data.profile.title} (${data.profile.organization})\nBuilder Journal: ${data.profile.archetypeTitle}\n24 Hardware & IoT Projects · 9+ Years Embedded Leadership · STM32H7, FreeRTOS, Altium PCB, PX4, AWS IoT\nContact: ${data.profile.email} · ${data.profile.linkedinUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadCard = async () => {
    setDownloading(true);
    try {
      await downloadJournalCardPng(data);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Builder Journal Wrapped Story"
      className="fixed inset-0 z-50 flex flex-col bg-[#070D1B]/95 backdrop-blur-md"
    >
      {/* Top Story Progress Bar & Controls */}
      <div className="mx-auto w-full max-w-5xl px-5 pt-5 sm:px-8">
        <div className="grid grid-cols-6 gap-2" role="tablist" aria-label="Story slides">
          {SLIDE_TITLES.map((title, idx) => (
            <button
              key={title}
              type="button"
              role="tab"
              aria-selected={slide === idx}
              aria-label={`Slide ${idx + 1}: ${title}`}
              onClick={() => setSlide(idx)}
              className="group py-2 text-left focus-visible:outline-none"
            >
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full transition-all duration-300 ${
                    idx <= slide ? 'w-full bg-[#E5B85C]' : 'w-0 bg-transparent'
                  }`}
                />
              </div>
              <span
                className={`mt-1.5 hidden font-mono-tech text-[10px] sm:block truncate ${
                  slide === idx ? 'text-[#E5B85C]' : 'text-[#8CA0C7] group-hover:text-white'
                }`}
              >
                0{idx + 1}. {title}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono-tech text-xs text-[#9DB0D4]">
            {data.profile.journalSerial} · Slide {slide + 1} of {SLIDE_TITLES.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wrapped Story"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.14] bg-[#101A32] text-[#CBD5E1] transition-colors hover:border-[#E5B85C] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Slide Stage */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center overflow-y-auto px-5 py-6 sm:px-8">
        {slide === 0 && (
          <div className="journal-guilloche grid w-full items-center gap-8 rounded-2xl border border-[#E5B85C]/35 bg-[#101A32] p-8 sm:grid-cols-[1.1fr_0.9fr] sm:p-12">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.2em] text-[#E5B85C]">
                ANNUAL ENGINEERING EDITION · {data.profile.issueSpan}
              </p>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance">
                {data.profile.name}’s Builder Journal
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#CBD5E1]">
                Nine years of bare-metal firmware, autonomous UAV actuation, high-voltage BMS audits,
                and silicon-to-cloud IoT hardware—bound into one interactive engineering recap.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setSlide(1)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5B85C] px-5 py-2.5 text-sm font-semibold text-[#0A1224] transition-colors hover:bg-[#F3CF7A]"
                >
                  Open Journal Pages
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStampedCover((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.16] bg-[#0A1224]/70 px-4 py-2.5 text-sm font-medium text-[#E2E8F5] transition-colors hover:border-[#E5B85C]"
                >
                  {stampedCover ? 'Stamp Applied: 2026 Verified' : 'Apply 2026 Issue Stamp'}
                </button>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center rounded-2xl border border-[#E5B85C]/30 bg-[#0A1224]/85 p-8 text-center">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-[#E5B85C]/50 bg-[#101A32]">
                <Cpu className="h-14 w-14 text-[#E5B85C]" strokeWidth={1.5} />
              </div>
              <p className="mt-5 font-display text-2xl font-bold tracking-wide text-[#E5B85C]">
                BUILDER JOURNAL
              </p>
              <p className="mt-1 font-mono-tech text-xs text-[#9DB0D4]">
                {data.profile.organization} · {data.profile.location}
              </p>
              {stampedCover ? (
                <div className="mt-6 rotate-[-4deg] rounded-lg border-2 border-dashed border-[#2DD4BF]/70 bg-[#14B8A6]/10 px-4 py-2 font-mono-tech text-xs font-semibold text-[#5EEAD4]">
                  ISSUED · 24 PROJECTS · 9+ YRS
                </div>
              ) : null}
            </div>
          </div>
        )}

        {slide === 1 && (
          <div className="w-full rounded-2xl border border-white/[0.12] bg-[#101A32] p-8 sm:p-12">
            <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
              CHAPTER 01 · ENGINEERING ARCHETYPE
            </p>
            <h2 className="mt-3 font-serif-editorial text-3xl italic font-medium text-white sm:text-5xl text-balance">
              {data.profile.archetypeTitle}
            </h2>
            <p className="mt-2 font-mono-tech text-xs text-[#9DB0D4]">
              {data.profile.archetypeSubtitle}
            </p>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#CBD5E1]">
              {data.profile.archetypeDescription}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {domainCounts.map(([domain, count]) => {
                const pct = Math.round((count / data.projects.length) * 100);
                return (
                  <div key={domain} className="rounded-xl border border-white/[0.08] bg-[#0A1224]/75 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-white">{domain}</span>
                      <span className="font-mono-tech text-xs text-[#E5B85C]">
                        {count} builds ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#3B82F6]"
                        style={{width: `${Math.max(12, pct * 2.5)}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {slide === 2 && (
          <div className="w-full rounded-2xl border border-white/[0.12] bg-[#101A32] p-8 sm:p-12">
            <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
              CHAPTER 02 · SILICON, FIELDBUS & CAREER PROGRESSION
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl text-balance">
              From Startup R&amp;D Bench to Autonomous UAV Systems
            </h2>

            <div className="mt-7 grid gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-white/[0.1] bg-[#0A1224]/75 p-5">
                <p className="font-mono-tech text-xs text-[#9DB0D4]">2017 – 2024 · AMS IoT</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                  Intern → Lead Engineer
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B6C4E0]">
                  Built vehicle OBD/LTE trackers, multi-layer PCBs, LoRaWAN controllers, and AWS IoT
                  Core + OTA pipelines across hardware, firmware, and mobile teams.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.1] bg-[#0A1224]/75 p-5">
                <p className="font-mono-tech text-xs text-[#2DD4BF]">2024 – 2026 · MST</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                  Senior Embedded Engineer
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B6C4E0]">
                  Shipped safety-critical medical wearables (Trescare multi-vital wristband, Smart
                  Cushion) on FreeRTOS &amp; Zephyr with BLE, Wi-Fi 6, and UWB ranging.
                </p>
              </div>
              <div className="rounded-xl border border-[#E5B85C]/40 bg-[#0A1224]/90 p-5">
                <p className="font-mono-tech text-xs text-[#E5B85C]">2026 – Present · Epazz / ZenaTech</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                  Senior UAV &amp; Robotics
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B6C4E0]">
                  Developing STM32H743/H753 gimbal &amp; marine propulsion firmware, PX4/CAN interfaces,
                  and 100V TI BQ79656-Q1 HV BMS schematic &amp; firmware audits.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-4 border-t border-white/[0.1] pt-6 sm:grid-cols-2">
              {data.skillGroups.map((grp) => (
                <div key={grp.id}>
                  <p className="font-mono-tech text-xs text-[#E5B85C]">{grp.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                    {grp.items.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide === 3 && currentFeatured && (
          <div className="w-full rounded-2xl border border-white/[0.12] bg-[#101A32] p-7 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
                  CHAPTER 03 · FLAGSHIP SHIPPED BUILDS
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  Hardware &amp; Firmware Spotlights
                </h2>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0A1224] p-1">
                {featuredProjects.map((fp, idx) => (
                  <button
                    key={fp.id}
                    type="button"
                    onClick={() => setFeaturedIdx(idx)}
                    className={`rounded-md px-3 py-1.5 font-mono-tech text-xs transition-colors whitespace-nowrap shrink-0 ${
                      featuredIdx === idx
                        ? 'bg-[#E5B85C] text-[#0A1224] font-semibold'
                        : 'text-[#9DB0D4] hover:text-white'
                    }`}
                  >
                    #{String(fp.index).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#0A1224]">
                {currentFeatured.imageUrl ? (
                  <img
                    src={currentFeatured.imageUrl}
                    alt={currentFeatured.title}
                    referrerPolicy="no-referrer"
                    className="h-full min-h-[240px] max-h-[340px] w-full object-cover"
                  />
                ) : null}
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <p className="font-mono-tech text-xs text-[#9DB0D4]">
                    {currentFeatured.domain} · {currentFeatured.primaryMcu}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    {currentFeatured.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {currentFeatured.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/[0.1] py-4">
                    {currentFeatured.metrics.map((m) => (
                      <div key={m.label}>
                        <span className="block font-mono-tech text-[10px] text-[#8CA0C7]">
                          {m.label}
                        </span>
                        <span className="mt-0.5 block font-mono-tech text-xs font-semibold text-white">
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onInspectProject(currentFeatured)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5B85C] px-4 py-2.5 text-xs font-semibold text-[#0A1224] transition-colors hover:bg-[#F3CF7A]"
                  >
                    Inspect Full Engineering Specs
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {slide === 4 && (
          <div className="w-full rounded-2xl border border-white/[0.12] bg-[#101A32] p-7 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
                  CHAPTER 04 · STICKERS &amp; TECHNICAL STAMPS
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  Collectible Milestones from the Bench
                </h2>
              </div>
              <p className="font-mono-tech text-xs text-[#9DB0D4]">
                Select any sticker or stamp to read the milestone story
              </p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {data.seals.map((seal) => (
                  <EngineeringSealCard
                    key={seal.id}
                    seal={seal}
                    compact
                    selected={selectedSeal?.id === seal.id}
                    onClick={() => setSelectedSeal(seal)}
                  />
                ))}
              </div>

              {selectedSeal ? (
                <div className="flex flex-col justify-between rounded-2xl border border-[#E5B85C]/30 bg-[#0A1224]/85 p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <MotifGlyph motif={selectedSeal.motif} color="#E5B85C" />
                      <span className="font-mono-tech text-xs text-[#E5B85C]">
                        {selectedSeal.period}
                      </span>
                    </div>
                    <p className="mt-4 font-mono-tech text-xs text-[#9DB0D4]">
                      {selectedSeal.code}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {selectedSeal.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#E5B85C]">
                      {selectedSeal.subtitle}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                      {selectedSeal.story}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/[0.1] pt-4">
                    <span className="block font-mono-tech text-[11px] text-[#8CA0C7]">
                      Linked Projects
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedSeal.linkedProjectIds.map((pid) => {
                        const proj = data.projects.find((p) => p.id === pid);
                        if (!proj) return null;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => onInspectProject(proj)}
                            className="rounded-md border border-white/[0.14] bg-[#101A32] px-2.5 py-1 text-xs text-[#E2E8F5] transition-colors hover:border-[#E5B85C] hover:text-[#E5B85C]"
                          >
                            #{proj.index} {proj.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {slide === 5 && (
          <div className="w-full rounded-2xl border border-[#E5B85C]/35 bg-[#101A32] p-7 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="journal-guilloche rounded-2xl border border-[#E5B85C]/40 bg-[#0A1224] p-6 sm:p-7">
                <div className="flex items-center justify-between border-b border-white/[0.1] pb-4">
                  <span className="font-mono-tech text-xs text-[#E5B85C]">
                    BUILDER JOURNAL · {data.profile.journalSerial}
                  </span>
                  <span className="font-mono-tech text-xs text-[#9DB0D4]">
                    {data.profile.issueSpan}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <img
                    src={data.profile.portraitUrl}
                    alt={data.profile.name}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-xl border border-[#E5B85C]/40 object-cover"
                  />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      {data.profile.name}
                    </h3>
                    <p className="text-sm text-[#E5B85C]">
                      {data.profile.title} · {data.profile.organization}
                    </p>
                  </div>
                </div>

                <p className="mt-4 font-serif-editorial text-lg italic text-[#D7E0F2]">
                  “{data.profile.archetypeTitle}”
                </p>

                <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/[0.1] py-4 sm:grid-cols-4">
                  {data.keystoneMetrics.map((m) => (
                    <div key={m.label}>
                      <p className="font-display text-xl font-bold text-[#E5B85C]">{m.value}</p>
                      <p className="mt-0.5 text-[11px] text-[#B6C4E0]">{m.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-mono-tech text-[#9DB0D4]">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-[#E5B85C]" /> STM32H7 · FreeRTOS · Zephyr
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-[#E5B85C]" /> Altium PCB · 100V BMS · PX4
                  </span>
                </div>
              </div>

              <div>
                <p className="font-mono-tech text-xs tracking-wider text-[#E5B85C]">
                  CHAPTER 05 · SHARE &amp; EXPORT
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-white text-balance">
                  Save Your Builder Journal Card
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                  Download a crisp high-resolution PNG card of your Builder Journal summary for
                  LinkedIn, GitHub, or recruiter outreach, or copy a formatted engineering summary.
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={handleDownloadCard}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5B85C] px-5 py-3 text-sm font-semibold text-[#0A1224] transition-colors hover:bg-[#F3CF7A] disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" />
                    {downloading ? 'Rendering PNG Card…' : 'Download Journal Card (PNG)'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[0.16] bg-[#0A1224]/75 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#E5B85C]"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#2DD4BF]" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied Profile Summary' : 'Copy Profile Summary'}
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-1 text-center font-mono-tech text-xs text-[#9DB0D4] hover:text-white"
                  >
                    Return to Full Journal Archive →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Slide Footer Navigation */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pb-6 sm:px-8">
        <button
          type="button"
          disabled={slide === 0}
          onClick={() => setSlide((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.14] bg-[#101A32] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#E5B85C] disabled:opacity-35"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </button>

        <span className="font-mono-tech text-xs text-[#8CA0C7]">
          Use ← / → keys to flip pages
        </span>

        <button
          type="button"
          onClick={() => {
            if (slide === SLIDE_TITLES.length - 1) onClose();
            else setSlide((s) => Math.min(SLIDE_TITLES.length - 1, s + 1));
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E5B85C] px-4 py-2 text-xs font-semibold text-[#0A1224] transition-colors hover:bg-[#F3CF7A]"
        >
          {slide === SLIDE_TITLES.length - 1 ? 'Finish Recap' : 'Next Page'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
