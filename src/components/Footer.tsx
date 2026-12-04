import { PROFILE } from '../data/profile';

export function Footer() {
  return (
    <footer className="bg-[#090A0C]/65 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
        <div className="text-xs text-zinc-400">
          <span className="font-medium text-zinc-200">{PROFILE.name}</span>
          <span className="mx-2 text-zinc-600" aria-hidden="true">
            ·
          </span>
          <span>Embedded Systems &amp; IoT Engineering Portfolio</span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
          <a href="#projects" className="transition-colors hover:text-zinc-100">
            Projects
          </a>
          <a href="#experience" className="transition-colors hover:text-zinc-100">
            Experience
          </a>
          <a href="#contact" className="transition-colors hover:text-zinc-100">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
