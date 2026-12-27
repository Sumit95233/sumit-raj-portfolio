import { useRef, type ReactNode, type MouseEvent } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'cyan' | 'violet' | 'ember' | 'emerald';
  tilt?: boolean;
}

const ACCENT_RGBA = {
  cyan: 'rgba(var(--theme-primary-rgb), 0.22)',
  violet: 'rgba(var(--theme-secondary-rgb), 0.22)',
  ember: 'rgba(var(--theme-accent-rgb), 0.22)',
  emerald: 'rgba(16, 185, 129, 0.22)',
};

const BORDER_RGBA = {
  cyan: 'rgba(var(--theme-primary-rgb), 0.5)',
  violet: 'rgba(var(--theme-secondary-rgb), 0.5)',
  ember: 'rgba(var(--theme-accent-rgb), 0.5)',
  emerald: 'rgba(16, 185, 129, 0.5)',
};

export function SpotlightCard({
  children,
  className = '',
  accent = 'cyan',
  tilt = true,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x.toFixed(0)}px`);
    el.style.setProperty('--my', `${y.toFixed(0)}px`);
    el.style.setProperty('--spot-o', '1');
    el.style.borderColor = BORDER_RGBA[accent];

    if (tilt && window.matchMedia('(pointer: fine)').matches) {
      const rx = ((y - rect.height / 2) / rect.height) * -5.5;
      const ry = ((x - rect.width / 2) / rect.width) * 5.5;
      el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0,0,0)`;
    }
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--spot-o', '0');
    el.style.borderColor = 'rgba(148, 163, 184, 0.14)';
    el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
        willChange: tilt ? 'transform' : 'auto',
      }}
      className={`glass-panel hud-corners relative overflow-hidden rounded-3xl ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: 'var(--spot-o, 0)',
          background: `radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), ${ACCENT_RGBA[accent]}, transparent 65%)`,
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}