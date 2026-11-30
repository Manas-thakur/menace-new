import { useSyncExternalStore } from 'react';

/* Light or dark. By itself it follows the visitor's own clock: dark from 7 pm to 6 am, light by day, changing over
 * while the page is open. The switch (in the dock and navbar) overrides it until the next change-over, then the clock
 * takes over again: going light at 10 pm holds until 6 am. The override is remembered in the visitor's own browser;
 * index.html works out the mode before the first paint (the same rule, kept in step with this file), so a dark visit
 * never flashes light. Dark turns the pond to night with its shimmer lines glowing (SceneBackdrop → the pond shader)
 * and dims the papers (tokens.css). */

export type Mode = 'light' | 'dark';
const KEY = 'tensorman:mode';
/** night, by the visitor's clock: from DUSK to DAWN (hours) */
const DUSK = 19;
const DAWN = 6;

export const isNight = (d = new Date()) => d.getHours() >= DUSK || d.getHours() < DAWN;

/** when the clock next changes over (6 am or 7 pm), in ms */
function nextChange(d = new Date()) {
  const t = new Date(d);
  t.setMinutes(0, 0, 0);
  if (d.getHours() < DAWN) t.setHours(DAWN);
  else if (d.getHours() < DUSK) t.setHours(DUSK);
  else {
    t.setDate(t.getDate() + 1);
    t.setHours(DAWN);
  }
  return t.getTime();
}

type Override = { mode: Mode; until: number };

function readOverride(): Override | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Override | null;
    return v && (v.mode === 'dark' || v.mode === 'light') && typeof v.until === 'number' && v.until > Date.now() ? v : null;
  } catch {
    return null;
  }
}

/** what the page should be now: the visitor's override while it lasts, else the clock */
const resolve = (): Mode => readOverride()?.mode ?? (isNight() ? 'dark' : 'light');

let mode: Mode = typeof document !== 'undefined' && document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light';
const listeners = new Set<() => void>();

function apply(next: Mode) {
  if (next === mode) return;
  mode = next;
  document.documentElement.dataset.mode = next;
  listeners.forEach((fn) => fn());
}

/** the switch: this mode until the clock next changes over */
export function setMode(next: Mode) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode: next, until: nextChange() } satisfies Override));
  } catch {
    // storage unavailable: the choice lasts for this visit
  }
  apply(next);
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

// keep up with the clock while the page is open (and when the tab comes back)
if (typeof window !== 'undefined') {
  apply(resolve());
  window.setInterval(() => apply(resolve()), 60_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) apply(resolve());
  });
}
