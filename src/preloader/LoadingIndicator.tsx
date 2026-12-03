import { forwardRef, useImperativeHandle, useRef } from 'react';

export type LoaderState = 'loading' | 'ready' | 'partial';

export interface LoadingIndicatorHandle {
  /** Updates the readout without a React render. */
  setValue: (percent: number) => void;
  setState: (state: LoaderState) => void;
  element: HTMLDivElement | null;
}

const LABELS: Record<LoaderState, string> = {
  loading: 'Loading',
  ready: 'Ready',
  // Some non-critical resource failed or timed out: say so instead of faking 100%.
  partial: 'Continuing',
};

export const LoadingIndicator = forwardRef<LoadingIndicatorHandle>(function LoadingIndicator(_, ref) {
  const root = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const value = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const announced = useRef(0);
  // Last values written: called every frame, it only touches the DOM when something changed.
  const written = useRef({ text: -1, fill: -1 });

  useImperativeHandle(ref, () => ({
    get element() {
      return root.current;
    },
    setValue(percent) {
      const p = Math.max(0, Math.min(100, Math.floor(percent)));
      // A tenth of a percent is finer than the line can show at any width.
      const f = Math.round(Math.max(0, Math.min(100, percent)) * 10) / 10;
      if (value.current && written.current.text !== p) value.current.textContent = `${String(p).padStart(2, '0')}%`;
      if (fill.current && written.current.fill !== f) fill.current.style.clipPath = `inset(0 ${100 - f}% 0 0)`;
      written.current = { text: p, fill: f };
      // Assistive tech hears coarse steps, not every frame.
      if (root.current && (p - announced.current >= 10 || p === 100)) {
        announced.current = p;
        root.current.setAttribute('aria-valuenow', String(p));
      }
    },
    setState(state) {
      if (label.current) label.current.textContent = LABELS[state];
      root.current?.setAttribute('data-state', state);
    },
  }));

  return (
    <div
      ref={root}
      className="loader"
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      data-state="loading"
    >
      <div className="loader__row">
        <span ref={label} className="loader__label">
          {LABELS.loading}
        </span>
        <span ref={value} className="loader__value">
          00%
        </span>
      </div>
      <div className="loader__track" aria-hidden="true">
        <div ref={fill} className="loader__fill" style={{ clipPath: 'inset(0 100% 0 0)' }} />
      </div>
    </div>
  );
});
