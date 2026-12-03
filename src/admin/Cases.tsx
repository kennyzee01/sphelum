/**
 * Case studies: the list, and the builder. A page is a hero, then chapters, each a run of blocks;
 * the outline on the left orders them and the panel on the right edits the selected one. A case
 * study shows on the site only once it and its project are both published.
 */

import { useState } from 'react';
import type { Block, CaseStudy, Chapter } from '../cases/types';
import type { CaseDoc, ProjectDoc, SectionDocs } from '../cms/docs';
import { createEntry, deleteCase, duplicate, getEntry, listEntries, reorder, setKey, setProject, type Entry } from './api';
import { blockFields, blockProblem, blockSummary, defaultTheme, fontChoices, kindLabel, kinds, layersField, newBlock } from './blocks';
import { go, PublishBar, useDraft } from './editor';
import { Fields, Mover, move, type Field } from './form';
import { act, ask, Empty, PageHead, prompt, slugify, Status, toast, useLoad, validSlug, when } from './ui';

export const blankCase = (key: string, p?: Partial<ProjectDoc>): CaseDoc => ({
  slug: key,
  name: p?.name ?? '',
  category: p?.category ?? '',
  description: p?.summary ?? '',
  theme: structuredClone(defaultTheme),
  hero: { layout: 'stage', title: p?.name ?? '', lead: p?.summary ?? '', image: undefined as unknown as CaseStudy['hero']['image'], facts: [] },
  chapters: [{ label: 'Overview', blocks: [newBlock('opener')] }],
  closing: '',
  credits: [],
});

export function checkCase(d: CaseDoc, linked: boolean): string | null {
  if (!linked) return 'Link the case study to its project first (Page settings).';
  if (!d.name) return 'Give it a name (Page settings).';
  if (!d.hero.title) return 'Give the hero a title.';
  if (!d.hero.image) return 'Choose the hero picture.';
  if (!d.chapters.some((c) => c.blocks.length)) return 'Add at least one block.';
  for (const c of d.chapters) {
    for (const b of c.blocks) {
      const p = blockProblem(b);
      if (p) return `${c.label}: ${p}`;
    }
  }
  return null;
}

/** A copy of a case study as a new, unlinked draft: every chapter, block and setting, under a free slug. */
const duplicateCase = (c: Entry<CaseDoc>, draft = c.draft) =>
  act(
    () => duplicate<CaseDoc>({ ...c, draft, project_id: null }, (d, key) => ({ ...d, slug: key, name: `${d.name || c.key} (copy)` })),
    'Duplicated as an unlinked draft',
  );

/**
 * Asks before deleting a case study, naming it, and deletes it on a yes. Its project and media are
 * never deleted; when it has a project in Selected work, the admin chooses whether the project stays
 * on that list. Resolves true once deleted.
 */
export async function confirmDeleteCase(c: Entry<CaseDoc>): Promise<boolean> {
  const loaded = await act(() => Promise.all([listEntries<ProjectDoc>('project'), getEntry<SectionDocs['journey']>('section', 'journey')]));
  if (!loaded) return false;
  const [projects, journey] = loaded;
  const project = projects.find((p) => p.id === c.project_id);
  const name = c.draft.name || c.key;
  const pName = project?.draft.name || project?.key;
  const inJourney = !!project && [journey?.draft, journey?.data].some((j) => j?.projects.includes(project.key));
  const choice = { leave: false };

  const ok = await ask({
    title: `Delete “${name}” permanently?`,
    danger: true,
    confirm: 'Delete permanently',
    body: (
      <>
        <p>
          The case study at /work/{c.key} and its publishing history are deleted. <strong>This can’t be undone.</strong>
          {c.status === 'published' && ' It is live now, and leaves the public site straight away: its page, its links and the next-project card.'}
        </p>
        <p>Nothing else is deleted: the pictures and videos it uses stay in the Media library{project ? `, and ${pName} stays as it is` : ''}.</p>
        {project && !inJourney && <p>{pName} will have no case study: its cards on the site stop linking here.</p>}
        {project && inJourney && (
          <fieldset className="ad-choice">
            <legend className="ad-field__label">{pName}, its project</legend>
            <label className="ad-choice__item">
              <input type="radio" name="case-delete-project" defaultChecked onChange={() => (choice.leave = false)} />
              <span>
                <strong>Leave {pName} without a case study</strong>
                <span className="ad-field__hint">Its cards stop linking here, and its level leaves Selected work until it has a case study again. It stays on the Selected work list, so a new case study brings the level back.</span>
              </span>
            </label>
            <label className="ad-choice__item">
              <input type="radio" name="case-delete-project" onChange={() => (choice.leave = true)} />
              <span>
                <strong>Also remove its case-study link from Selected work</strong>
                <span className="ad-field__hint">{pName} comes off the Selected work list (Homepage → Selected work), where it can be added back. The project itself isn’t changed.</span>
              </span>
            </label>
          </fieldset>
        )}
      </>
    ),
  });
  if (!ok) return false;
  const done = await act(() => deleteCase(c.id, choice.leave ? project?.key : undefined).then(() => true), `“${name}” deleted`);
  return !!done;
}

