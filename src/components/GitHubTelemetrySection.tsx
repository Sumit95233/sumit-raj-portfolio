import { motion } from 'framer-motion';
import { Activity, ArrowUpRight, Calendar, Flame, GitCommitHorizontal, Github, Layers } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ContributionSkyline3D, GITHUB_CONTRIBUTIONS } from './ContributionSkyline3D';
import { AnimatedCounter } from './AnimatedCounter';

export function GitHubTelemetrySection() {
  const activeDays = GITHUB_CONTRIBUTIONS.weeks.reduce(
    (sum, w) => sum + w.contributionDays.filter((d) => d.contributionCount > 0).length,
    0
  );

  const stats = [
    {
      label: 'Contributions (1Y)',
      value: GITHUB_CONTRIBUTIONS.totalContributions.toString(),
      sub: `${GITHUB_CONTRIBUTIONS.totalCommits} commits \u00b7 ${GITHUB_CONTRIBUTIONS.totalReposCreated} new repos`,
      icon: Activity,
      color: 'text-[#00F0FF]',
    },
    {
      label: 'Public Repos',
      value: '13',
      sub: `${GITHUB_CONTRIBUTIONS.followers} followers \u00b7 ${GITHUB_CONTRIBUTIONS.following} following`,
      icon: Layers,
      color: 'text-[#A78BFA]',
    },
    {
      label: 'Peak Output Day',
      value: '112',
      sub: 'Dec 26, 2026 surge',
      icon: Flame,
      color: 'text-[#FF8B5E]',
    },
    {
      label: 'Active Days',
      value: activeDays.toString(),
      sub: `Member since ${PROFILE.joinedGithub}`,
      icon: Calendar,
      color: 'text-[#10B981]',
    },
  ];

  return (
    <section id="github" className="relative overflow-hidden py-20 sm:py-28">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-full max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF6B35]/10 blur-[140px]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#FF8B5E]">
              <span>05 //</span>
              <span>LIVE GITHUB TELEMETRY</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              Built in <span className="text-cyan-ember">3D commits</span>.
            </h2>
          </div>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#00F0FF]/55 hover:bg-[#00F0FF]/10 hover:text-[#00F0FF]"
          >
            <Github className="h-4 w-4" />
            <span>github.com/Sumit95233</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>

        {/* Stat cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="glass-panel rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    {s.label}
                  </span>
                  <Icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div className={`mt-2 font-display text-3xl font-bold ${s.color}`}><AnimatedCounter value={Number(s.value)} /></div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <GitCommitHorizontal className="h-3.5 w-3.5 opacity-60" />
                  <span>{s.sub}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive 3D Skyline */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.6 }}
        >
          <ContributionSkyline3D />
        </motion.div>
      </div>
    </section>
  );
}