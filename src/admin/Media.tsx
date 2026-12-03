/**
 * The media library: every file the site can use, bundled (shipped with the site, read-only here)
 * or uploaded (Supabase storage). Upload, find, rename, move between folders, replace, set alt text
 * and video behaviour, see where a file is used, and delete it, with a warning when it is in use.
 * The same view, given `pick`, is the picker that every picture field opens.
 */

import { useMemo, useRef, useState } from 'react';
import { listEntries, listMedia, mediaThumb, removeMedia, updateMedia, usageOf, type Entry, type Media } from './api';
import { ACCEPT, checkFile, replaceFile, uploadFile } from './upload';
import { act, ask, bytes, Empty, PageHead, prompt, toast, useLoad } from './ui';

export interface PickOptions {
  accept: 'image' | 'video';
  /** Only images with exported widths (for responsive case-study pictures). */
  responsive?: boolean;
  onPick: (m: Media) => void;
}

const entryName = (e: Entry) => {
  const d = e.draft as { name?: string; title?: string } | null;
  const kind = { project: 'Project', case: 'Case study', testimonial: 'Testimonial', section: 'Homepage', settings: 'Settings' }[e.type];
  return `${kind} · ${d?.name ?? e.key}`;
};

export function MediaLibrary({ pick }: { pick?: PickOptions }) {
  const media = useLoad(listMedia);
  const entries = useLoad(() => listEntries());
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState<string>('*');
  const [kind, setKind] = useState<'all' | 'image' | 'video'>(pick?.accept ?? 'all');
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const all = media.data ?? [];
  const folders = useMemo(() => [...new Set(all.map((m) => m.folder))].sort(), [all]);
  const shown = all.filter(
    (m) =>
      (folder === '*' || m.folder === folder) &&
      (kind === 'all' || m.kind === kind) &&
      (!pick?.responsive || m.widths.length > 0) &&
      (!q || `${m.name} ${m.alt} ${m.folder}`.toLowerCase().includes(q.toLowerCase())),
  );
  const current = all.find((m) => m.id === selected) ?? null;

  const upload = async (files: FileList | File[]) => {
    const list = [...files];
    const problems = list.map(checkFile).filter(Boolean) as string[];
    problems.forEach((p) => toast(p, 'error'));
    const ok = list.filter((f) => !checkFile(f));
    const target = folder === '*' ? '' : folder;
    let last: Media | undefined;
    for (const [i, f] of ok.entries()) {
      setBusy(`Uploading ${i + 1} of ${ok.length}: ${f.name}`);
      last = await act(() => uploadFile(f, target));
    }
    setBusy(null);
    if (last) {
      toast(ok.length > 1 ? `${ok.length} files uploaded` : 'Uploaded');
      await media.reload();
      setSelected(last.id);
    }
  };

  const newFolder = async () => {
    const name = await prompt({ title: 'New folder', label: 'Folder name', confirm: 'Create', body: 'Files you upload while it is open go into it.' });
    if (name) setFolder(name.trim());
  };

  return (
    <div className="ad-media" data-pick={!!pick || undefined}>
      {!pick && (
        <PageHead eyebrow="Library" title="Media">
          <button type="button" className="ad-btn" onClick={newFolder}>
            New folder
          </button>
          <button type="button" className="ad-btn ad-btn--primary" onClick={() => fileInput.current?.click()}>
            Upload files
          </button>
        </PageHead>
      )}
      <input ref={fileInput} type="file" hidden multiple accept={ACCEPT} onChange={(e) => e.target.files && void upload(e.target.files).then(() => (e.target.value = ''))} />

      <div className="ad-media__tools">
        <input className="ad-input ad-media__search" type="search" placeholder="Search by name, alt text or folder" aria-label="Search media" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="ad-input" aria-label="Folder" value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="*">All folders</option>
          {[...new Set([...folders, ...(folder !== '*' && !folders.includes(folder) ? [folder] : [])])].map((f) => (
            <option key={f} value={f}>
              {f || 'No folder'}
            </option>
          ))}
        </select>
        {!pick && (
          <select className="ad-input" aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="all">Images and videos</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
        )}
        {pick && (
          <button type="button" className="ad-btn ad-btn--small" onClick={() => fileInput.current?.click()}>
            Upload
          </button>
        )}
      </div>

      {pick?.responsive && <p className="ad-note">Case-study pictures need a photograph uploaded here (JPG, PNG or WebP): it is exported at the sizes the page uses.</p>}
      {busy && <p className="ad-note ad-note--busy">{busy}</p>}

      <div className="ad-media__body">
        <div
          className="ad-media__grid"
          data-drag={dragging || undefined}
          onDragOver={(e) => (e.preventDefault(), setDragging(true))}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (e.dataTransfer.files.length) void upload(e.dataTransfer.files);
          }}
        >
          {media.loading && !media.data && <p className="ad-note">Loading the library…</p>}
          {media.error && <p className="ad-note ad-note--error">{media.error}</p>}
          {media.data && !shown.length && (
            <Empty title={all.length ? 'Nothing matches.' : 'The library is empty.'}>
              <p>Drop files here, or use Upload.</p>
            </Empty>
          )}
          {shown.map((m) => (
            <button
              key={m.id}
              type="button"
              className="ad-tile"
              aria-pressed={selected === m.id}
              onClick={() => setSelected(m.id)}
              onDoubleClick={() => pick?.onPick(m)}
            >
              <span className="ad-tile__media">
                {mediaThumb(m) ? <img src={mediaThumb(m)} alt="" loading="lazy" /> : <span className="ad-tile__kind">{m.kind}</span>}
                {m.kind === 'video' && <span className="ad-tile__badge">Video</span>}
                {m.builtin && <span className="ad-tile__badge ad-tile__badge--muted">Bundled</span>}
              </span>
              <span className="ad-tile__name">{m.name}</span>
            </button>
          ))}
        </div>

        <aside className="ad-media__side" aria-label="File details">
          {current ? (
            <Details
              key={current.id}
              m={current}
              entries={entries.data ?? []}
              pick={pick}
              onChange={(m) => media.set(all.map((x) => (x.id === m.id ? m : x)))}
              onRemoved={() => {
                setSelected(null);
                void media.reload();
              }}
            />
          ) : (
            <p className="ad-note">Select a file to see its details{pick ? ' and use it' : ''}.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

function Details({ m, entries, pick, onChange, onRemoved }: { m: Media; entries: Entry[]; pick?: PickOptions; onChange: (m: Media) => void; onRemoved: () => void }) {
  const [alt, setAlt] = useState(m.alt);
  const replaceInput = useRef<HTMLInputElement>(null);
  const used = usageOf(m, entries);
  const save = async (patch: Parameters<typeof updateMedia>[1], done = 'Saved') => {
    const next = await act(() => updateMedia(m.id, patch), done);
    if (next) onChange(next);
  };

  return (
    <div className="ad-details">
      <div className="ad-details__preview">
        {m.kind === 'video' ? <video src={m.url} poster={m.video.poster} controls muted playsInline preload="metadata" /> : <img src={mediaThumb(m)} alt="" />}
      </div>
      {pick && (
        <button type="button" className="ad-btn ad-btn--primary ad-btn--block" onClick={() => pick.onPick({ ...m, alt })}>
          Use this {m.kind}
        </button>
      )}
      <dl className="ad-details__facts">
        <div>
          <dt>Name</dt>
          <dd>{m.name}</dd>
        </div>
        <div>
          <dt>Size</dt>
          <dd>
            {m.width && m.height ? `${m.width} × ${m.height}` : '—'} · {bytes(m.bytes)}
          </dd>
        </div>
        <div>
          <dt>Folder</dt>
          <dd>{m.folder || 'No folder'}</dd>
        </div>
        {m.widths.length > 0 && (
          <div>
            <dt>Exported</dt>
            <dd>{m.widths.join(', ')} px wide</dd>
          </div>
        )}
        <div>
          <dt>Address</dt>
          <dd className="ad-details__url">{m.url}</dd>
        </div>
      </dl>

      {m.kind === 'image' && (
        <label className="ad-field">
          <span className="ad-field__label">Alt text</span>
          <textarea className="ad-input" rows={3} value={alt} placeholder="What the picture shows, for people who can’t see it" onChange={(e) => setAlt(e.target.value)} onBlur={() => alt !== m.alt && void save({ alt })} />
          <span className="ad-field__hint">Used as the default when the picture is placed.</span>
        </label>
      )}

      {m.kind === 'video' && <VideoSettings m={m} onSave={(video) => save({ video }, 'Video settings saved')} />}

      <div className="ad-details__actions">
        <button type="button" className="ad-btn ad-btn--small" onClick={async () => { const name = await prompt({ title: 'Rename', label: 'Name', value: m.name }); if (name && name !== m.name) await save({ name }, 'Renamed'); }}>
          Rename
        </button>
        <button type="button" className="ad-btn ad-btn--small" onClick={async () => { const folder = await prompt({ title: 'Move to folder', label: 'Folder (empty for none)', value: m.folder, confirm: 'Move' }); if (folder !== null && folder !== m.folder) await save({ folder }, 'Moved'); }}>
          Move
        </button>
        {!m.builtin && (
          <>
            <button type="button" className="ad-btn ad-btn--small" onClick={() => replaceInput.current?.click()}>
              Replace file
            </button>
            <input
              ref={replaceInput}
              type="file"
              hidden
              accept={m.kind === 'video' ? 'video/*' : m.widths.length ? 'image/jpeg,image/png,image/webp' : 'image/gif,image/svg+xml'}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                if (used.length && !(await ask({ title: 'Replace this file?', body: <p>It is used in {used.length} place{used.length > 1 ? 's' : ''}. Each will show the new file.</p>, confirm: 'Replace' }))) return;
                const next = await act(() => replaceFile(m, f), 'Replaced. Pages show the new file within a minute.');
                if (next) onChange(next);
              }}
            />
            <button
              type="button"
              className="ad-btn ad-btn--small ad-btn--danger-ghost"
              onClick={async () => {
                const ok = await ask({
                  title: `Delete “${m.name}”?`,
                  danger: true,
                  body: used.length ? (
                    <>
                      <p className="ad-warn">It is in use. Pages using it will lose this {m.kind}:</p>
                      <ul>
                        {used.map((e) => (
                          <li key={e.id}>{entryName(e)}</li>
                        ))}
                      </ul>
                      <p>This can’t be undone.</p>
                    </>
                  ) : (
                    <p>It isn’t used anywhere. This can’t be undone.</p>
                  ),
                });
                if (ok && (await act(() => removeMedia(m), 'Deleted')) !== undefined) onRemoved();
              }}
            >
              Delete
            </button>
          </>
        )}
      </div>
      {m.builtin && <p className="ad-field__hint">Bundled with the site’s code: it can be renamed, moved and described here, but not replaced or deleted.</p>}

      <div className="ad-details__usage">
        <p className="ad-field__label">Used in</p>
        {used.length ? (
          <ul>
            {used.map((e) => (
              <li key={e.id}>{entryName(e)}</li>
            ))}
          </ul>
        ) : (
          <p className="ad-field__hint">Not used anywhere yet.</p>
        )}
      </div>
    </div>
  );
}

