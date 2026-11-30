import { useMode } from '../../lib/mode';
import './Meme.css';

/** The meme stickers around the site: a real cat meme (public/memes), die-cut, with a rage-bait caption on a paper
 * label. Decorative: hidden from screen readers, loaded only as it comes near, and still (no animation). Each sits
 * where its `place` class puts it (Meme.css), inside a section's own element. A caption can differ by light and dark
 * mode, so the joke fits what the visitor is looking at. */
export const MEMES = {
  nerd: { src: '/memes/nerd.webp', w: 340, h: 334, caption: '☝️🤓 Um, actually, HTML is a programming language.' },
  thumbsup: { src: '/memes/thumbsup.webp', w: 312, h: 340, caption: 'Works on my machine 👍' },
  crying: { src: '/memes/crying.webp', w: 310, h: 340, caption: 'Me reading the code I wrote last week.' },
  watch: { src: '/memes/watch.webp', w: 323, h: 340, caption: 'Still haven’t sent that email?' },
  loading: { src: '/memes/loading.webp', w: 340, h: 339, caption: 'Loading a personality…' },
  huh: { src: '/memes/huh.webp', w: 340, h: 303, caption: { light: 'You still use light mode?', dark: 'Huh? Who turned off the lights?' } },
  begging: { src: '/memes/begging.webp', w: 304, h: 340, caption: 'Please ⭐ my GitHub repos.' },
  typing: { src: '/memes/typing.webp', w: 340, h: 256, caption: 'git push --force on a Friday.' },
} as const;

export type MemeName = keyof typeof MEMES;

export function Meme({ name, place }: { name: MemeName; place: string }) {
  const m = MEMES[name];
  const mode = useMode();
  const caption = typeof m.caption === 'string' ? m.caption : m.caption[mode];
  return (
    <figure className={`meme meme--${place}`} aria-hidden="true">
      <img src={m.src} width={m.w} height={m.h} alt="" loading="lazy" decoding="async" draggable={false} />
      <figcaption className="meme__caption">{caption}</figcaption>
    </figure>
  );
}
