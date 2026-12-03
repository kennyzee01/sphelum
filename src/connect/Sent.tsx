import { sent } from './content';

/**
 * Shown only once the server has confirmed delivery. A single ? block, struck once: it
 * gives up a coin and goes plain, the way the hero's blocks do.
 */
export function Sent({ onClose }: { onClose: () => void }) {
  return (
    <div className="connect__sent">
      <div className="connect__block" aria-hidden="true">
        <span className="connect__coin" />
        <span className="connect__qblock">?</span>
      </div>
      <h2 id="connect-title" className="connect__headline" tabIndex={-1} data-view-focus>
        {sent.headline}
      </h2>
      <p className="connect__text" role="status">
        {sent.text}
      </p>
      <button type="button" className="c-block-btn c-block-btn--accent connect__primary" onClick={onClose}>
        Back to the portfolio
      </button>
    </div>
  );
}