function VideoSettings({ m, onSave }: { m: Media; onSave: (v: Media['video']) => void }) {
  const v = m.video;
  const set = (patch: Partial<Media['video']>) => onSave({ ...v, ...patch });
  return (
    <fieldset className="ad-group">
      <legend className="ad-field__label">Video settings</legend>
      <p className="ad-field__hint">The defaults a film takes when it is placed on a page; each placement can still change them.</p>
      <label className="ad-switch">
        <input type="checkbox" checked={v.autoplay !== false} onChange={(e) => set({ autoplay: e.target.checked })} />
        <span className="ad-switch__track" aria-hidden="true" />
        <span>Plays by itself in view</span>
      </label>
      <label className="ad-switch">
        <input type="checkbox" checked={!v.muted} onChange={(e) => set({ muted: !e.target.checked })} />
        <span className="ad-switch__track" aria-hidden="true" />
        <span>Has a soundtrack worth hearing (gets a sound control)</span>
      </label>
      <label className="ad-switch">
        <input type="checkbox" checked={!!v.loop} onChange={(e) => set({ loop: e.target.checked })} />
        <span className="ad-switch__track" aria-hidden="true" />
        <span>Loops</span>
      </label>
      <label className="ad-field">
        <span className="ad-field__label">Display</span>
        <select className="ad-input" value={v.fit ?? 'contain'} onChange={(e) => set({ fit: e.target.value as 'contain' | 'cover' })}>
          <option value="contain">Whole frame (letterboxed if needed)</option>
          <option value="cover">Fill the screen (edges may be cropped)</option>
        </select>
      </label>
      <label className="ad-field">
        <span className="ad-field__label">Poster (shown before it plays)</span>
        <input className="ad-input" value={v.poster ?? ''} placeholder="Taken from the first frame on upload" onChange={(e) => set({ poster: e.target.value || undefined })} />
      </label>
    </fieldset>
  );
}

export default function MediaPage() {
  return <MediaLibrary />;
}
