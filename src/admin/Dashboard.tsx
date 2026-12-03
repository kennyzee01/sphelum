/** The admin's front page: what is live, what is waiting, and what needs attention. */

import type { CaseDoc, ProjectDoc, TestimonialDoc } from '../cms/docs';
import { hasChanges, listEntries, listMedia, type Entry } from './api';
import { backend } from './supabase';
import { PageHead, Status, useLoad, when } from './ui';

const editHref = (e: Entry) =>
  ({ project: `/admin/projects/${e.key}`, case: `/admin/cases/${e.key}`, testimonial: `/admin/testimonials/${e.key}`, section: e.key === 'nav' ? '/admin/navigation' : `/admin/homepage/${e.key}`, settings: e.key === 'site' ? '/admin/settings' : e.key === 'contact' ? '/admin/contact' : '/admin/navigation' })[e.type];

const label = (e: Entry) => {
  const d = e.draft as { name?: string; quote?: string } | null;
  const kind = { project: 'Project', case: 'Case study', testimonial: 'Testimonial', section: 'Homepage', settings: 'Settings' }[e.type];
  return `${kind} · ${d?.name ?? (e.type === 'testimonial' ? `“${(d?.quote ?? '').slice(0, 40)}…”` : e.key)}`;
};

export function Dashboard() {
  const entries = useLoad(() => listEntries());
  const media = useLoad(listMedia);
  const all = entries.data ?? [];
  const of = (t: Entry['type']) => all.filter((e) => e.type === t);
  const projects = of('project') as Entry<ProjectDoc>[];
  const cases = of('case') as Entry<CaseDoc>[];

  const attention: Array<{ text: string; href: string }> = [];
  for (const p of projects.filter((p) => p.status !== 'archived')) {
    const c = cases.find((k) => k.project_id === p.id);
    if (!c) attention.push({ text: `${p.draft.name} has no case study.`, href: `/admin/projects/${p.key}` });
    else if (c.status !== 'published') attention.push({ text: `${p.draft.name}’s case study isn’t published.`, href: `/admin/cases/${c.key}` });
    if (!p.draft.thumbnail?.src) attention.push({ text: `${p.draft.name} has no thumbnail.`, href: `/admin/projects/${p.key}` });
    else if (!p.draft.thumbnail.alt) attention.push({ text: `${p.draft.name}’s thumbnail has no alt text.`, href: `/admin/projects/${p.key}` });
  }
  for (const c of cases) {
    if (!c.project_id) attention.push({ text: `${c.draft.name || c.key} isn’t linked to a project.`, href: `/admin/cases/${c.key}` });
  }
  for (const t of of('testimonial') as Entry<TestimonialDoc>[]) {
    if (t.draft.placeholder && t.status === 'published' && t.draft.visible !== false) attention.push({ text: 'A placeholder testimonial is live.', href: `/admin/testimonials/${t.key}` });
  }
  const waiting = all.filter((e) => e.status === 'draft' || hasChanges(e));
  const recent = [...all].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 8);

  const stat = (n: number | string, l: string, href: string) => (
    <a className="ad-stat" href={href}>
      <span className="ad-stat__n">{entries.data ? n : '—'}</span>
      <span className="ad-stat__l">{l}</span>
    </a>
  );

  return (
    <>
      <PageHead eyebrow="Sphelum" title="Dashboard">
        <a className="ad-btn" href="/" target="_blank" rel="noopener">
          View the site
        </a>
      </PageHead>
      {entries.error && <p className="ad-note ad-note--error">{entries.error}</p>}
      {entries.data && !all.length && (
        <p className="ad-note ad-note--warn">The CMS is empty. Run the one-time import (npm run cms:seed, see docs/CMS.md) to bring in the site’s current content.</p>
      )}
      <div className="ad-stats">
        {stat(projects.filter((p) => p.status === 'published').length, 'Projects live', '/admin/projects')}
        {stat(projects.filter((p) => p.status === 'draft').length, 'Projects in draft', '/admin/projects')}
        {stat(cases.filter((c) => c.status === 'published').length, 'Case studies live', '/admin/cases')}
        {stat(of('testimonial').filter((t) => t.status === 'published').length, 'Testimonials live', '/admin/testimonials')}
        {stat(media.data?.length ?? '—', 'Media files', '/admin/media')}
      </div>

      <div className="ad-dash">
        <section className="ad-panel">
          <h2 className="ad-panel__title">Quick actions</h2>
          <div className="ad-quick">
            <a className="ad-btn" href="/admin/projects">New project</a>
            <a className="ad-btn" href="/admin/cases">Case studies</a>
            <a className="ad-btn" href="/admin/media">Upload media</a>
            <a className="ad-btn" href="/admin/homepage/hero">Edit the hero</a>
            <a className="ad-btn" href="/admin/testimonials">Testimonials</a>
            {backend === 'supabase' && <a className="ad-btn" href="/?preview" target="_blank" rel="noopener">Preview drafts</a>}
          </div>
        </section>

        <section className="ad-panel">
          <h2 className="ad-panel__title">Needs attention</h2>
          {attention.length ? (
            <ul className="ad-feed">
              {attention.slice(0, 12).map((a, i) => (
                <li key={i}>
                  <a href={a.href}>{a.text}</a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ad-field__hint">{entries.data ? 'Nothing. Everything has what it needs.' : '…'}</p>
          )}
        </section>

        <section className="ad-panel">
          <h2 className="ad-panel__title">Waiting to be published</h2>
          {waiting.length ? (
            <ul className="ad-feed">
              {waiting.map((e) => (
                <li key={e.id}>
                  <a href={editHref(e)}>{label(e)}</a> <Status entry={e} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="ad-field__hint">Everything saved is live.</p>
          )}
        </section>

        <section className="ad-panel">
          <h2 className="ad-panel__title">Recently edited</h2>
          <ul className="ad-feed">
            {recent.map((e) => (
              <li key={e.id}>
                <a href={editHref(e)}>{label(e)}</a> <span className="ad-row__meta">{when(e.updated_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