/* ------------------------------------------------------------------- list */

export function CasesList() {
  const cases = useLoad(() => listEntries<CaseDoc>('case'));
  const projects = useLoad(() => listEntries<ProjectDoc>('project'));
  const projectOf = (c: Entry) => (projects.data ?? []).find((p) => p.id === c.project_id);
  const list = cases.data ?? [];

  const create = async () => {
    const name = await prompt({ title: 'New case study', label: 'Name', confirm: 'Create', body: <p>Tip: start it from its project instead (Projects → the project → Start a case study), so the two are linked.</p> });
    if (!name) return;
    const key = slugify(name);
    if (!validSlug(key)) return toast('Use letters or numbers in the name.', 'error');
    const e = await act(() => createEntry<CaseDoc>('case', key, blankCase(key, { name })), 'Case study created as a draft');
    if (e) void go(`/admin/cases/${e.key}`);
  };

  const shift = async (i: number, to: number) => {
    const next = move(list, i, to);
    cases.set(next);
    await act(() => reorder(next.map((c) => c.id)), 'Order saved: “next case” follows it');
  };

  return (
    <>
      <PageHead eyebrow="Content" title="Case studies">
        <button type="button" className="ad-btn ad-btn--primary" onClick={create}>
          New case study
        </button>
      </PageHead>
      {cases.error && <p className="ad-note ad-note--error">{cases.error}</p>}
      {cases.data && !list.length && <Empty title="No case studies yet." />}
      <ol className="ad-rows">
        {list.map((c, i) => {
          const p = projectOf(c);
          return (
            <li key={c.id} className="ad-row">
              <span className="ad-row__n">{String(i + 1).padStart(2, '0')}</span>
              <a className="ad-row__main" href={`/admin/cases/${c.key}`}>
                <span className="ad-row__title">{c.draft.name || c.key}</span>
                <span className="ad-row__meta">
                  /work/{c.key} · {c.draft.chapters?.length ?? 0} chapters · edited {when(c.updated_at)}
                </span>
              </a>
              <span className="ad-row__flags">
                <Status entry={c} />
                <span className="ad-chip" data-on={p?.status === 'published' || undefined} data-warn={!p || undefined}>
                  {p ? `Project: ${(p.draft as ProjectDoc).name}${p.status === 'published' ? '' : ' (not published)'}` : 'No project linked'}
                </span>
              </span>
              <span className="ad-row__actions">
                <button
                  type="button"
                  className="ad-btn ad-btn--small ad-btn--ghost"
                  onClick={async () => {
                    const e = await duplicateCase(c);
                    if (e) void go(`/admin/cases/${e.key}`);
                  }}
                >
                  Duplicate
                </button>
                <button
                  type="button"
                  className="ad-btn ad-btn--small ad-btn--danger-ghost"
                  aria-label={`Delete ${c.draft.name || c.key}`}
                  onClick={async () => {
                    if (await confirmDeleteCase(c)) cases.set(list.filter((x) => x.id !== c.id));
                  }}
                >
                  Delete
                </button>
                <Mover i={i} n={list.length} onMove={(to) => shift(i, to)} />
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/* ---------------------------------------------------------------- builder */

export function CasePageEditor({ slug }: { slug: string }) {
  const entry = useLoad(() => getEntry<CaseDoc>('case', slug), [slug]);
  if (entry.loading && !entry.data) return <p className="ad-note">Loading…</p>;
  if (entry.error) return <p className="ad-note ad-note--error">{entry.error}</p>;
  if (!entry.data) return <Empty title="There’s no case study at this address." />;
  return <Builder key={entry.data.id} initial={entry.data} />;
}

type Sel = { t: 'settings' } | { t: 'hero' } | { t: 'end' } | { t: 'chapter'; c: number } | { t: 'block'; c: number; b: number };

const heroFields: Field[] = [
  {
    k: 'layout',
    label: 'Layout',
    type: 'select',
    options: [
      ['stage', 'Title on the page, the picture rising beneath it'],
      ['photo', 'A photograph full-bleed under the title'],
    ],
  },
  { k: 'title', label: 'Title', type: 'rich' },
  { k: 'lead', label: 'Lead', type: 'textarea' },
  { k: 'image', label: 'Picture', type: 'img' },
  { k: 'phoneImage', label: 'Portrait picture for phones', type: 'img', hint: 'Optional, when the main picture is landscape.' },
  { k: 'focus', label: 'Focus on phones', type: 'text', placeholder: '50% 50%', hint: 'Photo layout: which part of the photograph stays in view on phones.' },
  layersField,
  { k: 'facts', label: 'Facts', type: 'pairs', a: 'Label', b: 'Value', hint: 'Role, platform, year… from the project’s record.' },
];

const grounds: Array<[string, string]> = [
  ['paper', 'Page colour'],
  ['soft', 'Soft'],
  ['deep', 'Dark'],
  ['accent', 'Accent'],
];

function Builder({ initial }: { initial: Entry<CaseDoc> }) {
  const { entry, setEntry, draft, setDraft, dirty } = useDraft(initial);
  const projects = useLoad(() => listEntries<ProjectDoc>('project'));
  const [sel, setSel] = useState<Sel>({ t: 'hero' });
  const [adding, setAdding] = useState<number | null>(null);
  const project = (projects.data ?? []).find((p) => p.id === entry.project_id);

  const chapters = draft.chapters;
  const setChapters = (next: Chapter[]) => setDraft({ ...draft, chapters: next });
  const setBlocks = (c: number, blocks: Block[]) => setChapters(chapters.map((ch, i) => (i === c ? { ...ch, blocks } : ch)));

  const addBlock = (c: number, kind: Block['kind']) => {
    const blocks = [...chapters[c].blocks, newBlock(kind)];
    setBlocks(c, blocks);
    setSel({ t: 'block', c, b: blocks.length - 1 });
    setAdding(null);
  };

  const link = async (id: string) => {
    const e = await act(() => setProject<CaseDoc>(entry.id, id || null), id ? 'Linked to the project' : 'Unlinked');
    if (e) setEntry({ ...e, draft });
  };

  const changeSlug = async () => {
    const next = await prompt({ title: 'Change the address', label: 'Slug', value: entry.key, body: <p>The page moves to /work/&lt;slug&gt;. Links to the old address stop working.</p> });
    if (!next || next === entry.key) return;
    if (!validSlug(next)) return toast('Use lowercase letters, numbers and hyphens.', 'error');
    const e = await act(() => setKey<CaseDoc>(entry.id, next), 'Address changed');
    if (e) {
      setDraft({ ...draft, slug: next });
      setEntry({ ...e, draft: { ...draft, slug: next } });
      history.replaceState(null, '', `/admin/cases/${e.key}`);
    }
  };

  const panel = () => {
    switch (sel.t) {
      case 'settings':
        return (
          <>
            <h2 className="ad-panel__title">Page settings</h2>
            <div className="ad-field">
              <label className="ad-field__label" htmlFor="cs-project">
                Project
              </label>
              <select id="cs-project" className="ad-input" value={entry.project_id ?? ''} onChange={(e) => void link(e.target.value)}>
                <option value="">Not linked</option>
                {(projects.data ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {(p.draft as ProjectDoc).name}
                  </option>
                ))}
              </select>
              <p className="ad-field__hint">Its project’s cards link here once both are published. The live-site button comes from the project.</p>
            </div>
            <div className="ad-field">
              <span className="ad-field__label">Address</span>
              <p>
                /work/{entry.key}{' '}
                <button type="button" className="ad-btn ad-btn--small ad-btn--ghost" onClick={changeSlug}>
                  Change
                </button>
              </p>
            </div>
            <Fields
              fields={[
                { k: 'name', label: 'Name', type: 'text', required: true },
                { k: 'category', label: 'Category', type: 'text' },
                { k: 'description', label: 'Description', type: 'textarea', hint: 'For search engines and link previews, unless SEO below says otherwise.' },
                { k: 'cover', label: 'Next-project card picture', type: 'src', accept: 'image', hint: 'Shown at the foot of the case study before this one.' },
                {
                  k: 'seo',
                  label: 'Search and sharing',
                  type: 'group',
                  of: [
                    { k: 'title', label: 'Page title', type: 'text', placeholder: `${draft.name} — Case study · Pelumi` },
                    { k: 'description', label: 'Description', type: 'textarea' },
                  ],
                },
              ]}
              value={draft as unknown as Record<string, unknown>}
              onChange={(v) => setDraft(v as unknown as CaseDoc)}
            />
            <ThemeEditor value={draft.theme} onChange={(theme) => setDraft({ ...draft, theme })} />
          </>
        );
      case 'hero':
        return (
          <>
            <h2 className="ad-panel__title">Hero</h2>
            <Fields fields={heroFields} value={draft.hero as unknown as Record<string, unknown>} onChange={(v) => setDraft({ ...draft, hero: v as unknown as CaseDoc['hero'] })} />
          </>
        );
      case 'end':
        return (
          <>
            <h2 className="ad-panel__title">Closing</h2>
            <Fields fields={[{ k: 'closing', label: 'The last word, before the next project', type: 'rich' }]} value={draft as unknown as Record<string, unknown>} onChange={(v) => setDraft(v as unknown as CaseDoc)} />
          </>
        );
      case 'chapter': {
        const ch = chapters[sel.c];
        if (!ch) return null;
        return (
          <>
            <h2 className="ad-panel__title">Chapter {sel.c + 1}</h2>
            <Fields
              fields={[
                { k: 'label', label: 'Name (in the progress bar)', type: 'text' },
                { k: 'ground', label: 'Background', type: 'select', options: grounds, empty: 'Page colour' },
              ]}
              value={ch as unknown as Record<string, unknown>}
              onChange={(v) => setChapters(chapters.map((x, i) => (i === sel.c ? (v as unknown as Chapter) : x)))}
            />
          </>
        );
      }
      case 'block': {
        const b = chapters[sel.c]?.blocks[sel.b];
        if (!b) return null;
        return (
          <>
            <p className="ad-eyebrow">
              {chapters[sel.c].label} · block {sel.b + 1}
            </p>
            <h2 className="ad-panel__title">{kindLabel(b.kind)}</h2>
            {blockProblem(b) && <p className="ad-note ad-note--warn">{blockProblem(b)}</p>}
            <Fields
              key={`${sel.c}-${sel.b}`}
              fields={blockFields(b)}
              value={b as unknown as Record<string, unknown>}
              onChange={(v) => setBlocks(sel.c, chapters[sel.c].blocks.map((x, i) => (i === sel.b ? ({ ...(v as object), kind: b.kind } as Block) : x)))}
            />
          </>
        );
      }
    }
  };

  const is = (s: Sel) => JSON.stringify(s) === JSON.stringify(sel);

  return (
    <div className="ad-editor ad-editor--builder">
      <PageHead eyebrow={`Case study · /work/${entry.key}`} title={draft.name || 'Untitled case study'} />
      <PublishBar
        entry={entry}
        draft={draft}
        dirty={dirty}
        onSaved={setEntry}
        preview={`/work/${entry.key}`}
        check={(d) => {
          const p = checkCase(d, !!entry.project_id);
          if (p) return p;
          if (project && project.status !== 'published') return 'Publish its project first: a case study shows only with its project.';
          return null;
        }}
        canDelete
        onDelete={() => confirmDeleteCase(entry)}
        actions={
          <button
            type="button"
            onClick={async () => {
              if (dirty) return toast('Save your changes first, then duplicate.', 'error');
              const e = await duplicateCase(entry);
              if (e) void go(`/admin/cases/${e.key}`);
            }}
          >
            Duplicate
          </button>
        }
        canArchive
        back="/admin/cases"
        name={`“${draft.name || entry.key}”`}
      />
      <div className="ad-builder">
        <nav className="ad-outline" aria-label="Page outline">
          <button type="button" className="ad-outline__item" aria-current={is({ t: 'settings' }) || undefined} onClick={() => setSel({ t: 'settings' })}>
            Page settings
          </button>
          <button type="button" className="ad-outline__item" aria-current={is({ t: 'hero' }) || undefined} onClick={() => setSel({ t: 'hero' })}>
            Hero
          </button>
          {chapters.map((ch, c) => (
            <div key={c} className="ad-outline__chapter">
              <div className="ad-outline__row">
                <button type="button" className="ad-outline__item ad-outline__item--chapter" aria-current={is({ t: 'chapter', c }) || undefined} onClick={() => setSel({ t: 'chapter', c })}>
                  <span className="ad-list__n">{String(c + 1).padStart(2, '0')}</span> {ch.label || 'Untitled chapter'}
                </button>
                <Mover
                  i={c}
                  n={chapters.length}
                  onMove={(to) => (setChapters(move(chapters, c, to)), setSel({ t: 'chapter', c: to }))}
                  onDuplicate={() => setChapters([...chapters.slice(0, c + 1), structuredClone(ch), ...chapters.slice(c + 1)])}
                  onRemove={async () => {
                    if (await ask({ title: `Remove “${ch.label}”?`, body: <p>Its {ch.blocks.length} block{ch.blocks.length === 1 ? '' : 's'} go with it (until you leave without saving).</p>, confirm: 'Remove', danger: true })) {
                      setChapters(chapters.filter((_, i) => i !== c));
                      setSel({ t: 'hero' });
                    }
                  }}
                />
              </div>
              <ol className="ad-outline__blocks">
                {ch.blocks.map((b, i) => (
                  <li key={i} className="ad-outline__row">
                    <button type="button" className="ad-outline__item ad-outline__item--block" aria-current={is({ t: 'block', c, b: i }) || undefined} data-problem={!!blockProblem(b) || undefined} onClick={() => setSel({ t: 'block', c, b: i })}>
                      <span className="ad-outline__kind">{kindLabel(b.kind)}</span>
                      <span className="ad-outline__sum">{blockSummary(b)}</span>
                    </button>
                    <Mover
                      i={i}
                      n={ch.blocks.length}
                      onMove={(to) => (setBlocks(c, move(ch.blocks, i, to)), setSel({ t: 'block', c, b: to }))}
                      onDuplicate={() => setBlocks(c, [...ch.blocks.slice(0, i + 1), structuredClone(b), ...ch.blocks.slice(i + 1)])}
                      onRemove={() => {
                        setBlocks(c, ch.blocks.filter((_, j) => j !== i));
                        setSel({ t: 'chapter', c });
                      }}
                    />
                  </li>
                ))}
              </ol>
              {adding === c ? (
                <div className="ad-kinds" role="group" aria-label="Choose a block">
                  {kinds.map((k) => (
                    <button key={k.kind} type="button" className="ad-kind" onClick={() => addBlock(c, k.kind)}>
                      <span className="ad-kind__label">{k.label}</span>
                      <span className="ad-kind__hint">{k.hint}</span>
                    </button>
                  ))}
                  <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => setAdding(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => setAdding(c)}>
                  + Add a block
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            className="ad-btn ad-btn--small"
            onClick={() => {
              setChapters([...chapters, { label: `Chapter ${chapters.length + 1}`, blocks: [] }]);
              setSel({ t: 'chapter', c: chapters.length });
            }}
          >
            + Add a chapter
          </button>
          <button type="button" className="ad-outline__item" aria-current={is({ t: 'end' }) || undefined} onClick={() => setSel({ t: 'end' })}>
            Closing
          </button>
        </nav>
        <section className="ad-panel ad-builder__panel">{panel()}</section>
      </div>
    </div>
  );
}

function ThemeEditor({ value, onChange }: { value: CaseStudy['theme']; onChange: (t: CaseStudy['theme']) => void }) {
  const current = fontChoices.find((f) => f.family === value.display.family);
  return (
    <fieldset className="ad-group">
      <legend className="ad-field__label">Look</legend>
      <p className="ad-field__hint">The page’s colours and display typeface. Body text stays in the site’s own typeface.</p>
      <Fields
        fields={[
          { k: 'paper', label: 'Page', type: 'color' },
          { k: 'ink', label: 'Text', type: 'color' },
          { k: 'accent', label: 'Accent', type: 'color' },
          { k: 'soft', label: 'Soft ground', type: 'color' },
          { k: 'deep', label: 'Dark ground', type: 'color' },
          { k: 'onDeep', label: 'Text on dark', type: 'color' },
        ]}
        value={value as unknown as Record<string, unknown>}
        onChange={(v) => onChange(v as unknown as CaseStudy['theme'])}
      />
      <label className="ad-field">
        <span className="ad-field__label">Display typeface</span>
        <select
          className="ad-input"
          value={current ? current.family : ''}
          onChange={(e) => {
            const f = fontChoices.find((x) => x.family === e.target.value);
            if (!f) return;
            const { fonts, ...display } = f;
            onChange({ ...value, fonts, display });
          }}
        >
          {!current && <option value="">{value.display.family} (current)</option>}
          {fontChoices.map((f) => (
            <option key={f.family} value={f.family}>
              {f.family}
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}
