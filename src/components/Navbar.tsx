import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate?: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Credentials', href: '#credentials' },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(href.replace('#', ''));
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#0B0B0A]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-zinc-100 transition-colors hover:text-[#E5A93C] whitespace-nowrap shrink-0"
        >
          Muhammad Ali Jayyad
        </a>

        {/* Zone 2: Concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className="relative py-1 transition-colors duration-150 hover:text-zinc-100 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#E5A93C] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            onClick={() => handleNavClick('#contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-lg border-[1.5px] border-[#E5A93C] bg-[#E5A93C] px-4 py-2 text-xs font-semibold text-[#0B0B0A] shadow-[2px_2px_0_0_rgba(238,236,229,0.2)] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#F0B84D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
          >
            Get in Touch
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.1] text-zinc-300 transition-colors hover:border-white/25 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#0E1014] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className="py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-[#E5A93C]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => handleNavClick('#contact')}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-[#E5A93C] px-4 py-2.5 text-sm font-semibold text-[#090A0C]"
            >
              Get in Touch
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
