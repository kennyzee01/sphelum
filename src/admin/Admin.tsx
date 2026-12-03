/**
 * /admin: the CMS. Every /admin route renders through here, so none is reachable signed out:
 * signed-out visitors see the sign-in, and a signed-in account that isn't an admin is turned away.
 * Who is signed in comes from the auth adapter (./auth.ts), never from a provider directly. These
 * checks are for the screens; the data itself is refused to anyone else by its backend
 * (Supabase's row-level security, or the dev server's session check while it stands in).
 */

import { useEffect, useState, type ReactNode } from 'react';
import { navigate, usePath } from '../router';
import { auth, type AdminUser } from './auth';
import { CasePageEditor, CasesList } from './Cases';
import { Dashboard } from './Dashboard';
import { go, leaving } from './editor';
import { HomepagePage } from './Homepage';
import { Centered, Login, NewPassword } from './Login';
import MediaPage from './Media';
import { PickerHost } from './MediaPicker';
import { ProjectPage, ProjectsList } from './Projects';
import { ContactPage, NavigationPage, SettingsPage } from './Site';
import { backend } from './supabase';
import { TestimonialPage, TestimonialsList } from './Testimonials';
import { Overlays } from './ui';
import './admin.css';

type State = { phase: 'loading' } | { phase: 'out' } | { phase: 'recovery' } | { phase: 'denied'; email: string } | { phase: 'error'; message: string } | { phase: 'in'; admin: AdminUser };

export default function AdminApp() {
  const [state, setState] = useState<State>({ phase: 'loading' });

  useEffect(() => {
    document.title = 'Admin · Sphelum';
    document.documentElement.classList.add('ad-root');
    // The CMS shouldn't be indexed.
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.append(robots);
    return () => {
      document.documentElement.classList.remove('ad-root');
      robots.remove();
    };
  }, []);

  useEffect(() => {
    if (!auth) return;
    const check = async () => {
      try {
        const { admin, account } = await auth!.current();
        setState(admin ? { phase: 'in', admin } : account ? { phase: 'denied', email: account } : { phase: 'out' });
      } catch (e) {
        setState({ phase: 'error', message: e instanceof Error ? e.message : String(e) });
      }
    };
    void check();
    return auth.onChange((event) => {
      if (event === 'recovery') setState({ phase: 'recovery' });
      else if (event === 'signed-out') {
        setState({ phase: 'out' });
        // Back to the sign-in at /admin, whatever page was open.
        navigate('/admin');
      } else void check();
    });
  }, []);

  // Links inside the admin ask before leaving unsaved changes.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.('a');
      if (!a || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.pathname.startsWith('/admin')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      void go(url.pathname + url.search);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!auth || backend === 'none') return <Setup />;
  if (state.phase === 'loading') return <Centered>Loading…</Centered>;
  if (state.phase === 'out') return <Login />;
  if (state.phase === 'error')
    return (
      <Centered>
        <h1 className="ad-title">Can’t reach the admin</h1>
        <p>{state.message}</p>
        <button type="button" className="ad-btn" onClick={() => location.reload()}>
          Try again
        </button>
      </Centered>
    );
  if (state.phase === 'recovery') return <NewPassword onDone={() => setState({ phase: 'loading' })} />;
  if (state.phase === 'denied')
    return (
      <Centered>
        <h1 className="ad-title">No access</h1>
        <p>{state.email} is signed in but isn’t an admin of this site. An owner can add it under Settings.</p>
        <button type="button" className="ad-btn" onClick={() => void auth!.signOut()}>
          Sign out
        </button>
      </Centered>
    );
  return (
    <>
      <Layout admin={state.admin} />
      <PickerHost />
      <Overlays />
    </>
  );
}

