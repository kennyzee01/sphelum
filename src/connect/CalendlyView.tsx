import { useEffect, useState } from 'react';
import { CALENDLY_URL } from './content';

/**
 * Book a call: Calendly's own booking page, embedded the way its inline widget embeds it
 * (an iframe with the embed parameters), so dates, times, details and Calendly's own
 * confirmation all happen here without leaving the portfolio. No script is loaded.
 */
export function CalendlyView() {
  const [loaded, setLoaded] = useState(false);
  const [booked, setBooked] = useState(false);

  const src = `${CALENDLY_URL}?${new URLSearchParams({
    embed_domain: location.host,
    embed_type: 'Inline',
    hide_gdpr_banner: '1',
    primary_color: '171815',
  })}`;

  // Calendly reports a finished booking to the page that embeds it.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://calendly.com') return;
      const event = (e.data as { event?: string } | null)?.event;
      if (event === 'calendly.event_scheduled') setBooked(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div className="connect__call">
      <div className="connect__call-head">
        <h2 id="connect-title" className="connect__question" tabIndex={-1} data-view-focus>
          Book a call
        </h2>
        <p className="connect__hint">
          {booked
            ? 'Booked. Calendly has sent the confirmation and invite to your email.'
            : 'Thirty minutes to talk it through. Pick a day and a time that suit you.'}
        </p>
      </div>
      <div className="connect__calendly" data-loaded={loaded || undefined}>
        {!loaded && (
          <p className="c-meta connect__loading" role="status">
            Loading available times…
          </p>
        )}
        <iframe src={src} title="Book a 30-minute call with Pelumi on Calendly" onLoad={() => setLoaded(true)} />
      </div>
      <p className="connect__call-foot">
        Trouble with the calendar?{' '}
        <a href={CALENDLY_URL} target="_blank" rel="noreferrer">
          Open it on Calendly
        </a>
      </p>
    </div>
  );
}
