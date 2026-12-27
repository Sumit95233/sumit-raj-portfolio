import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileDown, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import type { ReactorTheme } from './HeroScene3D';

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Work' },
  { href: '#architecture', label: 'RAG Lab' },
  { href: '#skills', label: 'Stack' },
  { href: '#github', label: 'GitHub' },
  { href: '#recruiter', label: 'Recruiters' },
  { href: '#contact', label: 'Contact' },
];

const THEME_DOTS: { id: ReactorTheme; color: string; title: string }[] = [
  { id: 'cyan', color: '#00F0FF', title: 'Stark Cyan theme' },
  { id: 'crimson', color: '#FF1E56', title: 'Blood Ember theme' },
  { id: 'emerald', color: '#00FF87', title: 'Matrix Pulse theme' },
];

interface NavbarProps {
  onPrintResume: () => void;
  theme: ReactorTheme;
  onChangeTheme: (t: ReactorTheme) => void;
}

export function Navbar({ onPrintResume, theme, onChangeTheme }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.href.slice(1));
        if (el && el.getBoundingClientRect().top <= 200) {
          current = link.href.slice(1);
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="screen-only fixed inset-x-0 top-0 z-50 px-4 pt-3.5 sm:px-6">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full px-3.5 py-2 transition-all duration-300 sm:px-5 ${
          scrolled
            ? 'border border-white/15 bg-[#070B16]/90 shadow-[0_14px_45px_rgba(0,0,0,0.72)] backdrop-blur-md'
            : 'border border-white/10 bg-[#050812]/65 backdrop-blur-md'
        }`}
      >
        {/* Brand */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5 font-display text-sm font-bold tracking-wide text-[#ECF2FF]"
        >
          <span
            className="relative flex h-8 w-8 items-center justify-center rounded-xl border bg-[#060E1F] text-xs font-extrabold tracking-tighter text-white transition"
            style={{
              borderColor: 'rgba(var(--theme-primary-rgb), 0.55)',
              boxShadow: '0 0 20px rgba(var(--theme-primary-rgb), 0.25)',
            }}
          >
            SR

          </span>
          <span className="hidden lg:inline">
            {PROFILE.name}
            <span className="ml-1.5 font-mono-tech text-[10px] font-normal text-slate-400">
              // v26
            </span>
          </span>
        </a>

        {/* Desktop links */}
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isAct = active === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  isAct ? 'text-[var(--theme-primary)]' : 'text-slate-300/85 hover:text-white'
                }`}
              >
                {isAct && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full border"
                    style={{
                      borderColor: 'rgba(var(--theme-primary-rgb), 0.4)',
                      backgroundColor: 'rgba(var(--theme-primary-rgb), 0.1)',
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {/* 3-color live theme dots */}
          <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 xl:flex">
            {THEME_DOTS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onChangeTheme(d.id)}
                title={d.title}
                aria-label={d.title}
                className={`h-2.5 w-2.5 rounded-full transition cursor-pointer ${
                  theme === d.id ? 'scale-125 ring-2 ring-white/50' : 'opacity-55 hover:opacity-100'
                }`}
                style={{ backgroundColor: d.color, boxShadow: theme === d.id ? `0 0 10px ${d.color}` : 'none' }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onPrintResume}
            className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[var(--theme-primary)]/50 hover:text-[var(--theme-primary)] sm:inline-flex cursor-pointer"
            title="Save recruiter-ready Resume PDF"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Resume</span>
          </button>

          <a
            href="#contact"
            className="hidden items-center gap-2 rounded-full p-[1px] sm:inline-flex"
            style={{
              background: 'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary), var(--theme-accent))',
            }}
          >
            <span className="flex items-center gap-1.5 rounded-full bg-[#060B16] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-transparent">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              Hire Me
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 md:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2.5 max-w-6xl rounded-3xl border border-white/15 bg-[#070B16]/95 p-4 backdrop-blur-md md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-center text-sm font-medium text-slate-200 hover:border-[var(--theme-primary)]/50 hover:text-[var(--theme-primary)]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] py-2">
              <span className="font-mono-tech text-[10px] text-slate-400">CORE THEME:</span>
              {THEME_DOTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeTheme(d.id)}
                  aria-label={d.title}
                  className={`h-4 w-4 rounded-full ${theme === d.id ? 'ring-2 ring-white/70' : 'opacity-60'}`}
                  style={{ backgroundColor: d.color, boxShadow: `0 0 10px ${d.color}` }}
                />
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => { setMenuOpen(false); onPrintResume(); }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white"
              >
                <FileDown className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
                Save Resume PDF
              </button>
              <a
                href="#contact"
                onClick={() => setMenuOpen(false)}
                className="theme-glow-btn flex flex-1 items-center justify-center rounded-xl py-2.5 text-xs font-bold text-[#03050A]"
              >
                Hire Me
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}