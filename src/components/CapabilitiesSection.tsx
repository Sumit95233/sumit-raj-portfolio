import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Award, CheckCircle2, Cpu, Database, GraduationCap, Layers } from 'lucide-react';
import {
  CERTIFICATIONS,
  FOCUS_ALLOCATION,
  PILLARS,
  PROFILE,
  RAG_ABLATION,
  RAG_PIPELINE_STAGES,
  SKILL_GROUPS,
  TOP_LANGUAGES,
} from '../data/portfolioData';

const PILLAR_ICONS = [Cpu, Database, Layers];

const JOURNEY = [
  { date: 'JUN 2023', title: 'Chandigarh Univ. & GitHub', sub: 'Started B.E. CSE ’27 & 400+ DSA grind.' },
  { date: 'DEC 2025', title: 'First Vercel Deployments', sub: 'Shipped E-Cart with live customer support.' },
  { date: 'NOV 2026', title: 'Data & MERN Sprint', sub: 'NumPy EDA, Sales analytics & Serve-X (41/41 tests).' },
  { date: 'DEC 2026', title: 'Applied AI Breakthrough', sub: 'Forest 581K, ClueGrid, DocSy & Clinical Risk AI (112 commits/day peak).' },
];

export function CapabilitiesSection() {
  const [stageIdx, setStageIdx] = useState(2);
  const [skillFilter, setSkillFilter] = useState('all');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const stage = RAG_PIPELINE_STAGES[stageIdx];
  const groups = skillFilter === 'all' ? SKILL_GROUPS : SKILL_GROUPS.filter((g) => g.id === skillFilter);

  return (
    <section id="capabilities" className="relative overflow-hidden bg-[#020804] px-5 py-24 sm:px-9 sm:py-32">
      <div className="mx-auto max-w-[1380px]">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14 grid gap-6 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-7">
            <div className="bracket-tag mb-3">[ CAPABILITIES &amp; RAG ARCHITECTURE ]</div>
            <h2 className="font-display text-4xl font-medium leading-[1.03] tracking-[-0.04em] text-[#F5FBF6] sm:text-6xl">
              Engineered for
              <br />
              <span className="text-[#72FF24]">measurable proof.</span>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#9BB9A0] md:col-span-5 md:pl-8">
            Zero resume filler — every tool, metric, and benchmark below powers a live deployed app,
            evaluated notebook, or tested repository on GitHub.
          </p>
        </motion.div>

        {/* 3 Core Capability Bento Cards */}
        <div className="grid gap-5 md:grid-cols-3">
          {PILLARS.map((p, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <motion.div
                key={p.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.65, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="bento-card flex flex-col rounded-[1.75rem] p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#6BFF24]/30 bg-[#071A0C] text-[#72FF24]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="bracket-tag">[ {p.num}.0 ]</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-medium text-[#F5FBF6]">{p.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#9AB89F]">{p.description}</p>
                <div className="mt-5 border-t border-[#6BFF24]/12 pt-4 font-mono-tech text-[11px] text-[#9EFF66]">
                  {p.metrics}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive DocSy Zero-Hallucination RAG Lab */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="bento-card mt-6 rounded-[1.75rem] p-6 sm:p-9"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="bracket-tag mb-2">[ INTERACTIVE RAG PIPELINE · DOCSY ]</div>
              <h3 className="font-display text-2xl font-medium text-[#F5FBF6] sm:text-3xl">
                How answers stay 100% grounded
              </h3>
            </div>
            <span className="rounded-full border border-[#6BFF24]/30 bg-[#071A0C] px-3 py-1 font-mono-tech text-[11px] text-[#72FF24]">
              8/8 Unanswerable Refused · 37/38 Cited
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-5">
            {RAG_PIPELINE_STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition cursor-pointer ${
                  idx === stageIdx
                    ? 'border-[#6BFF24]/65 bg-[#0A2512] text-white shadow-[0_0_24px_rgba(107,255,36,0.16)]'
                    : 'border-white/10 bg-[#030A05] text-[#9BB9A0] hover:border-[#6BFF24]/30 hover:text-white'
                }`}
              >
                <div className="flex w-full items-center justify-between font-mono-tech text-[10px]">
                  <span className={idx === stageIdx ? 'text-[#72FF24]' : 'text-[#6A8870]'}>{st.step}</span>
                  {idx < 4 && <ArrowRight className="hidden h-3 w-3 opacity-40 md:block" />}
                </div>
                <div className="mt-2 font-display text-sm font-semibold">{st.title}</div>
                <div className="mt-0.5 font-mono-tech text-[10px] opacity-70">{st.short}</div>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-5 grid gap-6 rounded-2xl border border-[#6BFF24]/15 bg-[#020703] p-5 sm:p-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-8">
                <p className="text-sm leading-relaxed text-[#D8EBDB]">{stage.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {stage.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[#6BFF24]/25 bg-[#071A0C] px-3 py-1 font-mono-tech text-[10px] text-[#A6FF70]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-center rounded-2xl border border-[#6BFF24]/20 bg-[#051409] p-4 text-center lg:col-span-4">
                <div className="bracket-tag">{stage.metricLabel}</div>
                <div className="mt-1 font-display text-3xl font-bold text-[#72FF24]">
                  {stage.metricValue}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Compact Ablation bars */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {RAG_ABLATION.map((row, idx) => (
              <div key={row.method} className="rounded-2xl border border-white/10 bg-[#030A05] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{row.method}</span>
                  <span className="font-mono-tech text-[#72FF24]">hit@5 {row.hit5.toFixed(2)}</span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${row.hit5 * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.75, delay: idx * 0.08 }}
                    className="h-full rounded-full"
                    style={{
                      background:
                        idx === 2
                          ? 'linear-gradient(90deg, #16A34A, #72FF24)'
                          : idx === 1
                            ? '#1FA84D'
                            : '#0D5E29',
                    }}
                  />
                </div>
                <div className="mt-1.5 font-mono-tech text-[10px] text-[#7A947E]">
                  {row.subtitle} · MRR {row.mrr.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* 45-Tool Engineering Arsenal */}
        <div className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="bracket-tag mb-2">[ ENGINEERING ARSENAL ]</div>
              <h3 className="font-display text-3xl font-medium text-[#F5FBF6]">
                45 verified tools across 4 domains
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSkillFilter('all')}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[10px] transition cursor-pointer ${
                  skillFilter === 'all'
                    ? 'bg-[#6BFF24] font-semibold text-[#021206]'
                    : 'border border-white/12 bg-white/[0.03] text-[#9AB89F]'
                }`}
              >
                All (45)
              </button>
              {SKILL_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSkillFilter(g.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[10px] transition cursor-pointer ${
                    skillFilter === g.id
                      ? 'bg-[#6BFF24] font-semibold text-[#021206]'
                      : 'border border-white/12 bg-white/[0.03] text-[#9AB89F]'
                  }`}
                >
                  {g.title.split(' ')[0]} ({g.count})
                </button>
              ))}
            </div>
          </div>

          <div className={`grid gap-5 ${groups.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2'}`}>
            {groups.map((g) => (
              <div key={g.id} className="bento-card rounded-[1.75rem] p-6">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-lg font-medium text-white">{g.title}</h4>
                  <span className="bracket-tag text-[#72FF24]">{g.count} TOOLS</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {g.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-[#6BFF24]/15 bg-[#051409] px-3 py-1.5 font-mono-tech text-[11px] text-[#CFE7D2] transition hover:border-[#6BFF24]/60 hover:text-[#9EFF66]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Language Bytes Bar */}
          <div className="bento-card mt-5 rounded-3xl p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="bracket-tag">[ TOP LANGUAGES · BY REPOSITORY BYTES ]</span>
              <span className="font-mono-tech text-[10px] text-[#7A947E]">13 public repos</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              {TOP_LANGUAGES.map((l, i) => (
                <div
                  key={l.name}
                  style={{
                    width: `${l.percent}%`,
                    backgroundColor: ['#72FF24', '#22C55E', '#15803D', '#A3FF66', '#166534', '#4ADE80'][i],
                  }}
                  title={`${l.name}: ${l.percent}%`}
                />
              ))}
            </div>
            <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#B6D4BA]">
              {TOP_LANGUAGES.map((l, i) => (
                <span key={l.name} className="inline-flex items-center gap-2 font-mono-tech text-[11px]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: ['#72FF24', '#22C55E', '#15803D', '#A3FF66', '#166534', '#4ADE80'][i],
                    }}
                  />
                  {l.name} <strong className="text-white">{l.percent}%</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ABOUT + CREDENTIALS + JOURNEY */}
        <div id="about" className="mt-24 scroll-mt-24">
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="bento-card rounded-[1.75rem] p-7 lg:col-span-7">
              <div className="bracket-tag mb-4">[ ABOUT ME ]</div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#6BFF24]/35 bg-[#06180B]">
                  {!avatarFailed ? (
                    <img
                      src={PROFILE.avatarUrl}
                      alt={PROFILE.name}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-[#72FF24]">
                      SR
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-2xl font-semibold text-white">{PROFILE.name}</h3>
                  <p className="mt-1 flex items-center gap-2 text-sm text-[#A5C4AA]">
                    <GraduationCap className="h-4 w-4 text-[#72FF24]" />
                    {PROFILE.education.degree} · {PROFILE.education.school} ({PROFILE.education.gradYear})
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#8AA88F]">{PROFILE.location}</p>
                </div>
              </div>

              {/* Focus allocation */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {FOCUS_ALLOCATION.map((seg) => (
                  <div key={seg.label} className="rounded-xl border border-[#6BFF24]/12 bg-[#020703] p-3">
                    <div className="font-display text-xl font-bold text-[#72FF24]">{seg.percent}%</div>
                    <div className="font-mono-tech text-[10px] text-[#8AA88F]">{seg.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bento-card rounded-[1.75rem] p-7 lg:col-span-5">
              <div className="bracket-tag mb-4">[ CREDENTIALS ]</div>
              <div className="space-y-3">
                {CERTIFICATIONS.map((c) => (
                  <div
                    key={c.title}
                    className="flex items-start gap-3 rounded-2xl border border-[#6BFF24]/12 bg-[#020703] p-3.5"
                  >
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#72FF24]" />
                    <div>
                      <div className="text-xs font-semibold text-white">{c.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#86A48B]">{c.focus}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Step Timeline */}
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            {JOURNEY.map((j) => (
              <div key={j.date} className="bento-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] text-[#72FF24]">{j.date}</span>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1FA84D]" />
                </div>
                <div className="mt-2 font-display text-sm font-semibold text-white">{j.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#8AA88F]">{j.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}