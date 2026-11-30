// Deep cuts — messages pressed into the record.
// Side A is what I show. Side B is what I mean.
//
// Each cut lives somewhere in the design and is found by looking closely. Every
// line here is either my own words (from my posts), a proverb or a public-domain
// classic in its original language with a free translation, or a plain fact about
// the object it is hidden in. Rewrite anything — the site reads it from here.

import { theme } from '../themes';

export type DeepLang = 'en' | 'hi' | 'sa' | 'ko' | 'ja';

export type DeepLine = { text: string; lang?: DeepLang };

export type DeepCut = {
  /** Stable key, remembered in the visitor's browser once found. */
  id: string;
  /** Track number on Side B's liner notes. */
  no: number;
  title: string;
  /** Which part of the record it is pressed into. */
  where: string;
  /** Shown in the liner notes while the cut is still hidden. */
  hint: string;
  /** The message: original language first, translation after. */
  lines: DeepLine[];
  /** Who said it, and why it lives where it does. */
  source: string;
};

export const sides = {
  a: 'Side A is what I show.',
  b: 'Side B is what I mean.',
};

/* As pressed. What the cover's scene holds when touched (cut 02) is the theme's (src/themes): see deepCuts below. */
const pressed: DeepCut[] = [
  {
    id: 'mind',
    no: 1,
    title: 'मानस',
    where: 'Side A · the name',
    hint: 'Linger on the name.',
    lines: [{ text: 'मानस', lang: 'sa' }, { text: 'Sanskrit for the mind.' }, { text: 'I build the other kind.' }],
    source: 'Sanskrit mānasa, “of the mind” — the same word as the lake Mānasarovar.',
  },
  {
    id: 'pond',
    no: 2,
    title: 'The old pond',
    where: 'Side A · the pond',
    hint: 'Touch the water.',
    lines: [{ text: '古池や 蛙飛び込む 水の音', lang: 'ja' }, { text: 'The old pond. A frog jumps in. The sound of the water.' }],
    source: 'Matsuo Bashō, 1686: the best-known poem about a pond, and all of it is one splash.',
  },
  {
    id: 'slowly',
    no: 3,
    title: 'Slowly',
    where: 'The Build Log · the coffee cat',
    hint: 'Wait for the coffee.',
    lines: [
      { text: 'धीरे धीरे रे मना, धीरे सब कुछ होय।', lang: 'hi' },
      { text: 'माली सींचे सौ घड़ा, ऋतु आए फल होय॥', lang: 'hi' },
      { text: 'Slowly, O mind — everything comes slowly. The gardener may pour a hundred pots; the fruit comes in its season.' },
    ],
    source: 'Kabir, fifteenth century. He calls the mind “mana”.',
  },
  {
    id: 'frequency',
    no: 4,
    title: 'The quiet frequency',
    where: 'Projects · the end of the dial',
    hint: 'Turn the dial as far as it goes.',
    lines: [
      { text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।', lang: 'sa' },
      { text: 'Your right is to the work alone — never to its fruits.' },
    ],
    source: 'Bhagavad Gita 2.47, broadcast on 108.0 — where the FM band ends, and the number of beads on a mala.',
  },
  {
    id: 'step',
    no: 5,
    title: 'One step',
    where: 'Work · the first job',
    hint: 'Find where it all began.',
    lines: [{ text: '천 리 길도 한 걸음부터', lang: 'ko' }, { text: 'Even a thousand-li road begins with a single step.' }],
    source: 'Korean proverb, stamped on the sleeve of my first job. Delhi to Daegu to Palo Alto was walked the same way.',
  },
  {
    id: 'deadwax',
    no: 6,
    title: 'Dead wax',
    where: 'Side B · the run-out groove',
    hint: 'Look between the last groove and the label.',
    lines: [{ text: 'Thank you for listening this far.' }],
    source: 'Etched in the run-out groove, where mastering engineers have always signed their records.',
  },
  {
    id: 'hidden',
    no: 7,
    title: 'Hidden track',
    where: 'Side B · the centre hole',
    hint: 'Every record has a hole in the middle.',
    lines: [{ text: 'sometimes i think the sheep had it right. they wake with the sun, follow the hills, and never have to explain themselves to anyone.' }],
    source: 'Manas, on Instagram.',
  },
];

/** The cuts, with the theme's own poem for its scene. */
export const deepCuts: DeepCut[] = pressed.map((c) => (c.id === 'pond' ? { ...c, ...theme.cover.touch } : c));

export const deepCut = (id: string) => deepCuts.find((c) => c.id === id)!;

/** The language of a cut's title, from its own script — "Slowly" is English even
 *  though its message is Hindi; "मानस" takes the language of its first line. */
export function titleLang(c: DeepCut): DeepLang | undefined {
  if (c.title === c.lines[0].text) return c.lines[0].lang === 'en' ? undefined : c.lines[0].lang;
  if (/[ऀ-ॿ]/.test(c.title)) return 'hi';
  if (/[ᄀ-ᇿ가-힯]/.test(c.title)) return 'ko';
  return undefined;
}
