/**
 * Editing one entry: the working copy lives here until it is saved as the draft; publishing makes
 * the saved draft live. The bar at the top says where it stands and holds every action, each
 * destructive one behind a confirmation. Leaving with unsaved changes asks first.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { navigate } from '../router';
import { backend } from './supabase';
import { archive, discard, hasChanges, publish, removeEntry, restore, revisions, saveDraft, unpublish, type Entry } from './api';
import { act, ask, Status, when } from './ui';

export function useDraft<T>(entry: Entry<T>) {
  const [saved, setSaved] = useState(entry);
  const [draft, setDraft] = useState<T>(entry.draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved.draft);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    leaving = () => ask({ title: 'Leave without saving?', body: <p>Your unsaved changes will be lost.</p>, confirm: 'Leave', danger: true });
    return () => {
      window.removeEventListener('beforeunload', warn);
      leaving = null;
    };
  }, [dirty]);

  return { entry: saved, setEntry: (e: Entry<T>) => (setSaved(e), setDraft(e.draft)), draft, setDraft, dirty };
}

/** Set while an editor has unsaved changes: the admin's links ask before leaving. */
export let leaving: null | (() => Promise<boolean>) = null;

export async function go(to: string) {
  if (leaving && !(await leaving())) return;
  leaving = null;
  navigate(to);
}

interface BarProps<T> {
  entry: Entry<T>;
  draft: T;
  dirty: boolean;
  onSaved: (e: Entry<T>) => void;
  /** Where "Preview" opens; none for entries without a page of their own. */
  preview?: string;
  /** Checks before publishing: a message stops it. */
  check?: (draft: T) => string | null;
  /** After deleting. */
  back?: string;
  canDelete?: boolean;
  canArchive?: boolean;
  /** What deleting also affects. */
  deleteNote?: ReactNode;
  /** Replaces the standard delete confirmation: resolves true once deleted. */
  onDelete?: () => Promise<boolean>;
  /** More actions for this kind of entry, at the top of the ••• menu. */
  actions?: ReactNode;
  name: string;
}

