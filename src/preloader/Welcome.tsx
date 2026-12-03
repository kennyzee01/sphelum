import { forwardRef } from 'react';

const WORD = 'WELCOME';

/**
 * The central lockup. Letters are split so the entrance and exit can be choreographed
 * per glyph; the word itself stays readable to assistive tech via aria-label.
 */
export const Welcome = forwardRef<HTMLDivElement>(function Welcome(_, ref) {
  return (
    <div ref={ref} className="welcome">
      <div className="welcome__pool" aria-hidden="true" />
      <h1 className="welcome__word" aria-label="Welcome">
        {[...WORD].map((ch, i) => (
          <span key={i} className="welcome__mask" aria-hidden="true">
            <span className="welcome__char">{ch}</span>
          </span>
        ))}
      </h1>
      <p className="welcome__caption">
        <span>Pelumi</span>
        <span className="welcome__rule" aria-hidden="true" />
        <span>Portfolio ’26</span>
      </p>
    </div>
  );
});
