import { useEffect, useRef } from 'react';
import { featuredProjects, projects, type Project } from '../content/projects';

interface WorksOverlayProps {
  onClose: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Works: the whole body of work as an archive, the five on the hero's level first. Every
 * project with a case study opens it; the rest are listed, plainly not links.
 */
export function WorksOverlay({ onClose }: WorksOverlayProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const archive = projects.filter((p) => !featuredProjects.includes(p));

  // Modal: focus in, focus kept inside, Escape closes, the page behind stays still.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    // Locked on body, not html: body's overflow passes to the page scroller, which keeps its
    // place. Hiding html's overflow instead turns body into its own scroller and the
    // page jumps to the top.
    const page = document.body;
    const overflow = page.style.overflow;
    page.style.overflow = 'hidden';
    dialog.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialog.current) {
        const focusable = dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      page.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const row = (p: Project, n: number) => {
    const body = (
      <>
        <span className="works__num">{pad(n)}</span>
        <span className="works__thumb">{p.preview.src && <img src={p.preview.src} alt="" loading="lazy" />}</span>
        <span className="works__name">{p.name}</span>
        <span className="works__category">{p.category}</span>
        <span className="works__go">
          {p.href ? 'Case study' : 'Case study to come'}
          {p.href && (
            <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
            </svg>
          )}
        </span>
      </>
    );
    return (
      <li key={p.slug}>
        {p.href ? (
          // Closed first, so the page behind is unlocked before the case study takes over.
          <a className="works__row" href={p.href} onClick={onClose}>
            {body}
          </a>
        ) : (
          <div className="works__row" data-static>
            {body}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="works" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className="works__panel" role="dialog" aria-modal="true" aria-labelledby="works-title">
        <header className="works__head">
          <h2 id="works-title" className="works__title">
            Works <span className="works__total">{pad(projects.length)}</span>
          </h2>
          <button type="button" className="c-btn c-btn--small works__close" onClick={onClose} data-autofocus>
            Close <span className="c-meta works__esc">Esc</span>
          </button>
        </header>

        <div className="works__scroll">
          <section aria-labelledby="works-featured">
            <h3 id="works-featured" className="c-meta works__group">
              On the level <span>Featured in the hero</span>
            </h3>
            <ol className="works__list">{featuredProjects.map((p, i) => row(p, i + 1))}</ol>
          </section>
          <section aria-labelledby="works-archive">
            <h3 id="works-archive" className="c-meta works__group">
              Archive <span>More selected work</span>
            </h3>
            <ol className="works__list" start={featuredProjects.length + 1}>
              {archive.map((p, i) => row(p, featuredProjects.length + i + 1))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
