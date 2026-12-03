/**
 * Website-wide settings: navigation and button labels, contact and social links, and the site's
 * name, description and behaviour. Deliberately limited to what can't break the site: the Let's
 * connect form, the email link and the live-site rule keep working whatever is typed here.
 */

import { useState } from 'react';
import type { NavItem, SettingsDocs, SettingsKey } from '../cms/docs';
import { addAdmin, listAdmins, removeAdmin, type Entry } from './api';
import { PublishBar, useDraft } from './editor';
import { ensureEntry } from './entries';
import { Fields, Mover, move, type Field } from './form';
import { SectionEditor } from './Homepage';
import { auth } from './auth';
import { backend } from './supabase';
import { act, ask, PageHead, toast, useLoad } from './ui';

const sectionTargets: Array<[string, string]> = [
  ['wall-title', 'Wall of Fame'],
  ['journey-title', 'Selected work'],
  ['powerups-title', 'Power-ups'],
  ['testimonials-title', 'Testimonials'],
  ['contact-title', 'Contact'],
];

function NavList({ value, onChange }: { value: NavItem[]; onChange: (v: NavItem[]) => void }) {
  const set = (i: number, patch: Partial<NavItem>) => onChange(value.map((n, j) => (j === i ? { ...n, ...patch } : n)));
  return (
    <div className="ad-navlist">
      {value.map((n, i) => {
        const isSection = sectionTargets.some(([t]) => t === n.target);
        return (
          <div key={i} className="ad-navlist__row">
            <input className="ad-input" aria-label="Label" value={n.label} onChange={(e) => set(i, { label: e.target.value })} />
            <select
              className="ad-input"
              aria-label="Goes to"
              value={isSection ? n.target : 'url'}
              onChange={(e) => set(i, e.target.value === 'url' ? { target: 'https://' } : { target: e.target.value, external: undefined })}
            >
              {sectionTargets.map(([t, l]) => (
                <option key={t} value={t}>
                  Section: {l}
                </option>
              ))}
              <option value="url">A link…</option>
            </select>
            {!isSection && <input className="ad-input" aria-label="Link" placeholder="https://… or /work/…" value={n.target} onChange={(e) => set(i, { target: e.target.value })} />}
            {!isSection && (
              <label className="ad-check">
                <input type="checkbox" checked={!!n.external} onChange={(e) => set(i, { external: e.target.checked || undefined })} />
                New tab
              </label>
            )}
            <label className="ad-check">
              <input type="checkbox" checked={n.visible} onChange={(e) => set(i, { visible: e.target.checked })} />
              Visible
            </label>
            <Mover i={i} n={value.length} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
          </div>
        );
      })}
      <button type="button" className="ad-btn ad-btn--ghost ad-btn--small" onClick={() => onChange([...value, { label: 'New link', target: 'contact-title', visible: true }])}>
        + Add a link
      </button>
      <p className="ad-field__hint">A link to a section the homepage hides is left out automatically.</p>
    </div>
  );
}

const navFields: Field[] = [
  { k: 'items', label: 'Top navigation', type: 'custom', render: (v, set) => <NavList value={(v as NavItem[]) ?? []} onChange={set} /> },
  { k: 'footer', label: 'Footer navigation', type: 'custom', render: (v, set) => <NavList value={(v as NavItem[]) ?? []} onChange={set} /> },
];

const buttonFields: Field[] = [
  { k: 'letsConnect', label: '“Let’s connect”', type: 'text', hint: 'In the top bar and on case studies. Always opens the Let’s connect form.' },
  { k: 'viewCaseStudy', label: '“View case study”', type: 'text', hint: 'On project cards and Selected work levels.' },
  { k: 'viewLiveSite', label: '“View the live site”', type: 'text', hint: 'Appears only for projects with a live website set.' },
  { k: 'startProject', label: '“Start a project like this”', type: 'text', hint: 'At the end of a case study. Opens the Let’s connect form.' },
  { k: 'playNext', label: '“Play next level”', type: 'text', hint: 'On the next-project card.' },
  { k: 'backToPortfolio', label: '“Back to the portfolio”', type: 'text' },
];

