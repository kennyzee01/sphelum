import { Fragment, type CSSProperties } from 'react';
import { copy } from '../cms/copy';
import { caseStudies, journeyIntro, levelName, type CaseStudy } from './content';

/** "*accent*" segments of a tagline set in the accent style. */
function Tagline({ text }: { text: string }) {
  return (
    <>
      {text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
  </svg>
);

interface CaseLevelProps {
  study: CaseStudy;
  index: number;
  /** In the horizontal journey a level also carries its pipe, ? block and coin. */
  props?: boolean;
}

/**
 * One case study as a level: a short editorial column on the left, the work large on the
 * right, set on a plate at its own aspect ratio. In the journey the two share a baseline,
 * and the plate rests on a floating ledge of bricks.
 */
export function CaseLevel({ study, index, props = false }: CaseLevelProps) {
  const level = levelName(index);
  const titleId = `case-${study.slug}`;
  const facts = [
    { label: 'Role', value: study.role },
    study.platform && { label: 'Platform', value: study.platform },
    study.year && { label: 'Year', value: study.year },
  ].filter((f): f is { label: string; value: string } => !!f);

  return (
    <article
      className="journey-case"
      data-case
      aria-labelledby={titleId}
      style={{ '--case-accent': study.accent, '--ratio': study.image.width / study.image.height } as CSSProperties}
    >
      <div className="journey-case__text" data-case-text>
        <p className="journey-case__level">
          <span className="journey-case__tag">Level {level}</span>
          <span>{study.category}</span>
        </p>
        <h3 id={titleId} className="journey-case__name">
          {/* The button below is the level's one tab stop; the name and the work are pointer shortcuts. */}
          <a className="journey-case__link" href={study.href} tabIndex={-1}>
            {study.name}
          </a>
        </h3>
        <p className="journey-case__tagline">
          <Tagline text={study.tagline} />
        </p>
        <p className="journey-case__intro">{study.intro}</p>
        <dl className="journey-case__facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        <a className="journey-cta" href={study.href}>
          <span className="journey-cta__label">
            {copy.buttons.viewCaseStudy}
            <span className="visually-hidden">: {study.name}</span>
          </span>
          <span className="journey-cta__key">
            <Arrow />
          </span>
        </a>
      </div>

      <figure className="journey-case__visual" data-case-visual>
        <a className="journey-case__plate" href={study.href} tabIndex={-1} aria-hidden="true">
          <img
            src={study.image.src}
            srcSet={`${study.image.srcSmall} 900w, ${study.image.src} 1600w`}
            sizes="(min-width: 1024px) 60vw, 90vw"
            width={study.image.width}
            height={study.image.height}
            alt={study.image.alt}
            loading="lazy"
            decoding="async"
          />
        </a>
      </figure>

      {props && (
        <>
          <span className="journey__pipe" data-pipe aria-hidden="true" />
          <span className="journey-case__block" data-block aria-hidden="true" />
          <span className="journey-case__coin" data-coin aria-hidden="true" />
        </>
      )}
    </article>
  );
}

interface JourneyTitleProps {
  /** The level select: each level a stop on the world's path, chosen by `onSelect`. */
  onSelect?: (level: number) => void;
}

/** The journey's title: the work, counted in levels, and (in the journey) its level select. */
export function JourneyTitle({ onSelect }: JourneyTitleProps) {
  return (
    <header className="journey-intro" data-journey-intro>
      <h2 id="journey-title" className="journey-intro__title">
        {journeyIntro.title.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </h2>
      <p className="journey-intro__meta c-meta">{journeyIntro.eyebrow}</p>
      {onSelect && (
        <p className="journey-intro__cue c-meta" aria-hidden="true">
          Scroll to play
          <Arrow />
        </p>
      )}
      {onSelect && (
        <nav className="journey-map" aria-label="Choose a level">
          <ol className="journey-map__levels">
            {caseStudies.map((s, i) => (
              <li key={s.slug}>
                <button
                  type="button"
                  className="journey-map__level"
                  data-start={i === 0 || undefined}
                  style={{ '--case-accent': s.accent } as CSSProperties}
                  onClick={() => onSelect(i)}
                >
                  <span className="journey-map__marker" aria-hidden="true">
                    <span className="journey-map__node" />
                    {i === 0 && <span className="journey-map__start c-meta">Start</span>}
                  </span>
                  <span className="journey-map__number">
                    <span className="visually-hidden">Level </span>
                    {levelName(i)}
                  </span>
                  <span className="journey-map__name">{s.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </header>
  );
}

/**
 * World 1 clear: shown at the flagpole once he reaches it (PinnedJourney sets data-clear
 * on the finish). Each level fills in its project's colour, then the way on is signposted.
 */
export function WorldClear() {
  return (
    <div className="journey-clear">
      <p className="c-meta journey-clear__eyebrow">Course clear</p>
      <p className="journey-clear__title">
        <span>World 1</span>
        <span>clear.</span>
      </p>
      <ol className="journey-clear__levels" aria-label="Levels cleared">
        {caseStudies.map((s, i) => (
          <li key={s.slug} style={{ '--case-accent': s.accent, '--i': i } as CSSProperties}>
            <span className="journey-clear__pip" aria-hidden="true" />
            <span className="visually-hidden">Level </span>
            {levelName(i)}
            <span className="visually-hidden">: {s.name}, cleared</span>
          </li>
        ))}
      </ol>
      <p className="c-meta journey-clear__next">
        Next · Power-ups
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M6 2v7H3v2h2v1h1v1h2v-1h1v-1h1V9H8V2z" fill="currentColor" />
        </svg>
      </p>
    </div>
  );
}
