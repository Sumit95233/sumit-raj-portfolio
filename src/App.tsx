import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { SkillsSection } from './components/SkillsSection';
import { GitHubTelemetrySection } from './components/GitHubTelemetrySection';
import { RecruiterHubSection } from './components/RecruiterHubSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { ResumePrintView } from './components/ResumePrintView';
import { Toast } from './components/Toast';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { MarqueeTicker } from './components/MarqueeTicker';
import { ScrollProgressOrb } from './components/ScrollProgressOrb';
import { BootPreloader } from './components/BootPreloader';
import { PerspectiveStage } from './components/PerspectiveStage';
import { NeonDivider } from './components/NeonDivider';
import type { ReactorTheme } from './components/HeroScene3D';
import type { ProjectItem } from './data/portfolioData';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [introReady, setIntroReady] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [reactorTheme, setReactorTheme] = useState<ReactorTheme>('cyan');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    document.documentElement.dataset.theme = reactorTheme;
  }, [reactorTheme]);

  // Luxurious 120Hz silky Lenis glide (lerp: 0.085 = smooth silk, zero jitter)
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onAnchorClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#top') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.0 });
        return;
      }
      const target = document.querySelector(href) as HTMLElement | null;
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -24, duration: 1.0 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', onAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (selectedProject || !introReady) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [selectedProject, introReady]);

  // Zero-re-render GPU ambient pointer glow
  useEffect(() => {
    if (!window.matchMedia?.('(pointer: fine)').matches) return;
    const el = glowRef.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX - 240}px, ${e.clientY - 240}px, 0)`;
      el.style.opacity = '1';
    };
    const onLeave = () => { el.style.opacity = '0'; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const handleCopy = useCallback(
    (text: string, label: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(label))
          .catch(() => showToast('Ready — please copy manually'));
      } else {
        showToast(label);
      }
    },
    [showToast]
  );

  const handleChangeTheme = useCallback(
    (t: ReactorTheme) => {
      setReactorTheme(t);
      const labels: Record<ReactorTheme, string> = {
        cyan: 'Core theme: Stark Cyan',
        crimson: 'Core theme: Blood Ember',
        emerald: 'Core theme: Matrix Pulse',
      };
      showToast(labels[t]);
    },
    [showToast]
  );

  const handlePrintResume = useCallback(() => {
    window.print();
  }, []);

  return (
    <div data-theme={reactorTheme} className="relative min-h-screen bg-[var(--bg-void)] text-[#ECF2FF]">
      {!introDone && (
        <BootPreloader
          theme={reactorTheme}
          onReveal={() => setIntroReady(true)}
          onComplete={() => setIntroDone(true)}
        />
      )}

      <div className="screen-only relative">
        <motion.div
          style={{
            scaleX,
            background: 'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary), var(--theme-accent))',
          }}
          className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left"
          aria-hidden="true"
        />

        <AmbientBackdrop theme={reactorTheme} />

        <div
          ref={glowRef}
          className="pointer-events-none fixed left-0 top-0 z-10 h-[480px] w-[480px] rounded-full opacity-0 transition-opacity duration-300"
          aria-hidden="true"
          style={{
            background: 'radial-gradient(circle, rgba(var(--theme-primary-rgb), 0.065), transparent 65%)',
            willChange: 'transform',
          }}
        />

        <div className="noise-overlay pointer-events-none fixed inset-0 z-0 opacity-45" aria-hidden="true" />

        <Navbar
          onPrintResume={handlePrintResume}
          theme={reactorTheme}
          onChangeTheme={handleChangeTheme}
        />

        <main className="relative z-10">
          <HeroSection
            onCopy={handleCopy}
            reactorTheme={reactorTheme}
            introReady={introReady}
          />
          <MarqueeTicker />
          <PerspectiveStage>
            <AboutSection />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <ProjectsSection onSelectProject={setSelectedProject} />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <ArchitectureSection />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <SkillsSection />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <GitHubTelemetrySection />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <RecruiterHubSection
              onSelectProject={setSelectedProject}
              onCopy={handleCopy}
              onPrintResume={handlePrintResume}
            />
          </PerspectiveStage>
          <NeonDivider />
          <PerspectiveStage>
            <ContactSection onCopy={handleCopy} onPrintResume={handlePrintResume} />
          </PerspectiveStage>
        </main>

        <ScrollProgressOrb />
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        <Toast message={toastMsg} />
      </div>

      <ResumePrintView />
    </div>
  );
}