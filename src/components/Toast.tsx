import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.94 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 pointer-events-none"
          role="status"
          aria-live="polite"
        >
          <div className="glass-panel-strong flex items-center gap-2.5 rounded-full border-[#00F0FF]/45 px-5 py-2.5 text-sm font-medium text-[#ECF2FF] shadow-[0_0_32px_rgba(0,240,255,0.28)]">
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}