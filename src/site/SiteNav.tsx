import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { copy } from '../cms/copy';
import { projects } from '../content/projects';
import { prefersReducedMotion } from '../design/motion';
import { onOpenConnect } from '../connect/connectLink';
import { isUrl, sections } from './contact';
import { heroLink } from './heroLink';
import { WorksOverlay } from './WorksOverlay';
import './site-nav.css';

const ConnectModal = lazy(() => import('../connect/ConnectModal').then((m) => ({ default: m.ConnectModal })));

/** Scroll distance in one direction before the bar reacts: small jitters change nothing. */
const THRESHOLD = 10;
/** Near the top the bar always stays. */
const TOP = 48;
/** After a reveal, how long the bar waits for the visitor before it tucks away again. */
const IDLE_MS = 2400;

const pad = (n: number) => String(n).padStart(2, '0');
const sectionOf = (id: string) => document.getElementById(id)?.closest('section') ?? null;

/**
 * The site navigation: section links on the left, the Sphelum mark on the viewport's
 * centre line, Works and Let's connect (the contact modal) on the right. Below 1100px the links fold into a
 * small Menu. Visible at the top; it tucks away while the visitor reads down the page,
 * comes back when they scroll up, and leaves again after a short pause unless they are
 * using it.
 */
export function SiteNav() {
  const bar = useRef<HTMLElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [worksOpen, setWorksOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  /** Set while a link is carrying the page to a section: the bar stays out of the way. */
  const steering = useRef<number | null>(null);

  useEffect(() => {
    const el = bar.current!;
    let lastY = window.scrollY;
    let travel = 0;
    let frame = 0;
    let idle = 0;
    let engaged = false; // pointer over the bar, or focus inside it

    const hideLater = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (!engaged && window.scrollY > TOP) setHidden(true);
      }, IDLE_MS);
    };

    // The section under the upper third of the screen is the current one.
    const findActive = () => {
      const line = window.innerHeight * 0.35;
      let found: string | null = null;
      for (const s of sections) {
        const r = sectionOf(s.target)?.getBoundingClientRect();
        if (r && r.top <= line && r.bottom > line) found = s.target;
      }
      setActive(found);
    };

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      lastY = y;
      setSolid(y > TOP);
      findActive();
      if (steering.current !== null) {
        // Arrived (or the visitor took over): hand back to the normal behaviour.
        if (Math.abs(y - steering.current) < 2) steering.current = null;
        travel = 0;
        return;
      }
      if (y <= TOP) {
        clearTimeout(idle);
        travel = 0;
        setHidden(false);
        return;
      }
      // Distance travelled in the current direction; turning round starts it again.
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel > THRESHOLD && !engaged) {
        clearTimeout(idle);
        setHidden(true);
      } else if (travel < -THRESHOLD) {
        setHidden(false);
        hideLater();
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // The visitor's own wheel, touch or keys end a link's journey early.
    const takeOver = () => (steering.current = null);

    const engage = () => {
      engaged = true;
      clearTimeout(idle);
      setHidden(false);
    };
    const release = () => {
      engaged = false;
      if (window.scrollY > TOP) hideLater();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) release();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', takeOver, { passive: true });
    window.addEventListener('touchstart', takeOver, { passive: true });
    window.addEventListener('keydown', takeOver);
    el.addEventListener('pointerenter', engage);
    el.addEventListener('pointerleave', release);
    el.addEventListener('focusin', engage);
    el.addEventListener('focusout', onFocusOut);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', takeOver);
      window.removeEventListener('touchstart', takeOver);
      window.removeEventListener('keydown', takeOver);
      el.removeEventListener('pointerenter', engage);
      el.removeEventListener('pointerleave', release);
      el.removeEventListener('focusin', engage);
      el.removeEventListener('focusout', onFocusOut);
      cancelAnimationFrame(frame);
      clearTimeout(idle);
    };
  }, []);

  // Every contact CTA on the page opens this one modal.
  useEffect(() => onOpenConnect(() => setConnectOpen(true)), []);

  useEffect(() => {
    heroLink.overlayOpen = worksOpen || connectOpen;
  }, [worksOpen, connectOpen]);

  // The small-screen menu closes on Escape, a press anywhere else, or focus moving on past it.
  useEffect(() => {
    if (!menuOpen) return;
    const menu = menuToggle.current!.closest<HTMLElement>('.site-nav__menu')!;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      if (menu.contains(document.activeElement)) menuToggle.current!.focus();
    };
    const onDown = (e: PointerEvent) => !menu.contains(e.target as Node) && setMenuOpen(false);
    const onFocusOut = (e: FocusEvent) => e.relatedTarget && !menu.contains(e.relatedTarget as Node) && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    menu.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      menu.removeEventListener('focusout', onFocusOut);
    };
  }, [menuOpen]);

  /**
   * Carries the page to a section's top. The bar slides away for the journey and stays
   * away on arrival, so it never sits over the top of the section.
   */
  const goTo = (target: string) => {
    const section = sectionOf(target);
    if (!section) return;
    setMenuOpen(false);
    const top = Math.round(section.getBoundingClientRect().top + window.scrollY);
    steering.current = top;
    setHidden(true);
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const closeConnect = useCallback(() => setConnectOpen(false), []);

  const links = (
    <ul className="site-nav__links">
      {sections.map((s) => (
        <li key={s.target}>
          {isUrl(s.target) ? (
            <a
              className="site-nav__link"
              href={s.target}
              onClick={() => setMenuOpen(false)}
              {...(s.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {s.label}
            </a>
          ) : (
          <a
            className="site-nav__link"
            href={`#${s.target}`}
            aria-current={active === s.target ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault();
              goTo(s.target);
            }}
          >
            {s.label}
          </a>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <header
        ref={bar}
        className="site-nav"
        data-hidden={(hidden && !worksOpen && !menuOpen && !connectOpen) || undefined}
        data-solid={solid || undefined}
        data-menu={menuOpen || undefined}
      >
        <nav className="site-nav__sections" aria-label="Sections">
          {links}
          <div className="site-nav__menu">
            <button
              ref={menuToggle}
              type="button"
              className="site-nav__works site-nav__menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="site-nav-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="site-nav__menu-icon" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              Menu
            </button>
            {/* Always mounted so it can fold away as smoothly as it opens; inert while closed. */}
            <div id="site-nav-menu" className="site-nav__dropdown" data-open={menuOpen || undefined} inert={!menuOpen}>
              {links}
              <button
                type="button"
                className="site-nav__link site-nav__dropdown-works"
                onClick={() => {
                  setMenuOpen(false);
                  setWorksOpen(true);
                }}
              >
                All works <span>{pad(projects.length)}</span>
              </button>
            </div>
          </div>
        </nav>

        <a
          className="c-nav__brand site-nav__brand"
          href="/"
          onClick={(e) => {
            // Already on the one page: go back to its start instead of reloading it.
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          }}
        >
          <img src="/brand/sphelum.png" width="400" height="464" alt="Sphelum, back to the start" />
        </a>

        <div className="site-nav__actions">
          <button
            type="button"
            className="site-nav__works site-nav__works--archive"
            aria-haspopup="dialog"
            aria-expanded={worksOpen}
            onClick={() => setWorksOpen(true)}
          >
            <span className="site-nav__works-icon" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            Works
            <span className="site-nav__count" aria-hidden="true">
              {pad(projects.length)}
            </span>
          </button>
          <button type="button" className="site-nav__connect" aria-haspopup="dialog" aria-expanded={connectOpen} onClick={() => setConnectOpen(true)}>
            {copy.buttons.letsConnect}
            <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </header>
      {/* Phones: the page dims behind the open menu; a press on it closes the menu (above). */}
      <div className="site-nav__scrim" data-open={menuOpen || undefined} aria-hidden="true" />

      {worksOpen && <WorksOverlay onClose={() => setWorksOpen(false)} />}
      {connectOpen && (
        <Suspense fallback={null}>
          <ConnectModal onClose={closeConnect} />
        </Suspense>
      )}
    </>
  );
}
