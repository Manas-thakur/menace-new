import type { Theme } from './types';

/* The pond: Squishkit's Lily pond, seen from above, in its doodle look. It drifts as the page scrolls and the day
 * goes by down the page. मानस is the mind, and the same word as the lake Mānasarovar: so the site is a pond. */
export const pond: Theme = {
  id: 'pond',
  scene: { name: 'pond', look: 'crayon', drift: true, dayCycle: true, label: 'pond', credit: 'https://squishkit.vercel.app/site/scenes.html#pond', base: 'var(--color-peacock)' },
  veil: { blur: 0, color: 'var(--color-night)', alpha: 0.3 },

  cover: {
    psst: 'psst, the pond is real. touch it ↗',
    description: 'A lily pond seen from above: koi gliding under the pads, water lilies, a frog and dragonflies.',
    touch: {
      title: 'The old pond',
      where: 'Side A · the pond',
      hint: 'Touch the water.',
      lines: [{ text: '古池や 蛙飛び込む 水の音', lang: 'ja' }, { text: 'The old pond. A frog jumps in. The sound of the water.' }],
      source: 'Matsuo Bashō, 1686: the best-known poem about a pond, and all of it is one splash.',
    },
  },

};
