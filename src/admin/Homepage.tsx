/**
 * The homepage, section by section: each is one entry with its own draft and publishing, so the
 * hero can change without touching the Wall of Fame. Structure the site depends on (the four
 * power-ups and their blocks, the order of the opening) is fixed; the words and pictures aren't.
 */

import { useState } from 'react';
import type { ProjectDoc, SectionDocs, SectionKey } from '../cms/docs';
import { listEntries, type Entry } from './api';
import { PublishBar, useDraft } from './editor';
import { ensureEntry } from './entries';
import { Fields, Mover, move, type Field } from './form';
import { PageHead, useLoad } from './ui';

/** An ordered choice of projects. */
function ProjectOrder({ value, onChange, only }: { value: string[]; onChange: (v: string[]) => void; only?: (p: ProjectDoc) => boolean }) {
  const projects = useLoad(() => listEntries<ProjectDoc>('project'));
  const all = (projects.data ?? []).filter((p) => p.status !== 'archived');
  const name = (slug: string) => all.find((p) => p.key === slug)?.draft.name ?? `${slug} (missing)`;
  const status = (slug: string) => all.find((p) => p.key === slug)?.status;
  const rest = all.filter((p) => !value.includes(p.key) && (!only || only(p.draft)));
  return (
    <div className="ad-order">
      <ol>
        {value.map((slug, i) => (
          <li key={slug} className="ad-order__item">
            <span className="ad-list__n">{String(i + 1).padStart(2, '0')}</span>
            <span className="ad-order__name">
              {name(slug)}
              {status(slug) !== 'published' && <span className="ad-chip" data-warn> not published: hidden</span>}
            </span>
            <Mover i={i} n={value.length} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((s) => s !== slug))} />
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <select className="ad-input" aria-label="Add a project" value="" onChange={(e) => e.target.value && onChange([...value, e.target.value])}>
          <option value="">+ Add a project…</option>
          {rest.map((p) => (
            <option key={p.key} value={p.key}>
              {p.draft.name}
            </option>
          ))}
        </select>
      )}
      {only && <p className="ad-field__hint">Only projects with a Selected work level can be added (Projects → the project → Selected work level).</p>}
    </div>
  );
}

const lines = (k: string, label: string, hint?: string): Field => ({ k, label, type: 'lines', hint });

const powerFields: Field[] = [
  { k: 'number', label: 'Number', type: 'text' },
  { k: 'item', label: 'Item', type: 'text', hint: 'The power-up’s name in the game.' },
  { k: 'name', label: 'Discipline', type: 'text' },
  { k: 'summary', label: 'Summary', type: 'textarea', hint: 'At most four lines on desktop.' },
  { k: 'skills', label: 'Skills', type: 'tags' },
  { k: 'process', label: 'Process', type: 'lines' },
  { k: 'tools', label: 'Tools', type: 'tags' },
  { k: 'colour', label: 'Colour', type: 'color' },
];

function PowerUps({ value, onChange }: { value: SectionDocs['powerups']['items']; onChange: (v: unknown) => void }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="ad-list">
      {value.map((p, i) => (
        <div key={p.id} className="ad-list__item" data-open={open === i || undefined}>
          <div className="ad-list__head">
            <button type="button" className="ad-list__toggle" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="ad-list__n">{p.number}</span>
              <span className="ad-list__title">
                {p.item} · {p.name}
              </span>
            </button>
          </div>
          {open === i && (
            <div className="ad-list__body">
              <Fields fields={powerFields} value={p as unknown as Record<string, unknown>} onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...x, ...v } : x)))} />
            </div>
          )}
        </div>
      ))}
      <p className="ad-field__hint">There are always four: each has its own block and item in the scene.</p>
    </div>
  );
}

