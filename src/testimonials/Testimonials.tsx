import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { testimonials, testimonialsIntro, type Testimonial } from './content';
import './testimonials.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Testimonials: a quieter, editorial page after the underground. Coming up out of the
 * power-ups room, the night gives way to paper (--mix, 0 → 1, scrubbed with the scroll);
 * every colour in the section is drawn from that one value, so the words turn with it.
 * One featured quote set large, the rest in a row beneath it.
 */
export default function Testimonials() {
  const section = useRef<HTMLElement>(null);
  const featured = testimonials.find((t) => t.featured) ?? testimonials[0];
  const others = testimonials.filter((t) => t !== featured);

  useLayoutEffect(() => {
    const sec = section.current!;
    if (prefersReducedMotion()) {
      sec.style.setProperty('--mix', '1');
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sec,
        { '--mix': 0 },
        { '--mix': 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 90%', end: 'top 45%', scrub: 0.4 } },
      );
    }, sec);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={section} className="testimonials" aria-labelledby="testimonials-title">
      <div className="testimonials__inner">
        <header className="testimonials__head">
          <p className="c-meta testimonials__eyebrow">
            <span className="testimonials__players" aria-hidden="true">
              <span>1</span>
              <span>2</span>
            </span>
            {testimonialsIntro.eyebrow}
          </p>
          <h2 id="testimonials-title" className="testimonials__title">
            {testimonialsIntro.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h2>
        </header>

        <figure className="testimonial testimonial--featured">
          <Quote t={featured} />
        </figure>

        {others.length > 0 && (
          <ol className="testimonials__list">
            {others.map((t, i) => (
              <li key={t.id}>
                <figure className="testimonial">
                  <p className="c-meta testimonial__index">
                    <span>{String(i + 2).padStart(2, '0')}</span>
                    {t.kind}
                  </p>
                  <Quote t={t} />
                </figure>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** A quote and its attribution, which closes up around whatever is known. */
function Quote({ t }: { t: Testimonial }) {
  const detail = [t.role, t.company].filter(Boolean).join(', ');
  return (
    <>
      {t.featured && (
        <p className="c-meta testimonial__index">
          <span>01</span>
          {t.kind}
        </p>
      )}
      <blockquote className="testimonial__quote" data-placeholder={t.placeholder || undefined}>
        <p>{t.quote}</p>
      </blockquote>
      {(t.name || detail) && (
        <figcaption className="testimonial__by">
          <Avatar t={t} />
          <span className="testimonial__who">
            {t.name && <span className="testimonial__name">{t.name}</span>}
            {detail && <span className="testimonial__role">{detail}</span>}
          </span>
        </figcaption>
      )}
    </>
  );
}

/** The person's photograph when there is an approved one; otherwise a neutral tile. */
function Avatar({ t }: { t: Testimonial }) {
  if (t.avatar) return <img className="testimonial__avatar" src={t.avatar.src} alt={t.avatar.alt} width="44" height="44" loading="lazy" />;
  const initials =
    t.name && !t.placeholder
      ? t.name
          .split(/\s+/)
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
      : '';
  return (
    <span className="testimonial__avatar testimonial__avatar--empty" aria-hidden="true">
      {initials}
    </span>
  );
}
