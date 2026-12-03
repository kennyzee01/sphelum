import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { onOpenConnect, openConnect } from '../connect/connectLink';
import { prefersReducedMotion } from '../design/motion';
import { navigate } from '../router';
import { caseHref, liveSite } from './links';
import { BlockView, Layers, LiveLink, LiveSiteContext, Pic, PixelArrow, Rich } from './Blocks';
import { copy } from '../cms/copy';
import type { CaseDoc } from '../cms/docs';
import { caseCard, caseOrder, loadCase, nextCase } from './index';
import type { CaseStudy, Ground, Theme } from './types';
import { useCaseMotion } from './useCaseMotion';
import './case.css';

const ConnectModal = lazy(() => import('../connect/ConnectModal').then((m) => ({ default: m.ConnectModal })));

const pad = (n: number) => String(n).padStart(2, '0');

const themeVars = (t: Theme) =>
  ({
    '--cs-paper': t.paper,
    '--cs-ink': t.ink,
    '--cs-accent': t.accent,
    '--cs-deep': t.deep,
    '--cs-on-deep': t.onDeep,
    '--cs-soft': t.soft,
    '--cs-display': `'${t.display.family}', var(--font-sans)`,
    '--cs-display-weight': t.display.weight,
    '--cs-em-style': t.display.italic ? 'italic' : 'normal',
    '--cs-display-tracking': t.display.tracking,
    '--cs-display-case': t.display.upper ? 'uppercase' : 'none',
  }) as CSSProperties;

