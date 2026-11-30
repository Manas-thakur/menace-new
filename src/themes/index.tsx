import { pond } from './pond';
import type { Theme } from './types';

export type { Theme } from './types';

/* The themes the site can wear. One is worn at a time: the default, or ?theme=<id>. To look at the sections over
 * any other Squishkit scene, ?scene=<name> swaps just the scene (src/vendor/squishkit/scenes, e.g. meadow, starry,
 * snowy, lavender). The scene's own drift and day cycle stay off for a borrowed scene. */
export const THEMES: Record<string, Theme> = { pond };
export const DEFAULT_THEME = 'pond';

function resolve(): Theme {
  const p = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const base = THEMES[p.get('theme') ?? ''] ?? THEMES[DEFAULT_THEME];
  const scene = p.get('scene');
  if (!scene || scene === base.scene.name) return base;
  return { ...base, scene: { ...base.scene, name: scene, drift: false, dayCycle: false, label: scene, credit: 'https://squishkit.vercel.app/site/scenes.html' } };
}

/** the theme this page is wearing */
export const theme: Theme = resolve();

