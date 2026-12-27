import { CERTIFICATIONS, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolioData';

export function ResumePrintView() {
  return (
    <div className="print-only mx-auto max-w-[210mm] p-2 text-slate-900">
      <header className="border-b-2 border-slate-900 pb-3">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{PROFILE.name}</h1>
            <p className="text-sm font-medium text-slate-700">
              Applied AI &amp; RAG {'\u00b7'} Data Analytics {'\u00b7'} Full-Stack Engineer
            </p>
          </div>
          <div className="text-right text-[11px] leading-relaxed text-slate-700">
            <div>{PROFILE.email}</div>
            <div>{PROFILE.phoneDisplay}</div>
            <div>github.com/Sumit95233 {'\u00b7'} linkedin.com/in/sumit-raj-29402828b</div>
          </div>
        </div>
      </header>

      <section className="mt-4">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-widest text-slate-900">
          Education &amp; Summary
        </h2>
        <p className="mt-1.5 text-xs text-slate-800">
          <strong>{PROFILE.education.school}</strong> — {PROFILE.education.degree} (Expected {PROFILE.education.gradYear}).{' '}
          {PROFILE.headline} 400+ DSA problems solved; 3 live full-stack production deployments; 353 GitHub contributions in the past year.
        </p>
      </section>

      <section className="mt-4">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-widest text-slate-900">
          Selected Projects
        </h2>
        <div className="mt-2 space-y-2.5">
          {PROJECTS.slice(0, 5).map((p) => (
            <div key={p.id}>
              <div className="flex items-baseline justify-between">
                <strong className="text-xs text-slate-950">
                  {p.name} <span className="font-normal text-slate-600">— {p.domain}</span>
                </strong>
                <span className="text-[10px] text-slate-600">
                  {p.liveUrl ? p.liveUrl.replace('https://', '') : p.repoUrl.replace('https://', '')}
                </span>
              </div>
              <p className="text-[11px] text-slate-700">{p.tagline}</p>
              <p className="text-[10px] text-slate-600">
                <strong>Stack:</strong> {p.stack.join(', ')} {'\u00b7'} <strong>Highlights:</strong>{' '}
                {p.metrics.map((m) => `${m.label}: ${m.value}`).join(' | ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-widest text-slate-900">
          Technical Skills (45 Verified Tools)
        </h2>
        <div className="mt-1.5 space-y-1 text-[11px] text-slate-800">
          {SKILL_GROUPS.map((g) => (
            <div key={g.id}>
              <strong>{g.title}:</strong> {g.tools.join(', ')}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-widest text-slate-900">
          Certifications
        </h2>
        <ul className="mt-1.5 list-disc pl-4 text-[11px] text-slate-800">
          {CERTIFICATIONS.map((c) => (
            <li key={c.title}>
              <strong>{c.title}</strong> — {c.focus}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}