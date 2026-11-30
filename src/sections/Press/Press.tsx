import { useRef } from 'react';
import type { SectionProps } from '../../App';
import { Drawer } from '../../components/primitives/Drawer';
import { Tape, TornEdge } from '../../components/primitives/Print';
import { briefs, clippings, profile, type Clipping } from '../../data/profile';
import { gsap, useGSAP } from '../../lib/gsap';
import { drawerOf, onDrawerEnter } from '../../lib/enter';
import { prefersReducedMotion } from '../../lib/motion';
import { DohaCut } from './DohaCut';
import './Press.css';

// Hand-placed collage: each cut-out sits a little askew, tape laid at its own angle.
const TILT = [-1.2, 1.8, -2.2, 1.4, -1, 2.2, -1.6, 1.1, -2];
const TAPE = [-4, 3, -2.5, 5, -3.5, 2, -5, 3.5, -2];
const at = <T,>(list: T[], i: number) => list[i % list.length];
const HANDLE = profile.handle;

/** A scissor cut: four edges, each a few straight snips at slightly different angles, never a clean rectangle. */
function cut(seed: number) {
  let s = (seed * 7919 + 104729) % 233280;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const p: string[] = [];
  const f = (n: number) => n.toFixed(2);
  for (let i = 0; i < 5; i++) p.push(`${f((i / 5) * 100)}% ${f(r() * 1.3)}%`);
  for (let i = 0; i < 6; i++) p.push(`${f(100 - r() * 1.1)}% ${f((i / 6) * 100)}%`);
  for (let i = 0; i < 5; i++) p.push(`${f(100 - (i / 5) * 100)}% ${f(100 - r() * 1.3)}%`);
  for (let i = 0; i < 6; i++) p.push(`${f(r() * 1.1)}% ${f(100 - (i / 6) * 100)}%`);
  return `polygon(${p.join(', ')})`;
}

/** One story, cut out of the paper: the page's running head, the headline and its deck, a photo in halftone, the
 *  story opening on its dateline, and where it was first told. */
function ClippingCard({ item, lead, order }: { item: Clipping; lead: boolean; order: number }) {
  return (
    <article
      className={`clip ${lead ? 'clip--lead' : ''} ${item.photo ? 'clip--photo' : ''} clip--${item.id}`}
      style={{ ['--tilt' as string]: `${at(TILT, order)}deg` }}
      aria-labelledby={`clip-${item.id}`}
    >
      <Tape className="clip__tape" rotate={at(TAPE, order)} />
      <div className="clip__paper" style={{ clipPath: cut(order + 3) }}>
        <span className="tx tx-grain" aria-hidden="true" />
        <p className="clip__folio" aria-hidden="true">
          <span>The Kulhad Times</span>
          <span>{item.date}</span>
          <span>Page {order * 3 + 1}</span>
        </p>
        <p className="clip__kicker">
          <span className="visually-hidden">Filed under </span>
          {item.tag}
        </p>
        <h3 className="clip__headline" id={`clip-${item.id}`}>
          {item.headline}
        </h3>
        {item.deck && <p className="clip__deck">{item.deck}</p>}
        {item.photo && (
          <figure className="clip__photo">
            <img src={item.photo.src} alt={item.photo.alt} loading="lazy" decoding="async" style={{ objectPosition: item.photo.at }} />
            <figcaption>
              {item.photo.caption} <span>Photo: {HANDLE}</span>
            </figcaption>
          </figure>
        )}
        <p className="clip__body">
          <span className="clip__place">{item.place} —</span> {item.body}
        </p>
        <p className="clip__source">
          {item.href ? (
            <a href={item.href} target="_blank" rel="noreferrer">
              {item.source} <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ) : (
            <>— {item.source}</>
          )}
        </p>
      </div>
    </article>
  );
}

/** "In brief" exists twice: pinned beside the pour on wide screens, in the collage
 * flow elsewhere. CSS shows exactly one; display:none keeps the other out of the a11y tree. */
