/** Testimonials: one entry each, in the order shown, each with its own visibility and publishing. */

import type { TestimonialDoc } from '../cms/docs';
import { createEntry, getEntry, listEntries, publish, reorder, saveDraft, type Entry } from './api';
import { go, PublishBar, useDraft } from './editor';
import { Fields, Mover, move, type Field } from './form';
import { act, Empty, PageHead, Status, useLoad } from './ui';

const fields: Field[] = [
  {
    k: 'kind',
    label: 'Kind',
    type: 'select',
    options: [
      ['Client', 'Client'],
      ['Collaborator', 'Collaborator'],
      ['Recommendation', 'Recommendation'],
      ['Feedback', 'Feedback'],
    ],
  },
  { k: 'quote', label: 'Quote', type: 'textarea', rows: 5, hint: 'Their words, as they gave them.' },
  { k: 'name', label: 'Name', type: 'text' },
  { k: 'role', label: 'Role', type: 'text' },
  { k: 'company', label: 'Company', type: 'text' },
  { k: 'avatar', label: 'Photo', type: 'picture' },
  { k: 'featured', label: 'Featured (shown larger)', type: 'bool' },
  { k: 'visible', label: 'Visible on the site', type: 'bool' },
  { k: 'placeholder', label: 'Placeholder (flagged as sample text on the page)', type: 'bool', hint: 'Switch off once it is a real testimonial.' },
];

const check = (d: TestimonialDoc) => (!d.quote ? 'Add the quote first.' : !d.placeholder && !d.name ? 'A real testimonial needs the person’s name.' : null);

export function TestimonialsList() {
  const list = useLoad(() => listEntries<TestimonialDoc>('testimonial'));
  const items = list.data ?? [];

  const create = async () => {
    const e = await act(
      () => createEntry<TestimonialDoc>('testimonial', `t-${Date.now().toString(36)}`, { kind: 'Client', quote: '', placeholder: false, visible: true }),
      'Testimonial created as a draft',
    );
    if (e) void go(`/admin/testimonials/${e.key}`);
  };

  const toggle = async (t: Entry<TestimonialDoc>) => {
    const draft: TestimonialDoc = { ...t.draft, visible: t.draft.visible === false };
    let e = await act(() => saveDraft(t.id, draft));
    if (e && t.status === 'published') e = await act(() => publish<TestimonialDoc>(t.id), draft.visible ? 'Shown on the site' : 'Hidden on the site');
    if (e) void list.reload();
  };

  return (
    <>
      <PageHead eyebrow="Content" title="Testimonials">
        <button type="button" className="ad-btn ad-btn--primary" onClick={create}>
          New testimonial
        </button>
      </PageHead>
      {list.error && <p className="ad-note ad-note--error">{list.error}</p>}
      {list.data && !items.length && <Empty title="No testimonials yet." />}
      <ol className="ad-rows">
        {items.map((t, i) => (
          <li key={t.id} className="ad-row">
            {t.draft.avatar?.src ? <img className="ad-row__thumb ad-row__thumb--round" src={t.draft.avatar.src} alt="" /> : <span className="ad-row__thumb ad-row__thumb--round ad-thumb--empty" />}
            <a className="ad-row__main" href={`/admin/testimonials/${t.key}`}>
              <span className="ad-row__title">“{t.draft.quote.slice(0, 90) || 'Empty quote'}{t.draft.quote.length > 90 ? '…' : ''}”</span>
              <span className="ad-row__meta">
                {[t.draft.name, t.draft.role, t.draft.company].filter(Boolean).join(', ') || t.draft.kind}
              </span>
            </a>
            <span className="ad-row__flags">
              <Status entry={t} />
              {t.draft.placeholder && <span className="ad-chip" data-warn>Placeholder</span>}
            </span>
            <span className="ad-row__actions">
              <button type="button" className="ad-btn ad-btn--small" aria-pressed={t.draft.visible !== false} onClick={() => toggle(t)}>
                {t.draft.visible === false ? 'Hidden' : 'Visible'}
              </button>
              <Mover
                i={i}
                n={items.length}
                onMove={async (to) => {
                  const next = move(items, i, to);
                  list.set(next);
                  await act(() => reorder(next.map((x) => x.id)), 'Order saved');
                }}
              />
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function TestimonialPage({ id }: { id: string }) {
  const entry = useLoad(() => getEntry<TestimonialDoc>('testimonial', id), [id]);
  if (entry.error) return <p className="ad-note ad-note--error">{entry.error}</p>;
  if (!entry.data) return entry.loading ? <p className="ad-note">Loading…</p> : <Empty title="There’s no testimonial at this address." />;
  return <Editor key={entry.data.id} initial={entry.data} />;
}

function Editor({ initial }: { initial: Entry<TestimonialDoc> }) {
  const { entry, setEntry, draft, setDraft, dirty } = useDraft(initial);
  return (
    <div className="ad-editor">
      <PageHead eyebrow="Testimonial" title={draft.name || 'Testimonial'} />
      <PublishBar entry={entry} draft={draft} dirty={dirty} onSaved={setEntry} preview="/" check={check} canDelete canArchive back="/admin/testimonials" name="this testimonial" />
      <section className="ad-panel">
        <Fields fields={fields} value={draft as unknown as Record<string, unknown>} onChange={(v) => setDraft(v as unknown as TestimonialDoc)} />
      </section>
    </div>
  );
}
