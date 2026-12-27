import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ParticleField3D } from './ParticleField3D';

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-[#020804] px-5 pt-24 pb-24 sm:px-9"
    >
      {/* Signature DOTDNA volumetric emerald spotlight beam from top center */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 54% 6%, rgba(28, 178, 72, 0.48) 0%, rgba(9, 76, 30, 0.28) 42%, transparent 78%), radial-gradient(ellipse 46% 42% at 68% 52%, rgba(107, 255, 36, 0.14) 0%, transparent 70%)',
        }}
      />

      {/* 22,000-particle living morphing emerald 3D cloud */}
      <ParticleField3D />

      {/* Gentle bottom fade into next matte section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#020804] via-[#020804]/60 to-transparent"
        aria-hidden="true"
      />

      {/* Split Editorial DOTDNA Hero Typography */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="bracket-tag mb-6"
        >
          [ APPLIED AI &nbsp;·&nbsp; DATA ANALYTICS &nbsp;·&nbsp; FULL-STACK ]
        </motion.div>

        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Left massive title + white lime pill CTA */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <h1 className="font-display text-[clamp(2.9rem,6.1vw,5.6rem)] font-medium leading-[0.94] tracking-[-0.045em] text-[#F5FBF6]">
              Building
              <br />
              the Digital
            </h1>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#work" className="pill-cta">
                <span>Explore Work</span>
                <span className="pill-cta-dot">
                  <ArrowUpRight className="h-4 w-4 stroke-[2.4]" />
                </span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#040D07]/70 px-4 py-2.5 text-xs font-medium text-[#CBE3CF] transition hover:border-[#6BFF24]/50 hover:text-white"
              >
                <Github className="h-3.5 w-3.5 text-[#72FF24]" />
                GitHub
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#040D07]/70 px-4 py-2.5 text-xs font-medium text-[#CBE3CF] transition hover:border-[#6BFF24]/50 hover:text-white"
              >
                <Linkedin className="h-3.5 w-3.5 text-[#72FF24]" />
                LinkedIn
              </a>
            </div>
          </motion.div>

          {/* Right split headline + crisp 3-line intro */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 lg:pb-1 lg:pl-4"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-7">
              <div className="font-display text-[clamp(2.9rem,6.1vw,5.6rem)] font-medium leading-[0.94] tracking-[-0.045em] text-[#F5FBF6]">
                with
                <br />
                <span className="whitespace-nowrap">Code &amp; AI<span className="text-[#6BFF24]">.</span></span>
              </div>
              <p className="max-w-[230px] pb-2 text-xs leading-relaxed text-[#A8C9AE]">
                <strong className="font-semibold text-[#F4FAF5]">{PROFILE.name}</strong> —{' '}
                {PROFILE.education.label}. Shipping grounded RAG, explainable ML, and production web
                systems.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom-left minimal scroll cue */}
      <a
        href="#scanner"
        className="group absolute bottom-7 left-5 z-10 hidden items-center gap-2 text-[11px] font-medium text-[#8FA893] transition hover:text-[#72FF24] sm:left-9 md:inline-flex"
      >
        <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
        <span>Scroll to explore</span>
      </a>
    </section>
  );
}