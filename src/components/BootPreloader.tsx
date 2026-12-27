import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export function BootPreloader() {
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(12);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setInterval(() => {
      setPct((p) => {
        if (p >= 100) {
          window.clearInterval(timer);
          return 100;
        }
        return Math.min(100, p + Math.floor(14 + Math.random() * 18));
      });
    }, 85);
    const done = window.setTimeout(() => setVisible(false), 520);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(done);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setVisible(false)}
          className="screen-only fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#03050A] cursor-pointer"
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center gap-5">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-[#00F0FF]/45 bg-[#060E1E] shadow-[0_0_55px_rgba(0,240,255,0.28)]">
              <span className="font-display text-3xl font-extrabold tracking-tighter text-white">SR</span>
              <span className="animate-pulse-ring absolute inset-0 rounded-3xl border border-[#00F0FF]/40" />
            </div>

            <div className="w-56">
              <div className="mb-2 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] text-slate-400">
                <span>INIT NEURAL CORE</span>
                <span className="text-[#00F0FF]">{pct}%</span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] via-[#8B5CF6] to-[#FF6B35] transition-all duration-100"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}