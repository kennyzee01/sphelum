import { useEffect, useRef } from 'react';
import { copy } from '../cms/copy';
import { openConnect } from '../connect/connectLink';
import { prefersReducedMotion } from '../design/motion';
import { SocialIcon } from '../site/SocialIcon';
import { availability, email, emailDraft, goToSection, isUrl, mailto, navigation, owner, showPlaceholders, socials } from '../site/contact';
import { wallFilms, type WallFilm } from '../wall/content';
import './finale.css';

/** The two works hung in the signature: a website and an app, so the pair shows the range. */
const featured = copy.footer.works
  .map(({ slug, kind }) => ({ film: wallFilms.find((f) => f.slug === slug)!, kind }))
  .filter((w) => w.film);

/** A pixel restart arrow: a loop with its head pointing back to the start. */
const RestartIcon = () => (
  <svg className="c-block-btn__icon footer__restart-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5 1h2v2h3v1h2v1h1v2h1v4h-1v2h-1v1h-2v1H6v-1H4v-1H3v-2h2v1h1v1h4v-1h1v-1h1V7h-1V6h-1V5H7v2H5V6H4V5H3V3h1V2h1z" fill="currentColor" />
  </svg>
);

/**
 * The footer: "Game Over? Not Quite.", the details, a restart, and the signature (SPHELUM
 * with two framed works set into it). No game mechanic: the closing is typographic.
 */
export default function Footer() {
  const restart = () => {
    const reduced = prefersReducedMotion();
    // Keyboard focus goes back to the start too, once the page has arrived there.
    const focusStart = () => document.querySelector<HTMLElement>('.c-nav__brand')?.focus({ preventScroll: true });
    if (reduced || window.scrollY === 0) {
      window.scrollTo(0, 0);
      focusStart();
      return;
    }
    const arrived = () => {
      if (window.scrollY > 2) return;
      window.removeEventListener('scroll', arrived);
      focusStart();
    };
    window.addEventListener('scroll', arrived, { passive: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const links = socials.filter((s) => s.href || showPlaceholders);

  return (
    <footer className="footer">
      <div className="footer__inner">
        <h2 className="footer__title">
          <span className="finale-ink">{copy.footer.title[0]}</span>
          <span>{copy.footer.title[1]}</span>
        </h2>

        <div className="footer__meta">
          {/* Availability: a status light that pulses like a console's power LED, and a
              cursor that waits after "listening." The column keeps its place when empty. */}
          <div className="footer__brand">
            {availability && (
              <div className="footer__open">
                <p className="footer__open-status">
                  <span className="footer__open-light" aria-hidden="true" />
                  {availability.status}
                </p>
                <p className="footer__open-line">
                  {availability.line}{' '}
                  {/* The link and the cursor wrap as one, so the cursor never sits alone. */}
                  <span className="footer__open-go">
                    <button type="button" className="footer__open-link" aria-haspopup="dialog" onClick={openConnect}>
                      Let’s Connect
                    </button>
                    <span className="footer__open-cursor" aria-hidden="true" />
                  </span>
                </p>
              </div>
            )}
          </div>

          <nav className="footer__nav" aria-label="Footer">
            <ul className="footer__col">
              <li className="c-meta footer__col-title" aria-hidden="true">
                Index
              </li>
              {navigation.map((n) => (
                <li key={n.target}>
                  {isUrl(n.target) ? (
                    <a className="footer__link" href={n.target} {...(n.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {n.label}
                    </a>
                  ) : (
                    <button type="button" className="footer__link" onClick={() => goToSection(n.target, !prefersReducedMotion())}>
                      {n.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <ul className="footer__col footer__social" aria-label="Elsewhere">
            <li className="c-meta footer__col-title" aria-hidden="true">
              Elsewhere
            </li>
            <li>
              <a className="footer__link footer__link--social" href={mailto(emailDraft)}>
                <SocialIcon label="Email" />
                Email
                <span className="visually-hidden"> (opens your email app with a message to {email})</span>
              </a>
            </li>
            {links.map((s) => (
              <li key={s.label}>
                {s.href ? (
                  <a className="footer__link footer__link--social" href={s.href} target="_blank" rel="noopener noreferrer">
                    <SocialIcon label={s.label} />
                    {s.label}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="footer__link" data-placeholder>
                    [{s.label} URL]
                  </span>
                )}
              </li>
            ))}
          </ul>

          <div className="footer__restart">
            <button type="button" className="c-block-btn" onClick={restart}>
              Restart from World 1
              <RestartIcon />
            </button>
          </div>
        </div>

        <div className="footer__signature">
          <p className="footer__name" aria-label="Sphelum">
            {'SPHELUM'.split('').map((l, i) => (
              <span key={i} className="finale-ink" aria-hidden="true">
                {l}
              </span>
            ))}
          </p>
          <ul className="footer__works" aria-label="Two pieces of work">
            {featured.map(({ film, kind }) => (
              <li key={film.slug} className="footer__work">
                <Work film={film} kind={kind} />
              </li>
            ))}
          </ul>
        </div>

        <p className="c-meta footer__legal">
          <span>
            © {new Date().getFullYear()} {owner}
          </span>
          <span>{copy.footer.credit}</span>
        </p>
      </div>
    </footer>
  );
}

/** A framed film: plays while it is on screen, and only when motion is welcome. */
function Work({ film, kind }: { film: WallFilm; kind: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { rootMargin: '100px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <figure style={{ margin: 0 }}>
      <video ref={video} src={film.sources[0].src} poster={film.poster} muted loop playsInline preload="none" aria-label={film.description} />
      <figcaption>
        <span>{film.name}</span>
        <span>{kind}</span>
      </figcaption>
    </figure>
  );
}
