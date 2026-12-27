import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export function NeonDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 95%', 'end 20%'],
  });

  const beamScale = useTransform(scrollYProgress, [0, 0.55, 1], [0.06, 1, 0.72]);
  const beamOpacity = useTransform(scrollYProgress, [0, 0.35, 0.8, 1], [0.15, 1, 0.9, 0.3]);
  const diamondScale = useTransform(scrollYProgress, [0.15, 0.55, 0.95], [0.4, 1.25, 0.5]);
  const diamondRot = useTransform(scrollYProgress, [0, 1], [45, 225]);
  const leftPulseX = useTransform(scrollYProgress, [0, 0.65], ['-42%', '0%']);
  const rightPulseX = useTransform(scrollYProgress, [0, 0.65], ['42%', '0%']);

  if (reduced) {
    return (
      <div className="relative flex items-center justify-center py-1" aria-hidden="true">
        <div className="neon-divider" />
      </div>
    );
  }

  return (
    <div ref={ref} className="relative flex h-6 items-center justify-center overflow-hidden" aria-hidden="true">
      <motion.div
        style={{ scaleX: beamScale, opacity: beamOpacity, willChange: 'transform, opacity' }}
        className="neon-divider origin-center"
      />
      <motion.span
        style={{ x: leftPulseX, opacity: beamOpacity, background: 'linear-gradient(90deg, transparent, var(--theme-primary))' }}
        className="pointer-events-none absolute h-[2px] w-24 rounded-full"
      />
      <motion.span
        style={{ x: rightPulseX, opacity: beamOpacity, background: 'linear-gradient(90deg, var(--theme-accent), transparent)' }}
        className="pointer-events-none absolute h-[2px] w-24 rounded-full"
      />
      <motion.span
        style={{
          scale: diamondScale,
          rotate: diamondRot,
          borderColor: 'var(--theme-primary)',
          boxShadow: '0 0 12px rgba(var(--theme-primary-rgb), 0.7)',
        }}
        className="pointer-events-none absolute h-2.5 w-2.5 border bg-[#03050A]"
      />
    </div>
  );
}
