import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Eye } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';

interface ScannerShowcaseSectionProps {
  onSelectProject: (p: ProjectItem) => void;
}

export function ScannerShowcaseSection({ onSelectProject }: ScannerShowcaseSectionProps) {
  const featured = PROJECTS.filter((p) => p.featured);
  const [activeIdx, setActiveIdx] = useState(0);
  const active = featured[activeIdx];

  return (
    <section
      id="scanner"
      className="relative overflow-hidden bg-[#020804] px-5 pt-16 pb-24 sm:px-9 sm:pt-24 sm:pb-32"
    >
      {/* Massive editorial intro row */}
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mb-16 grid max-w-[1380px] gap-8 md:grid-cols-12 md:items-end"
      >
        <div className="md:col-span-7">
          <h2 className="font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] text-[#F5FBF6] sm:text-6xl">
            Models, pipelines &amp; apps.
            <br />
            <span className="text-[#9EE896]">All in one place.</span>
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {featured.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`rounded-full px-4 py-1.5 font-mono-tech text-[11px] transition cursor-pointer ${
                  idx === activeIdx
                    ? 'bg-[#6BFF24] font-semibold text-[#021206] shadow-[0_0_24px_rgba(107,255,36,0.45)]'
                    : 'border border-white/12 bg-white/[0.03] text-[#9AB89F] hover:border-[#6BFF24]/45 hover:text-white'
                }`}
              >
                0{idx + 1} · {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-5 md:pl-10">
          <div className="bracket-tag mb-2.5">[ {active.name.toUpperCase()} ]</div>
          <p className="text-sm leading-relaxed text-[#9BB9A0]">{active.tagline}</p>
        </div>
      </motion.div>

      {/* Signature DOTDNA Glowing Vertical Emerald Spotlight + Rounded Scanner Frame */}
      <div className="relative mx-auto max-w-[1260px]">
        {/* Dramatic top light fountain pouring down onto scanner frame */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-52 w-[68%] -translate-x-1/2"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 50% 62% at 50% 82%, rgba(168, 255, 46, 0.72) 0%, rgba(34, 197, 74, 0.42) 38%, rgba(6, 61, 25, 0.1) 70%, transparent 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute -top-28 left-1/2 h-36 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-transparent via-[#A6FF4D] to-[#E2FF9E]"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[2rem] border border-[#6BFF24]/25 bg-[#030A05] p-5 shadow-[0_0_90px_-30px_rgba(107,255,36,0.3)] sm:p-10"
        >
          <div className="relative mx-auto flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl bg-[#020703] sm:min-h-[450px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-full w-full items-center justify-center"
              >
                {active.screenshots.length > 0 ? (
                  <img
                    src={active.screenshots[0].src}
                    alt={`${active.name} live interface`}
                    className="max-h-[450px] w-full rounded-xl object-cover object-top opacity-85"
                  />
                ) : (
                  <div className="flex w-full flex-col items-center justify-center px-6 py-20 text-center">
                    <div className="bracket-tag mb-4 text-[#72FF24]">[ {active.domain} ]</div>
                    <div className="font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                      {active.name}
                    </div>
                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#9DBFA2]">
                      {active.description}
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      {active.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="rounded-2xl border border-[#6BFF24]/25 bg-[#07150B] px-5 py-3"
                        >
                          <div className="font-display text-2xl font-bold text-[#72FF24]">{m.value}</div>
                          <div className="font-mono-tech text-[10px] text-[#8FA893]">{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Subtle emerald tint wash */}
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(circle at center, transparent 35%, rgba(2,8,4,0.68) 100%)',
                  }}
                />
              </motion.div>
            </AnimatePresence>

            {/* Signature DOTDNA Lime Rounded Scanner Brackets + Horizontal Laser Scan Bar */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 sm:h-60 sm:w-60"
              aria-hidden="true"
            >
              <span className="absolute left-0 top-0 h-10 w-10 rounded-tl-2xl border-l-[3px] border-t-[3px] border-[#6BFF24]" />
              <span className="absolute right-0 top-0 h-10 w-10 rounded-tr-2xl border-r-[3px] border-t-[3px] border-[#6BFF24]" />
              <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-[3px] border-l-[3px] border-[#6BFF24]" />
              <span className="absolute bottom-0 right-0 h-10 w-10 rounded-br-2xl border-b-[3px] border-r-[3px] border-[#6BFF24]" />
              <span className="animate-dot-scan absolute inset-x-3 h-[2.5px] rounded-full bg-[#9EFF66] shadow-[0_0_18px_#6BFF24]" />
            </div>

            {/* Clean bottom-left metadata & bottom-right actions (exact Frame 06 layout!) */}
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-4 sm:inset-x-7 sm:bottom-6">
              <div className="rounded-xl bg-[#020804]/85 px-4 py-2.5 backdrop-blur-sm">
                <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#72FF24]">
                  {active.index} / {active.status}
                </div>
                <div className="font-display text-lg font-semibold uppercase tracking-wide text-white">
                  {active.name}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSelectProject(active)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#6BFF24]/45 bg-[#041008]/90 px-4 py-2 text-xs font-semibold text-[#A6FF70] transition hover:bg-[#6BFF24] hover:text-[#021206] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Inspect Case Study
                </button>
                {active.liveUrl && (
                  <a
                    href={active.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pill-cta"
                  >
                    <span>Launch Live</span>
                    <span className="pill-cta-dot">
                      <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}