const fields: Record<Exclude<SectionKey, 'nav'>, Field[]> = {
  hero: [
    lines('headline', 'Headline', 'One line per row, as it breaks on the page.'),
    { k: 'projects', label: 'Projects in the hero', type: 'custom', render: (v, set) => <ProjectOrder value={(v as string[]) ?? []} onChange={set} /> },
  ],
  wall: [
    { k: 'title', label: 'Title', type: 'text' },
    {
      k: 'films',
      label: 'Films on the wall',
      type: 'list',
      item: 'Film',
      of: [
        { k: 'slug', label: 'Project slug', type: 'text' },
        { k: 'name', label: 'Name', type: 'text' },
        { k: 'description', label: 'What it shows', type: 'textarea', hint: 'For people who can’t see it.' },
        { k: 'poster', label: 'Poster', type: 'src', accept: 'image' },
        {
          k: 'sources',
          label: 'Files',
          type: 'list',
          item: 'Size',
          hint: 'The same film at different widths; the smallest that fills the frame plays.',
          of: [
            { k: 'src', label: 'Video', type: 'src', accept: 'video' },
            { k: 'width', label: 'Width (px)', type: 'number' },
          ],
          title: (v) => `${v.width ?? ''} px`,
        },
      ],
      title: (v) => String(v.name ?? ''),
    },
    {
      k: 'metrics',
      label: 'Figures',
      type: 'list',
      item: 'Figure',
      hint: 'Four, and only real figures. A figure left empty is hidden on the site.',
      of: [
        { k: 'figure', label: 'Figure', type: 'text', placeholder: '20+' },
        { k: 'label', label: 'What it counts', type: 'text' },
        { k: 'note', label: 'Note', type: 'text' },
      ],
      title: (v) => `${v.figure ?? '—'} ${v.label ?? ''}`,
    },
    {
      k: 'closing',
      label: 'Closing',
      type: 'group',
      of: [lines('lines', 'Lines'), { k: 'support', label: 'Support', type: 'textarea' }, { k: 'cta', label: 'Button', type: 'group', of: [{ k: 'label', label: 'Label', type: 'text', hint: 'Opens the Let’s connect form.' }] }],
    },
  ],
  journey: [
    { k: 'visible', label: 'Show Selected work', type: 'bool' },
    lines('title', 'Title'),
    { k: 'projects', label: 'Levels', type: 'custom', render: (v, set) => <ProjectOrder value={(v as string[]) ?? []} onChange={set} only={(p) => !!p.level} /> },
  ],
  powerups: [
    { k: 'visible', label: 'Show Power-ups', type: 'bool' },
    {
      k: 'intro',
      label: 'Introduction',
      type: 'group',
      of: [{ k: 'eyebrow', label: 'Eyebrow', type: 'text' }, lines('title', 'Title'), { k: 'lead', label: 'Lead', type: 'textarea' }],
    },
    { k: 'items', label: 'The four power-ups', type: 'custom', render: (v, set) => <PowerUps value={(v as SectionDocs['powerups']['items']) ?? []} onChange={set} /> },
  ],
  testimonials: [
    { k: 'visible', label: 'Show Testimonials', type: 'bool' },
    { k: 'intro', label: 'Introduction', type: 'group', of: [{ k: 'eyebrow', label: 'Eyebrow', type: 'text' }, lines('title', 'Title')] },
  ],
  contact: [
    { k: 'eyebrow', label: 'Eyebrow', type: 'text' },
    lines('title', 'Title', 'One phrase per row. Keep a space at the end of a row that runs on.'),
    { k: 'support', label: 'Support', type: 'textarea' },
    { k: 'cta', label: 'Button', type: 'text', hint: 'Opens the Let’s connect form.' },
  ],
  footer: [
    {
      k: 'title',
      label: 'Title',
      type: 'custom',
      render: (v, set) => {
        const t = (v as [string, string]) ?? ['', ''];
        return (
          <div className="ad-pairs__row">
            <input className="ad-input" aria-label="First part" value={t[0]} onChange={(e) => set([e.target.value, t[1]])} />
            <input className="ad-input" aria-label="Second part" value={t[1]} onChange={(e) => set([t[0], e.target.value])} />
          </div>
        );
      },
    },
    { k: 'credit', label: 'Credit', type: 'text' },
    {
      k: 'works',
      label: 'Featured work',
      type: 'list',
      item: 'Work',
      hint: 'Each needs a film on the Wall of Fame with the same slug.',
      of: [
        { k: 'slug', label: 'Project slug', type: 'text' },
        { k: 'kind', label: 'Kind', type: 'text', placeholder: 'Website, App…' },
      ],
      title: (v) => `${v.slug ?? ''} · ${v.kind ?? ''}`,
    },
  ],
  layout: [
    {
      k: 'order',
      label: 'Order of the middle sections',
      type: 'custom',
      hint: 'The hero, the Wall of Fame, the contact section and the footer keep their places.',
      render: (v, set) => {
        const order = (v as SectionDocs['layout']['order']) ?? [];
        const names = { journey: 'Selected work', powerups: 'Power-ups', testimonials: 'Testimonials' };
        return (
          <ol className="ad-order">
            {order.map((id, i) => (
              <li key={id} className="ad-order__item">
                <span className="ad-list__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="ad-order__name">{names[id]}</span>
                <Mover i={i} n={order.length} onMove={(to) => set(move(order, i, to))} />
              </li>
            ))}
          </ol>
        );
      },
    },
  ],
};

const tabs: Array<[Exclude<SectionKey, 'nav'>, string]> = [
  ['hero', 'Hero'],
  ['wall', 'Wall of Fame'],
  ['journey', 'Selected work'],
  ['powerups', 'Power-ups'],
  ['testimonials', 'Testimonials'],
  ['contact', 'Contact'],
  ['footer', 'Footer'],
  ['layout', 'Section order'],
];

export function SectionEditor<K extends SectionKey>({ k, fields: f, title }: { k: K; fields: Field[]; title: string }) {
  const entry = useLoad(() => ensureEntry<SectionDocs[K]>('section', k), [k]);
  if (entry.error) return <p className="ad-note ad-note--error">{entry.error}</p>;
  if (!entry.data) return <p className="ad-note">Loading…</p>;
  return <SectionForm key={entry.data.id} initial={entry.data} fields={f} title={title} />;
}

function SectionForm<T>({ initial, fields: f, title }: { initial: Entry<T>; fields: Field[]; title: string }) {
  const { entry, setEntry, draft, setDraft, dirty } = useDraft(initial);
  return (
    <>
      <PublishBar entry={entry} draft={draft} dirty={dirty} onSaved={setEntry} preview="/" name={title} />
      <section className="ad-panel">
        <Fields fields={f} value={draft as unknown as Record<string, unknown>} onChange={(v) => setDraft(v as unknown as T)} />
      </section>
    </>
  );
}

export function HomepagePage({ section }: { section?: string }) {
  const current = tabs.find(([k]) => k === section) ?? tabs[0];
  return (
    <>
      <PageHead eyebrow="Website" title="Homepage" />
      <nav className="ad-tabs" aria-label="Sections">
        {tabs.map(([k, label]) => (
          <a key={k} className="ad-tab" href={`/admin/homepage/${k}`} aria-current={k === current[0] ? 'page' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <SectionEditor key={current[0]} k={current[0]} fields={fields[current[0]]} title={`the ${current[1]} section`} />
    </>
  );
}
