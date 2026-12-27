import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface PerspectiveStageProps {
  children: ReactNode;
  className?: string;
}

export function PerspectiveStage({ children, className = '' }: PerspectiveStageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}