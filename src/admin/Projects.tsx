/**
 * Projects: the one record each project has. The hero, the Works list, Selected work and every
 * link to its case study read it, so a change here reaches all of them.
 */

import { useState } from 'react';
import type { ProjectDoc, SectionDocs } from '../cms/docs';
import { createEntry, duplicate, getEntry, listEntries, publish, reorder, saveDraft, setKey, type Entry } from './api';
import { blankCase } from './Cases';
import { go, PublishBar, useDraft } from './editor';
import { ensureEntry } from './entries';
import { Fields, move, toImg, type Field } from './form';
import { pickMedia } from './MediaPicker';
import { act, ask, Empty, PageHead, prompt, slugify, Status, toast, useLoad, validSlug, when } from './ui';

const accents: Array<[string, string]> = [
  ['red', 'Red'],
  ['blue', 'Blue'],
  ['yellow', 'Yellow'],
  ['green', 'Green'],
  ['cyan', 'Cyan'],
];

const picture: Field[] = [
  { k: 'src', label: 'File', type: 'src', accept: 'image' },
  { k: 'alt', label: 'Alt text', type: 'text' },
];

export const projectFields: Field[] = [
  { k: 'name', label: 'Title', type: 'text', required: true },
  { k: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Mobile App, Website…' },
  { k: 'year', label: 'Year', type: 'text' },
  { k: 'platform', label: 'Platform', type: 'text', placeholder: 'iOS & Android, Web…' },
  { k: 'tagline', label: 'Tagline', type: 'text', hint: 'A short line for the project. Optional.' },
  { k: 'summary', label: 'Short description', type: 'textarea', required: true, hint: 'One or two sentences: the project card and the Works list.' },
  { k: 'description', label: 'Full description', type: 'textarea', rows: 5, hint: 'Optional. For the record and search engines.' },
  { k: 'role', label: 'Role', type: 'text', required: true },
  { k: 'responsibilities', label: 'Responsibilities', type: 'text' },
  { k: 'team', label: 'Team', type: 'tags' },
  { k: 'tools', label: 'Tools', type: 'tags' },
  { k: 'accent', label: 'Card colour', type: 'select', options: accents, hint: 'The colour of its card on the homepage.' },
  { k: 'thumbnail', label: 'Thumbnail', type: 'picture', hint: 'Its picture on the project card and in the Works list.' },
  { k: 'heroImage', label: 'Hero image', type: 'picture' },
  { k: 'gallery', label: 'Gallery', type: 'list', item: 'Picture', of: picture, title: (v) => String(v.alt || v.src || '') },
  {
    k: 'videos',
    label: 'Videos',
    type: 'list',
    item: 'Video',
    of: [
      { k: 'src', label: 'Video', type: 'src', accept: 'video' },
      { k: 'poster', label: 'Poster', type: 'src', accept: 'image' },
      { k: 'label', label: 'Label', type: 'text' },
    ],
    title: (v) => String(v.label || ''),
  },
  {
    k: 'liveUrl',
    label: 'Live website',
    type: 'url',
    placeholder: 'https://…',
    hint: 'Only a website that is actually live. When set, its case study shows “View the live site”; when empty, no live-site button appears anywhere.',
  },
  {
    k: 'level',
    label: 'Selected work level',
    type: 'group',
    optional: true,
    hint: 'Its level in Selected work (the case-study journey). Choose which projects appear there under Homepage → Selected work.',
    of: [
      { k: 'tagline', label: 'Headline', type: 'rich' },
      { k: 'intro', label: 'Introduction', type: 'textarea', rows: 4 },
      { k: 'image', label: 'Picture', type: 'custom', render: (v, set) => <LevelImage value={v as Level['image'] | undefined} onChange={set} /> },
      { k: 'accent', label: 'Marker colour', type: 'color' },
    ],
  },
];

type Level = NonNullable<ProjectDoc['level']>;

function LevelImage({ value, onChange }: { value?: Level['image']; onChange: (v: unknown) => void }) {
  return (
    <div className="ad-pick">
      {value?.srcSmall ? <img className="ad-thumb" src={value.srcSmall} alt="" /> : <span className="ad-thumb ad-thumb--empty" />}
      <div className="ad-pick__info">
        {value && <textarea className="ad-input" rows={2} aria-label="Alt text" placeholder="Alt text" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />}
        <div className="ad-pick__actions">
          <button
            type="button"
            className="ad-btn ad-btn--small"
            onClick={async () => {
              const m = await pickMedia('image', true);
              if (!m) return;
              const i = toImg(m, value?.alt);
              const big = Math.max(...i.widths);
              onChange({ src: `${i.base}-${big}.webp`, srcSmall: `${i.base}-${Math.min(...i.widths)}.webp`, width: i.w, height: i.h, alt: i.alt });
            }}
          >
            {value ? 'Change' : 'Choose'} picture
          </button>
        </div>
      </div>
    </div>
  );
}

export const blankProject = (name: string): ProjectDoc => ({ name, category: '', summary: '', role: '', tools: [], thumbnail: { src: '', alt: '' } });

export function checkProject(d: ProjectDoc): string | null {
  const missing = [!d.name && 'a title', !d.category && 'a category', !d.summary && 'a short description', !d.role && 'a role'].filter(Boolean);
  if (missing.length) return `Add ${missing.join(', ')} first.`;
  if (d.liveUrl && !/^https:\/\/\S+\.\S+/.test(d.liveUrl)) return 'The live website must be a full https:// address.';
  if (d.thumbnail?.src && !d.thumbnail.alt) return 'Describe the thumbnail (alt text) first.';
  return null;
}

/* ------------------------------------------------------------------- list */

export function ProjectsList() {
  const projects = useLoad(() => listEntries<ProjectDoc>('project'));
  const cases = useLoad(() => listEntries('case'));
  const hero = useLoad(() => ensureEntry<SectionDocs['hero']>('section', 'hero'));
  const [filter, setFilter] = useState<'active' | 'archived'>('active');

  const list = (projects.data ?? []).filter((p) => (filter === 'archived') === (p.status === 'archived'));
  const featured = hero.data?.draft.projects ?? [];

  const create = async () => {
    const name = await prompt({ title: 'New project', label: 'Project title', confirm: 'Create' });
    if (!name) return;
    const key = slugify(name);
    if (!validSlug(key)) return toast('Use letters or numbers in the title.', 'error');
    const e = await act(() => createEntry<ProjectDoc>('project', key, blankProject(name)), 'Project created as a draft');
    if (e) void go(`/admin/projects/${e.key}`);
  };

  const shift = async (i: number, to: number) => {
    const next = move(list, i, to);
    projects.set([...next, ...(projects.data ?? []).filter((p) => !next.includes(p))]);
    await act(() => reorder(next.map((p) => p.id)), 'Order saved: the Works list and project order follow it');
  };

  const toggleFeature = async (slug: string) => {
    if (!hero.data) return;
    const on = featured.includes(slug);
    const draft = { ...hero.data.draft, projects: on ? featured.filter((s) => s !== slug) : [...featured, slug] };
    const saved = await act(() => saveDraft(hero.data!.id, draft));
    if (!saved) return;
    hero.set(saved);
    const go_ = await ask({
      title: on ? 'Removed from the hero' : 'Added to the hero',
      body: <p>The hero now has {draft.projects.length} project{draft.projects.length === 1 ? '' : 's'} in its draft. Publish the hero now, or later under Homepage → Hero?</p>,
      confirm: 'Publish now',
    });
    if (go_) {
      const p = await act(() => publish<SectionDocs['hero']>(saved.id), 'Hero published');
      if (p) hero.set(p);
    }
  };

  return (
    <>
      <PageHead eyebrow="Content" title="Projects">
        <button type="button" className="ad-btn ad-btn--primary" onClick={create}>
          New project
        </button>
      </PageHead>
      <div className="ad-tabs" role="tablist">
        {(['active', 'archived'] as const).map((f) => (
          <button key={f} role="tab" type="button" aria-selected={filter === f} className="ad-tab" onClick={() => setFilter(f)}>
            {f === 'active' ? 'Projects' : 'Archive'} ({(projects.data ?? []).filter((p) => (f === 'archived') === (p.status === 'archived')).length})
          </button>
        ))}
      </div>
      {projects.error && <p className="ad-note ad-note--error">{projects.error}</p>}
      {projects.data && !list.length && <Empty title={filter === 'archived' ? 'Nothing archived.' : 'No projects yet.'} />}
      <ol className="ad-rows">
        {list.map((p, i) => {
          const c = (cases.data ?? []).find((k) => k.project_id === p.id);
          const d = p.draft;
          return (
            <li key={p.id} className="ad-row">
              {d.thumbnail?.src ? <img className="ad-row__thumb" src={d.thumbnail.src} alt="" loading="lazy" /> : <span className="ad-row__thumb ad-thumb--empty" />}
              <a className="ad-row__main" href={`/admin/projects/${p.key}`}>
                <span className="ad-row__title">{d.name || p.key}</span>
                <span className="ad-row__meta">
                  {[d.category, d.year].filter(Boolean).join(' · ')} · edited {when(p.updated_at)}
                </span>
              </a>
              <span className="ad-row__flags">
                <Status entry={p} />
                <span className="ad-chip" data-on={!!c || undefined}>
                  {c ? (c.status === 'published' ? 'Case study live' : 'Case study draft') : 'No case study'}
                </span>
                {d.liveUrl && <span className="ad-chip" data-on>Live site</span>}
              </span>
              {filter === 'active' && (
                <span className="ad-row__actions">
                  <button type="button" className="ad-btn ad-btn--small" aria-pressed={featured.includes(p.key)} onClick={() => toggleFeature(p.key)} title="Show it in the hero">
                    {featured.includes(p.key) ? '★ In hero' : '☆ Feature'}
                  </button>
                  <button
                    type="button"
                    className="ad-btn ad-btn--small ad-btn--ghost"
                    onClick={async () => {
                      const e = await act(() => duplicate<ProjectDoc>(p, (d) => ({ ...d, name: `${d.name} (copy)` })), 'Duplicated as a draft');
                      if (e) void go(`/admin/projects/${e.key}`);
                    }}
                  >
                    Duplicate
                  </button>
                  <span className="ad-mover">
                    <button type="button" className="ad-icon-btn" aria-label={`Move ${d.name} up`} disabled={i === 0} onClick={() => shift(i, i - 1)}>
                      ↑
                    </button>
                    <button type="button" className="ad-icon-btn" aria-label={`Move ${d.name} down`} disabled={i === list.length - 1} onClick={() => shift(i, i + 1)}>
                      ↓
                    </button>
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ----------------------------------------------------------------- editor */

export function ProjectPage({ slug }: { slug: string }) {
  const entry = useLoad(() => getEntry<ProjectDoc>('project', slug), [slug]);
  if (entry.loading && !entry.data) return <p className="ad-note">Loading…</p>;
  if (entry.error) return <p className="ad-note ad-note--error">{entry.error}</p>;
  if (!entry.data) return <Empty title="There’s no project at this address." />;
  return <ProjectEditor key={entry.data.id} initial={entry.data} />;
}

function ProjectEditor({ initial }: { initial: Entry<ProjectDoc> }) {
  const { entry, setEntry, draft, setDraft, dirty } = useDraft(initial);
  const cases = useLoad(() => listEntries('case'));
  const linked = (cases.data ?? []).find((c) => c.project_id === entry.id);

  const changeSlug = async () => {
    const next = await prompt({
      title: 'Change the slug',
      label: 'Slug',
      value: entry.key,
      body: <p>The project’s address in the CMS. Its case study keeps its own address.</p>,
    });
    if (!next || next === entry.key) return;
    if (!validSlug(next)) return toast('Use lowercase letters, numbers and hyphens.', 'error');
    const e = await act(() => setKey<ProjectDoc>(entry.id, next), 'Slug changed');
    if (e) {
      setEntry({ ...e, draft });
      history.replaceState(null, '', `/admin/projects/${e.key}`);
    }
  };

  const startCase = async () => {
    const key = linked ? null : (await getEntry('case', entry.key)) ? `${entry.key}-case` : entry.key;
    if (!key) return;
    const e = await act(() => createEntry('case', key, blankCase(key, draft), { project_id: entry.id }), 'Case study started as a draft');
    if (e) void go(`/admin/cases/${e.key}`);
  };

  return (
    <div className="ad-editor">
      <PageHead eyebrow={`Project · ${entry.key}`} title={draft.name || 'Untitled project'}>
        <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={changeSlug}>
          Change slug
        </button>
      </PageHead>
      <PublishBar
        entry={entry}
        draft={draft}
        dirty={dirty}
        onSaved={setEntry}
        preview={linked ? `/work/${linked.key}` : '/'}
        check={checkProject}
        canDelete
        canArchive
        back="/admin/projects"
        name={`“${draft.name}”`}
        deleteNote={linked && <p className="ad-warn">Its case study stays, unlinked, as a draft until you link it to another project or delete it.</p>}
      />
      <section className="ad-panel ad-case-link">
        <div>
          <p className="ad-field__label">Case study</p>
          {linked ? (
            <p>
              <Status entry={linked} /> · /work/{linked.key}
            </p>
          ) : (
            <p className="ad-field__hint">None yet. The project shows “Case study to come” and links nowhere until one is published.</p>
          )}
        </div>
        {linked ? (
          <a className="ad-btn" href={`/admin/cases/${linked.key}`}>
            Edit case study
          </a>
        ) : (
          <button type="button" className="ad-btn" onClick={startCase}>
            Start a case study
          </button>
        )}
      </section>
      <section className="ad-panel">
        <Fields fields={projectFields} value={draft as unknown as Record<string, unknown>} onChange={(v) => setDraft(v as unknown as ProjectDoc)} />
      </section>
    </div>
  );
}