function BriefCard({ order, placement }: { order: number; placement: 'pinned' | 'flow' }) {
  const titleId = `clip-brief-${placement}`;
  return (
    <aside className={`clip clip--brief clip--${placement}`} style={{ ['--tilt' as string]: `${at(TILT, order)}deg` }} aria-labelledby={titleId}>
      <Tape className="clip__tape" rotate={at(TAPE, order)} />
      <div className="clip__paper" style={{ clipPath: cut(order + 11) }}>
        <span className="tx tx-grain" aria-hidden="true" />
        <h3 className="clip__brief-title" id={titleId}>
          In brief
        </h3>
        <ul className="clip__brief-list">
          {briefs.map((b) => {
            const c = b.indexOf(': ');
            return (
              <li key={b}>
                {c > 0 ? (
                  <>
                    <strong>{b.slice(0, c + 1)}</strong> {b.slice(c + 2)}
                  </>
                ) : (
                  b
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

export function Press({ index }: SectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const drawer = drawerOf(root);
      if (!root || !drawer || prefersReducedMotion()) return;

      const title = root.querySelector('.press__title-text');
      const lines = root.querySelectorAll('.press__hindi, .press__dateline, .press__tagline');
      const art = root.querySelector('.press__art-figure');
      // Only the clippings rendered at this width join the stagger; lead lands first, "In brief" last
      // (the pinned brief sits earlier in the DOM, inside the art column).
      const clips = gsap.utils
        .toArray<HTMLElement>('.clip', root)
        .filter((c) => c.offsetParent !== null)
        .sort((a, b) => Number(a.classList.contains('clip--brief')) - Number(b.classList.contains('clip--brief')));
      const tapes = clips.map((c) => c.querySelector('.clip__tape'));

      gsap.set(title, { clipPath: 'inset(100% -6% -20% -6%)', yPercent: 28 });
      gsap.set(lines, { opacity: 0, y: 14 });
      gsap.set(art, { opacity: 0, scale: 1.05, rotate: -2.5, y: 30, transformOrigin: '50% 85%' });
      gsap.set(clips, { opacity: 0, scale: 0.92, y: 8 });
      gsap.set(tapes, { scaleX: 0, transformOrigin: '0% 50%' });

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expoOut' } });
      tl.to(title, { clipPath: 'inset(-20% -6% -20% -6%)', yPercent: 0, duration: 0.85, clearProps: 'clipPath,transform' }, 0)
        .to(lines, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity' }, 0.18)
        .to(art, { opacity: 1, scale: 1, rotate: 0, y: 0, duration: 0.8, ease: 'slap', clearProps: 'transform,opacity' }, 0.12);

      clips.forEach((clip, i) => {
        const at = 0.32 + i * 0.07;
        tl.to(clip, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'riot', clearProps: 'transform,opacity' }, at);
        if (tapes[i]) tl.to(tapes[i], { scaleX: 1, duration: 0.28, ease: 'riot', clearProps: 'transform' }, at + 0.22);
      });

      const st = onDrawerEnter(drawer, () => tl.play());
      return () => st.kill();
    },
    { scope: rootRef }
  );

  const [lead, ...rest] = clippings;

  return (
    <Drawer id="press" index={index} label="Press" className="press">
      <div ref={rootRef} className="press__root">
        <div className="tx tx-mandala press__mandala" aria-hidden="true" />
        <TornEdge className="press__torn" seed={23} teeth={54} depth={34} />

        <header className="press__masthead">
          <div className="press__title-row">
            <h2 className="press__title">
              <span className="press__title-text">The Kulhad Times</span>
            </h2>
            <p className="press__hindi" lang="hi" aria-hidden="true">
              कुल्हड़ टाइम्स
            </p>
          </div>
          <p className="press__dateline">
            <span>Vol. 26</span>
            <span>Delhi NCR</span>
            <span>October 2026</span>
            <span>Price: one cutting chai</span>
          </p>
          <p className="press__tagline">All the builds that are fit to print</p>
        </header>

        <div className="press__art">
          {/* The kulhad's drawing is aria-hidden inside; the cup itself is a control (deep cut "Slowly"). */}
          <div className="press__art-figure">
            <DohaCut />
          </div>
          <BriefCard order={rest.length + 1} placement="pinned" />
        </div>

        <div className="press__collage">
          <ClippingCard item={lead} lead order={0} />
          {rest.map((item, i) => (
            <ClippingCard key={item.id} item={item} lead={false} order={i + 1} />
          ))}
          <BriefCard order={rest.length + 1} placement="flow" />
        </div>
      </div>
    </Drawer>
  );
}
