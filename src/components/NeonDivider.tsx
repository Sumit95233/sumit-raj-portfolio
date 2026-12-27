import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export function NeonDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 12%'],
  });

  // Ultra-clean hairline track with a silky traveling light trace — zero diamond clutter!
  const beamX = useTransform(scrollYProgress, [0, 1], ['-65%', '65%']);
  const beamOpacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0, 0.95, 0.95, 0]);

  if (reduced) {
    return (
      <div className="relative mx-auto flex max-w-6xl items-center px-6 py-2" aria-hidden="true">
        <div className="h-px w-full bg-white/[0.08]" />
      </div>
    );
  }

  return (
    <div ref={ref} className="relative mx-auto flex h-4 max-w-6xl items-center overflow-hidden px-4 sm:px-6" aria-hidden="true">
      <div className="relative h-px w-full overflow-hidden bg-gradient-to-r from-transparent via-white/[0.11] to-transparent">
        <motion.div
          style={{
            x: beamX,
            opacity: beamOpacity,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(var(--theme-primary-rgb), 0.75) 42%, rgba(var(--theme-secondary-rgb), 0.85) 58%, transparent 100%)',
            willChange: 'transform, opacity',
          }}
          className="h-full w-full"
        />
      </div>
    </div>
  );
}
