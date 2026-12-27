import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface PerspectiveStageProps {
  children: ReactNode;
  className?: string;
}

export function PerspectiveStage({ children, className = '' }: PerspectiveStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  // Refined Swiss-watch smoked-glass depth glide — luxurious & subtle, zero dizzy tilt!
  const rotateX = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [3.5, 0, 0, -2]);
  const scale = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0.97, 1, 1, 0.99]);
  const y = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [34, 0, 0, -14]);
  const opacity = useTransform(scrollYProgress, [0, 0.12, 0.88, 1], [0.35, 1, 1, 0.82]);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} style={{ perspective: '1600px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformOrigin: '50% 45%',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