export function PublishBar<T>({ entry, draft, dirty, onSaved, preview, check, back, canDelete, canArchive, deleteNote, onDelete, actions, name }: BarProps<T>) {
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Awaited<ReturnType<typeof revisions>> | null>(null);
  const run = async (f: () => Promise<Entry<T> | undefined>) => {
    setBusy(true);
    const e = await f();
    setBusy(false);
    if (e) onSaved(e);
  };
  const save = () => run(() => act(() => saveDraft<T>(entry.id, draft), 'Draft saved'));

  const doPublish = () =>
    run(async () => {
      const problem = check?.(draft);
      if (problem) {
        await ask({ title: 'Not ready to publish', body: <p>{problem}</p>, confirm: 'OK', notice: true });
        return undefined;
      }
      if (dirty && !(await act(() => saveDraft<T>(entry.id, draft)))) return undefined;
      return act(() => publish<T>(entry.id), entry.status === 'published' ? 'Changes published' : 'Published');
    });

  const live = entry.status === 'published';
  const changes = hasChanges(entry as Entry) || (live && dirty);

  return (
    <div className="ad-bar" role="region" aria-label="Publishing">
      <div className="ad-bar__state">
        <Status entry={{ ...entry, draft: dirty ? draft : entry.draft }} />
        <span className="ad-bar__when">
          {dirty ? 'Unsaved changes' : `Saved ${when(entry.updated_at)}`}
          {entry.published_at && ` · published ${when(entry.published_at)}`}
        </span>
      </div>
      <div className="ad-bar__actions">
        {entry.status === 'archived' ? (
          <button type="button" className="ad-btn" disabled={busy} onClick={() => run(() => act(() => restore<T>(entry.id), 'Restored as a draft'))}>
            Restore
          </button>
        ) : (
          <>
            <button type="button" className="ad-btn" disabled={busy || !dirty} onClick={save}>
              Save draft
            </button>
            {preview && backend === 'supabase' && (
              <button
                type="button"
                className="ad-btn"
                disabled={busy}
                onClick={async () => {
                  if (dirty && !(await act(() => saveDraft<T>(entry.id, draft)).then((e) => (e && onSaved(e), e)))) return;
                  window.open(`${preview}${preview.includes('?') ? '&' : '?'}preview`, '_blank', 'noopener');
                }}
              >
                Preview
              </button>
            )}
            <button type="button" className="ad-btn ad-btn--primary" disabled={busy || (live && !changes)} onClick={doPublish}>
              {live ? 'Publish changes' : 'Publish'}
            </button>
          </>
        )}
        <details className="ad-more">
          <summary className="ad-btn ad-btn--ghost" aria-label="More actions">
            •••
          </summary>
          <div className="ad-more__menu">
            {actions}
            {live && changes && (
              <button
                type="button"
                onClick={async () => {
                  if (await ask({ title: 'Discard your changes?', body: <p>The draft goes back to what is live now. This can’t be undone.</p>, confirm: 'Discard', danger: true }))
                    await run(() => act(() => discard<T>(entry), 'Changes discarded'));
                }}
              >
                Discard changes
              </button>
            )}
            {live && (
              <button
                type="button"
                onClick={async () => {
                  if (await ask({ title: `Unpublish ${name}?`, body: <p>It leaves the public site but keeps its content as a draft.</p>, confirm: 'Unpublish' }))
                    await run(() => act(() => unpublish<T>(entry.id), 'Unpublished'));
                }}
              >
                Unpublish
              </button>
            )}
            {canArchive && entry.status !== 'archived' && (
              <button
                type="button"
                onClick={async () => {
                  if (await ask({ title: `Archive ${name}?`, body: <p>It leaves the public site and moves to the archive, where it can be restored.</p>, confirm: 'Archive' }))
                    await run(() => act(() => archive<T>(entry.id), 'Archived'));
                }}
              >
                Archive
              </button>
            )}
            <button type="button" onClick={async () => setHistory(await act(() => revisions(entry.id)) ?? [])}>
              Publishing history
            </button>
            {canDelete && (
              <button
                type="button"
                className="ad-danger"
                onClick={async () => {
                  if (onDelete) {
                    if (await onDelete()) {
                      leaving = null;
                      navigate(back ?? '/admin');
                    }
                    return;
                  }
                  const ok = await ask({
                    title: `Delete ${name}?`,
                    danger: true,
                    body: (
                      <>
                        <p>It is removed from the site and the CMS, with its history. This can’t be undone.</p>
                        {deleteNote}
                      </>
                    ),
                  });
                  if (ok && (await act(() => removeEntry(entry.id), 'Deleted')) !== undefined) {
                    leaving = null;
                    navigate(back ?? '/admin');
                  }
                }}
              >
                Delete
              </button>
            )}
          </div>
        </details>
      </div>
      {history && (
        <div className="ad-history">
          <div className="ad-history__head">
            <p className="ad-field__label">Published versions</p>
            <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => setHistory(null)}>
              Close
            </button>
          </div>
          {!history.length && <p className="ad-field__hint">Not published yet.</p>}
          <ul>
            {history.map((h) => (
              <li key={h.id}>
                <span>{new Date(h.created_at).toLocaleString()}</span>
                <button
                  type="button"
                  className="ad-btn ad-btn--small"
                  onClick={async () => {
                    if (await ask({ title: 'Load this version?', body: <p>It replaces the draft (not the live page). Publish to make it live.</p>, confirm: 'Load as draft' })) {
                      await run(() => act(() => saveDraft<T>(entry.id, h.data as T), 'Version loaded as the draft'));
                      setHistory(null);
                    }
                  }}
                >
                  Load as draft
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
