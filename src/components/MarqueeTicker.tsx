import { Sparkles } from 'lucide-react';

const ROW_A = [
  '400+ DSA PROBLEMS SOLVED',
  'CLINICAL RISK AI · 45+ LANGUAGES',
  'DOCSY HYBRID RAG · HIT@5 = 1.00',
  'CLUEGRID · MULTI-MODAL GRAPHRAG',
  'SERVE-X · 41/41 VITEST TESTS',
];

const ROW_B = [
  '581,012 FOREST PLOTS · XGBOOST F1 0.8458',
  'GOOGLE DATA ANALYTICS CERTIFIED',
  'SHAP EXPLAINABILITY + CALIBRATED ML',
  'B.E. CSE ’27 · CHANDIGARH UNIVERSITY',
  'VERCEL + RAILWAY ALWAYS-ON DOCKER',
];

function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const repeated = [...items, ...items];
  return (
    <div
      className={`flex w-max items-center gap-8 ${
        reverse ? 'animate-marquee-reverse' : 'animate-marquee'
      }`}
    >
      {repeated.map((label, idx) => (
        <div key={`${label}-${idx}`} className="flex shrink-0 items-center gap-8">
          <span className="flex items-center gap-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-slate-200">
            <Sparkles
              className="h-3.5 w-3.5"
              style={{
                color:
                  idx % 3 === 0
                    ? 'var(--theme-primary)'
                    : idx % 3 === 1
                      ? 'var(--theme-secondary)'
                      : 'var(--theme-accent)',
              }}
            />
            {label}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
        </div>
      ))}
    </div>
  );
}

export function MarqueeTicker() {
  return (
    <div className="marquee-wrap relative z-20 overflow-hidden border-y border-white/10 bg-[#040814]/88 py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[var(--bg-void)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[var(--bg-void)] to-transparent" />
      <div className="space-y-3">
        <MarqueeRow items={ROW_A} />
        <MarqueeRow items={ROW_B} reverse />
      </div>
    </div>
  );
}