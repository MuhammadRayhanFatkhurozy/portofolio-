import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  brandName: string;
}

export default function Navbar({ brandName }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <header className="sticky top-3 z-40 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex h-14 items-center justify-between gap-4 rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] px-4 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_16px_40px_-16px_rgba(0,0,0,0.85)] sm:px-6 md:gap-8 md:backdrop-blur-[14px]">
        {/* Zone 1: Brand wordmark — 'Rayhan' on mobile, full name on desktop */}
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="min-w-0 truncate font-display text-sm font-bold tracking-tight text-white transition-colors hover:text-neutral-300 sm:text-base md:shrink-0 lg:text-lg"
        >
          <span className="md:hidden">Rayhan</span>
          <span className="hidden md:inline">{brandName}</span>
        </a>

        {/* Zone 2 & 3: Desktop nav links grouped on the right + mobile menu toggle */}
        <div className="flex shrink-0 items-center gap-6 md:gap-8">
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 md:flex"
          >
            <a
              href="#work"
              className="shrink-0 whitespace-nowrap text-sm font-medium text-neutral-300 underline-offset-8 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Work
            </a>
            <a
              href="#about"
              className="shrink-0 whitespace-nowrap text-sm font-medium text-neutral-300 underline-offset-8 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              About
            </a>
            <a
              href="#contact"
              className="inline-flex shrink-0 whitespace-nowrap rounded-lg border border-white/25 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Contact
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/[0.06] text-white transition-colors hover:border-white/50 hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sibling mobile navigation glass panel positioned out of flow so toggling never shifts scroll */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigasi mobile"
          className="absolute inset-x-4 top-full mt-2.5 rounded-[20px] border border-white/20 border-t-white/40 bg-white/[0.08] px-4 py-3 backdrop-blur-[8px] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_44px_-16px_rgba(0,0,0,0.9)] sm:inset-x-6 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#work"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] w-full items-center rounded-xl px-3 text-left text-sm font-medium text-neutral-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              Work
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] w-full items-center rounded-xl px-3 text-left text-sm font-medium text-neutral-100 transition-colors hover:bg-white/10 hover:text-white"
            >
              About
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
