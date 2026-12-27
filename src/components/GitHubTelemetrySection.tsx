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
    { label: 'Contributions (1Y)', value: GITHUB_CONTRIBUTIONS.totalContributions, sub: `${GITHUB_CONTRIBUTIONS.totalCommits} commits · ${GITHUB_CONTRIBUTIONS.totalReposCreated} new repos`, icon: Activity },
    { label: 'Public Repos', value: 13, sub: `${GITHUB_CONTRIBUTIONS.followers} followers · ${GITHUB_CONTRIBUTIONS.following} following`, icon: Layers },
    { label: 'Peak Output Day', value: 112, sub: 'Dec 26, 2026 surge', icon: Flame },
    { label: 'Active Days', value: activeDays, sub: `Member since ${PROFILE.joinedGithub}`, icon: Calendar },
  ];

  return (
    <section id="github" className="relative overflow-hidden bg-[#020804] px-5 py-24 sm:px-9 sm:py-32">
      <div className="mx-auto max-w-[1380px]">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 flex flex-wrap items-end justify-between gap-5"
        >
          <div>
            <div className="bracket-tag mb-3">[ LIVE GITHUB TELEMETRY ]</div>
            <h2 className="font-display text-4xl font-medium tracking-[-0.04em] text-[#F5FBF6] sm:text-5xl">
              Built in <span className="text-[#72FF24]">3D commits.</span>
            </h2>
          </div>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#6BFF24]/30 bg-[#06180B] px-5 py-2.5 text-xs font-semibold text-[#A6FF70] transition hover:bg-[#6BFF24] hover:text-[#021206]"
          >
            <Github className="h-4 w-4" />
            github.com/Sumit95233
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bento-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="bracket-tag">{s.label}</span>
                  <Icon className="h-4 w-4 text-[#72FF24]" />
                </div>
                <div className="mt-2 font-display text-3xl font-semibold text-[#72FF24]">
                  <AnimatedCounter value={s.value} />
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-[#86A48B]">
                  <GitCommitHorizontal className="h-3.5 w-3.5 opacity-65" />
                  <span>{s.sub}</span>
                </div>
              </div>
            );
          })}
        </div>

        <ContributionSkyline3D />
      </div>
    </section>
  );
}