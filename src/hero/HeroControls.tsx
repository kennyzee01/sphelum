interface HeroControlsProps {
  canNext: boolean;
  canPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
  /** Which key was pressed last, for a brief pressed state on the matching button. */
  pressed: 'up' | 'down' | null;
  /** Short readout beside the keys: what the character is doing. */
  status: string;
}

/**
 * The level's controller: two keycaps set into the ground. UP = next project,
 * DOWN = previous project. The buttons stay focusable at the ends of the list
 * (aria-disabled rather than disabled) so keyboard focus is never lost.
 */
export function HeroControls({ canNext, canPrevious, onNext, onPrevious, pressed, status }: HeroControlsProps) {
  return (
    <div className="hero-pad" role="group" aria-label="Move between projects">
      <button
        type="button"
        className="hero-pad__key"
        aria-label="Next project"
        aria-keyshortcuts="ArrowUp"
        aria-disabled={!canNext}
        data-pressed={pressed === 'up'}
        onClick={() => canNext && onNext()}
      >
        <PixelArrow direction="up" />
      </button>
      <button
        type="button"
        className="hero-pad__key"
        aria-label="Previous project"
        aria-keyshortcuts="ArrowDown"
        aria-disabled={!canPrevious}
        data-pressed={pressed === 'down'}
        onClick={() => canPrevious && onPrevious()}
      >
        <PixelArrow direction="down" />
      </button>
      <p className="hero-pad__status c-meta" aria-hidden="true">
        {status}
      </p>
    </div>
  );
}

/** A stepped, pixel-drawn arrow: the one piece of the controller that speaks the game's language. */
function PixelArrow({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 9 9"
      aria-hidden="true"
      shapeRendering="crispEdges"
      style={{ rotate: direction === 'down' ? '180deg' : '0deg' }}
    >
      <path d="M4 0h1v1h1v1h1v1h1v1h1v1H6v4H3V5H0V4h1V3h1V2h1V1h1z" fill="currentColor" />
    </svg>
  );
}
