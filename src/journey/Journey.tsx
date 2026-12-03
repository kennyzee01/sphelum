import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../design/motion';
import { PinnedJourney } from './PinnedJourney';
import { RailJourney } from './RailJourney';
import './journey.css';

/** Where the horizontal journey has room to breathe: a landscape desktop viewport. */
const PINNED_QUERY = '(min-width: 1024px) and (min-height: 600px)';

function usePinned() {
  const query = () => window.matchMedia(PINNED_QUERY).matches && !prefersReducedMotion();
  const [pinned, setPinned] = useState(query);
  useEffect(() => {
    const mq = window.matchMedia(PINNED_QUERY);
    const update = () => setPinned(query());
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return pinned;
}

/**
 * The case study journey. It opens with the closing statement; on desktop the screen
 * then pans right into a level of six case studies, the character leading the way
 * (PinnedJourney). Elsewhere, and with reduced motion, the levels sit in a rail you swipe
 * through (RailJourney).
 */
export default function Journey() {
  return usePinned() ? <PinnedJourney /> : <RailJourney />;
}
