import { motion } from 'framer-motion';

export function NeonDivider() {
  return (
    <div className="relative flex items-center justify-center py-1" aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="neon-divider origin-center"
      />
    </div>
  );
}