import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Cpu, Database, GraduationCap, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { CERTIFICATIONS, FOCUS_ALLOCATION, PILLARS, PROFILE } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';
import { JourneyTimeline } from './JourneyTimeline';

const PILLAR_ICONS = [Cpu, Database, Layers];

const PILLAR_COLORS = {
  cyan: 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/35',
  violet: 'text-[#A78BFA] bg-[#8B5CF6]/10 border-[#8B5CF6]/35',
  ember: 'text-[#FF8B5E] bg-[#FF6B35]/10 border-[#FF6B35]/35',
};

export function AboutSection() {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <section id="about" className="relative overflow-hidden py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-[0.22em] text-[#00F0FF]">
              <span>01 //</span>
              <span>PROFILE &amp; CAPABILITIES</span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
              Engineered for <span className="text-cyan-ember">real impact</span>.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            No resume filler — every tool, metric, and benchmark on this page backs a shipped repository,
            deployed cloud app, or evaluated notebook on GitHub.
          </p>
        </motion.div>

        {/* Executive identity + Focus allocation card */}
        <div className="mb-8 grid gap-6 lg:grid-cols-12">
          <SpotlightCard accent="cyan" tilt={false} className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#00F0FF]/40 bg-gradient-to-br from-[#00F0FF]/20 via-[#7C3AED]/20 to-[#FF6B35]/20 shadow-[0_0_32px_rgba(0,240,255,0.2)]">
                {!avatarFailed ? (
                  <img
                    src={PROFILE.avatarUrl}
                    alt={`${PROFILE.name} GitHub profile`}
                    className="h-full w-full object-cover"
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-white">
                    SR
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-bold text-white">{PROFILE.name}</h3>
                  <span className="rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#00F0FF]">
                    {PROFILE.handle}
                  </span>
                </div>
                <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-300">
                  <GraduationCap className="h-4 w-4 text-[#FF8B5E]" />
                  <span>
                    {PROFILE.education.degree} {'\u00b7'} <strong>{PROFILE.education.school}</strong> ({PROFILE.education.gradYear})
                  </span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  I build end-to-end AI products and analytical engines that recruiters and users can click,
                  audit, and trust — combining strict evaluation harnesses, clean API architecture, and fast
                  futuristic interfaces.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {PROFILE.targetRoles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono-tech text-[11px] text-slate-200"
                >
                  <Sparkles className="h-3 w-3 text-[#00F0FF]" />
                  {role}
                </span>
              ))}
            </div>
          </SpotlightCard>

          {/* Focus Allocation */}
          <SpotlightCard accent="violet" tilt={false} className="p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-slate-400">
                Focus Allocation
              </span>
              <span className="font-mono-tech text-[10px] text-[#A78BFA]">SHIPPED WORK</span>
            </div>

            {/* Segmented neon bar */}
            <div className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-900/90 p-0.5 ring-1 ring-white/10">
              {FOCUS_ALLOCATION.map((seg, i) => (
                <motion.div
                  key={seg.label}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${seg.percent}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.75, delay: i * 0.08 }}
                  style={{ backgroundColor: seg.color }}
                  className="h-full first:rounded-l-full last:rounded-r-full"
                  title={`${seg.label}: ${seg.percent}%`}
                />
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {FOCUS_ALLOCATION.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <span className="flex items-center gap-2 text-xs text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: seg.color, boxShadow: `0 0 10px ${seg.color}` }}
                    />
                    {seg.label}
                  </span>
                  <span className="font-mono-tech text-xs font-semibold text-white">{seg.percent}%</span>
                </div>
              ))}
            </div>

            <div className="mt-4 text-xs text-slate-400">
              GitHub active since <span className="font-mono-tech text-slate-200">{PROFILE.joinedGithub}</span>{' '}
              {'\u00b7'} {PROFILE.location}
            </div>
          </SpotlightCard>
        </div>

        {/* 3 Core Capability Pillars (3D tilt cards) */}
        <div className="grid gap-5 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx];
            return (
              <motion.div
                key={pillar.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <SpotlightCard accent={pillar.accent} className="flex h-full flex-col p-6">
                  <div className="flex items-start justify-between">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${PILLAR_COLORS[pillar.accent]}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono-tech text-xs font-semibold text-slate-500">
                      {pillar.num} / {pillar.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold text-white">{pillar.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>

                  <div className="mt-5 border-t border-white/10 pt-3.5 font-mono-tech text-[11px] text-slate-300">
                    {pillar.metrics}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        <JourneyTimeline />

        {/* Verified Certifications strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mt-8"
        >
          <div className="mb-4 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-slate-400">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>Verified Credentials &amp; Certifications</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {CERTIFICATIONS.map((cert) => {
              const ring =
                cert.accent === 'ember'
                  ? 'border-[#FF6B35]/35 text-[#FF8B5E]'
                  : cert.accent === 'cyan'
                    ? 'border-[#00F0FF]/35 text-[#00F0FF]'
                    : 'border-[#8B5CF6]/35 text-[#A78BFA]';
              return (
                <div
                  key={cert.title}
                  className="glass-panel flex items-start gap-3.5 rounded-2xl p-4 transition hover:border-white/25"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-white/[0.03] ${ring}`}>
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                      {cert.issuer}
                    </div>
                    <div className="font-display text-sm font-bold text-white">{cert.title}</div>
                    <div className="mt-1 text-xs text-slate-400">{cert.focus}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}