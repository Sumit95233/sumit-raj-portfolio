import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export function ScrollProgressOrb() {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const total = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const pct = Math.min(Math.max(window.scrollY / total, 0), 1);
      setProgress(pct);
      setShow(window.scrollY > 360);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - progress);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, scale: 0.75, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 16 }}
          transition={{ duration: 0.22 }}
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="screen-only group fixed bottom-6 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#050814]/90 shadow-[0_0_28px_rgba(var(--theme-primary-rgb),0.22)] backdrop-blur-md transition hover:scale-105 cursor-pointer"
          aria-label="Scroll back to top"
          title={`Back to top (${Math.round(progress * 100)}%)`}
        >
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2.5" />
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke="var(--theme-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <ArrowUp className="h-4 w-4 text-slate-200 transition group-hover:-translate-y-0.5 group-hover:text-[var(--theme-primary)]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}