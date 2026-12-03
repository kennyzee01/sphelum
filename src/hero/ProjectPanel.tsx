import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import type { Project } from '../content/projects';
import { duration, ease, prefersReducedMotion } from '../design/motion';
import { copy } from '../cms/copy';
import { navigate } from '../router';

interface ProjectPanelProps {
  project: Project;
  index: number;
  total: number;
  /** Increments each time a block is hit, replaying the reveal even for the same project. */
  revealKey: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Editorial presentation of the project behind the most recently hit block: a compact
 * card that stands on the level's ground. Title and preview lead; everything else is
 * set small and quiet.
 */
export function ProjectPanel({ project, index, total, revealKey }: ProjectPanelProps) {
  const body = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!revealKey || !body.current || prefersReducedMotion()) return;
    const items = body.current.querySelectorAll('[data-reveal]');
    const media = body.current.querySelector('[data-reveal-media]');
    const tl = gsap.timeline();
    tl.fromTo(items, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: duration.slow, ease: ease.out, stagger: 0.04 });
    if (media) {
      // The preview rises out of the block like the coin: revealed from the bottom up.
      tl.fromTo(
        media,
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0% 0 0 0)', duration: duration.slower, ease: ease.out, clearProps: 'clipPath' },
        0,
      );
    }
    return () => {
      tl.kill();
    };
  }, [revealKey]);

  return (
    <article
      className="project-card"
      aria-labelledby="project-card-title"
      data-link={project.href ? '' : undefined}
      onClick={(e) => {
        // The whole card opens the case study; its links (title, button) do so themselves.
        if (!project.href || (e.target as Element).closest('a') || window.getSelection()?.toString()) return;
        navigate(project.href);
      }}
    >
      <header className="project-card__top">
        <p className="c-meta">
          Project <span className="project-card__count">{pad(index + 1)}</span>
          <span className="project-card__total"> / {pad(total)}</span>
        </p>
        <span className="project-card__pips" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} data-active={i === index} />
          ))}
        </span>
      </header>

      <div ref={body} className="project-card__body" key={project.slug}>
        <div className={`project-card__media accent-${project.accent}`} data-reveal-media>
          {project.preview.src ? (
            <img src={project.preview.src} alt={project.preview.alt} />
          ) : (
            <div className="project-card__placeholder" role="img" aria-label={project.preview.alt}>
              <span>{pad(index + 1)}</span>
            </div>
          )}
        </div>

        <div className="project-card__text">
          <p className="c-meta project-card__category" data-reveal>
            {project.category}
            {project.year && (
              <>
                <span aria-hidden="true"> · </span>
                {project.year}
              </>
            )}
          </p>
          <h2 id="project-card-title" className="project-card__title" data-reveal>
            {project.href ? (
              // Out of the tab order: the button below is the card's one stop.
              <a className="project-card__link" href={project.href} tabIndex={-1}>
                {project.name}
              </a>
            ) : (
              project.name
            )}
          </h2>
          <p className="project-card__summary" data-reveal>
            {project.summary}
          </p>
        </div>

        <footer className="project-card__foot" data-reveal>
          <p className="project-card__credits">
            <span className="visually-hidden">Role: </span>
            {project.role}
            {project.tools.length > 0 && (
              <span className="project-card__tools">
                <span className="visually-hidden">. Tools: </span>
                {project.tools.join(' · ')}
              </span>
            )}
          </p>
          {project.href ? (
            <a className="project-card__cta" href={project.href}>
              {copy.buttons.viewCaseStudy.toUpperCase()}
              <span className="visually-hidden">: {project.name}</span>
              <CtaIcon />
            </a>
          ) : (
            // No case study is published for this project yet: shown, but plainly not a link.
            <span className="project-card__cta" aria-disabled="true" title="Case study not yet published">
              {copy.buttons.viewCaseStudy.toUpperCase()}
              <span className="visually-hidden"> (not yet published)</span>
              <CtaIcon />
            </span>
          )}
        </footer>
      </div>
    </article>
  );
}

function CtaIcon() {
  return (
    <span className="project-card__cta-icon" aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path d="M1 6h9M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      </svg>
    </span>
  );
}
