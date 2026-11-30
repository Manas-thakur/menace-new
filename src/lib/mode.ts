import { useSyncExternalStore } from 'react';

/* Light or dark. The choice is remembered in the visitor's own browser; index.html applies it to <html data-mode>
 * before the first paint, so a dark visit never flashes light. Dark turns the pond to night with its shimmer lines
 * glowing (SceneBackdrop → the pond shader) and dims the papers (tokens.css). */

export type Mode = 'light' | 'dark';
const KEY = 'tensorman:mode';

const read = (): Mode => (typeof document !== 'undefined' && document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light');
let mode: Mode = read();
const listeners = new Set<() => void>();

export function setMode(next: Mode) {
  if (next === mode) return;
  mode = next;
  document.documentElement.dataset.mode = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // storage unavailable: the choice lasts for this visit
  }
  listeners.forEach((fn) => fn());
}

export const toggleMode = () => setMode(mode === 'dark' ? 'light' : 'dark');
export const getMode = () => mode;

export function onMode(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useMode(): Mode {
  return useSyncExternalStore(onMode, getMode, () => 'light');
}
