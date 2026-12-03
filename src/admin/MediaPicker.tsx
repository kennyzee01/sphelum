/** `await pickMedia('image')` opens the library as a picker; <PickerHost/> draws it. */

import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { Media } from './api';
import { MediaLibrary } from './Media';

type Request = { accept: 'image' | 'video'; responsive?: boolean; resolve: (m: Media | null) => void };

let current: Request | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

export function pickMedia(accept: 'image' | 'video', responsive?: boolean): Promise<Media | null> {
  current?.resolve(null);
  return new Promise((resolve) => {
    current = { accept, responsive, resolve };
    emit();
  });
}

const close = (m: Media | null) => {
  const r = current;
  current = null;
  emit();
  r?.resolve(m);
};

export function PickerHost() {
  const req = useSyncExternalStore(
    (s) => (subs.add(s), () => void subs.delete(s)),
    () => current,
  );
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (req) ref.current?.showModal();
  }, [req]);
  if (!req) return null;
  return (
    <dialog ref={ref} className="ad-dialog ad-dialog--wide" onCancel={(e) => (e.preventDefault(), close(null))} aria-label={`Choose ${req.accept === 'video' ? 'a video' : 'a picture'}`}>
      <div className="ad-dialog__bar">
        <h2 className="ad-dialog__title">Choose {req.accept === 'video' ? 'a video' : 'a picture'}</h2>
        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => close(null)}>
          Cancel
        </button>
      </div>
      <MediaLibrary pick={{ accept: req.accept, responsive: req.responsive, onPick: (m) => close(m) }} />
    </dialog>
  );
}
