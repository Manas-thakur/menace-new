import { useSyncExternalStore } from 'react';

/** Whether a media query matches now, kept up to date: for things that shouldn't exist at all (fetch, load images,
 * run timers) where CSS would only hide them. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
