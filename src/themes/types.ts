import type { DeepLine } from '../data/deep';

/* A theme: the world behind the site. The sections float over it and carry no backgrounds of their own, so a
 * theme can swap the world without touching them: past the cover, the scene softens behind a veil (a blur and a
 * wash of colour) that keeps every section's words readable over it, bright scene or dark. Add one in src/themes
 * and list it in src/themes/index.tsx. */

export type Theme = {
  id: string;
  /** the Squishkit scene behind the whole site (src/vendor/squishkit/scenes) */
  scene: {
    name: string;
    look: 'crayon' | 'paper' | 'soft' | 'pixel';
    /** the scene follows the scroll (its shader reads uS): what floats in it drifts past, slower than the page */
    drift: boolean;
    /** the scene's light goes from morning to golden to night down the page (its shader reads uO) */
    dayCycle: boolean;
    /** what to call it in the credit, and where the credit links */
    label: string;
    credit: string;
    /** while it loads, the colour behind it */
    base: string;
  };
  /** behind the sections (not the cover), the scene blurs this many pixels and a wash of this colour is laid over it */
  veil: { blur: number; color: string; alpha: number };
  /** the cover: what the little pencil note says, and what turns up when the scene is touched (deep cut 02) */
  cover: {
    psst: string;
    touch: { title: string; where: string; hint: string; lines: DeepLine[]; source: string };
    description: string;
  };
};