/** The project's display face, from Google Fonts, for as long as its page is open. */
function useFonts(query: string | undefined) {
  useEffect(() => {
    if (!query) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${query}&display=swap`;
    // Once the face is in, line breaks change: let the scroll positions be measured again.
    link.onload = () => void document.fonts.ready.then(() => window.dispatchEvent(new Event('resize')));
    document.head.append(link);
    return () => link.remove();
  }, [query]);
}

/** The page's title, description and ground (for overscroll), put back on leaving. */
function useDocument(study: CaseStudy | null) {
  useEffect(() => {
    if (!study) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const before = { title: document.title, description: meta?.content ?? '', bg: document.body.style.background };
    const seo = (study as CaseDoc).seo;
    document.title = seo?.title || `${study.name} — Case study · Pelumi`;
    meta?.setAttribute('content', seo?.description || study.description);
    document.documentElement.style.background = study.theme.paper;
    document.body.style.background = study.theme.paper;
    return () => {
      document.title = before.title;
      meta?.setAttribute('content', before.description);
      document.documentElement.style.background = '';
      document.body.style.background = before.bg;
    };
  }, [study]);
}

/** The top bar: home, the chapters as a progress track, Let's connect. */
function CaseBar({ study, root }: { study: CaseStudy; root: RefObject<HTMLElement | null> }) {
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const [current, setCurrent] = useState(-1);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const chapters = root.current?.querySelectorAll<HTMLElement>('[data-chapter]');
      if (!chapters) return;
      const line = window.innerHeight * 0.4;
      let now = -1;
      chapters.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (line - r.top) / r.height));
        if (r.top <= line) now = i;
        const fill = fills.current[i];
        if (fill) fill.style.transform = `scaleX(${p})`;
      });
      setCurrent(now);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [root]);

  const goTo = (i: number) => {
    const el = root.current?.querySelectorAll<HTMLElement>('[data-chapter]')[i];
    el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <header className="cs-bar">
      <a className="cs-bar__home" href="/">
        <img src="/brand/sphelum.png" width="400" height="464" alt="" />
        <span>
          <span className="cs-bar__back">Portfolio</span>
          <span className="cs-bar__name">{study.name}</span>
        </span>
      </a>
      <nav className="cs-bar__chapters" aria-label="Chapters">
        <ol role="list">
          {study.chapters.map((c, i) => (
            <li key={c.label}>
              <button type="button" onClick={() => goTo(i)} aria-current={i === current ? 'step' : undefined}>
                <span className="cs-bar__track">
                  <span ref={(el) => void (fills.current[i] = el)} className="cs-bar__fill" />
                </span>
                <span className="cs-bar__label">{c.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="cs-bar__now" aria-hidden="true">
          {current >= 0 ? study.chapters[current].label : 'Introduction'}
        </p>
      </nav>
      <button type="button" className="cs-bar__connect" aria-haspopup="dialog" onClick={openConnect}>
        {copy.buttons.letsConnect}
        <PixelArrow />
      </button>
    </header>
  );
}

/** A level card before the page, as a game shows one before a level. */
function LevelCard({ number, name, onDone }: { number: string; name: string; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = window.setTimeout(() => setLeaving(true), 1050);
    const t2 = window.setTimeout(onDone, 1650);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);
  return (
    <div className="cs-level" data-leaving={leaving || undefined} aria-hidden="true">
      <p className="cs-level__number">Case {number}</p>
      <p className="cs-level__name">{name}</p>
    </div>
  );
}

function Hero({ study, number, live }: { study: CaseStudy; number: string; live?: string }) {
  const { hero } = study;
  return (
    <section className="cs-hero" data-layout={hero.layout} data-case={study.slug} data-hero>
      <div className="cs-hero__media" data-hero-media style={hero.focus ? ({ '--focus': hero.focus } as CSSProperties) : undefined}>
        {hero.phoneImage ? (
          <picture>
            <source media="(max-width: 767px)" srcSet={hero.phoneImage.widths.map((w) => `${hero.phoneImage!.base}-${w}.webp ${w}w`).join(', ')} />
            <Pic image={hero.image} eager />
          </picture>
        ) : (
          <Pic image={hero.image} eager sizes="(min-width: 1024px) 86vw, 100vw" />
        )}
        {hero.layers && <Layers layers={hero.layers} />}
      </div>
      <div className="cs-hero__text" data-hero-text>
        <p className="cs-label">
          Case {number} · {study.category}
        </p>
        <h1 className="cs-display cs-hero__title" data-long={hero.title.replace(/\*/g, '').length > 40 || undefined}>
          <Rich text={hero.title} />
        </h1>
        <p className="cs-hero__lead">{hero.lead}</p>
        {live && (
          <div className="cs-hero__live">
            <LiveLink href={live} />
          </div>
        )}
      </div>
      <p className="cs-hero__scroll" aria-hidden="true">
        Scroll to explore
      </p>
    </section>
  );
}

function Facts({ study }: { study: CaseStudy }) {
  return (
    <div className="cs-intro">
      <dl className="cs-facts cs-facts--hero">
        {study.hero.facts.map(([k, v]) => (
          <div key={k} data-reveal>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Next({ slug }: { slug: string }) {
  const next = nextCase(slug);
  const card = caseCard(next);
  if (!card || next === slug) return null;
  return (
    <a className="cs-next" href={caseHref(next)}>
      <img className="cs-next__image" src={card.image} alt="" loading="lazy" />
      <span className="cs-next__text">
        <span className="cs-label">Next case · {pad(caseOrder.indexOf(next) + 1)}</span>
        <span className="cs-next__name">{card.name}</span>
        <span className="cs-next__category">{card.category}</span>
        <span className="cs-next__go">
          {copy.buttons.playNext}
          <PixelArrow />
        </span>
      </span>
    </a>
  );
}

function NotFound() {
  return (
    <main className="cs-missing">
      <p className="cs-level__number">Level not found</p>
      <p>There’s no case study at this address.</p>
      <a href="/" onClick={(e) => (e.preventDefault(), navigate('/'))}>
        {copy.buttons.backToPortfolio}
      </a>
    </main>
  );
}

export default function CasePage({ slug }: { slug: string }) {
  const [study, setStudy] = useState<CaseStudy | null | undefined>(undefined);
  const [intro, setIntro] = useState(() => !prefersReducedMotion());
  const [connect, setConnect] = useState(false);
  const root = useRef<HTMLElement>(null);
  const number = pad(caseOrder.indexOf(slug) + 1);
  const live = liveSite(slug);

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    let live = true;
    void loadCase(slug).then((s) => live && setStudy(s));
    return () => {
      live = false;
    };
  }, [slug]);

  useEffect(() => onOpenConnect(() => setConnect(true)), []);
  useFonts(study?.theme.fonts);
  useDocument(study ?? null);
  useCaseMotion(root, study ?? null);

  if (study === null) return <NotFound />;

  const ground = (g: Ground | undefined) => g ?? 'paper';
  return (
    <>
      {intro && <LevelCard number={number} name={caseCard(slug)?.name ?? ''} onDone={() => setIntro(false)} />}
      {study && (
        <main ref={root} className="cs" style={themeVars(study.theme)}>
          <CaseBar study={study} root={root} />
          <Hero study={study} number={number} live={live} />
          <Facts study={study} />
          {/* The chapters' live-site bands read the URL from here. */}
          <LiveSiteContext.Provider value={live}>
            {study.chapters.map((c, i) => (
              <section
                key={c.label}
                className="cs-chapter"
                data-chapter
                data-ground={ground(c.ground)}
                data-edge={i === 0 ? undefined : ground(c.ground) !== ground(study.chapters[i - 1].ground) || undefined}
                aria-label={c.label}
              >
                {c.blocks.map((b, j) => (
                  <BlockView key={j} block={b} />
                ))}
              </section>
            ))}
          </LiveSiteContext.Provider>
          <footer className="cs-end" data-ground="paper" data-edge>
            <p className="cs-display cs-end__closing" data-reveal>
              {study.closing}
            </p>
            <div className="cs-end__actions" data-reveal>
              {live && <LiveLink href={live} />}
              <button type="button" className="cs-bar__connect" aria-haspopup="dialog" onClick={openConnect}>
                {copy.buttons.startProject}
                <PixelArrow />
              </button>
              <a className="cs-end__home" href="/">
                {copy.buttons.backToPortfolio}
              </a>
            </div>
          </footer>
          <Next slug={slug} />
        </main>
      )}
      {connect && (
        <Suspense fallback={null}>
          <ConnectModal onClose={() => setConnect(false)} />
        </Suspense>
      )}
    </>
  );
}
