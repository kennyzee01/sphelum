import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { email as ownerEmail } from '../site/contact';
import { intents, labelOf, services, stages, steps as copy, suggestedServices, timelines, type Choice } from './content';

type StepId = 'intent' | 'services' | 'description' | 'stage' | 'timeline' | 'about' | 'review';

interface Answers {
  intent: string;
  services: string[];
  otherService: string;
  description: string;
  stage: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  /** Hidden from people; bots fill it in. */
  website: string;
}

const EMPTY: Answers = { intent: '', services: [], otherService: '', description: '', stage: '', timeline: '', name: '', email: '', company: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const pad = (n: number) => String(n).padStart(2, '0');
const newId = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

/**
 * The enquiry in progress, kept for as long as the page is open: closing the modal, or
 * stepping out to book a call instead, loses nothing. Cleared once it has been sent.
 */
let draft: { answers: Answers; step: StepId; id: string; startedAt: number } | null = null;

/** The steps for these answers: "Something else" has nothing to choose from a service list. */
const stepsFor = (a: Answers): StepId[] =>
  ['intent', ...(a.intent === 'other' ? [] : ['services' as const]), 'description', 'stage', 'timeline', 'about', 'review'] as StepId[];

/** Why a step can't be left yet, or null when it can. */
function problem(step: StepId, a: Answers): string | null {
  switch (step) {
    case 'intent':
      return a.intent ? null : 'Choose whichever feels closest.';
    case 'services':
      if (!a.services.length) return 'Choose at least one.';
      return null;
    case 'description':
      return a.description.trim().length >= 10 ? null : 'A sentence or two is plenty, but I need a little to go on.';
    case 'stage':
      return a.stage ? null : 'Choose the one closest to where you are.';
    case 'timeline':
      return a.timeline ? null : 'Choose whichever is closest.';
    case 'about':
      if (a.name.trim().length < 2) return 'Please add your name.';
      if (!EMAIL_RE.test(a.email.trim())) return 'Please add an email address I can reply to.';
      return null;
    default:
      return null;
  }
}

/** The services, the ones that fit the visitor's intent first. */
function orderedServices(intent: string) {
  const first = suggestedServices[intent] ?? [];
  const ranked = [...first.map((id) => services.find((s) => s.id === id)!), ...services.filter((s) => !first.includes(s.id))];
  return ranked.map((s) => ({ ...s, suggested: first.includes(s.id) }));
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string; offline?: boolean };

/**
 * Tell me about your project: one question at a time, each leaving as the next arrives.
 * A single-answer question moves on as soon as it is answered; Back and Continue are
 * always there, and every answer can be changed from the review before it is sent.
 */
export function EnquiryFlow({ onSent }: { onSent: () => void }) {
  if (!draft) draft = { answers: EMPTY, step: 'intent', id: newId(), startedAt: Date.now() };
  const [answers, setAnswers] = useState<Answers>(draft.answers);
  const [step, setStep] = useState<StepId>(draft.step);
  const [dir, setDir] = useState<1 | -1>(1);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Set when a step was opened from the review: finishing it goes straight back there. */
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  /** Guards against a second send before the first has answered (a double click). */
  const sending = useRef(false);

  const order = stepsFor(answers);
  const at = order.indexOf(step);

  useEffect(() => {
    draft = { ...draft!, answers, step };
  }, [answers, step]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // A failed send is brought into view, below the answers it kept.
  useEffect(() => {
    if (status.kind === 'error') stage.current?.querySelector('.connect__failed')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [status]);

  // A new question takes focus at its first control: the chosen answer, the field, or the heading.
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const target =
      root.querySelector<HTMLElement>('[aria-checked="true"]') ??
      root.querySelector<HTMLElement>('[role="radio"], [role="checkbox"], textarea, input:not([tabindex="-1"])') ??
      root.querySelector<HTMLElement>('[data-view-focus]');
    target?.focus({ preventScroll: true });
    root.scrollTop = 0;
  }, [step]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setError(null);
    if (status.kind === 'error') setStatus({ kind: 'idle' });
    setAnswers((a) => ({ ...a, [key]: value }));
  };

  const go = (to: StepId, direction: 1 | -1) => {
    clearTimeout(timer.current);
    setError(null);
    setDir(direction);
    if (prefersReducedMotion()) {
      setStep(to);
      return;
    }
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setLeaving(false);
      setStep(to);
    }, 170);
  };

  /** Onwards: the next step, or, when editing from the review, back to it (unless the edit opened a gap). */
  const advance = (a: Answers = answers) => {
    const list = stepsFor(a);
    const blocking = problem(step, a);
    if (blocking) {
      setError(blocking);
      return;
    }
    if (editing) {
      const gap = list.find((s) => problem(s, a));
      if (gap) return go(gap, 1);
      setEditing(false);
      return go('review', 1);
    }
    go(list[list.indexOf(step) + 1], 1);
  };

  const back = () => {
    if (editing) {
      setEditing(false);
      return go('review', -1);
    }
    if (at > 0) go(order[at - 1], -1);
  };

  /** A single answer: shown chosen for a beat, then on to the next question. */
  const choose = (key: 'intent' | 'stage' | 'timeline', id: string) => {
    const next = { ...answers, [key]: id };
    set(key, id);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => advance(next), prefersReducedMotion() ? 0 : 260);
  };

  const edit = (s: StepId) => {
    setEditing(true);
    setStatus({ kind: 'idle' });
    go(s, -1);
  };

  const submit = async () => {
    if (sending.current) return;
    const gap = order.find((s) => problem(s, answers));
    if (gap) {
      setEditing(true);
      go(gap, -1);
      return;
    }
    sending.current = true;
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: draft!.id,
          ...answers,
          services: answers.intent === 'other' ? [] : services.map((s) => s.id).filter((s) => answers.services.includes(s)),
          elapsed: Date.now() - draft!.startedAt,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (res.ok && body.ok) {
        draft = null;
        onSent();
        return;
      }
      setStatus({
        kind: 'error',
        message:
          body.error === 'not_configured' || res.status === 404
            ? 'Your enquiry couldn’t be sent from here just now. Nothing was sent, and your answers are still here.'
            : body.message || 'Something went wrong while sending. Nothing was sent, and your answers are still here.',
        offline: body.error === 'not_configured' || res.status === 404 || res.status >= 500,
      });
    } catch {
      setStatus({ kind: 'error', message: 'Couldn’t reach the server. Check your connection; your answers are still here.', offline: true });
    } finally {
      sending.current = false;
    }
  };

  // Number keys pick an answer on choice questions.
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
    const n = Number(e.key);
    if (!Number.isInteger(n) || n < 1) return;
    const button = stage.current?.querySelectorAll<HTMLButtonElement>('[role="radio"], [role="checkbox"]')[n - 1];
    if (button) {
      e.preventDefault();
      button.click();
    }
  };

  const total = order.length;
  const isReview = step === 'review';

  return (
    <div className="connect__flow" onKeyDown={onKeys}>
      <div className="connect__progress">
        <p className="c-meta">
          <span className="connect__progress-now">{pad(at + 1)}</span> / {pad(total)}
          <span className="visually-hidden"> steps</span>
        </p>
        <ol className="connect__pips" aria-hidden="true">
          {order.map((s, i) => (
            <li key={s} data-state={i < at ? 'done' : i === at ? 'now' : undefined} />
          ))}
        </ol>
      </div>

      <div ref={stage} className="connect__stage">
        <div key={step} className="connect__step" data-dir={dir} data-leaving={leaving || undefined}>
          {step === 'intent' && (
            <Question title={copy.intent.title} text={copy.intent.text}>
              <Options list={intents} selected={[answers.intent]} onPick={(id) => choose('intent', id)} large />
            </Question>
          )}

          {step === 'services' && (
            <Question title={answers.intent === 'collaboration' ? 'What would we work on together?' : copy.services.title} text={copy.services.text}>
              <Options
                list={orderedServices(answers.intent)}
                multi
                selected={answers.services}
                onPick={(id) => {
                  setError(null);
                  setAnswers((a) => ({ ...a, services: a.services.includes(id) ? a.services.filter((s) => s !== id) : [...a.services, id] }));
                }}
              />
              {answers.services.includes('other') && (
                <label className="connect__field connect__field--inline">
                  <span className="c-meta">Other: tell me what</span>
                  <input
                    value={answers.otherService}
                    maxLength={200}
                    onChange={(e) => set('otherService', e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && advance()}
                    placeholder="e.g. Motion design, a pitch deck"
                  />
                </label>
              )}
            </Question>
          )}

          {step === 'description' && (
            <Question
              title={answers.intent === 'other' ? 'What’s on your mind?' : copy.description.title}
              text={answers.intent === 'other' ? 'Tell me in your own words.' : copy.description.text}
            >
              <label className="connect__field">
                <span className="visually-hidden">{copy.description.title}</span>
                <textarea
                  rows={6}
                  maxLength={5000}
                  value={answers.description}
                  aria-invalid={!!error || undefined}
                  aria-describedby="connect-desc-hint"
                  placeholder={copy.description.placeholder}
                  onChange={(e) => set('description', e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && advance()}
                />
              </label>
              <p id="connect-desc-hint" className="c-meta connect__aside">
                A few sentences is plenty<span className="connect__keys"> · <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to continue</span>
              </p>
            </Question>
          )}

          {step === 'stage' && (
            <Question title={copy.stage.title} text={copy.stage.text}>
              <Options list={stages} selected={[answers.stage]} onPick={(id) => choose('stage', id)} />
            </Question>
          )}

          {step === 'timeline' && (
            <Question title={copy.timeline.title} text={copy.timeline.text}>
              <Options list={timelines} selected={[answers.timeline]} onPick={(id) => choose('timeline', id)} />
            </Question>
          )}

          {step === 'about' && (
            <Question title={copy.about.title} text={copy.about.text}>
              <form
                className="connect__about"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  advance();
                }}
              >
                <Field label="Full name" value={answers.name} onChange={(v) => set('name', v)} autoComplete="name" required invalid={!!error && answers.name.trim().length < 2} />
                <Field
                  label="Email address"
                  type="email"
                  value={answers.email}
                  onChange={(v) => set('email', v)}
                  autoComplete="email"
                  required
                  invalid={!!error && answers.name.trim().length >= 2 && !EMAIL_RE.test(answers.email.trim())}
                />
                <Field label="Company / organisation" optional value={answers.company} onChange={(v) => set('company', v)} autoComplete="organization" />
                <label className="connect__trap" aria-hidden="true">
                  Website
                  <input tabIndex={-1} autoComplete="off" value={answers.website} onChange={(e) => set('website', e.target.value)} />
                </label>
                <button type="submit" hidden />
              </form>
            </Question>
          )}

          {isReview && (
            <Question title={copy.review.title} text={copy.review.text}>
              <dl className="connect__review">
                <ReviewRow label="Brings you here" value={labelOf(intents, answers.intent)} onEdit={() => edit('intent')} />
                {answers.intent !== 'other' && (
                  <ReviewRow
                    label="Working on"
                    value={services
                      .filter((s) => answers.services.includes(s.id))
                      .map(({ id: s }) => (s === 'other' && answers.otherService.trim() ? `Other: ${answers.otherService.trim()}` : labelOf(services, s)))
                      .join(', ')}
                    onEdit={() => edit('services')}
                  />
                )}
                <ReviewRow label="About it" value={answers.description.trim()} onEdit={() => edit('description')} long />
                <ReviewRow label="Where you are" value={labelOf(stages, answers.stage)} onEdit={() => edit('stage')} />
                <ReviewRow label="Starting" value={labelOf(timelines, answers.timeline)} onEdit={() => edit('timeline')} />
                <ReviewRow
                  label="You"
                  value={[answers.name.trim(), answers.email.trim(), answers.company.trim()].filter(Boolean).join(' · ')}
                  onEdit={() => edit('about')}
                />
              </dl>
              {status.kind === 'error' && (
                <div className="connect__failed" role="alert">
                  <p>{status.message}</p>
                  {status.offline && (
                    <p>
                      You can try again, or write to me directly at <a href={`mailto:${ownerEmail}`}>{ownerEmail}</a>.
                    </p>
                  )}
                </div>
              )}
            </Question>
          )}
        </div>
      </div>

      <footer className="connect__nav">
        {error && (
          <p className="connect__error" role="alert">
            {error}
          </p>
        )}
        <button type="button" className="connect__back" onClick={back} disabled={(at === 0 && !editing) || status.kind === 'sending'}>
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M12 6H5V3H3v2H2v1H1v2h1v1h1v2h2V8h7z" fill="currentColor" />
          </svg>
          {editing ? 'Back to review' : 'Back'}
        </button>
        {isReview ? (
          <button type="button" className="c-block-btn c-block-btn--accent connect__primary" onClick={submit} disabled={status.kind === 'sending'} aria-busy={status.kind === 'sending'}>
            {status.kind === 'sending' ? 'Sending…' : status.kind === 'error' ? 'Try again' : 'Send project enquiry'}
            <span aria-hidden="true" className="c-block-btn__icon">
              →
            </span>
          </button>
        ) : (
          <button type="button" className="connect__next" onClick={() => advance()}>
            {editing ? 'Save and review' : 'Continue'}
            <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
            </svg>
          </button>
        )}
      </footer>
    </div>
  );
}

