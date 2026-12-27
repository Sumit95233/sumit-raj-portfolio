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

  // Reversible 3D camera fly-in & depart — wide flat reading plateau [0.16..0.84] so tall sections stay razor-crisp!
  const rotateX = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], [11, 0, 0, -7]);
  const scale = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], [0.92, 1, 1, 0.95]);
  const y = useTransform(scrollYProgress, [0, 0.16, 0.84, 1], [54, 0, 0, -28]);
  const opacity = useTransform(scrollYProgress, [0, 0.13, 0.87, 1], [0.22, 1, 1, 0.62]);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} style={{ perspective: '1300px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
