import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Check, Copy, Loader2, Mail, Send } from 'lucide-react';
import { OWNER_EMAIL } from '../data/portfolio';
import { SPRINGS } from '../lib/motion';
import { SmoothModal } from './SmoothModal';

const TOPICS = ['Website & Brand', 'Custom Web App', 'AI & Automation', 'Internship / Role'];
const TIMELINES = ['1 – 2 weeks', '2 – 4 weeks', '1 – 2 months', 'Flexible'];

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  topic: string;
  onTopicChange: (topic: string) => void;
  onNotify?: (message: string) => void;
}

type SubmitState = 'idle' | 'submitting' | 'sent' | 'error';

export function ContactModal({
  open,
  onClose,
  topic,
  onTopicChange,
  onNotify,
}: ContactModalProps) {
  const titleId = useId();
  const nameId = useId();
  const nameErrorId = useId();
  const emailId = useId();
  const emailHintId = useId();
  const emailErrorId = useId();
  const messageId = useId();
  const companyId = useId();

  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [timeline, setTimeline] = useState('2 – 4 weeks');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // Honeypot
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [errorCode, setErrorCode] = useState('');
  const [liveStatus, setLiveStatus] = useState('');
  const [copiedFallback, setCopiedFallback] = useState(false);

  // Clear previous delivery errors only when the modal re-opens (never when entering 'error' while open)
  useEffect(() => {
    if (open) {
      setSubmitState((prev) => (prev === 'error' ? 'idle' : prev));
      setErrorMessage('');
      setErrorCode('');
      setCopiedFallback(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || submitState === 'sent') return;
    const form = formRef.current;
    if (!form) return;

    const flagged = new WeakSet<Element>();
    let announceTimer: ReturnType<typeof setTimeout> | undefined;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const baseIds = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) baseIds.push(errorId);
      if (baseIds.length) el.setAttribute('aria-describedby', baseIds.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncAria = (el: EventTarget | null, announce = false) => {
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
      if (el.name === 'company') return;

      const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
      const invalid =
        el.classList.contains('user-invalid-fallback') ||
        (supportsUserInvalid && el.matches(':user-invalid'));

      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
        if (announce && el.dataset.error) {
          const errEl = document.getElementById(el.dataset.error);
          if (errEl) {
            clearTimeout(announceTimer);
            announceTimer = setTimeout(() => {
              setLiveStatus(errEl.textContent?.trim() || '');
            }, 350);
          }
        }
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
      }
    };

    form.querySelectorAll('input:not([name="company"]), textarea').forEach((f) => {
      f.setAttribute('aria-invalid', 'false');
    });

    const onBlur = (e: FocusEvent) => {
      if (!CSS.supports('selector(:user-invalid)')) {
        const t = e.target;
        if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
          t.classList.toggle('user-invalid-fallback', !t.validity.valid);
          t.classList.toggle('user-valid-fallback', t.validity.valid);
        }
      }
      syncAria(e.target, true);
    };

    const onInput = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
        if (t.classList.contains('user-invalid-fallback')) {
          t.classList.toggle('user-invalid-fallback', !t.validity.valid);
          t.classList.toggle('user-valid-fallback', t.validity.valid);
        }
      }
      syncAria(t, false);
    };

    const onInvalid = (e: Event) => syncAria(e.target, false);

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      clearTimeout(announceTimer);
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, [open, submitState]);

  const plainMessageBody = `Hi Piyush,\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nProject: ${topic}\nTimeline: ${timeline}\n\nMessage:\n${message.trim()}`;

  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    `${topic} (${timeline}) — from ${name.trim() || 'Potential Client'}`
  )}&body=${encodeURIComponent(plainMessageBody)}`;

  const handleCopyFallbackMessage = () => {
    navigator.clipboard?.writeText(`To: ${OWNER_EMAIL}\nSubject: ${topic} (${timeline})\n\n${plainMessageBody}`);
    setCopiedFallback(true);
    onNotify?.('Message copied to clipboard');
    setTimeout(() => setCopiedFallback(false), 2200);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (!form.checkValidity()) {
      const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        'input:not([name="company"]), textarea'
      );
      fields.forEach((field) => {
        if (!field.validity.valid) {
          field.classList.add('user-invalid-fallback');
          field.classList.remove('user-valid-fallback');
          field.setAttribute('aria-invalid', 'true');
          const errorId = field.dataset.error;
          if (errorId) {
            const baseIds = (field.getAttribute('aria-describedby') || '')
              .split(/\s+/)
              .filter((id) => id && id !== errorId);
            baseIds.push(errorId);
            field.setAttribute('aria-describedby', baseIds.join(' '));
          }
        }
      });
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      setLiveStatus('Please fix the highlighted fields before sending.');
      return;
    }

    setSubmitState('submitting');
    setErrorMessage('');
    setErrorCode('');
    setCopiedFallback(false);
    setLiveStatus('Sending your message...');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          timeline,
          message: message.trim(),
          company,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
      };

      if (!response.ok || !data.ok) {
        const code =
          data.code ||
          (response.status === 404 || response.status === 405
            ? 'API_UNAVAILABLE'
            : 'SEND_FAILED');
        setSubmitState('error');
        setErrorCode(code);
        setErrorMessage(
          data.error ||
            (code === 'API_UNAVAILABLE'
              ? 'Direct mail service is not connected on this host yet. Send your note via your email app or copy it below.'
              : 'Could not deliver your message right now. Please send it directly via your email app below.')
        );
        setLiveStatus(data.error || 'Message delivery failed.');
        return;
      }

      setSubmitState('sent');
      setLiveStatus('Your message has been delivered to Piyush.');
      onNotify?.('Message delivered — thank you for reaching out!');
    } catch {
      setSubmitState('error');
      setErrorCode('NETWORK_ERROR');
      setErrorMessage(
        'The mail server is currently unreachable. You can send this directly via your email app or copy it below.'
      );
      setLiveStatus('Mail server unreachable.');
    }
  };

  const handleResetAndClose = () => {
    if (submitState === 'sent') {
      setName('');
      setEmail('');
      setMessage('');
      setCompany('');
      setSubmitState('idle');
      setErrorMessage('');
      setErrorCode('');
    }
    onClose();
  };

  return (
    <SmoothModal open={open} onClose={handleResetAndClose} titleId={titleId} maxWidth="34rem">
      <div className="p-6 sm:p-8">
        <div role="status" aria-live="polite" className="visually-hidden">
          {liveStatus}
        </div>

        {submitState === 'sent' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={SPRINGS.bouncy}
            className="py-8 text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-[var(--sage)]/18 text-[var(--sage)] flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 id={titleId} className="text-2xl sm:text-3xl font-medium text-[var(--ink)]">
              Message sent, {name}.
            </h1>
            <p className="text-sm text-[var(--muted)] max-w-sm mx-auto leading-relaxed">
              Your note about <strong className="text-[var(--ink)]">{topic}</strong> ({timeline}) was
              delivered straight to Piyush&apos;s inbox. Expect a reply within 24 hours.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="btn-primary px-6 py-2.5 rounded-full text-sm font-medium cursor-pointer"
              >
                Back to portfolio
              </button>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border-strong)] text-sm text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <Mail className="w-4 h-4" aria-hidden="true" /> Open in email app
              </a>
            </div>
          </motion.div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            aria-labelledby={titleId}
            noValidate
            className="space-y-5"
          >
            <div>
              <div className="font-mono text-xs text-[var(--muted)] mb-1">START A PROJECT</div>
              <h1 id={titleId} className="text-2xl sm:text-3xl font-medium tracking-tight text-[var(--ink)]">
                Tell me what you&apos;re dreaming up.
              </h1>
            </div>

            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor={companyId}>Company (leave blank)</label>
              <input
                id={companyId}
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            <fieldset>
              <legend className="block text-xs text-[var(--muted)] mb-2">Project type</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onTopicChange(item)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors select-none active:scale-[0.97] cursor-pointer ${
                        active
                          ? 'btn-primary border-transparent'
                          : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--border-strong)] hover:bg-[var(--sand)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-xs text-[var(--muted)] mb-2">Ideal timeline</legend>
              <div className="flex flex-wrap gap-2">
                {TIMELINES.map((item) => {
                  const active = timeline === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTimeline(item)}
                      className={`relative px-3 py-1 rounded-full text-xs font-medium border transition-colors select-none active:scale-[0.97] cursor-pointer ${
                        active
                          ? 'bg-[var(--sage)] text-[#211E1B] border-transparent'
                          : 'bg-[var(--bg)] text-[var(--muted)] border-[var(--border-strong)] hover:bg-[var(--sand)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor={nameId} className="block text-xs text-[var(--muted)] mb-1">
                  Your name <span aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id={nameId}
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  enterKeyHint="next"
                  data-error={nameErrorId}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="form-control w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:border-[var(--amber)]"
                />
                <div id={nameErrorId} className="field-error">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Please enter your name (at least 2 characters).</span>
                </div>
              </div>

              <div>
                <label htmlFor={emailId} className="block text-xs text-[var(--muted)] mb-1">
                  Email address <span aria-hidden="true">*</span>
                </label>
                <span id={emailHintId} className="visually-hidden">
                  Format: you@example.com
                </span>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  required
                  maxLength={160}
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-describedby={emailHintId}
                  data-error={emailErrorId}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@studio.com"
                  className="form-control w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:border-[var(--amber)]"
                />
                <div id={emailErrorId} className="field-error">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Enter an email address in the format you@example.com.</span>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor={messageId} className="block text-xs text-[var(--muted)] mb-1">
                Short message
              </label>
              <textarea
                id={messageId}
                name="message"
                rows={3}
                maxLength={4000}
                enterKeyHint="send"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a quick overview of your idea, goals, or links..."
                className="form-control w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:border-[var(--amber)] resize-y"
              />
            </div>

            {submitState === 'error' && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-[var(--clay)]/12 border border-[var(--clay)]/30 text-xs text-[var(--ink)] space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--clay)]" aria-hidden="true" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
                {errorCode !== 'VALIDATION_ERROR' && (
                  <div className="flex flex-wrap items-center gap-3 pl-6">
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 font-medium underline underline-offset-2 text-[var(--amber)]"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" /> Send directly via email app
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyFallbackMessage}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                    >
                      {copiedFallback ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--sage)]" aria-hidden="true" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" /> Copy message
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitState === 'submitting'}
              className="btn-primary w-full min-h-[48px] py-3 rounded-full text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-65 disabled:cursor-wait cursor-pointer"
            >
              {submitState === 'submitting' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending...
                </>
              ) : (
                <>
                  Send message <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </SmoothModal>
  );
}
