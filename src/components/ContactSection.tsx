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
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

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
    const subject = encodeURIComponent(buildSubject());
    const body = encodeURIComponent(buildBrief());
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}&su=${subject}&body=${body}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setStatus('sent');
    setFeedback('Opened in Gmail with your message pre-filled — just hit Send!');
    onCopy(buildBrief(), 'Opened Gmail & message copied as backup!');
  };

  const openWhatsApp = () => {
    if (!validate()) return;
    const text = encodeURIComponent(buildBrief());
    window.open(`${PROFILE.whatsappHref}?text=${text}`, '_blank', 'noopener,noreferrer');
    setStatus('sent');
    setFeedback('Opened WhatsApp with your message pre-filled!');
  };

  const openMailto = () => {
    if (!validate()) return;
    const subject = encodeURIComponent(buildSubject());
    const body = encodeURIComponent(buildBrief());
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    onCopy(buildBrief(), 'Opened in your email app & ready!');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // If no direct relay API key is configured, immediately launch Gmail Web (0ms, zero hanging!)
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
      if (!res.ok || (data.success === false && !data.ok)) {
        throw new Error('Relay returned error');
      }

      setStatus('sent');
      setFeedback('Message delivered straight to Sumit’s inbox!');
      setName('');
      setCompany('');
      setEmail('');
      setMessage('');
      onCopy('Sent!', 'Message delivered to Sumit!');
    } catch {
      setStatus('error');
      setFeedback('Direct send timed out. Use "Send via Gmail" or "WhatsApp" below for instant delivery!');
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-[var(--theme-primary)]/8 via-[var(--theme-secondary)]/5 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mb-12 text-center"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-3.5 py-1 font-mono-tech text-[11px] font-semibold tracking-wider text-[#10B981]">
            <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
            {PROFILE.availability} {'\u00b7'} 2027 GRAD
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F8FF] sm:text-5xl">
            Let&apos;s build something <span className="text-futuristic">measurable</span>.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Available for <strong className="text-slate-200">Data Analyst</strong>,{' '}
            <strong className="text-slate-200">Applied AI / RAG</strong>, and{' '}
            <strong className="text-slate-200">Full-Stack Engineer</strong> internships &amp; full-time roles.
            Message instantly via Gmail, WhatsApp, or your email app.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Direct contact command cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <SpotlightCard accent="ember" tilt={false} className="p-5 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF6B35]/35 bg-[#FF6B35]/10 text-[#FF8B5E]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                      Direct Email
                    </div>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="break-all font-display text-base font-bold text-white hover:text-[#FF8B5E] sm:text-lg"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onCopy(PROFILE.email, 'Email copied to clipboard!')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#FF6B35]/50 hover:text-[#FF8B5E] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FF6B35] px-4 py-2 text-xs font-bold text-[#03050A] hover:bg-[#FF8B5E]"
                  >
                    Email <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard accent="emerald" tilt={false} className="p-5 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#10B981]/35 bg-[#10B981]/10 text-[#10B981]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                      Phone / WhatsApp
                    </div>
                    <a
                      href={`tel:${PROFILE.phoneHref}`}
                      className="font-display text-lg font-bold text-white hover:text-[#10B981]"
                    >
                      {PROFILE.phoneDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onCopy(PROFILE.phoneDisplay, 'Phone number copied!')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-[#10B981]/50 hover:text-[#10B981] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                  <a
                    href={PROFILE.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#10B981]/12 px-3.5 py-2 text-xs font-semibold text-[#10B981] hover:bg-[#10B981]/20"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:${PROFILE.phoneHref}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-4 py-2 text-xs font-bold text-[#03050A] hover:bg-emerald-300"
                  >
                    Call <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </SpotlightCard>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-panel group flex items-center justify-between rounded-3xl p-5 transition hover:border-[#8B5CF6]/55"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#A78BFA]">
                  <Linkedin className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                    LinkedIn
                  </div>
                  <div className="font-display text-sm font-bold text-white group-hover:text-[#C4B5FD]">
                    sumit-raj-29402828b
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#C4B5FD]" />
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-panel group flex items-center justify-between rounded-3xl p-5 transition hover:border-[#00F0FF]/55"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#00F0FF]">
                  <Github className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                    GitHub
                  </div>
                  <div className="font-display text-sm font-bold text-white group-hover:text-[#00F0FF]">
                    @Sumit95233
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#00F0FF]" />
            </a>

            <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:col-span-2">
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-[var(--theme-primary)]" />
                <span>
                  {PROFILE.education.school} ({PROFILE.education.gradYear}) {'\u00b7'} {PROFILE.location}
                </span>
              </div>
              <button
                type="button"
                onClick={onPrintResume}
                className="inline-flex items-center gap-2 rounded-full theme-glow-btn px-5 py-2 text-xs font-bold text-[#03050A] transition hover:scale-[1.03] cursor-pointer"
              >
                <FileDown className="h-3.5 w-3.5" />
                Save Resume PDF
              </button>
            </div>
          </div>

          {/* Instant Zero-Hang Message Composer */}
          <SpotlightCard accent="cyan" tilt={false} className="p-6 lg:col-span-5">
            <div className="mb-1 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--theme-primary)]">
              Send a Message
            </div>
            <h3 className="font-display text-xl font-bold text-white">Instant, zero-wait outreach</h3>
            <p className="mt-1 text-xs text-slate-400">
              {HAS_DIRECT_RELAY
                ? 'Send directly right here — or launch Gmail / WhatsApp in one click.'
                : 'Type once and send instantly via Gmail, WhatsApp, or your email app — pre-filled and zero stuck spinners.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full rounded-xl border border-white/12 bg-[#040814]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[var(--theme-primary)]/60"
                />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company / Team"
                  className="w-full rounded-xl border border-white/12 bg-[#040814]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[var(--theme-primary)]/60"
                />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email for reply (optional)"
                className="w-full rounded-xl border border-white/12 bg-[#040814]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[var(--theme-primary)]/60"
              />

              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (status !== 'idle') {
                    setStatus('idle');
                    setFeedback(null);
                  }
                }}
                placeholder="Hi Sumit, we're hiring for an AI / Data / Full-Stack role..."
                className="w-full resize-none rounded-xl border border-white/12 bg-[#040814]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[var(--theme-primary)]/60"
              />

              {feedback && (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                    status === 'sent'
                      ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#A7F3D0]'
                      : 'border-[#FF6B35]/40 bg-[#FF6B35]/10 text-[#FED7AA]'
                  }`}
                >
                  {status === 'sent' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />}
                  <span>{feedback}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full theme-glow-btn px-5 py-2.5 text-xs font-bold text-[#03050A] transition hover:scale-[1.02] disabled:opacity-60 cursor-pointer"
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Sending...
                  </>
                ) : HAS_DIRECT_RELAY ? (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Send Message Directly
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5" />
                    Send via Gmail (Instant)
                  </>
                )}
              </button>

              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-2 text-[11px] font-semibold text-[#10B981] transition hover:bg-[#10B981]/20 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={openMailto}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-[11px] font-medium text-slate-200 transition hover:border-[var(--theme-primary)]/50 hover:text-[var(--theme-primary)] cursor-pointer"
                >
                  Email App
                  <ArrowUpRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!validate()) return;
                    onCopy(buildBrief(), 'Message copied to clipboard!');
                  }}
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-3 py-2 text-slate-200 hover:border-[var(--theme-primary)]/50 hover:text-[var(--theme-primary)] cursor-pointer"
                  title="Copy formatted message"
                  aria-label="Copy message"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </SpotlightCard>
        </div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <div className="font-mono-tech">
            <span className="text-slate-300">{PROFILE.name}</span> {'\u00b7'} {PROFILE.education.label}
          </div>
          <div className="flex items-center gap-4">
            <a href={PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--theme-primary)]">
              GitHub
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[#C4B5FD]">
              LinkedIn
            </a>
            <a href={`mailto:${PROFILE.email}`} className="hover:text-[#FF8B5E]">
              Email
            </a>
            <a href="#top" className="hover:text-white">
              Back to top {'\u2191'}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}