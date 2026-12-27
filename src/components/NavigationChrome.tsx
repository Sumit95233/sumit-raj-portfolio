import { useEffect, useState } from 'react';
import { ArrowUpRight, FileDown } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

const DOCK_LINKS = [
  { id: 'top', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

interface NavigationChromeProps {
  onPrintResume: () => void;
}

export function NavigationChrome({ onPrintResume }: NavigationChromeProps) {
  const [active, setActive] = useState('top');

  useEffect(() => {
    const onScroll = () => {
      let current = 'top';
      for (const item of DOCK_LINKS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          current = item.id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Minimal DOTDNA Top Header: logo left + clean Contact pill right */}
      <header className="screen-only fixed inset-x-0 top-0 z-50 px-5 py-5 sm:px-9">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <a
            href="#top"
            className="flex items-center gap-2.5 font-display text-sm font-semibold tracking-[0.14em] text-[#F4FAF5] uppercase transition hover:opacity-85"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#6BFF24]/40 bg-[#051409] text-[11px] font-bold tracking-tight text-[#8CFF4D]">
              SR
            </span>
            <span className="hidden sm:inline">{PROFILE.name}</span>
          </a>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPrintResume}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#040D07]/75 px-3.5 py-2 text-xs font-medium text-[#CBE3CF] transition hover:border-[#6BFF24]/50 hover:text-white sm:inline-flex cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5 text-[#72FF24]" />
              <span>Resume</span>
            </button>

            <a href="#contact" className="pill-cta">
              <span>Contact me</span>
              <span className="pill-cta-dot">
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </a>
          </div>
        </div>
      </header>

      {/* Signature DOTDNA Floating Bottom-Center Pill Dock */}
      <nav
        aria-label="Primary navigation"
        className="screen-only fixed bottom-5 left-1/2 z-50 -translate-x-1/2"
      >
        <div className="flex items-center gap-1 rounded-full border border-[#6BFF24]/18 bg-[#050E08]/85 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.85)] backdrop-blur-md">
          {DOCK_LINKS.map((link) => {
            const isAct = active === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`relative whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-4 sm:text-xs ${
                  isAct
                    ? 'bg-white/[0.1] text-[#F4FAF5]'
                    : 'text-[#8FA893] hover:text-[#E2F5E5]'
                }`}
              >
                {isAct && (
                  <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#6BFF24] shadow-[0_0_8px_#6BFF24]" />
                )}
                {link.label}
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
}