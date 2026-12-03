/**
 * The admin's shared pieces: confirmation dialogs, notices, status badges and a loader hook.
 * Dialogs and notices are called imperatively (`await ask(...)`, `toast(...)`) and drawn by
 * <Overlays/>, mounted once in the admin's layout.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { EntryStatus } from '../cms/docs';
import { hasChanges, type Entry } from './api';

/* --------------------------------------------------------------- store */

type Ask = { id: number; title: string; body?: ReactNode; confirm: string; danger?: boolean; notice?: boolean; input?: { label: string; value: string }; resolve: (v: string | boolean | null) => void };
type Toast = { id: number; text: string; tone: 'ok' | 'error' };

let asks: Ask[] = [];
let toasts: Toast[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());
const subscribe = (s: () => void) => (subs.add(s), () => void subs.delete(s));

/** A confirmation: resolves true when confirmed. */
export function ask(o: { title: string; body?: ReactNode; confirm?: string; danger?: boolean; notice?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    asks = [...asks, { id: ++seq, confirm: o.danger ? 'Delete' : 'Confirm', ...o, resolve: (v) => resolve(!!v) }];
    emit();
  });
}

/** A one-line question: resolves to the text, or null when cancelled. */
export function prompt(o: { title: string; label: string; value?: string; confirm?: string; body?: ReactNode }): Promise<string | null> {
  return new Promise((resolve) => {
    asks = [...asks, { id: ++seq, title: o.title, body: o.body, confirm: o.confirm ?? 'Save', input: { label: o.label, value: o.value ?? '' }, resolve: (v) => resolve(typeof v === 'string' ? v : null) }];
    emit();
  });
}

export function toast(text: string, tone: Toast['tone'] = 'ok') {
  const t = { id: ++seq, text, tone };
  toasts = [...toasts, t];
  emit();
  window.setTimeout(() => {
    toasts = toasts.filter((x) => x !== t);
    emit();
  }, tone === 'error' ? 7000 : 3500);
}

/** Runs an action, reporting success or the error. */
export async function act<T>(run: () => Promise<T>, done?: string): Promise<T | undefined> {
  try {
    const out = await run();
    if (done) toast(done);
    return out;
  } catch (e) {
    toast(e instanceof Error ? e.message : String(e), 'error');
    return undefined;
  }
}

export function Overlays() {
  const snap = useSyncExternalStore(subscribe, () => asks.length + ':' + toasts.length + ':' + seq);
  void snap;
  const top = asks[asks.length - 1];
  return (
    <>
      {top && <Dialog key={top.id} a={top} />}
      <div className="ad-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="ad-toast" data-tone={t.tone}>
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}

function Dialog({ a }: { a: Ask }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(a.input?.value ?? '');
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const close = (v: string | boolean | null) => {
    asks = asks.filter((x) => x !== a);
    emit();
    a.resolve(v);
  };
  return (
    <dialog ref={ref} className="ad-dialog" onCancel={(e) => (e.preventDefault(), close(null))}>
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          close(a.input ? value.trim() : true);
        }}
      >
        <h2 className="ad-dialog__title">{a.title}</h2>
        {a.body && <div className="ad-dialog__body">{a.body}</div>}
        {a.input && (
          <label className="ad-field">
            <span className="ad-field__label">{a.input.label}</span>
            <input className="ad-input" autoFocus value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        <div className="ad-dialog__actions">
          {!a.notice && (
            <button type="button" className="ad-btn ad-btn--ghost" onClick={() => close(null)}>
              Cancel
            </button>
          )}
          <button type="submit" className={`ad-btn ${a.danger ? 'ad-btn--danger' : 'ad-btn--primary'}`} autoFocus={!a.input} disabled={!!a.input && !value.trim()}>
            {a.confirm}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/* --------------------------------------------------------------- pieces */

export function Status({ entry }: { entry: Pick<Entry, 'status' | 'data' | 'draft'> }) {
  const changed = hasChanges(entry as Entry);
  const label: Record<EntryStatus, string> = { draft: entry.data ? 'Unpublished' : 'Draft', published: 'Published', archived: 'Archived' };
  return (
    <span className="ad-status" data-status={entry.status}>
      {label[entry.status]}
      {changed && <span className="ad-status__changes"> · changes not published</span>}
    </span>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="ad-empty">
      <p className="ad-empty__title">{title}</p>
      {children}
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="ad-head">
      <div>
        {eyebrow && <p className="ad-eyebrow">{eyebrow}</p>}
        <h1 className="ad-title">{title}</h1>
      </div>
      {children && <div className="ad-head__actions">{children}</div>}
    </header>
  );
}

/** Loads with `load`; `reload` runs it again. */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      setState({ data: await load(), loading: false });
    } catch (e) {
      setState({ error: e instanceof Error ? e.message : String(e), loading: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    void run();
  }, [run]);
  return { ...state, reload: run, set: (data: T) => setState({ data, loading: false }) };
}

export const when = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const validSlug = (s: string) => /^[a-z0-9][a-z0-9-]*$/.test(s);

export const bytes = (n: number | null) => (n === null ? '—' : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
