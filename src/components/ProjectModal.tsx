import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, Layers, Server, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [shotIdx, setShotIdx] = useState(0);

  useEffect(() => {
    setShotIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02040A]/85 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} case study`}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-7">
              <div>
                <div className="font-mono-tech text-[11px] tracking-widest text-[#00F0FF]">
                  {project.index} // {project.domain}
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  {project.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:border-[#00F0FF]/50 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-6 py-6 sm:px-7">
              {/* Screenshot gallery if available */}
              {project.screenshots.length > 0 && (
                <div className="mb-6">
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#040711]">
                    <img
                      src={project.screenshots[shotIdx].src}
                      alt={project.screenshots[shotIdx].caption}
                      className="max-h-[380px] w-full object-cover object-top"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.screenshots.map((s, idx) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() => setShotIdx(idx)}
                          className={`rounded-full px-3 py-1 font-mono-tech text-[11px] transition cursor-pointer ${
                            idx === shotIdx
                              ? 'border border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF]'
                              : 'border border-white/10 bg-white/5 text-slate-400 hover:text-white'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400">{project.screenshots[shotIdx].caption}</p>
                  </div>
                </div>
              )}

              {/* Metrics strip */}
              <div className="mb-6 grid grid-cols-3 gap-3">
                {project.metrics.map((m) => (
                  <div key={m.label} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
                    <div className="font-display text-xl font-bold text-[#00F0FF] sm:text-2xl">{m.value}</div>
                    <div className="mt-0.5 font-mono-tech text-[10px] tracking-wider text-slate-400">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Recruiter 10-sec snapshot */}
              <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--theme-primary)]/25 bg-[var(--theme-primary)]/[0.06] px-4 py-3 text-xs">
                <span className="rounded-md bg-[var(--theme-primary)]/20 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[var(--theme-primary)]">
                  RECRUITER TL;DR
                </span>
                <span className="text-slate-200">
                  <strong>{project.status}</strong> {'\u00b7'} {project.metrics.map((m) => `${m.label}: ${m.value}`).join(' \u00b7 ')} {'\u00b7'} Built with {project.stack.slice(0, 4).join(', ')}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">{project.description}</p>

              {/* Highlights */}
              <div className="mt-6">
                <h4 className="mb-3 flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#FF8B5E]">
                  <Layers className="h-3.5 w-3.5" />
                  Key Engineering Highlights
                </h4>
                <ul className="space-y-2.5">
                  {project.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Architecture */}
              <div className="mt-6">
                <h4 className="mb-3 flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#A78BFA]">
                  <Server className="h-3.5 w-3.5" />
                  System Architecture
                </h4>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.architecture.map((line) => (
                    <div
                      key={line}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300"
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Evaluation Table */}
              {project.evalTable && (
                <div className="mt-6">
                  <h4 className="mb-3 font-mono-tech text-xs uppercase tracking-widest text-[#00F0FF]">
                    {project.evalTable.title}
                  </h4>
                  <div className="overflow-x-auto rounded-2xl border border-white/10">
                    <table className="w-full min-w-[460px] text-left text-xs">
                      <thead className="bg-white/[0.05] font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                        <tr>
                          {project.evalTable.headers.map((head) => (
                            <th key={head} className="px-4 py-2.5 font-semibold">{head}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {project.evalTable.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-white/[0.03]">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-2.5 ${
                                  cIdx === 0 ? 'font-semibold text-white' : 'font-mono-tech text-slate-300'
                                } ${cell === 'PASS' ? 'text-[#10B981] font-bold' : ''}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {project.evalTable.note && (
                    <p className="mt-2 text-[11px] text-slate-500">{project.evalTable.note}</p>
                  )}
                </div>
              )}

              {/* Tech Stack */}
              <div className="mt-6 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono-tech text-[11px] text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer CTAs */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 bg-[#040712]/80 px-6 py-4 sm:px-7">
              {project.apiDocsUrl && (
                <a
                  href={project.apiDocsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-[#A78BFA]/50 hover:text-[#C4B5FD]"
                >
                  API Health / Docs
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#00F0FF]/50 hover:text-[#00F0FF]"
              >
                <Github className="h-3.5 w-3.5" />
                Source Code
              </a>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full theme-glow-btn px-5 py-2 text-xs font-bold text-[#03050A] transition hover:scale-[1.03]"
                >
                  Launch Live App
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}