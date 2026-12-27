import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import { NavigationChrome } from './components/NavigationChrome';
import { HeroSection } from './components/HeroSection';
import { ScannerShowcaseSection } from './components/ScannerShowcaseSection';
import { BentoProjectsSection } from './components/BentoProjectsSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { GitHubTelemetrySection } from './components/GitHubTelemetrySection';
import { RecruiterHubSection } from './components/RecruiterHubSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';
import { ResumePrintView } from './components/ResumePrintView';
import { Toast } from './components/Toast';
import { ScrollProgressOrb } from './components/ScrollProgressOrb';
import { BootPreloader } from './components/BootPreloader';
import type { ProjectItem } from './data/portfolioData';

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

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
        lenis.scrollTo(target, { offset: -16, duration: 1.0 });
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
    if (selectedProject) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [selectedProject]);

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

  const handlePrintResume = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="relative min-h-screen bg-[#020804] text-[#F2F8F3]">
      <BootPreloader />

      <div className="screen-only relative">
        <motion.div
          style={{ scaleX }}
          className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#0FA94C] via-[#6BFF24] to-[#C6FF80]"
          aria-hidden="true"
        />

        <NavigationChrome onPrintResume={handlePrintResume} />

        <main>
          <HeroSection />
          <div className="emerald-seam" aria-hidden="true" />
          <ScannerShowcaseSection onSelectProject={setSelectedProject} />
          <div className="emerald-seam" aria-hidden="true" />
          <BentoProjectsSection onSelectProject={setSelectedProject} />
          <div className="emerald-seam" aria-hidden="true" />
          <CapabilitiesSection />
          <div className="emerald-seam" aria-hidden="true" />
          <GitHubTelemetrySection />
          <div className="emerald-seam" aria-hidden="true" />
          <RecruiterHubSection
            onSelectProject={setSelectedProject}
            onCopy={handleCopy}
            onPrintResume={handlePrintResume}
          />
          <div className="emerald-seam" aria-hidden="true" />
          <ContactSection onCopy={handleCopy} onPrintResume={handlePrintResume} />
        </main>

        <ScrollProgressOrb />
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        <Toast message={toastMsg} />
      </div>

      <ResumePrintView />
    </div>
  );
}