import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileSearch, ShieldAlert, Sparkles } from 'lucide-react';
import { RAG_ABLATION, RAG_PIPELINE_STAGES } from '../data/portfolioData';

const STAGE_ACCENTS = {
  cyan: {
    active: 'border-[#00F0FF]/70 bg-[#00F0FF]/12 text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.2)]',
    badge: 'text-[#00F0FF]',
  },
  violet: {
    active: 'border-[#8B5CF6]/70 bg-[#8B5CF6]/12 text-[#C4B5FD] shadow-[0_0_24px_rgba(139,92,246,0.22)]',
    badge: 'text-[#A78BFA]',
  },
  ember: {
    active: 'border-[#FF6B35]/70 bg-[#FF6B35]/12 text-[#FF8B5E] shadow-[0_0_24px_rgba(255,107,53,0.22)]',
    badge: 'text-[#FF8B5E]',
  },
  emerald: {
    active: 'border-[#10B981]/70 bg-[#10B981]/12 text-[#10B981] shadow-[0_0_24px_rgba(16,185,129,0.22)]',
    badge: 'text-[#10B981]',
  },
};

export function ArchitectureSection() {
  const [activeIdx, setActiveIdx] = useState(2);
  const stage = RAG_PIPELINE_STAGES[activeIdx];

  return (
    <section id="architecture" className="relative overflow-hidden py-20 sm:py-28">
      <div
        className="pointer-events-none absolute left-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-[#00F0FF]/10 blur-[130px]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#A78BFA]">
              <span>03 //</span>
              <span>INTERACTIVE RAG LAB</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              Zero-hallucination <span className="text-cyan-ember">pipeline</span>.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Click any stage of <strong className="text-slate-200">DocSy&apos;s</strong> production Hybrid RAG
            engine to inspect how legal queries stay grounded, cited, and safe against invented answers.
          </p>
        </motion.div>

        {/* Interactive 5-stage pipeline */}
        <div className="glass-panel-strong rounded-3xl p-5 sm:p-8">
          <div className="grid gap-3 md:grid-cols-5">
            {RAG_PIPELINE_STAGES.map((st, idx) => {
              const isAct = idx === activeIdx;
              const style = STAGE_ACCENTS[st.accent];
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isAct
                      ? style.active
                      : 'border-white/10 bg-white/[0.025] text-slate-300 hover:border-white/25 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono-tech text-[11px] font-bold opacity-80">{st.step}</span>
                    {idx < RAG_PIPELINE_STAGES.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 text-slate-600 md:block" />
                    )}
                  </div>
                  <div className="mt-2.5 font-display text-sm font-bold text-white">{st.title}</div>
                  <div className="mt-0.5 font-mono-tech text-[10px] text-slate-400">{st.short}</div>
                </button>
              );
            })}
          </div>

          {/* Selected stage deep dive */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="mt-6 grid gap-6 rounded-2xl border border-white/10 bg-[#040814]/80 p-5 sm:p-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <div className={`font-mono-tech text-[11px] tracking-widest ${STAGE_ACCENTS[stage.accent].badge}`}>
                  STAGE {stage.step} // {stage.title.toUpperCase()}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                  {stage.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {stage.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 font-mono-tech text-[11px] text-slate-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center lg:col-span-4">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  {stage.metricLabel}
                </div>
                <div className={`mt-1 font-display text-3xl font-bold ${STAGE_ACCENTS[stage.accent].badge}`}>
                  {stage.metricValue}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Ablation comparison + concrete proof example */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Animated Retrieval Ablation Chart */}
            <div className="rounded-2xl border border-white/10 bg-[#050916]/80 p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono-tech text-xs font-semibold text-white">
                  Retrieval Ablation (n = 38)
                </span>
                <span className="font-mono-tech text-[10px] text-slate-400">hit@5 vs MRR</span>
              </div>
              <div className="space-y-4">
                {RAG_ABLATION.map((row, idx) => (
                  <div key={row.method}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">
                        {row.method}{' '}
                        <span className="font-mono-tech text-[10px] font-normal text-slate-500">
                          ({row.subtitle})
                        </span>
                      </span>
                      <span className="font-mono-tech text-xs" style={{ color: row.color }}>
                        hit@5 {row.hit5.toFixed(2)} {'\u00b7'} MRR {row.mrr.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${row.hit5 * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75, delay: idx * 0.1 }}
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: row.color,
                          boxShadow: `0 0 18px ${row.color}55`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-slate-500">
                Measured on a real 19-page health insurance policy (83 clauses) with self-written gold labels.
              </p>
            </div>

            {/* Real-world proof & refusal badges */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#050916]/80 p-5 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#00F0FF]">
                  <FileSearch className="h-4 w-4" />
                  LIVE QUERY PROOF
                </div>
                <p className="mt-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs italic text-slate-200">
                  &ldquo;Room rent limit kya hai aur kya knee replacement cover hai?&rdquo;
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-1 font-mono-tech text-[#10B981]">
                    <CheckCircle2 className="h-3 w-3" /> [8.A.1] p.2
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2.5 py-1 font-mono-tech text-[#00F0FF]">
                    <Sparkles className="h-3 w-3" /> [8.A.1.2] p.3
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4">
                <div className="rounded-xl border border-[#10B981]/25 bg-[#10B981]/8 p-3 text-center">
                  <div className="font-display text-xl font-bold text-[#10B981]">8 / 8</div>
                  <div className="font-mono-tech text-[9px] uppercase text-slate-400">Correct Refusal</div>
                </div>
                <div className="rounded-xl border border-[#FF6B35]/25 bg-[#FF6B35]/8 p-3 text-center">
                  <div className="flex items-center justify-center gap-1 font-display text-xl font-bold text-[#FF8B5E]">
                    <ShieldAlert className="h-4 w-4" /> 0 / 38
                  </div>
                  <div className="font-mono-tech text-[9px] uppercase text-slate-400">False Refusal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}