const nav: Array<{ href: string; label: string; group: string }> = [
  { href: '/admin', label: 'Dashboard', group: '' },
  { href: '/admin/projects', label: 'Projects', group: 'Content' },
  { href: '/admin/cases', label: 'Case studies', group: 'Content' },
  { href: '/admin/testimonials', label: 'Testimonials', group: 'Content' },
  { href: '/admin/media', label: 'Media', group: 'Content' },
  { href: '/admin/homepage', label: 'Homepage', group: 'Website' },
  { href: '/admin/navigation', label: 'Navigation and buttons', group: 'Website' },
  { href: '/admin/contact', label: 'Contact and social', group: 'Website' },
  { href: '/admin/settings', label: 'Settings', group: 'Website' },
];

function Layout({ admin }: { admin: AdminUser }) {
  const path = usePath().replace(/\/$/, '') || '/admin';
  const [menu, setMenu] = useState(false);
  const parts = path.split('/').slice(2);
  useEffect(() => setMenu(false), [path]);

  let page: ReactNode;
  const [section, id] = parts;
  switch (section) {
    case undefined:
      page = <Dashboard />;
      break;
    case 'projects':
      page = id ? <ProjectPage key={id} slug={id} /> : <ProjectsList />;
      break;
    case 'cases':
      page = id ? <CasePageEditor key={id} slug={id} /> : <CasesList />;
      break;
    case 'testimonials':
      page = id ? <TestimonialPage key={id} id={id} /> : <TestimonialsList />;
      break;
    case 'media':
      page = <MediaPage />;
      break;
    case 'homepage':
      page = <HomepagePage section={id} />;
      break;
    case 'navigation':
      page = <NavigationPage />;
      break;
    case 'contact':
      page = <ContactPage />;
      break;
    case 'settings':
      page = <SettingsPage owner={admin.role === 'owner'} />;
      break;
    default:
      page = <p className="ad-note">There’s nothing at this address.</p>;
  }

  const active = (href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));
  let group = '';

  return (
    <div className="ad" data-menu={menu || undefined}>
      <aside className="ad-side">
        <div className="ad-side__brand">
          <a href="/admin" className="ad-brand">
            Sphelum<span>CMS</span>
          </a>
          <button type="button" className="ad-side__menu" aria-expanded={menu} aria-controls="ad-nav" onClick={() => setMenu(!menu)}>
            Menu
          </button>
        </div>
        <nav id="ad-nav" className="ad-nav" aria-label="Admin">
          {nav.map((n) => {
            const heading = n.group !== group ? ((group = n.group), n.group) : null;
            return (
              <div key={n.href}>
                {heading && <p className="ad-nav__group">{heading}</p>}
                <a className="ad-nav__link" href={n.href} aria-current={active(n.href) ? 'page' : undefined}>
                  {n.label}
                </a>
              </div>
            );
          })}
        </nav>
        <div className="ad-side__foot">
          {backend === 'local' && (
            <p className="ad-side__local">
              <strong>Local development mode.</strong> Temporary sign-in; changes are saved on this computer and don’t reach the live site until Supabase is connected.
            </p>
          )}
          <p className="ad-side__who">
            {admin.email}
            <span>{admin.role === 'owner' ? 'Owner' : 'Editor'}</span>
          </p>
          <a className="ad-nav__link" href="/" target="_blank" rel="noopener">
            View the site ↗
          </a>
          <button
            type="button"
            className="ad-nav__link"
            onClick={async () => {
              if (leaving && !(await leaving())) return;
              await auth!.signOut();
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="ad-main">{page}</main>
    </div>
  );
}

function Setup() {
  return (
    <Centered>
      <h1 className="ad-title">The CMS isn’t connected yet</h1>
      <p>This site’s admin keeps its content in Supabase, which hasn’t been set up for this copy of the site. Until it is, the site shows its built-in content.</p>
      <ol className="ad-steps">
        <li>Create a Supabase project.</li>
        <li>Run supabase/migrations/0001_cms.sql in its SQL editor.</li>
        <li>
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (locally in .env.local, and in Vercel’s environment variables).
        </li>
        <li>Create your user in Supabase, then run the import (npm run cms:seed).</li>
      </ol>
      <p className="ad-field__hint">Step by step: docs/CMS.md.</p>
    </Centered>
  );
}
