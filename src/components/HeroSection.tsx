import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDownRight,
  ChevronDown,
  Copy,
  Github,
  Linkedin,
  Mail,
  Phone,
  Terminal,
} from 'lucide-react';
import { HERO_KPIS, HERO_LOGS, PROFILE } from '../data/portfolioData';
import { HeroScene3D, type ReactorTheme } from './HeroScene3D';
import { AnimatedCounter } from './AnimatedCounter';
import { Magnetic } from './Magnetic';
import { ScrambleText } from './ScrambleText';

interface HeroSectionProps {
  onCopy: (text: string, label: string) => void;
  reactorTheme: ReactorTheme;
  introReady?: boolean;
}

const LOG_ACCENT = {
  cyan: 'text-[#00F0FF]',
  emerald: 'text-[#10B981]',
  violet: 'text-[#A78BFA]',
  ember: 'text-[#FF8B5E]',
};

export function HeroSection({ onCopy, reactorTheme, introReady = true }: HeroSectionProps) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [logIdx, setLogIdx] = useState(0);
  const [warping, setWarping] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const contentScale = useTransform(scrollYProgress, [0, 0.9], [1, 0.9]);
  const contentRotateX = useTransform(scrollYProgress, [0, 0.85], [0, 14]);

  useEffect(() => {
    const t = setInterval(() => {
      setRoleIdx((i) => (i + 1) % PROFILE.roleCycle.length);
    }, 2800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setLogIdx((i) => (i + 1) % HERO_LOGS.length);
    }, 3600);
    return () => clearInterval(t);
  }, []);

  const currentLog = HERO_LOGS[logIdx];

  return (
    <section ref={heroRef}
      id="top"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-24 pb-8 sm:pt-28"
    >
      {/* Interactive 3D WebGL Quantum Core */}
      <HeroScene3D theme={reactorTheme} onWarpChange={setWarping} paused={!introReady} />

      {/* Atmospheric contrast & grid scrim */}
      <div className="pointer-events-none absolute inset-0 cyber-grid opacity-50" aria-hidden="true" /><div className="cinema-vignette pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 48%, rgba(2,4,10,0.72) 100%)" }} aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 56% 62% at 22% 46%, rgba(3,5,10,0.78) 0%, rgba(3,5,10,0.36) 58%, transparent 100%), linear-gradient(180deg, rgba(3,5,10,0.25) 0%, transparent 22%, transparent 78%, #03050A 100%)',
        }}
      />

      <motion.div style={{ y: contentY, opacity: contentOpacity, scale: contentScale, rotateX: contentRotateX, transformPerspective: 1200, transformOrigin: '50% 0%' }} className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:flex lg:items-center">
        <div className="w-full min-w-0 max-w-2xl">
          {/* Status badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.55 }}
            className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#00F0FF]/30 bg-[#06101F]/85 px-4 py-1.5 backdrop-blur-md sm:rounded-full"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            </span>
            <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#10B981]">
              {PROFILE.availability}
            </span>
            <span className="hidden text-slate-600 sm:inline">{'\u00b7'}</span>
            <span className="font-mono-tech text-[11px] tracking-wide text-slate-300">
              {PROFILE.education.label}
            </span>
          </motion.div>

          {/* Monumental display title */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.06 }}
            className="font-display text-[3.25rem] font-bold leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-[5.5rem]"
          >
            <span className="text-[#F4F8FF]">{PROFILE.firstName} </span>
            <span className="text-futuristic">{PROFILE.lastName}</span>
            <span className="text-[#00F0FF]">.</span>
          </motion.h1>

          {/* Animated role cycler */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="mt-4 flex h-9 items-center gap-2.5 overflow-hidden sm:h-11"
          >
            <span className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#00F0FF] to-[#FF6B35]" />
            <AnimatePresence mode="wait">
              <motion.span
                key={PROFILE.roleCycle[roleIdx]}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.3 }}
                className="font-display text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl"
              >
                <ScrambleText text={PROFILE.roleCycle[roleIdx]} />
              </motion.span>
            </AnimatePresence>
          </motion.div>

          {/* Executive value statement */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.22 }}
            className="mt-5 max-w-xl rounded-xl bg-[#03050A]/35 text-[15px] leading-relaxed text-slate-200 sm:bg-transparent sm:text-base sm:text-slate-300/90"
          >
            {PROFILE.subheadline}
          </motion.p>

          {/* Action Dock */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full theme-glow-btn px-6 py-3 text-sm font-bold text-[#03050A] transition hover:scale-[1.03]"
              >
                <span>Explore Projects</span>
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </Magnetic>

            <Magnetic strength={0.22}>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#080E1E]/80 px-4 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition hover:border-[var(--theme-primary)]/55 hover:text-[var(--theme-primary)]"
              >
                <Github className="h-4 w-4" />
                <span>GitHub</span>
              </a>
            </Magnetic>

            <Magnetic strength={0.22}>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#080E1E]/80 px-4 py-3 text-sm font-medium text-slate-100 backdrop-blur-md transition hover:border-[var(--theme-secondary)]/65 hover:text-[var(--theme-secondary)]"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
              </a>
            </Magnetic>
          </motion.div>

          {/* Direct recruiter contact quick-copy pills */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.36 }}
            className="mt-4 flex flex-wrap items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => onCopy(PROFILE.email, 'Email copied!')}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono-tech text-[11px] text-slate-300 backdrop-blur-md transition hover:border-[#00F0FF]/45 hover:text-[#00F0FF] cursor-pointer"
              title="Click to copy email"
            >
              <Mail className="h-3.5 w-3.5 text-[#FF6B35]" />
              <span>{PROFILE.email}</span>
              <Copy className="h-3 w-3 opacity-60" />
            </button>

            <button
              type="button"
              onClick={() => onCopy(PROFILE.phoneDisplay, 'Phone number copied!')}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono-tech text-[11px] text-slate-300 backdrop-blur-md transition hover:border-[#10B981]/45 hover:text-[#10B981] cursor-pointer"
              title="Click to copy phone number"
            >
              <Phone className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{PROFILE.phoneDisplay}</span>
              <Copy className="h-3 w-3 opacity-60" />
            </button>
          </motion.div>

          {/* Live zsh build log terminal */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.7, delay: 0.44 }}
            className="glass-panel mt-6 max-w-xl rounded-2xl p-3.5 sm:mt-7 sm:p-4"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-[#00F0FF]" />
                <span>zsh {'\u00b7'} live build log</span>
              </div>
              <div className="flex items-center gap-1">
                {HERO_LOGS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLogIdx(idx)}
                    className={`rounded px-1.5 py-0.5 font-mono-tech text-[10px] transition cursor-pointer ${
                      idx === logIdx
                        ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={logIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="font-mono-tech text-[12px] leading-relaxed"
              >
                <div className="flex items-start gap-2 text-slate-200">
                  <span className="text-[#FF6B35]">{'\u276f'}</span>
                  <span className="break-words">{currentLog.cmd}</span>
                </div>
                <div className={`mt-1 pl-4 text-[11px] ${LOG_ACCENT[currentLog.accent]}`}>
                  {currentLog.out}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom KPI Telemetry Strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.7, delay: 0.54 }}
        className="relative z-10 mx-auto mt-8 w-full max-w-6xl px-4 sm:mt-10 sm:px-6"
      >
        <div className="glass-panel grid grid-cols-2 divide-y divide-white/10 rounded-2xl sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {HERO_KPIS.map((kpi) => {
            const valColor =
              kpi.accent === 'cyan'
                ? 'text-[#00F0FF]'
                : kpi.accent === 'emerald'
                  ? 'text-[#10B981]'
                  : kpi.accent === 'violet'
                    ? 'text-[#A78BFA]'
                    : 'text-[#FF8B5E]';
            return (
              <div key={kpi.label} className="px-3 py-3.5 text-center last:col-span-2 sm:px-4 sm:py-4 sm:last:col-span-1">
                <div className={`font-display text-xl font-bold tracking-tight sm:text-2xl ${valColor}`}>
                  {kpi.value === '400+' ? <AnimatedCounter value={400} suffix="+" /> : kpi.value === '581K' ? <AnimatedCounter value={581} suffix="K" /> : kpi.value}
                </div>
                <div className="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#about"
            className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-widest text-slate-400 transition hover:text-[#00F0FF]"
          >
            <span>{warping ? 'HYPERSPACE WARP ENGAGED' : 'SCROLL TO EXPLORE \u00b7 HOLD MOUSE FOR WARP'}</span>
            <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
          </a>

          
        </div>
      </motion.div>
    </section>
  );
}