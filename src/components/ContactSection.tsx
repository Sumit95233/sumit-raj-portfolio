import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ContactParticleRing3D } from './ContactParticleRing3D';

interface ContactSectionProps {
  onCopy: (text: string, label: string) => void;
  onPrintResume: () => void;
}

const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() || '';
const FORMSPREE_URL = (import.meta.env.VITE_FORMSPREE_URL as string | undefined)?.trim() || '';
const HAS_DIRECT_RELAY = Boolean(WEB3FORMS_KEY || FORMSPREE_URL);

export function ContactSection({ onCopy, onPrintResume }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);

  const buildSubject = () =>
    `Portfolio Inquiry for Sumit Raj${company.trim() ? ` — ${company.trim()}` : name.trim() ? ` — ${name.trim()}` : ''}`;

  const buildBrief = () => {
    const who = name.trim() || 'Website Visitor';
    const org = company.trim() ? ` (${company.trim()})` : '';
    const reply = email.trim() ? `\nReply to: ${email.trim()}` : '';
    return `Hi Sumit,\n\n${message.trim()}\n\nBest,\n${who}${org}${reply}`;
  };

  const validate = () => {
    if (!message.trim()) {
      setStatus('error');
      setFeedback('Please type a short message first.');
      return false;
    }
    return true;
  };

  const openGmail = () => {
    if (!validate()) return;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}&su=${encodeURIComponent(buildSubject())}&body=${encodeURIComponent(buildBrief())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatus('sent');
    setFeedback('Opened in Gmail with your message pre-filled — just hit Send!');
    onCopy(buildBrief(), 'Opened Gmail & copied message backup!');
  };

  const openWhatsApp = () => {
    if (!validate()) return;
    window.open(`${PROFILE.whatsappHref}?text=${encodeURIComponent(buildBrief())}`, '_blank', 'noopener,noreferrer');
    setStatus('sent');
    setFeedback('Opened WhatsApp with your message pre-filled!');
  };

  const openMailto = () => {
    if (!validate()) return;
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(buildSubject())}&body=${encodeURIComponent(buildBrief())}`;
    onCopy(buildBrief(), 'Opened in your email app!');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!HAS_DIRECT_RELAY) {
      openGmail();
      return;
    }
    setStatus('sending');
    setFeedback(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    try {
      const endpoint = WEB3FORMS_KEY ? 'https://api.web3forms.com/submit' : FORMSPREE_URL;
      const bodyPayload = WEB3FORMS_KEY
        ? {
            access_key: WEB3FORMS_KEY,
            subject: buildSubject(),
            from_name: name.trim() || 'Portfolio Visitor',
            email: email.trim() || 'noreply@portfolio.local',
            replyto: email.trim() || undefined,
            company: company.trim() || '—',
            message: message.trim(),
          }
        : {
            name: name.trim() || 'Portfolio Visitor',
            company: company.trim() || '—',
            email: email.trim() || undefined,
            message: message.trim(),
            _subject: buildSubject(),
          };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(bodyPayload),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; ok?: boolean };
      if (!res.ok || (data.success === false && !data.ok)) throw new Error('Relay error');
      setStatus('sent');
      setFeedback('Message delivered straight to Sumit’s inbox!');
      setName('');
      setCompany('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Direct relay timed out — use Gmail or WhatsApp below for instant send!');
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-[#020804] px-5 pt-20 pb-28 sm:px-9">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 52% 48% at 50% 24%, rgba(22, 184, 78, 0.22), transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="mb-14 text-center"
        >
          <ContactParticleRing3D />
          <h2 className="mt-2 font-display text-5xl font-medium leading-[0.98] tracking-[-0.045em] text-[#F5FBF6] sm:text-7xl">
            Contact me
            <br />
            <span className="text-[#8CF563]">Today</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#9BB9A0] sm:text-sm">
            Open to Data Analyst, Applied AI / RAG, and Full-Stack roles. Whenever you have an
            opportunity or question, I&apos;m one click away.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="bento-card rounded-3xl p-5 sm:col-span-2">
              <div className="bracket-tag mb-1.5">[ EMAIL ]</div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a href={`mailto:${PROFILE.email}`} className="break-all font-display text-base font-medium text-white hover:text-[#72FF24]">
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  onClick={() => onCopy(PROFILE.email, 'Email copied!')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#CBE3CF] hover:border-[#6BFF24]/50 cursor-pointer"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
            </div>

            <div className="bento-card rounded-3xl p-5 sm:col-span-2">
              <div className="bracket-tag mb-1.5">[ PHONE &amp; WHATSAPP ]</div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a href={`tel:${PROFILE.phoneHref}`} className="font-display text-lg font-medium text-white hover:text-[#72FF24]">
                  {PROFILE.phoneDisplay}
                </a>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onCopy(PROFILE.phoneDisplay, 'Phone copied!')}
                    className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#CBE3CF] hover:border-[#6BFF24]/50 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  <a
                    href={PROFILE.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[#6BFF24]/40 bg-[#071A0C] px-3 py-1.5 text-[11px] font-medium text-[#8EFF55] hover:bg-[#6BFF24] hover:text-[#021206]"
                  >
                    <MessageSquare className="h-3 w-3" /> WhatsApp
                  </a>
                  <a
                    href={`tel:${PROFILE.phoneHref}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#6BFF24] px-3.5 py-1.5 text-[11px] font-bold text-[#021206]"
                  >
                    <Phone className="h-3 w-3" /> Call
                  </a>
                </div>
              </div>
            </div>

            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="bento-card group flex items-center justify-between rounded-3xl p-5">
              <span className="flex items-center gap-2.5 text-sm font-medium text-white group-hover:text-[#8EFF55]">
                <Linkedin className="h-4 w-4 text-[#72FF24]" /> LinkedIn
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#7A947E] group-hover:text-[#72FF24]" />
            </a>

            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="bento-card group flex items-center justify-between rounded-3xl p-5">
              <span className="flex items-center gap-2.5 text-sm font-medium text-white group-hover:text-[#8EFF55]">
                <Github className="h-4 w-4 text-[#72FF24]" /> GitHub
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#7A947E] group-hover:text-[#72FF24]" />
            </a>

            <button
              type="button"
              onClick={onPrintResume}
              className="bento-card flex items-center justify-center gap-2 rounded-3xl p-4 text-xs font-semibold text-[#A6FF70] hover:bg-[#071D0D] sm:col-span-2 cursor-pointer"
            >
              <FileDown className="h-4 w-4" />
              Save Recruiter Resume PDF (A4)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="bento-card flex flex-col gap-3 rounded-3xl p-6 lg:col-span-6">
            <div className="bracket-tag">[ SEND A MESSAGE ]</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" className="w-full rounded-xl border border-white/10 bg-[#020703] px-3.5 py-2.5 text-sm text-white placeholder-[#5C7560] outline-none focus:border-[#6BFF24]/55" />
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company / Team" className="w-full rounded-xl border border-white/10 bg-[#020703] px-3.5 py-2.5 text-sm text-white placeholder-[#5C7560] outline-none focus:border-[#6BFF24]/55" />
            </div>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email for reply (optional)" className="w-full rounded-xl border border-white/10 bg-[#020703] px-3.5 py-2.5 text-sm text-white placeholder-[#5C7560] outline-none focus:border-[#6BFF24]/55" />
            <textarea rows={3} value={message} onChange={(e) => { setMessage(e.target.value); if (status !== 'idle') { setStatus('idle'); setFeedback(null); } }} placeholder="Hi Sumit, we're hiring for an AI / Data / Full-Stack role..." className="w-full resize-none rounded-xl border border-white/10 bg-[#020703] px-3.5 py-2.5 text-sm text-white placeholder-[#5C7560] outline-none focus:border-[#6BFF24]/55" />

            {feedback && (
              <div className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${status === 'sent' ? 'border-[#6BFF24]/40 bg-[#071D0D] text-[#C8FFB0]' : 'border-amber-400/40 bg-amber-950/30 text-amber-100'}`}>
                {status === 'sent' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6BFF24]" />}
                <span>{feedback}</span>
              </div>
            )}

            <button type="submit" disabled={status === 'sending'} className="pill-cta mt-1 w-full justify-between cursor-pointer">
              <span className="pl-2">
                {status === 'sending' ? 'Sending...' : HAS_DIRECT_RELAY ? 'Send Message Directly' : 'Send via Gmail (Instant)'}
              </span>
              <span className="pill-cta-dot">
                {status === 'sending' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : HAS_DIRECT_RELAY ? <Send className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
              </span>
            </button>

            <div className="flex gap-2">
              <button type="button" onClick={openWhatsApp} className="flex-1 rounded-full border border-[#6BFF24]/30 bg-[#06180B] py-2 text-[11px] font-medium text-[#9EFF66] hover:bg-[#0D3016] cursor-pointer">
                WhatsApp
              </button>
              <button type="button" onClick={openMailto} className="flex-1 rounded-full border border-white/12 bg-white/[0.03] py-2 text-[11px] text-[#CBE3CF] hover:border-[#6BFF24]/45 cursor-pointer">
                Email App ↗
              </button>
              <button type="button" onClick={() => { if (validate()) onCopy(buildBrief(), 'Message copied!'); }} className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-2 text-[#CBE3CF] hover:border-[#6BFF24]/45 cursor-pointer" aria-label="Copy message">
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>

        <footer className="mt-28 border-t border-[#6BFF24]/12 pt-14">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <div className="font-display text-3xl font-medium leading-[1.08] tracking-[-0.035em] text-[#F5FBF6] sm:text-4xl">
                SUMIT RAJ —
                <br />
                <span className="text-[#6F8B74]">tailored AI, data &amp;</span>
                <br />
                <span className="text-[#6F8B74]">full-stack engineering</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 text-xs md:col-span-6">
              <div>
                <div className="bracket-tag mb-4">[ WORK ]</div>
                <ul className="space-y-2 text-[#B8D2BC]">
                  <li><a href="#scanner" className="hover:text-[#72FF24]">Clinical Risk AI</a></li>
                  <li><a href="#scanner" className="hover:text-[#72FF24]">DocSy RAG</a></li>
                  <li><a href="#work" className="hover:text-[#72FF24]">ClueGrid</a></li>
                  <li><a href="#work" className="hover:text-[#72FF24]">Serve-X</a></li>
                </ul>
              </div>
              <div>
                <div className="bracket-tag mb-4">[ EXPLORE ]</div>
                <ul className="space-y-2 text-[#B8D2BC]">
                  <li><a href="#capabilities" className="hover:text-[#72FF24]">Capabilities</a></li>
                  <li><a href="#github" className="hover:text-[#72FF24]">GitHub 3D</a></li>
                  <li><a href="#about" className="hover:text-[#72FF24]">About</a></li>
                  <li><a href="#recruiter" className="hover:text-[#72FF24]">Recruiters</a></li>
                </ul>
              </div>
              <div>
                <div className="bracket-tag mb-4">[ CONNECT ]</div>
                <ul className="space-y-2 text-[#B8D2BC]">
                  <li><a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[#72FF24]">LinkedIn</a></li>
                  <li><a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[#72FF24]">GitHub</a></li>
                  <li><a href={`mailto:${PROFILE.email}`} className="hover:text-[#72FF24]">Email</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#647F69]">
            <span>© 2026 {PROFILE.name} · {PROFILE.education.label}</span>
            <span>Built with React 19, Three.js &amp; Lenis</span>
          </div>
        </footer>
      </div>
    </section>
  );
}