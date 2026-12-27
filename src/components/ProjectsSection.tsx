import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Eye, Github } from 'lucide-react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/portfolioData';
import { ProjectVisual } from './ProjectVisual';
import { SpotlightCard } from './SpotlightCard';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

const FILTER_TABS: { key: ProjectCategory; label: string }[] = [
  { key: 'all', label: 'All Work (8)' },
  { key: 'ai', label: 'AI & RAG (3)' },
  { key: 'fullstack', label: 'Full-Stack (2)' },
  { key: 'data', label: 'ML & Data (3)' },
];

const METRIC_COLOR = {
  cyan: 'text-[#00F0FF]',
  violet: 'text-[#A78BFA]',
  ember: 'text-[#FF8B5E]',
  emerald: 'text-[#10B981]',
};

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');

  const filtered = useMemo(
    () => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter]
  );

  const featured = filtered.filter((p) => p.featured);
  const secondary = filtered.filter((p) => !p.featured);

  return (
    <section id="projects" className="relative overflow-hidden py-20 sm:py-28">
      {/* Subtle section background glow */}
      <div
        className="pointer-events-none absolute right-0 top-1/3 h-[520px] w-[520px] rounded-full" style={{ background: "radial-gradient(circle, rgba(124,58,237,0.14), transparent 68%)" }}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header + Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#FF8B5E]">
              <span>02 //</span>
              <span>SELECTED WORK</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              Shipped <span className="text-futuristic">systems</span>, not slides.
            </h2>
          </div>

          {/* Filter pills */}
          <div className="flex shrink-0 flex-wrap gap-2 lg:flex-nowrap">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'text-[#03050A]'
                      : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-[var(--theme-primary)]/45 hover:text-[var(--theme-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="proj-filter-pill"
                      className="theme-glow-btn absolute inset-0 rounded-full"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Featured 2x2 showcase grid */}
        {featured.length > 0 && (
          <motion.div layout className="grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {featured.map((project, idx) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 34, rotateX: 14, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  style={{ transformPerspective: 1000 }}
                  transition={{ duration: 0.55, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SpotlightCard accent={project.accent} className="group flex h-full flex-col">
                    <ProjectVisual project={project} />

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] tracking-widest text-slate-400">
                        <span>
                          {project.index} / {project.domain}
                        </span>
                        <span className="hidden text-slate-500 sm:inline">{project.badge}</span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-bold text-white transition-colors group-hover:text-[var(--theme-primary)]">
                        {project.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.tagline}</p>

                      {/* 3 key verified metrics */}
                      <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        {project.metrics.map((m) => (
                          <div key={m.label} className="text-center">
                            <div
                              className={`font-display text-lg font-bold ${
                                METRIC_COLOR[m.accent ?? 'cyan']
                              }`}
                            >
                              {m.value}
                            </div>
                            <div className="font-mono-tech text-[9px] uppercase tracking-wider text-slate-500">
                              {m.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Stack chips */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 6).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10px] text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.stack.length > 6 && (
                          <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono-tech text-[10px] text-slate-500">
                            +{project.stack.length - 6}
                          </span>
                        )}
                      </div>

                      {/* Action bar */}
                      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#00F0FF]/40 bg-[#00F0FF]/10 px-4 py-2 text-xs font-semibold text-[#00F0FF] transition hover:bg-[#00F0FF]/20 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Case Study
                        </button>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/35 hover:text-white"
                          title="Open GitHub repository"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Code
                        </a>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#03050A] transition hover:bg-[#00F0FF]"
                          >
                            Live
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Secondary ML, Analytics & Web grid */}
        {secondary.length > 0 && (
          <div className="mt-10">
            <div className="mb-4 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-slate-400">
              + More ML, Analytics &amp; Web Projects
            </div>
            <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {secondary.map((project) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35 }}
                  >
                    <SpotlightCard accent={project.accent} className="group flex h-full flex-col">
                      <ProjectVisual project={project} />
                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="font-display text-base font-bold text-white group-hover:text-[var(--theme-primary)] transition-colors">
                          {project.name}
                        </h3>
                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-400">
                          {project.tagline}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {project.metrics.map((m) => (
                            <span
                              key={m.label}
                              className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono-tech text-[10px] text-slate-200"
                            >
                              <span className={METRIC_COLOR[m.accent ?? 'cyan']}>{m.value}</span>{' '}
                              {m.label}
                            </span>
                          ))}
                        </div>
                        <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project)}
                            className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-[var(--theme-primary)]/45 hover:text-[var(--theme-primary)] cursor-pointer"
                          >
                            Details
                          </button>
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 hover:border-white/35 hover:text-white"
                            aria-label={`${project.name} GitHub repo`}
                          >
                            <Github className="h-3.5 w-3.5" />
                          </a>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#00F0FF] text-[#03050A] hover:bg-white"
                              aria-label={`${project.name} live app`}
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}