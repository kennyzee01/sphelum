import { createContext, Fragment, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { copy } from '../cms/copy';
import { filmSound } from './filmSound';
import { videoSlots } from './media';
import type { Block, Img, Layer } from './types';

/** *accent* → the words set in the project's accent. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

export const PixelArrow = () => (
  <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
  </svg>
);

const ExternalArrow = () => (
  <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M6 2h6v6h-2V5.4l-5.3 5.3-1.4-1.4L8.6 4H6z" fill="currentColor" />
  </svg>
);

/** The page's live website, when it has one (from liveSites in ./links). */
export const LiveSiteContext = createContext<string | undefined>(undefined);

/** "View the live site": the deployed website, in a new tab. Distinct from moving between case studies. */
export function LiveLink({ href, reveal }: { href: string; reveal?: boolean }) {
  return (
    <a className="cs-live" href={href} target="_blank" rel="noopener noreferrer" data-reveal={reveal || undefined}>
      <span className="cs-live__dot" aria-hidden="true" />
      {copy.buttons.viewLiveSite}
      <span className="visually-hidden"> (opens in a new tab)</span>
      <ExternalArrow />
    </a>
  );
}

function LiveBand({ text }: { text: string }) {
  const href = useContext(LiveSiteContext);
  if (!href) return null;
  return (
    <div className="cs-liveband" data-reveal>
      <div>
        <p className="cs-label">Live site</p>
        <p className="cs-liveband__text">{text}</p>
      </div>
      <LiveLink href={href} />
    </div>
  );
}

/** A responsive image, framed as a phone or a browser window when it is a raw capture. */
export function Pic({ image, sizes = '100vw', eager, className }: { image: Img; sizes?: string; eager?: boolean; className?: string }) {
  const largest = image.widths[image.widths.length - 1];
  const el = (
    <img
      className={image.frame ? undefined : className}
      src={`${image.base}-${largest}.webp`}
      srcSet={image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      width={image.w}
      height={image.h}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...(eager ? { fetchPriority: 'high' as const } : {})}
    />
  );
  if (!image.frame) return el;
  return (
    <span className={`cs-frame cs-frame--${image.frame}${className ? ` ${className}` : ''}`}>
      {image.frame === 'browser' && <span className="cs-frame__bar" aria-hidden="true" />}
      {el}
    </span>
  );
}

/**
 * A photograph in a window a little narrower than itself: on scroll it travels sideways through
 * the window (see useCaseMotion). `ratio` sets the window, by default the photo's own shape.
 * A screen capture (not `photo`) may not be cropped on phones: there it is shown whole.
 */
export function Pan({ image, ratio, focus, sizes, eager, dir }: { image: Img; ratio?: string; focus?: string; sizes?: string; eager?: boolean; dir?: 'left' | 'right' }) {
  return (
    <div
      className="cs-pan"
      data-pan={dir ?? ''}
      data-capture={image.photo ? undefined : ''}
      style={{ '--ratio': ratio ?? `${image.w} / ${image.h}`, ...(focus ? { '--focus': focus } : {}) } as CSSProperties}
    >
      <Pic image={{ ...image, frame: undefined }} sizes={sizes} eager={eager} />
    </div>
  );
}

/** Pieces of the interface over a photograph, each drifting at its own speed. */
export function Layers({ layers }: { layers: Layer[] }) {
  return (
    <>
      {layers.map((l) => (
        <div
          key={l.image.base}
          className="cs-layer"
          data-speed={l.speed}
          data-wide={l.wide || undefined}
          style={
            {
              '--x': `${l.x}%`,
              '--y': `${l.y}%`,
              '--w': `${l.w}%`,
              ...(l.mx !== undefined ? { '--mx': `${l.mx}%` } : {}),
              ...(l.my !== undefined ? { '--my': `${l.my}%` } : {}),
              ...(l.mw !== undefined ? { '--mw': `${l.mw}%` } : {}),
            } as CSSProperties
          }
        >
          <Pic image={l.image} sizes="(min-width: 1024px) 24vw, 45vw" />
        </div>
      ))}
    </>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

function Label({ children }: { children: ReactNode }) {
  return <p className="cs-label">{children}</p>;
}

/* ------------------------------------------------------------------ sequence */

/**
 * A pinned stage: the steps scroll past beside it, and the one crossing the middle of the
 * screen chooses the picture and the ground.
 */
function Sequence({ steps }: Extract<Block, { kind: 'sequence' }>) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const step = steps[active];
  const phones = steps.every((s) => s.image.h > s.image.w);
  return (
    <div
      className="cs-sequence"
      data-phones={phones || undefined}
      style={{ ...(step.ground ? { '--seq-bg': step.ground } : {}), ...(step.ink ? { '--seq-ink': step.ink } : {}) } as CSSProperties}
    >
      <div className="cs-sequence__stage" aria-hidden="true">
        {steps.map((s, i) => (
          <div key={i} className="cs-sequence__frame" data-active={i === active || undefined} data-pos={i < active ? 'before' : i > active ? 'after' : undefined}>
            <Pic image={s.image} sizes={phones ? '30vw' : '(min-width: 1024px) 58vw, 100vw'} />
          </div>
        ))}
        <p className="cs-sequence__count">
          {pad(active + 1)} <span>/ {pad(steps.length)}</span>
        </p>
      </div>
      <ol className="cs-sequence__steps" role="list">
        {steps.map((s, i) => (
          <li key={i} ref={(el) => void (refs.current[i] = el)} data-step={i} data-active={i === active || undefined}>
            {/* On phones the steps stack, each with its own picture. */}
            <div className="cs-sequence__inline">
              <Pic image={s.image} sizes={phones ? '70vw' : '100vw'} />
            </div>
            {s.label && <p className="cs-label">{s.label}</p>}
            <h3 className="cs-sequence__title">
              <Rich text={s.title} />
            </h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------------- reel */

/**
 * Large frames on a strip. With motion, the section pins and the strip slides sideways as you
 * scroll, each photo moving against it (useCaseMotion); without, the strip scrolls by hand.
 */
function Reel({ slides }: Extract<Block, { kind: 'reel' }>) {
  return (
    <section className="cs-reel" data-reel aria-roledescription="carousel">
      <div className="cs-reel__viewport" tabIndex={0} aria-label="Scroll sideways for more">
        <ol className="cs-reel__strip" role="list">
          {slides.map((s, i) => (
            <li key={s.image.base} className="cs-reel__slide" aria-label={`${i + 1} of ${slides.length}`}>
              <div className="cs-reel__frame" style={s.focus ? ({ '--focus': s.focus } as CSSProperties) : undefined}>
                <Pic image={{ ...s.image, frame: undefined }} className="cs-reel__img" sizes="(min-width: 1024px) 80vw, 90vw" />
                {s.layer && (
                  <div className="cs-reel__layer" data-side={s.layer.side}>
                    <Pic image={s.layer.image} sizes="(min-width: 1024px) 22vw, 40vw" />
                  </div>
                )}
                <div className="cs-reel__text">
                  <p className="cs-label">
                    {pad(i + 1)} · {s.label}
                  </p>
                  <h3 className="cs-display cs-reel__title">
                    <Rich text={s.title} />
                  </h3>
                  {s.text && <p>{s.text}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <ol className="cs-reel__progress" role="list" aria-hidden="true" style={{ '--n': slides.length } as CSSProperties}>
        {slides.map((s, i) => (
          <li key={s.image.base} style={{ '--i': i } as CSSProperties} />
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------- numbers */

function Count({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    el.textContent = `0${suffix}`;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - start) / 1200);
          el.textContent = `${Math.round(value * (1 - Math.pow(1 - p, 3)))}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, suffix]);
  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

/* ---------------------------------------------------------------------- film */

/** Films start by themselves once half in view and pause when they leave; with reduced motion they wait for a press. */
/** Screens that get a film's lighter encode, when it has one. */
const SMALL_FILM_QUERY = '(max-width: 900px)';

function Film({
  src: fullSrc,
  srcSmall,
  poster,
  label,
  duration,
  sound,
  autoplay = true,
  loop,
  fit,
}: {
  src: string;
  srcSmall?: string;
  poster?: string;
  label: string;
  duration?: string;
  sound?: boolean;
  autoplay?: boolean;
  loop?: boolean;
  fit?: 'contain' | 'cover';
}) {
  const video = useRef<HTMLVideoElement>(null);
  // Chosen once: a phone doesn't need the 1080p file, and switching mid-film would restart it.
  const [src] = useState(() => (srcSmall && window.matchMedia(SMALL_FILM_QUERY).matches ? srcSmall : fullSrc));
  // Reduced motion, or a film set not to play by itself: it waits for a press.
  const [reduced] = useState(() => prefersReducedMotion() || !autoplay);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(true);
  // Has it played yet, and is it waiting for a press (reduced motion, or the browser said no)?
  const [started, setStarted] = useState(false);
  const [stuck, setStuck] = useState(reduced);
  // The browser refused sound, so the film plays muted until the visitor asks for it.
  const [blocked, setBlocked] = useState(false);
  // Paused by the visitor: scrolling back into view doesn't restart it.
  const held = useRef(false);

  // Sound first where the browser allows it; refused, the same film muted; refused again, the play button.
  const start = useCallback(async () => {
    const v = video.current;
    if (!v) return;
    v.muted = !(sound && filmSound.get());
    try {
      await v.play();
      setBlocked(false);
    } catch (e) {
      if ((e as DOMException).name !== 'NotAllowedError') return;
      if (v.muted) return setStuck(true);
      v.muted = true;
      try {
        await v.play();
        setBlocked(true);
      } catch {
        setStuck(true);
      }
    }
  }, [sound]);

  useEffect(() => {
    const v = video.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!held.current && !v.ended) void start();
        } else if (!v.paused) v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced, start]);

  // A choice made on another film applies here too.
  useEffect(
    () =>
      filmSound.subscribe((on) => {
        const v = video.current;
        if (v && sound) v.muted = !on;
      }),
    [sound],
  );

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      held.current = false;
      void start();
    } else {
      held.current = true;
      v.pause();
    }
  };

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    // The click is the permission browsers wait for: from here sound plays.
    const next = v.muted;
    filmSound.set(next);
    v.muted = !next;
    setBlocked(false);
    if (v.paused && !held.current) void v.play().catch(() => {});
  };

  return (
    <figure className="cs-film" data-reveal>
      <div className="cs-film__screen">
        <video
          ref={video}
          src={src}
          poster={poster}
          preload="none"
          playsInline
          loop={loop}
          style={fit === 'cover' ? { objectFit: 'cover' } : undefined}
          onPlay={(e) => {
            filmSound.claim(e.currentTarget);
            setStarted(true);
            setStuck(false);
            setPaused(false);
          }}
          onPause={() => setPaused(true)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          aria-label={label}
        />
        {stuck && !started ? (
          <button type="button" className="cs-film__play" onClick={toggle}>
            <span className="cs-film__icon" aria-hidden="true">
              <PlayIcon />
            </span>
            <span className="cs-film__label">
              Play the film{duration && <span className="cs-film__time">{duration}</span>}
            </span>
          </button>
        ) : (
          started && (
            <div className="cs-film__controls">
              <button type="button" className="cs-film__ctl" onClick={toggle} aria-label={paused ? 'Play the film' : 'Pause the film'}>
                {paused ? <PlayIcon /> : <PauseIcon />}
              </button>
              {sound && (
                <button
                  type="button"
                  className="cs-film__ctl"
                  data-call={blocked || undefined}
                  onClick={toggleSound}
                  aria-label={muted ? 'Turn the sound on' : 'Mute the film'}
                  aria-pressed={!muted}
                >
                  {muted ? <MutedIcon /> : <SoundIcon />}
                  {blocked && <span aria-hidden="true">Sound on</span>}
                </button>
              )}
            </div>
          )
        )}
      </div>
      <figcaption className="cs-caption">{label}</figcaption>
    </figure>
  );
}

/** The player URL for a YouTube or Vimeo link; anything else is refused. */
export function embedSrc(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts)\/([\w-]{6,})/)?.[1];
      return id && /^[\w-]+$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'youtu.be') {
      const id = u.pathname.match(/^\/([\w-]{6,})$/)?.[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.match(/(\d{6,})/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    // Not a URL.
  }
  return null;
}

const PlayIcon = () => (
  <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 1h2v1h2v1h2v1h2v1h1v4h-1v1H9v1H7v1H5v1H3z" fill="currentColor" />
  </svg>
);

const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" />
  </svg>
);

const SoundIcon = () => (
  <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M1 5h3V4h1V3h1V2h2v10H6v-1H5v-1H4V9H1zM10 5h1v4h-1zM12 3h1v8h-1z" fill="currentColor" />
  </svg>
);

const MutedIcon = () => (
  <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M1 5h3V4h1V3h1V2h2v10H6v-1H5v-1H4V9H1zM9 5h1v1H9zM12 5h1v1h-1zM10 6h2v2h-2zM9 8h1v1H9zM12 8h1v1h-1z" fill="currentColor" />
  </svg>
);

/* -------------------------------------------------------------------- blocks */

export function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'opener':
      return (
        <header className="cs-opener">
          <Label>{block.label}</Label>
          <h2 className="cs-display cs-opener__title" data-reveal>
            <Rich text={block.title} />
          </h2>
          {block.text && (
            <p className="cs-opener__text" data-reveal>
              {block.text}
            </p>
          )}
        </header>
      );

    case 'prose':
      return (
        <div className="cs-prose">
          {block.title && (
            <h3 className="cs-display cs-prose__title" data-reveal>
              <Rich text={block.title} />
            </h3>
          )}
          <div className="cs-prose__body" data-reveal>
            {block.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {block.facts && (
              <dl className="cs-facts">
                {block.facts.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      );

    case 'statement':
      return (
        <div className="cs-statement">
          <p className="cs-display cs-statement__text" data-reveal>
            <Rich text={block.text} />
          </p>
          {block.note && (
            <p className="cs-statement__note" data-reveal>
              {block.note}
            </p>
          )}
        </div>
      );

    case 'bleed':
      return (
        <figure className="cs-bleed">
          <div className="cs-bleed__media">
            <Pan image={block.image} />
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'feature':
      return (
        <div className="cs-feature" data-flip={block.flip || undefined}>
          <div className="cs-feature__media" data-reveal>
            {block.image.photo ? (
              <Pan image={block.image} dir={block.flip ? 'right' : 'left'} sizes="(min-width: 1024px) 50vw, 100vw" />
            ) : (
              <Pic image={block.image} sizes="(min-width: 1024px) 50vw, 100vw" />
            )}
          </div>
          <div className="cs-feature__text">
            {block.label && <Label>{block.label}</Label>}
            <h3 className="cs-display cs-feature__title" data-reveal>
              <Rich text={block.title} />
            </h3>
            <p data-reveal>{block.text}</p>
          </div>
        </div>
      );

    case 'sequence':
      return <Sequence {...block} />;

    case 'scene':
      return (
        <figure className="cs-scene">
          {(block.title || block.text) && (
            <div className="cs-scene__text">
              {block.label && <Label>{block.label}</Label>}
              {block.title && (
                <h3 className="cs-display cs-scene__title" data-reveal>
                  <Rich text={block.title} />
                </h3>
              )}
              {block.text && <p data-reveal>{block.text}</p>}
            </div>
          )}
          <div className="cs-scene__stage">
            <Pan image={block.photo} ratio="16 / 9" focus={block.focus} />
            <Layers layers={block.layers} />
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'reel':
      return <Reel {...block} />;

    case 'numbers':
      return (
        <div className="cs-numbers">
          <ul className="cs-numbers__list" role="list">
            {block.items.map((n) => (
              <li key={n.label} data-reveal>
                <span className="cs-display cs-numbers__value">
                  <Count value={n.value} suffix={n.suffix} />
                </span>
                <span className="cs-numbers__label">{n.label}</span>
              </li>
            ))}
          </ul>
          {block.note && <p className="cs-caption">{block.note}</p>}
        </div>
      );

    case 'survey':
      return (
        <div className="cs-survey">
          <ol className="cs-survey__list" role="list">
            {block.questions.map((q) => (
              <li key={q.q} data-reveal>
                <p className="cs-survey__q">{q.q}</p>
                <ul role="list">
                  {q.results.map(([label, v]) => (
                    <li key={label} className="cs-survey__row" style={{ '--v': v / 100 } as CSSProperties}>
                      <span className="cs-survey__label">{label}</span>
                      <span className="cs-survey__value">{v}%</span>
                      <span className="cs-survey__bar" aria-hidden="true" />
                    </li>
                  ))}
                </ul>
                {q.note && <p className="cs-survey__note">{q.note}</p>}
              </li>
            ))}
          </ol>
          {block.note && <p className="cs-caption">{block.note}</p>}
        </div>
      );

    case 'points':
      return (
        <ol className="cs-points" role="list" data-count={block.items.length} data-numbered={block.numbered || undefined}>
          {block.items.map((p, i) => (
            <li key={p.title} data-reveal>
              {block.numbered && <span className="cs-points__n">{pad(i + 1)}</span>}
              <h3 className="cs-points__title">{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>
      );

    case 'profile':
      return (
        <article className="cs-profile" aria-label={`Persona: ${block.name}`}>
          <figure className="cs-profile__portrait">
            <Pan image={block.image} ratio="4 / 5" focus={block.focus} sizes="(min-width: 900px) 44vw, 100vw" />
            <figcaption className="cs-profile__id">
              <span className="cs-label">Persona</span>
              <h3 className="cs-display cs-profile__name">{block.name}</h3>
            </figcaption>
          </figure>
          <div className="cs-profile__body">
            <dl className="cs-profile__facts" data-reveal>
              {block.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="cs-display cs-profile__lede" data-reveal>
              <Rich text={block.lede} />
            </p>
            <p className="cs-profile__story" data-reveal>
              {block.story}
            </p>
            <div className="cs-profile__lists">
              <section data-reveal>
                <h4>Goals</h4>
                <ol role="list">
                  {block.goals.map((g, i) => (
                    <li key={g}>
                      <span aria-hidden="true">{pad(i + 1)}</span>
                      {g}
                    </li>
                  ))}
                </ol>
              </section>
              <section data-reveal>
                <h4>Frustrations</h4>
                <ul role="list">
                  {block.pains.map((g) => (
                    <li key={g}>
                      <span aria-hidden="true">–</span>
                      {g}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            {block.motivations && (
              <section className="cs-profile__motives" data-reveal>
                <h4>{block.motivations.title}</h4>
                <ul role="list">
                  {block.motivations.items.map((m) => (
                    <li key={m} className="cs-display">
                      {m}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {block.caption && <p className="cs-caption">{block.caption}</p>}
          </div>
        </article>
      );

    case 'personas':
      return (
        <div className="cs-personas">
          {block.personas.map((p) => (
            <article key={p.name} className="cs-persona" data-reveal>
              {p.image && (
                <div className="cs-persona__photo">
                  <Pan image={p.image} ratio="4 / 5" sizes="(min-width: 1024px) 20vw, 40vw" />
                </div>
              )}
              <div className="cs-persona__body">
                <h3 className="cs-display cs-persona__name">{p.name}</h3>
                <p className="cs-label">{p.meta}</p>
                <p>{p.background}</p>
                <div className="cs-persona__lists">
                  <div>
                    <h4>Goals</h4>
                    <ul role="list">
                      {p.goals.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4>Frustrations</h4>
                    <ul role="list">
                      {p.pains.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      );

    case 'gallery': {
      const tall = block.images.every((i) => i.h > i.w * 1.3);
      const sizes = block.layout === 'pair' ? '(min-width: 768px) 46vw, 100vw' : tall ? '(min-width: 768px) 22vw, 60vw' : '(min-width: 768px) 30vw, 85vw';
      return (
        <figure className={`cs-gallery cs-gallery--${block.layout}`} data-tall={tall || undefined}>
          <ul className="cs-gallery__items" role="list" {...(block.layout === 'track' ? { tabIndex: 0, 'aria-label': 'Scroll sideways for more' } : {})}>
            {block.images.map((image, i) => (
              <li key={image.base} data-reveal>
                {image.photo && block.layout !== 'track' ? <Pan image={image} sizes={sizes} /> : <Pic image={image} sizes={sizes} />}
                {block.captions?.[i] && <p className="cs-caption">{block.captions[i]}</p>}
              </li>
            ))}
          </ul>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );
    }

    case 'compare':
      return (
        <figure className="cs-compare">
          <div className="cs-compare__pair">
            {[block.before, block.after].map((image, i) => (
              <div key={image.base} data-reveal>
                <p className="cs-label">{block.labels[i]}</p>
                <Pic image={image} sizes="(min-width: 768px) 24vw, 45vw" />
              </div>
            ))}
          </div>
          <figcaption className="cs-caption">{block.caption}</figcaption>
        </figure>
      );

    case 'table':
      return (
        <figure className="cs-table" data-reveal>
          <div className="cs-table__scroll" tabIndex={0} aria-label="Scroll sideways for more">
            <table>
              <thead>
                <tr>
                  <td />
                  {block.columns.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r) => (
                  <tr key={r.name}>
                    <th scope="row">{r.name}</th>
                    {r.cells.map((yes, i) => (
                      <td key={block.columns[i]} data-yes={yes || undefined}>
                        <span aria-hidden="true">{yes ? '✓' : '–'}</span>
                        <span className="visually-hidden">{yes ? 'Yes' : 'No'}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'page':
      return (
        <figure className="cs-page" data-plain={block.title ? undefined : ''}>
          {block.title && (
            <div className="cs-page__text">
              {block.label && <Label>{block.label}</Label>}
              <h3 className="cs-display cs-page__title" data-reveal>
                <Rich text={block.title} />
              </h3>
              {block.text && <p data-reveal>{block.text}</p>}
            </div>
          )}
          <div className="cs-page__window" data-page>
            <span className="cs-frame__bar" aria-hidden="true" />
            <div className="cs-page__view">
              <Pic image={{ ...block.image, frame: undefined }} sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'annotated':
      return (
        <figure className="cs-annotated">
          <div className="cs-annotated__screens">
            <div className="cs-annotated__main" data-reveal>
              <Pic image={block.image} sizes="(min-width: 768px) 26vw, 70vw" />
              {block.marks.map((m, i) => (
                <span key={m.title} className="cs-annotated__mark" style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-hidden="true">
                  {i + 1}
                </span>
              ))}
            </div>
            {block.side?.map((image) => (
              <div key={image.base} className="cs-annotated__side" data-reveal>
                <Pic image={image} sizes="(min-width: 768px) 22vw, 60vw" />
              </div>
            ))}
          </div>
          <ol className="cs-annotated__notes" role="list">
            {block.marks.map((m, i) => (
              <li key={m.title} data-reveal>
                <span className="cs-annotated__n">{i + 1}</span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'palette':
      return (
        <div className="cs-palette">
          <ul className="cs-palette__colours" role="list">
            {block.colours.map((c) => (
              <li key={c.hex + c.name} data-reveal>
                <span className="cs-palette__chip" style={{ background: c.hex }} />
                <span className="cs-palette__name">{c.name}</span>
                <span className="cs-palette__hex">{c.hex}</span>
                <span className="cs-palette__role">{c.role}</span>
              </li>
            ))}
          </ul>
          {block.type && (
            <div className="cs-palette__type" data-reveal>
              <p className="cs-label">Typeface</p>
              <p className="cs-display cs-palette__specimen" style={{ fontFamily: `'${block.type.family}', serif` }}>
                Aa
              </p>
              <p className="cs-palette__family">{block.type.family}</p>
              <p>{block.type.text}</p>
            </div>
          )}
          {block.note && <p className="cs-caption">{block.note}</p>}
        </div>
      );

    case 'film':
      return <Film {...block} />;

    case 'image':
      return (
        <figure className="cs-still" data-wide={block.wide || undefined} data-reveal>
          <div className="cs-still__media">
            <Pic image={block.image} sizes={block.wide ? '100vw' : '(min-width: 1024px) 70vw, 100vw'} />
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );

    case 'embed': {
      const src = embedSrc(block.url);
      if (!src) return null;
      return (
        <figure className="cs-film" data-reveal>
          <div className="cs-film__screen">
            <iframe
              src={src}
              title={block.title}
              loading="lazy"
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            />
          </div>
          {block.caption && <figcaption className="cs-caption">{block.caption}</figcaption>}
        </figure>
      );
    }

    case 'live':
      return <LiveBand text={block.text} />;

    case 'video': {
      const slot = videoSlots[block.slot];
      const poster = block.still && `${block.still.base}-${block.still.widths[block.still.widths.length - 1]}.webp`;
      if (slot?.src) return <Film src={slot.src} poster={poster} label={slot.label} duration={slot.duration} sound={slot.sound} />;
      // No video yet: a finished still stands in as an ordinary image, or the block is left out.
      if (!block.still || !block.stillCaption) return null;
      return (
        <figure className="cs-still" data-reveal>
          <div className="cs-still__media">
            <Pic image={block.still} sizes="(min-width: 1024px) 70vw, 100vw" />
          </div>
          <figcaption className="cs-caption">{block.stillCaption}</figcaption>
        </figure>
      );
    }
  }
}