const contactFields: Field[] = [
  { k: 'owner', label: 'Your name', type: 'text' },
  { k: 'email', label: 'Email address', type: 'text', hint: 'The email button opens a new message to it (mailto).' },
  {
    k: 'emailDraft',
    label: 'Email starter',
    type: 'group',
    hint: 'What a new email from the site starts with.',
    of: [
      { k: 'subject', label: 'Subject', type: 'text' },
      { k: 'body', label: 'Message', type: 'textarea' },
    ],
  },
  { k: 'calendlyUrl', label: 'Calendly link', type: 'url', placeholder: 'https://calendly.com/…', hint: 'For booking a call from the Let’s connect form.' },
  {
    k: 'socials',
    label: 'Social links',
    type: 'list',
    item: 'Link',
    of: [
      { k: 'label', label: 'Name', type: 'text', placeholder: 'LinkedIn, X, Instagram…' },
      { k: 'href', label: 'Link', type: 'url' },
      { k: 'visible', label: 'Visible', type: 'bool' },
    ],
    title: (v) => String(v.label ?? ''),
    make: () => ({ label: '', href: 'https://', visible: true }),
  },
  {
    k: 'availability',
    label: 'Availability',
    type: 'group',
    optional: true,
    hint: 'The status in the footer. Remove it to show none.',
    of: [
      { k: 'status', label: 'Status', type: 'text', placeholder: 'Open for new projects' },
      { k: 'line', label: 'Line beneath', type: 'text' },
    ],
  },
];

const siteFields: Field[] = [
  { k: 'title', label: 'Site title', type: 'text', hint: 'In the browser tab and search results.' },
  { k: 'description', label: 'Description', type: 'textarea', hint: 'For search engines and link previews.' },
  { k: 'ogImage', label: 'Sharing picture', type: 'src', accept: 'image', hint: 'Shown when the site is shared. 1200 × 630 works best.' },
  { k: 'favicon', label: 'Browser icon', type: 'src', accept: 'image', hint: 'A square PNG or SVG.' },
  { k: 'themeColor', label: 'Browser colour', type: 'color', hint: 'The colour of the browser bar on phones.' },
  { k: 'preloader', label: 'Play the loading screen on a first visit', type: 'bool' },
];

function SettingsEditor<K extends SettingsKey>({ k, fields, title, check }: { k: K; fields: Field[]; title: string; check?: (d: SettingsDocs[K]) => string | null }) {
  const entry = useLoad(() => ensureEntry<SettingsDocs[K]>('settings', k), [k]);
  if (entry.error) return <p className="ad-note ad-note--error">{entry.error}</p>;
  if (!entry.data) return <p className="ad-note">Loading…</p>;
  return <SettingsForm key={entry.data.id} initial={entry.data} fields={fields} title={title} check={check} />;
}

function SettingsForm<T>({ initial, fields, title, check }: { initial: Entry<T>; fields: Field[]; title: string; check?: (d: T) => string | null }) {
  const { entry, setEntry, draft, setDraft, dirty } = useDraft(initial);
  return (
    <>
      <PublishBar entry={entry} draft={draft} dirty={dirty} onSaved={setEntry} preview="/" name={title} check={check} />
      <section className="ad-panel">
        <Fields fields={fields} value={draft as unknown as Record<string, unknown>} onChange={(v) => setDraft(v as unknown as T)} />
      </section>
    </>
  );
}

