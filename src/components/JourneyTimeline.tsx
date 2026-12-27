import { motion } from 'framer-motion';
import { GitCommitHorizontal, Rocket, Sparkles, Terminal } from 'lucide-react';

const MILESTONES = [
  {
    date: 'JUN 2023',
    title: 'Started Engineering @ Chandigarh Univ.',
    detail: 'Joined GitHub (@Sumit95233), began B.E. CSE ’27 foundations, problem-solving, and C++/Python DSA grind.',
    badge: '400+ DSA',
    icon: Terminal,
    color: 'var(--theme-secondary)',
  },
  {
    date: 'DEC 2025',
    title: 'First Live Cloud Deployments',
    detail: 'Built & deployed responsive web apps including E-Cart with Live Support on Vercel global edge CDN.',
    badge: 'VERCEL LIVE',
    icon: Rocket,
    color: 'var(--theme-accent)',
  },
  {
    date: 'NOV 2026',
    title: 'Data Analytics & Full-Stack Sprint',
    detail: 'Shipped Python Sales Analysis, pure-NumPy 1,000-student EDA, and Serve-X MERN platform (Razorpay + OAuth + 41/41 passing Vitest tests).',
    badge: '41/41 TESTS',
    icon: GitCommitHorizontal,
    color: '#10B981',
  },
  {
    date: 'DEC 2026',
    title: 'Applied AI & RAG Breakthrough',
    detail: 'Engineered Forest Cover ML (581K plots, F1 0.8458), ClueGrid GraphRAG, DocSy Hybrid RAG (hit@5 = 1.00), and Clinical Risk AI (45+ langs, 24/7 Railway). Hit 112 commits in one peak day.',
    badge: 'PEAK: 112/DAY',
    icon: Sparkles,
    color: 'var(--theme-primary)',
  },
];

export function JourneyTimeline() {
  return (
    <div className="mt-10">
      <div className="mb-5 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-slate-400">
        <span className="h-2 w-2 rounded-full bg-[var(--theme-primary)] shadow-[0_0_10px_var(--theme-primary)]" />
        <span>Engineering Trajectory · 2023 → 2026 (GitHub Verified)</span>
      </div>

      <div className="relative grid gap-4 md:grid-cols-4">
        {/* Horizontal neon rail on desktop */}
        <div
          className="pointer-events-none absolute left-6 right-6 top-6 hidden h-[2px] md:block"
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(90deg, var(--theme-secondary), var(--theme-accent), #10B981, var(--theme-primary))',
            opacity: 0.45,
          }}
        />

        {MILESTONES.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.date}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="glass-panel hud-corners relative flex flex-col rounded-2xl p-5 transition hover:-translate-y-1 hover:border-white/25"
            >
              <div className="mb-4 flex items-center justify-between">
                <div
                  className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#060B18]"
                  style={{ boxShadow: `0 0 18px color-mix(in srgb, ${m.color} 32%, transparent)` }}
                >
                  <Icon className="h-4 w-4" style={{ color: m.color }} />
                </div>
                <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-slate-400">
                  {m.date}
                </span>
              </div>

              <h4 className="font-display text-sm font-bold leading-snug text-white">{m.title}</h4>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-400">{m.detail}</p>

              <div className="mt-4 pt-2">
                <span
                  className="inline-flex rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                  style={{ color: m.color }}
                >
                  {m.badge}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}