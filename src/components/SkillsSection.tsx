import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, Cpu, Database, Server } from 'lucide-react';
import { SKILL_GROUPS, TOP_LANGUAGES } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

const GROUP_ICONS = {
  data: Database,
  ai: Cpu,
  web: Code2,
  infra: Server,
};

const TOOL_STYLES = {
  cyan: 'hover:border-[#00F0FF]/55 hover:bg-[#00F0FF]/12 hover:text-[#00F0FF]',
  violet: 'hover:border-[#8B5CF6]/55 hover:bg-[#8B5CF6]/12 hover:text-[#C4B5FD]',
  ember: 'hover:border-[#FF6B35]/55 hover:bg-[#FF6B35]/12 hover:text-[#FF8B5E]',
  emerald: 'hover:border-[#10B981]/55 hover:bg-[#10B981]/12 hover:text-[#10B981]',
};

const BADGE_STYLES = {
  cyan: 'text-[#00F0FF] border-[#00F0FF]/35 bg-[#00F0FF]/10',
  violet: 'text-[#A78BFA] border-[#8B5CF6]/35 bg-[#8B5CF6]/10',
  ember: 'text-[#FF8B5E] border-[#FF6B35]/35 bg-[#FF6B35]/10',
  emerald: 'text-[#10B981] border-[#10B981]/35 bg-[#10B981]/10',
};

export function SkillsSection() {
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const visibleGroups = useMemo(
    () =>
      selectedGroup === 'all'
        ? SKILL_GROUPS
        : SKILL_GROUPS.filter((g) => g.id === selectedGroup),
    [selectedGroup]
  );

  return (
    <section id="skills" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#10B981]">
              <span>04 //</span>
              <span>ENGINEERING ARSENAL</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              <span className="text-futuristic">45 tools</span>, zero fluff.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedGroup('all')}
              className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
                selectedGroup === 'all'
                  ? 'border border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF]'
                  : 'border border-white/15 bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              All (45)
            </button>
            {SKILL_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGroup(g.id)}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold transition cursor-pointer ${
                  selectedGroup === g.id
                    ? 'border border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#00F0FF]'
                    : 'border border-white/15 bg-white/[0.03] text-slate-400 hover:text-white'
                }`}
              >
                {g.title.split(' ')[0]} ({g.count})
              </button>
            ))}
          </div>
        </motion.div>

        {/* Skills 2x2 matrix */}
        <div className={`grid gap-5 ${visibleGroups.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2'}`}>
          {visibleGroups.map((group, idx) => {
            const Icon = GROUP_ICONS[group.id as keyof typeof GROUP_ICONS];
            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <SpotlightCard accent={group.accent} tilt={false} className="h-full p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${BADGE_STYLES[group.accent]}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">{group.title}</h3>
                        <p className="text-xs text-slate-400">{group.subtitle}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[11px] font-bold ${BADGE_STYLES[group.accent]}`}
                    >
                      {group.count}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.tools.map((tool) => (
                      <span
                        key={tool}
                        className={`rounded-xl border border-white/10 bg-white/[0.035] px-3 py-1.5 font-mono-tech text-xs text-slate-200 transition-all duration-200 hover:-translate-y-0.5 ${TOOL_STYLES[group.accent]}`}
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* Top Languages Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="glass-panel mt-6 rounded-3xl p-6 sm:p-7"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-slate-300">
              Top Languages {'\u00b7'} By Repository Bytes
            </span>
            <span className="font-mono-tech text-[11px] text-slate-500">
              Verified across 13 public GitHub repositories
            </span>
          </div>

          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-900/90 p-0.5 ring-1 ring-white/10">
            {TOP_LANGUAGES.map((lang, i) => (
              <motion.div
                key={lang.name}
                initial={{ width: 0 }}
                whileInView={{ width: `${lang.percent}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.06 }}
                style={{ backgroundColor: lang.color }}
                className="h-full first:rounded-l-full last:rounded-r-full"
                title={`${lang.name}: ${lang.percent}%`}
              />
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {TOP_LANGUAGES.map((lang) => (
              <div
                key={lang.name}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2"
              >
                <span className="flex items-center gap-2 text-xs text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: lang.color, boxShadow: `0 0 8px ${lang.color}` }}
                  />
                  {lang.name}
                </span>
                <span className="font-mono-tech text-[11px] font-semibold text-white">
                  {lang.percent}%
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}