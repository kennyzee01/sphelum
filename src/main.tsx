import '@fontsource-variable/geist/wght.css';
import '@fontsource-variable/geist-mono/wght.css';
import './styles/tokens.css';
import './styles/global.css';
import './styles/components.css';
import { lazy, StrictMode, Suspense, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { copy } from './cms/copy';
import { PreviewBar } from './cms/PreviewBar';
import { loadSite } from './cms/public';
import { caseSlug, interceptLinks, usePath } from './router';

const CasePage = lazy(() => import('./cases/CasePage'));
// The CMS (/admin) is its own chunk: visitors never download it.
const Admin = lazy(() => import('./admin/Admin'));

const isAdmin = (path: string) => path === '/admin' || path.startsWith('/admin/');

interceptLinks();

// TEMPORARY: on-device diagnostics (?diag), in development or a build made with VITE_DIAG=1 for
// testing on a phone; never in a normal build. See src/debug/diag.ts.
if (import.meta.env.DEV || import.meta.env.VITE_DIAG === '1') void import('./debug/diag').then((m) => m.maybeStartDiagnostics());

function Root() {
  const path = usePath();
  const slug = caseSlug(path);
  // The preloader introduces the site once: not again when coming back from a case study.
  const visited = useRef(false);
  if (isAdmin(path)) {
    return (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    );
  }
  if (slug) {
    visited.current = true;
    return (
      <Suspense fallback={null}>
        <CasePage key={slug} slug={slug} />
        {copy.preview && <PreviewBar />}
      </Suspense>
    );
  }
  return (
    <>
      <App intro={!visited.current && copy.site.preloader} />
      {copy.preview && <PreviewBar />}
    </>
  );
}

// The published content replaces the bundled content before anything renders, so no section is
// drawn with one version and then another. The admin doesn't need it.
const ready = isAdmin(location.pathname) ? Promise.resolve() : loadSite();

void ready.then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  ),
);
