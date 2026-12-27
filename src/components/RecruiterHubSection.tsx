import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  Database,
  FileDown,
  Layers,
  Mail,
  Sparkles,
} from 'lucide-react';
import { PROFILE, PROJECTS, type ProjectItem } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

type RoleKey = 'ai' | 'data' | 'fullstack';

interface RoleLens {
  id: RoleKey;
  label: string;
  shortTitle: string;
  icon: typeof Cpu;
  pitch: string;
  proof: { value: string; label: string }[];
  skills: string[];
  projectIds: string[];
  copyPitch: string;
}

const ROLE_LENSES: RoleLens[] = [
  {
    id: 'ai',
    label: 'Applied AI / RAG',
    shortTitle: 'AI & RAG Engineer',
    icon: Cpu,
    pitch:
      'Builds production, citation-grounded RAG pipelines, LangGraph multi-modal agents, and calibrated ML systems with SHAP explainability — backed by real refusal and evaluation benchmarks.',
    proof: [
      { value: '1.00', label: 'Hybrid RAG hit@5' },
      { value: '8/8', label: 'Clean Refusal' },
      { value: '45+', label: 'Languages' },
    ],
    skills: ['LangGraph', 'BM25 + RRF', 'bge-small', 'Qdrant', 'Neo4j', 'XGBoost', 'LightGBM', 'SHAP', 'Gemini 2.5', 'FastAPI'],
    projectIds: ['docsy', 'clinical-risk-ai', 'cluegrid'],
    copyPitch:
      'Sumit Raj (B.E. CSE ’27, Chandigarh Univ.) — Applied AI & RAG candidate. Shipped DocSy (Hybrid RRF RAG: hit@5=1.00, MRR=0.93, 8/8 abstention), Clinical Risk AI (Calibrated XGB/LGBM + SHAP + 45+ langs live 24/7), and ClueGrid (Neo4j + Qdrant + DuckDB GraphRAG). GitHub: github.com/Sumit95233 | Email: sumitrajslm2018@gmail.com | Phone: +91 95233 34322',
  },
  {
    id: 'data',
    label: 'Data Analyst',
    shortTitle: 'Data & ML Analyst',
    icon: Database,
    pitch:
      'Combines SQL CTEs, Power BI/DAX, DuckDB, and pure NumPy statistical rigor with worked ML theory derivations. Google Data Analytics certified and proven on a 581,012-row dataset.',
    proof: [
      { value: '581K', label: 'Plots Modeled' },
      { value: '0.8458', label: 'XGBoost F1' },
      { value: '3', label: 'Data Certs' },
    ],
    skills: ['SQL · CTEs', 'Power BI', 'DAX', 'Power Query', 'DuckDB', 'Pandas', 'NumPy', 'Excel', 'Matplotlib', 'Seaborn'],
    projectIds: ['forest-cover-classification', 'student-performance-numpy', 'python-sales-analysis'],
    copyPitch:
      'Sumit Raj (B.E. CSE ’27, Chandigarh Univ.) — Data Analyst candidate. Google Data Analytics, SQL & Power BI certified. Modeled 581,012 Forest Cover plots (XGBoost F1=0.8458 vs Logistic 0.7603 with full derivations), pure-NumPy 1,000-student EDA, and sales revenue analytics. GitHub: github.com/Sumit95233 | Email: sumitrajslm2018@gmail.com | Phone: +91 95233 34322',
  },
  {
    id: 'fullstack',
    label: 'Full-Stack Engineer',
    shortTitle: 'Full-Stack Builder',
    icon: Layers,
    pitch:
      'Ships complete web platforms end-to-end — React 19 & Next.js 16 frontends on Vercel, FastAPI & Node/Express APIs on Railway with PostgreSQL/MongoDB, secure auth/payments, and automated tests.',
    proof: [
      { value: '41/41', label: 'API Tests Pass' },
      { value: '3 LIVE', label: 'Prod Apps' },
      { value: '400+', label: 'DSA Solved' },
    ],
    skills: ['React 19', 'Next.js 16', 'TypeScript', 'Tailwind v4', 'Node.js', 'Express', 'FastAPI', 'PostgreSQL', 'MongoDB', 'Docker'],
    projectIds: ['serve-x', 'clinical-risk-ai', 'docsy'],
    copyPitch:
      'Sumit Raj (B.E. CSE ’27, Chandigarh Univ.) — Full-Stack Engineer candidate. 400+ DSA solved; shipped Serve-X (React 19 + Express + MongoDB + Razorpay HMAC + OAuth + 41/41 Vitest tests), Clinical Risk AI (24/7 Docker FastAPI + PostgreSQL 18), and DocSy (Next.js 16 + FastAPI). GitHub: github.com/Sumit95233 | Email: sumitrajslm2018@gmail.com | Phone: +91 95233 34322',
  },
];