const checkButtons = (d: SettingsDocs['buttons']) => (Object.values(d).some((v) => !v?.trim()) ? 'Every button needs a label.' : null);
const checkContact = (d: SettingsDocs['contact']) => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email ?? '')) return 'Enter a valid email address.';
  if (d.calendlyUrl && !/^https:\/\/(www\.)?calendly\.com\//.test(d.calendlyUrl)) return 'The Calendly link must start with https://calendly.com/.';
  const bad = (d.socials ?? []).find((s) => !/^https:\/\//.test(s.href ?? ''));
  if (bad) return `The ${bad.label || 'social'} link must be a full https:// address.`;
  return null;
};
const checkSite = (d: SettingsDocs['site']) => (!d.title ? 'The site needs a title.' : !/^#[0-9a-f]{6}$/i.test(d.themeColor ?? '') ? 'The browser colour must be a hex colour like #050505.' : null);

export function NavigationPage() {
  const [tab, setTab] = useState<'nav' | 'buttons'>('nav');
  return (
    <>
      <PageHead eyebrow="Website" title="Navigation and buttons" />
      <div className="ad-tabs" role="tablist">
        <button type="button" role="tab" className="ad-tab" aria-selected={tab === 'nav'} onClick={() => setTab('nav')}>
          Navigation
        </button>
        <button type="button" role="tab" className="ad-tab" aria-selected={tab === 'buttons'} onClick={() => setTab('buttons')}>
          Button labels
        </button>
      </div>
      {tab === 'nav' ? <SectionEditor k="nav" fields={navFields} title="the navigation" /> : <SettingsEditor k="buttons" fields={buttonFields} title="the button labels" check={checkButtons} />}
    </>
  );
}

export function ContactPage() {
  return (
    <>
      <PageHead eyebrow="Website" title="Contact and social" />
      <p className="ad-note">The Let’s connect form’s questions and where enquiries are delivered are set in the code and the server’s environment, so they can’t be broken from here.</p>
      <SettingsEditor k="contact" fields={contactFields} title="the contact details" check={checkContact} />
    </>
  );
}

export function SettingsPage({ owner }: { owner: boolean }) {
  return (
    <>
      <PageHead eyebrow="Website" title="Settings" />
      <SettingsEditor k="site" fields={siteFields} title="the site settings" check={checkSite} />
      {auth?.updatePassword ? <Account /> : <LocalAccount />}
      {owner && backend === 'supabase' && <Admins />}
    </>
  );
}

function Account() {
  const [pw, setPw] = useState('');
  return (
    <section className="ad-panel">
      <h2 className="ad-panel__title">Your account</h2>
      <form
        className="ad-inline-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (pw.length < 10) return toast('Use at least 10 characters.', 'error');
          const ok = await act(() => auth!.updatePassword!(pw), 'Password changed');
          if (ok !== undefined) setPw('');
        }}
      >
        <label className="ad-field">
          <span className="ad-field__label">New password</span>
          <input className="ad-input" type="password" autoComplete="new-password" minLength={10} value={pw} onChange={(e) => setPw(e.target.value)} />
        </label>
        <button type="submit" className="ad-btn" disabled={!pw}>
          Change password
        </button>
      </form>
    </section>
  );
}

/** TEMPORARY: the development sign-in has one account, set in .env.local. */
function LocalAccount() {
  return (
    <section className="ad-panel">
      <h2 className="ad-panel__title">Your account</h2>
      <p className="ad-field__hint">
        You’re using the temporary development sign-in. Its email and password are set in .env.local (ADMIN_DEV_EMAIL, ADMIN_DEV_PASSWORD) and work only on the local dev server. Changing passwords and inviting other admins come
        with Supabase (docs/CMS.md).
      </p>
    </section>
  );
}

function Admins() {
  const admins = useLoad(listAdmins);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'owner' | 'editor'>('editor');
  return (
    <section className="ad-panel">
      <h2 className="ad-panel__title">Who can sign in</h2>
      <p className="ad-field__hint">Owners can do everything, including managing this list. Editors manage content and media. A person needs an account first: create it in Supabase under Authentication → Users (Invite user), then add their email here.</p>
      <ul className="ad-admins">
        {(admins.data ?? []).map((a) => (
          <li key={a.user_id}>
            <span>{a.email}</span>
            <span className="ad-chip">{a.role === 'owner' ? 'Owner' : 'Editor'}</span>
            <button
              type="button"
              className="ad-btn ad-btn--small ad-btn--danger-ghost"
              onClick={async () => {
                if (await ask({ title: `Remove ${a.email}?`, body: <p>They can no longer sign in to the admin. Their account itself stays in Supabase.</p>, confirm: 'Remove', danger: true }))
                  if ((await act(() => removeAdmin(a.user_id), 'Removed')) !== undefined) void admins.reload();
              }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form
        className="ad-inline-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if ((await act(() => addAdmin(email.trim(), role), 'Added')) !== undefined) {
            setEmail('');
            void admins.reload();
          }
        }}
      >
        <label className="ad-field">
          <span className="ad-field__label">Email</span>
          <input className="ad-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="ad-field">
          <span className="ad-field__label">Role</span>
          <select className="ad-input" value={role} onChange={(e) => setRole(e.target.value as 'owner' | 'editor')}>
            <option value="editor">Editor</option>
            <option value="owner">Owner</option>
          </select>
        </label>
        <button type="submit" className="ad-btn">
          Add
        </button>
      </form>
    </section>
  );
}
