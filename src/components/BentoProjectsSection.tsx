import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye, Github, ShieldCheck } from 'lucide-react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/portfolioData';

interface BentoProjectsSectionProps {
  onSelectProject: (p: ProjectItem) => void;
}

const FILTER_TABS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'All (8)' },
  { key: 'ai', label: 'AI & RAG (3)' },
  { key: 'fullstack', label: 'Full-Stack (2)' },
  { key: 'data', label: 'ML & Data (3)' },
];

export function BentoProjectsSection({ onSelectProject }: BentoProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');

  const visible = useMemo(
    () => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  return (
    <section id="work" className="relative overflow-hidden bg-[#020804] px-5 py-24 sm:px-9 sm:py-32">
      {/* Dramatic centered manifesto line (Frame 07!) */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mb-20 max-w-4xl text-center"
      >
        <div className="bracket-tag mb-4">[ SELECTED WORK ]</div>
        <h2 className="font-display text-4xl font-medium leading-[1.05] tracking-[-0.04em] text-[#F5FBF6] sm:text-6xl">
          Tailored{' '}
          <span className="inline-flex h-10 w-10 -translate-y-1 items-center justify-center rounded-xl border border-[#6BFF24]/40 bg-[#07190C] align-middle text-[#6BFF24] sm:h-12 sm:w-12">
            <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>{' '}
          AI &amp; data
          <br />
          <span className="text-[#8DA891]">production solutions</span>
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {FILTER_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] transition cursor-pointer ${
                filter === t.key
                  ? 'bg-[#6BFF24] font-semibold text-[#021206] shadow-[0_0_22px_rgba(107,255,36,0.4)]'
                  : 'border border-white/12 bg-white/[0.03] text-[#9AB89F] hover:border-[#6BFF24]/45 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Matte Forest-Obsidian Bento Grid ([1.0] - [8.0]) */}
      <div className="mx-auto grid max-w-[1380px] gap-5 md:grid-cols-2">
        {visible.map((project, idx) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.06 }}
            transition={{ duration: 0.65, delay: (idx % 2) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="bento-card group relative flex flex-col overflow-hidden rounded-[1.75rem]"
          >
            {/* Top emerald radial sheen */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-48 w-4/5 -translate-x-1/2 rounded-full opacity-55 transition-opacity duration-500 group-hover:opacity-90"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(34, 197, 74, 0.25), transparent 70%)',
              }}
            />

            {project.screenshots.length > 0 && (
              <div className="relative h-56 w-full overflow-hidden border-b border-[#6BFF24]/12 bg-[#030A05]">
                <img
                  src={project.screenshots[0].src}
                  alt={`${project.name} preview`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top opacity-90 transition-transform duration-700 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(2,8,4,0.08) 0%, rgba(2,8,4,0.12) 55%, rgba(4,12,6,0.94) 100%)',
                  }}
                />
              </div>
            )}

            <div className="relative z-10 flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="bracket-tag text-[#72FF24]/85">[ {project.index}.0 ]</span>
                <span className="rounded-full border border-[#6BFF24]/25 bg-[#06180B] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#9EFF66]">
                  {project.status}
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-medium tracking-tight text-[#F5FBF6] transition-colors group-hover:text-[#9EFF66] sm:text-3xl">
                {project.name}
              </h3>
              <p className="mt-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#7D9D83]">
                {project.domain}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A5C4AA]">
                {project.tagline}
              </p>

              {/* Verified metrics strip */}
              <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-[#6BFF24]/12 bg-[#020703]/80 p-3.5">
                {project.metrics.map((m) => (
                  <div key={m.label} className="text-center">
                    <div className="font-display text-lg font-semibold text-[#7BFF2E] sm:text-xl">
                      {m.value}
                    </div>
                    <div className="font-mono-tech text-[9px] uppercase tracking-wider text-[#7A947E]">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Stack pills */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.slice(0, 6).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#C5DEC9]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Clean footer actions */}
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#6BFF24]/12 pt-5">
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#6BFF24]/35 bg-[#071A0C] px-4 py-2 text-xs font-semibold text-[#9EFF66] transition hover:bg-[#6BFF24] hover:text-[#021206] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Case Study
                </button>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-[#CBE3CF] transition hover:border-[#6BFF24]/45 hover:text-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  Code
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pill-cta"
                  >
                    <span>Live</span>
                    <span className="pill-cta-dot h-7 w-7">
                      <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  </a>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}