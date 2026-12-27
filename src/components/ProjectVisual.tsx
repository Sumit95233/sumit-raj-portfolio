
import { CheckCircle2, Lock, Network, Shield, ShoppingBag, TrendingUp } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

function ParallaxShot({ project }: { project: ProjectItem }) {
  return (
    <div className="relative h-56 w-full overflow-hidden border-b border-white/10 bg-[#050814]">
      <div
        className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-transparent via-[var(--theme-primary)]/22 to-transparent opacity-0 group-hover:opacity-100"
        aria-hidden="true"
      />
      <img
        src={project.screenshots[0].src}
        alt={`${project.name} live interface screenshot`}
        loading="lazy"
        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(3,5,10,0.08) 0%, rgba(3,5,10,0.05) 55%, rgba(6,10,20,0.92) 100%)',
        }}
      />
      <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#040812]/90 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#10B981]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
        {project.status}
      </div>
      <div className="absolute bottom-3 right-3.5 rounded-full border border-white/15 bg-[#040812]/85 px-2.5 py-0.5 font-mono-tech text-[10px] text-slate-300">
        {project.screenshots.length} views
      </div>
    </div>
  );
}

export function ProjectVisual({ project }: { project: ProjectItem }) {
  if (project.screenshots.length > 0) {
    return <ParallaxShot project={project} />;
  }

  if (project.visualType === 'cluegrid') {
    return (
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden border-b border-white/10 bg-[#050714] p-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(139,92,246,0.28), transparent 62%), radial-gradient(circle at 18% 72%, rgba(0,240,255,0.18), transparent 48%)',
          }}
        />
        <svg viewBox="0 0 360 190" className="relative z-10 h-full w-full">
          <g stroke="#8B5CF6" strokeOpacity="0.65" strokeWidth="1.5" strokeDasharray="5 5" className="animate-flow-dash">
            <line x1="65" y1="50" x2="180" y2="95" />
            <line x1="65" y1="145" x2="180" y2="95" />
            <line x1="295" y1="50" x2="180" y2="95" />
            <line x1="295" y1="145" x2="180" y2="95" />
            <line x1="180" y1="26" x2="180" y2="95" />
            <line x1="180" y1="164" x2="180" y2="95" />
          </g>
          {[
            { x: 65, y: 50, label: 'PDF', c: '#00F0FF' },
            { x: 65, y: 145, label: 'AUDIO', c: '#FF6B35' },
            { x: 295, y: 50, label: 'BANK', c: '#10B981' },
            { x: 295, y: 145, label: 'CHAT', c: '#A78BFA' },
            { x: 180, y: 26, label: 'SQL', c: '#00F0FF' },
            { x: 180, y: 164, label: 'GRAPH', c: '#FF6B35' },
          ].map((n) => (
            <g key={n.label}>
              <circle cx={n.x} cy={n.y} r="20" fill="#090D1F" stroke={n.c} strokeWidth="1.5" />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#ECF2FF" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fontWeight="600">
                {n.label}
              </text>
            </g>
          ))}
          <circle cx="180" cy="95" r="34" fill="#0A1024" stroke="#00F0FF" strokeWidth="2" />
          <circle cx="180" cy="95" r="42" fill="none" stroke="#8B5CF6" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 4" />
          <text x="180" y="92" textAnchor="middle" fill="#00F0FF" fontSize="10" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
            CLUEGRID
          </text>
          <text x="180" y="106" textAnchor="middle" fill="#CBD5E1" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
            GraphRAG
          </text>
        </svg>
        <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/45 bg-[#040812]/85 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#C4B5FD]">
          <Network className="h-3 w-3" />
          OPEN SOURCE
        </div>
      </div>
    );
  }

  if (project.visualType === 'servex') {
    return (
      <div className="relative flex h-56 w-full flex-col justify-between overflow-hidden border-b border-white/10 bg-[#050814] p-5">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 25%, rgba(255,107,53,0.22), transparent 55%), radial-gradient(circle at 20% 80%, rgba(16,185,129,0.2), transparent 52%)',
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#040812]/85 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#10B981]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
            LIVE
          </span>
          <span className="font-mono-tech text-[10px] text-slate-400">VITEST + SUPERTEST</span>
        </div>

        <div className="relative z-10 my-auto rounded-2xl border border-white/10 bg-[#080E1E]/85 p-4 backdrop-blur-md">
          <div className="flex items-end justify-between">
            <div>
              <div className="font-mono-tech text-[10px] text-slate-400">INTEGRATION SUITE</div>
              <div className="font-display text-3xl font-bold text-white">
                41<span className="text-[#10B981]">/41</span>
              </div>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-[#10B981]/15 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#10B981]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              PASSING
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-[#10B981] via-[#00F0FF] to-[#FF6B35]" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 font-mono-tech text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1 rounded bg-white/5 px-2 py-0.5"><Shield className="h-3 w-3 text-[#FF8B5E]" /> HMAC-SHA256</span>
            <span className="inline-flex items-center gap-1 rounded bg-white/5 px-2 py-0.5"><Lock className="h-3 w-3 text-[#00F0FF]" /> 80G Receipts</span>
            <span className="rounded bg-white/5 px-2 py-0.5 text-[#10B981]">OAuth RBAC</span>
          </div>
        </div>
      </div>
    );
  }

  const Icon = project.visualType === 'ecart' ? ShoppingBag : TrendingUp;
  const barColor =
    project.accent === 'emerald'
      ? 'from-[#10B981] to-[#00F0FF]'
      : project.accent === 'violet'
        ? 'from-[#8B5CF6] to-[#00F0FF]'
        : project.accent === 'ember'
          ? 'from-[#FF6B35] to-[#F59E0B]'
          : 'from-[#00F0FF] to-[#8B5CF6]';

  return (
    <div className="relative flex h-28 w-full items-center justify-between overflow-hidden border-b border-white/10 bg-[#050916] px-5">
      <div className={`pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${barColor} opacity-20 blur-2xl`} />
      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-white">
          <Icon className="h-5 w-5 text-[var(--theme-primary)]" />
        </div>
        <div>
          <div className="font-mono-tech text-[10px] tracking-wider text-slate-400">{project.domain}</div>
          <div className="font-display text-sm font-bold text-white">{project.badge}</div>
        </div>
      </div>
      {project.visualType === 'forest' && (
        <div className="relative z-10 hidden items-end gap-1.5 sm:flex" aria-hidden="true">
          <div className="h-8 w-3 rounded-t bg-slate-600/80" />
          <div className="h-14 w-3 rounded-t bg-gradient-to-t from-[#10B981] to-[#00F0FF]" />
        </div>
      )}
    </div>
  );
}