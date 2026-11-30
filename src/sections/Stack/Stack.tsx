import { useRef, type CSSProperties } from 'react';
import type { SectionProps } from '../../App';
import { Drawer } from '../../components/primitives/Drawer';
import { Tape } from '../../components/primitives/Print';
import { gsap, useGSAP } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/motion';
import { drawerOf, onDrawerEnter } from '../../lib/enter';
import { stack } from '../../data/profile';
import { stackLogos } from '../../data/stackLogos';
import './Stack.css';
import { Meme } from '../../components/primitives/Meme';

/**
 * STACK — a sheet of stickers, one for every tool he reaches for, taped over the scene like the rest of the site's
 * paper (About's sticker wall, Press's clippings). Each tool with a brand is a die-cut sticker with its real mark
 * (Simple Icons, CC0: scripts/stack-logos.mjs); an idea rather than a product (memory systems, CNNs) is a coloured
 * word sticker. Grouped under printed labels: Agents, Models, Frameworks, Infra, Data, Languages.
 */

const TONES = ['saffron', 'sky', 'lotus', 'mint', 'gold', 'lilac'] as const;
const TOTAL = stack.reduce((n, g) => n + g.items.length, 0);

/** a small fixed tilt for each sticker, so the sheet looks stuck by hand rather than typeset */
const tilt = (s: string) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997;
  return ((h % 5) - 2) * 0.9;
};
const pad = (n: number) => String(n).padStart(2, '0');

function Sticker({ name }: { name: string }) {
  const logo = stackLogos[name];
  return (
    <li className={`decal${logo ? '' : ' decal--word'}`} style={{ '--tilt': `${tilt(name)}deg` } as CSSProperties}>
      {logo && (
        <svg className="decal__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={{ fill: logo.color }}>
          <path d={logo.path} />
        </svg>
      )}
      {name}
    </li>
  );
}

export function Stack({ index }: SectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  // the title rises, the sheet is laid down, then the stickers go on one after another
  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      const drawer = drawerOf(root);
      if (!root || !drawer || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const head = q('.stack__title, .stack__sub');
      const sheet = q('.sheet');
      const stickers = q('.decal');
      gsap.set(head, { autoAlpha: 0, y: 24 });
      gsap.set(sheet, { autoAlpha: 0, y: 40, rotation: 2 });
      gsap.set(stickers, { autoAlpha: 0, scale: 0.6 });
      const play = contextSafe!(() => {
        gsap
          .timeline()
          .to(head, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'expoOut' }, 0)
          .to(sheet, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: 'expoOut' }, 0.1)
          .to(stickers, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.012, ease: 'back.out(2.2)', clearProps: 'scale' }, 0.4);
      });
      const trigger = onDrawerEnter(drawer, play);
      return () => trigger.kill();
    },
    { scope: rootRef }
  );

  return (
    <Drawer id="stack" index={index} label="Stack" className="stack">
      <div ref={rootRef} className="stack__root">
        <header className="stack__head">
          <h2 className="stack__title">Stack</h2>
          <p className="stack__sub">What I reach for.</p>
        </header>

        <div className="sheet">
          <Meme name="nerd" place="stack" />
          <Tape className="sheet__tape sheet__tape--l" rotate={-9} />
          <Tape className="sheet__tape sheet__tape--r" rotate={7} />
          <p className="sheet__head" aria-hidden="true">
            <span>Sticker sheet № 26</span>
            <span>{TOTAL} pcs · peel &amp; stick</span>
          </p>
          <div className="sheet__groups">
            {stack.map((g, i) => (
              <section key={g.group} className={`sheet__group sheet__group--${TONES[i % TONES.length]}`}>
                <h3 className="sheet__label">
                  <span aria-hidden="true">{pad(i + 1)}</span> {g.group}
                </h3>
                <ul className="sheet__stickers" aria-label={`${g.group}: ${g.items.length} tools`}>
                  {g.items.map((t) => (
                    <Sticker key={t} name={t} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
