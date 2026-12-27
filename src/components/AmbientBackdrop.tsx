import { useEffect, useRef } from 'react';
import type { ReactorTheme } from './HeroScene3D';

const PALETTES: Record<ReactorTheme, { node: string; line: string; orbA: string; orbB: string }> = {
  cyan: {
    node: 'rgba(0, 240, 255, 0.5)',
    line: '0, 240, 255',
    orbA: 'rgba(0, 240, 255, 0.11)',
    orbB: 'rgba(139, 92, 246, 0.11)',
  },
  crimson: {
    node: 'rgba(255, 30, 86, 0.5)',
    line: '255, 30, 86',
    orbA: 'rgba(255, 30, 86, 0.11)',
    orbB: 'rgba(255, 159, 28, 0.09)',
  },
  emerald: {
    node: 'rgba(0, 255, 135, 0.45)',
    line: '0, 255, 135',
    orbA: 'rgba(0, 255, 135, 0.1)',
    orbB: 'rgba(0, 210, 255, 0.1)',
  },
};

export function AmbientBackdrop({ theme }: { theme: ReactorTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  useEffect(() => { themeRef.current = theme; }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = Math.min(42, Math.max(20, Math.floor((w * h) / 42000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: 1.1 + Math.random() * 1.3,
    }));

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let raf = 0;
    let paused = false;
    let lastDraw = 0;
    const onVis = () => { paused = document.hidden; };
    document.addEventListener('visibilitychange', onVis);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (paused || window.scrollY < window.innerHeight * 0.55) return;
      if (now - lastDraw < 33) return; // Cap ambient dust at smooth 30fps — saves GPU for scroll!
      lastDraw = now;

      ctx.clearRect(0, 0, w, h);
      const pal = PALETTES[themeRef.current];
      const maxDistSq = 135 * 135;

      ctx.fillStyle = pal.node;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxDistSq) {
            const alpha = (1 - Math.sqrt(d2) / 135) * 0.14;
            ctx.strokeStyle = `rgba(${pal.line}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const pal = PALETTES[theme];

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{
        background: `radial-gradient(620px circle at 10% 25%, ${pal.orbA}, transparent 68%), radial-gradient(680px circle at 90% 72%, ${pal.orbB}, transparent 68%)`,
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full opacity-55" />
    </div>
  );
}