function Question({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <>
      <div className="connect__ask">
        <h2 id="connect-title" className="connect__question" tabIndex={-1} data-view-focus>
          {title}
        </h2>
        <p className="connect__hint">{text}</p>
      </div>
      {children}
    </>
  );
}

function Options({
  list,
  selected,
  onPick,
  multi,
  large,
}: {
  list: Array<Choice & { suggested?: boolean }>;
  selected: string[];
  onPick: (id: string) => void;
  multi?: boolean;
  large?: boolean;
}) {
  return (
    <div className="connect__options" role={multi ? 'group' : 'radiogroup'} aria-labelledby="connect-title" data-large={large || undefined} data-multi={multi || undefined}>
      {list.map((c, i) => {
        const on = selected.includes(c.id);
        return (
          <button key={c.id} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} className="connect__option" onClick={() => onPick(c.id)}>
            <span className="connect__option-num" aria-hidden="true">
              {pad(i + 1)}
            </span>
            <span className="connect__option-label">{c.label}</span>
            {c.suggested && <span className="c-meta connect__suggested">Suggested</span>}
            <span className="connect__mark" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  optional?: boolean;
  invalid?: boolean;
}) {
  return (
    <label className="connect__field">
      <span className="c-meta">
        {props.label}
        {props.optional && <span className="connect__optional"> · optional</span>}
      </span>
      <input
        type={props.type ?? 'text'}
        value={props.value}
        maxLength={200}
        autoComplete={props.autoComplete}
        aria-required={props.required || undefined}
        aria-invalid={props.invalid || undefined}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}

function ReviewRow({ label, value, onEdit, long }: { label: string; value: string; onEdit: () => void; long?: boolean }) {
  return (
    <div className="connect__review-row" data-long={long || undefined}>
      <dt className="c-meta">{label}</dt>
      <dd>{value}</dd>
      <button type="button" className="connect__edit" onClick={onEdit}>
        Edit<span className="visually-hidden"> {label.toLowerCase()}</span>
      </button>
    </div>
  );
}
