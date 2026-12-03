import { useEffect, useRef, useState } from 'react';
import { CalendlyView } from './CalendlyView';
import { intro } from './content';
import { EnquiryFlow } from './EnquiryFlow';
import { Sent } from './Sent';
import './connect.css';

type View = 'intro' | 'call' | 'project' | 'sent';

interface ConnectModalProps {
  onClose: () => void;
}

/**
 * Let's connect: a modal with two ways in. Book a call opens the real Calendly booking
 * inside the modal; Tell me about your project is a short guided conversation that is
 * emailed on send. Each path can be left for the other, and the opening screen, at any
 * time; answers are kept until the enquiry is sent.
 */
export function ConnectModal({ onClose }: ConnectModalProps) {
  const dialog = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>('intro');

  // Modal: focus in, focus kept inside, Escape closes, the page behind stays still.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    // Locked on body, not html: body's overflow passes to the page scroller, which keeps its
    // place. Hiding html's overflow instead turns body into its own scroller and the
    // page jumps to the top.
    const page = document.body;
    const overflow = page.style.overflow;
    page.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialog.current) {
        const focusable = [...dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, textarea, iframe, [tabindex="0"]')].filter(
          (el) => el.offsetParent !== null,
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      page.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  // Each view takes focus at its heading, so it is announced and Tab starts from the top.
  useEffect(() => {
    dialog.current?.querySelector<HTMLElement>('[data-view-focus]')?.focus({ preventScroll: true });
  }, [view]);

  return (
    <div className="connect" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className="connect__panel" role="dialog" aria-modal="true" aria-labelledby="connect-title" data-view={view}>
        <header className="connect__bar">
          {view === 'intro' || view === 'sent' ? (
            <p className="c-meta connect__eyebrow">
              <span className="connect__dot" aria-hidden="true" />
              {intro.eyebrow}
            </p>
          ) : (
            <button type="button" className="connect__home" onClick={() => setView('intro')}>
              <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M12 6H5V3H3v2H2v1H1v2h1v1h1v2h2V8h7z" fill="currentColor" />
              </svg>
              All options
            </button>
          )}
          <button type="button" className="connect__close" onClick={onClose}>
            Close <span className="connect__esc">Esc</span>
          </button>
        </header>

        {view === 'intro' && <Intro onChoose={setView} />}
        {view === 'call' && <CalendlyView />}
        {view === 'project' && <EnquiryFlow onSent={() => setView('sent')} />}
        {view === 'sent' && <Sent onClose={onClose} />}
      </div>
    </div>
  );
}

function Intro({ onChoose }: { onChoose: (v: View) => void }) {
  return (
    <div className="connect__intro">
      <div className="connect__lead">
        <h2 id="connect-title" className="connect__headline" tabIndex={-1} data-view-focus>
          {intro.headline}
        </h2>
        <p className="connect__text">{intro.text}</p>
      </div>
      <div className="connect__paths">
        <PathButton index={1} {...intro.call} onClick={() => onChoose('call')} icon="call" />
        <PathButton index={2} {...intro.project} onClick={() => onChoose('project')} icon="project" />
      </div>
    </div>
  );
}

function PathButton(props: { index: number; title: string; text: string; meta: string; icon: 'call' | 'project'; onClick: () => void }) {
  return (
    <button type="button" className="connect__path" onClick={props.onClick}>
      <span className="connect__path-top">
        <span className="c-meta connect__path-num">{String(props.index).padStart(2, '0')}</span>
        <span className="connect__path-icon" aria-hidden="true">
          {props.icon === 'call' ? (
            <svg width="22" height="22" viewBox="0 0 16 16">
              <path d="M2 3h12v11H2zM3 6h10v7H3zM5 1h1v3H5zM10 1h1v3h-1zM5 8h2v2H5zM9 8h2v2H9z" fill="currentColor" fillRule="evenodd" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 16 16">
              <path d="M1 2h14v10H9l-4 3v-3H1zM2 3v8h4v2l2-2h6V3zM4 5h8v1H4zM4 8h5v1H4z" fill="currentColor" fillRule="evenodd" />
            </svg>
          )}
        </span>
      </span>
      <span className="connect__path-title">{props.title}</span>
      <span className="connect__path-text">{props.text}</span>
      <span className="connect__path-foot">
        <span className="c-meta">{props.meta}</span>
        <span className="connect__path-go" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <path d="M2 6h7V3h2v2h1v1h1v2h-1v1h-1v2H9V8H2z" fill="currentColor" />
          </svg>
        </span>
      </span>
    </button>
  );
}