const QUICK_FAQS = [
  {
    q: 'What roles & work modes is Sumit open to?',
    a: 'Data Analyst, Applied AI / ML Engineer, and Full-Stack Developer internships or full-time roles. Based in India and open to both remote and on-site opportunities (Graduating 2027, Chandigarh University).',
  },
  {
    q: 'Are the flagship projects live to test right now?',
    a: 'Yes — Clinical Risk AI, DocSy, Serve-X, and E-Cart are all deployed live on Vercel with always-on Railway backends and public Swagger/health checks you can open in one click.',
  },
  {
    q: 'Why do these projects stand out from typical portfolios?',
    a: 'Every system includes real evaluation and security evidence: DocSy hit@5 = 1.00 with 8/8 refusal on unanswerable prompts, Serve-X passes 41/41 integration tests with HMAC-SHA256 verification, and Forest Cover covers 581K plots with math derivations.',
  },
  {
    q: 'What is the fastest way to reach out for an interview?',
    a: `Email ${PROFILE.email} or call/WhatsApp ${PROFILE.phoneDisplay}. Both are linked below for one-click access.`,
  },
];

interface RecruiterHubSectionProps {
  onSelectProject: (p: ProjectItem) => void;
  onCopy: (text: string, label: string) => void;
  onPrintResume: () => void;
}

export function RecruiterHubSection({
  onSelectProject,
  onCopy,
  onPrintResume,
}: RecruiterHubSectionProps) {
  const [role, setRole] = useState<RoleKey>('ai');
  const [openFaq, setOpenFaq] = useState<number>(0);

  const lens = ROLE_LENSES.find((l) => l.id === role)!;
  const matchedProjects = lens.projectIds
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is ProjectItem => Boolean(p));

  return (
    <section id="recruiter" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[var(--theme-primary)]">
              <span>06 //</span>
              <span>FOR RECRUITERS</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              Shortlist in <span className="text-futuristic">10 seconds</span>.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Pick the role you&apos;re hiring for to see the exact projects, skills, and verified results
            that match — no digging required.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Clean Role-Fit Selector */}
          <SpotlightCard accent="cyan" tilt={false} className="flex flex-col p-6 lg:col-span-7">
            <div className="mb-5 flex flex-wrap gap-2">
              {ROLE_LENSES.map((l) => {
                const Icon = l.icon;
                const active = l.id === role;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setRole(l.id)}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'text-[#03050A]'
                        : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-[var(--theme-primary)]/45 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="role-lens-pill"
                        className="theme-glow-btn absolute inset-0 rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{l.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={lens.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-1 flex-col"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold text-white">{lens.shortTitle}</h3>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#10B981]">
                    <CheckCircle2 className="h-3 w-3" /> STRONG MATCH
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{lens.pitch}</p>

                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {lens.proof.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-white/10 bg-[#040814]/80 px-3 py-3 text-center"
                    >
                      <div className="font-display text-lg font-bold text-[var(--theme-primary)] sm:text-xl">
                        {item.value}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[9px] uppercase tracking-wider text-slate-400">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                    Top Matching Projects
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {matchedProjects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectProject(p)}
                        className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left transition hover:border-[var(--theme-primary)]/50 hover:bg-white/[0.06] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-display text-xs font-bold text-white group-hover:text-[var(--theme-primary)]">
                            {p.name}
                          </div>
                          <div className="truncate font-mono-tech text-[9px] text-slate-500">
                            {p.metrics[0]?.value} {p.metrics[0]?.label}
                          </div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-[var(--theme-primary)]" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {lens.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg border border-white/10 bg-white/[0.035] px-2.5 py-1 font-mono-tech text-[10px] text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap gap-2.5 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => onCopy(lens.copyPitch, `${lens.label} summary copied!`)}
                    className="theme-glow-btn inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-[#03050A] transition hover:scale-[1.03] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Role Summary
                  </button>
                  <button
                    type="button"
                    onClick={onPrintResume}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[var(--theme-primary)]/50 hover:text-[var(--theme-primary)] cursor-pointer"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Save Resume PDF
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>

          {/* RIGHT: Friendly 1-Click Recruiter Snapshot & FAQ */}
          <SpotlightCard accent="violet" tilt={false} className="flex flex-col p-6 lg:col-span-5">
            <div className="mb-1 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--theme-secondary)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quick Answers</span>
            </div>
            <h3 className="font-display text-xl font-bold text-white">Why shortlist Sumit?</h3>
            <p className="mt-1 text-xs text-slate-400">
              Everything a hiring manager usually asks — answered in one click.
            </p>

            <div className="mt-5 flex-1 space-y-2.5">
              {QUICK_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className={`overflow-hidden rounded-2xl border transition ${
                      isOpen
                        ? 'border-[var(--theme-primary)]/40 bg-white/[0.045]'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-semibold text-white cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[var(--theme-primary)]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-4 pb-3.5 text-xs leading-relaxed text-slate-300">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#03050A] transition hover:bg-[var(--theme-primary)]"
              >
                <Mail className="h-3.5 w-3.5" />
                Email Directly
              </a>
              <a
                href={PROFILE.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#10B981]/12 px-4 py-2 text-xs font-semibold text-[#10B981] transition hover:bg-[#10B981]/20"
              >
                WhatsApp
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}