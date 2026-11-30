import { useCallback, useRef, useState } from 'react';
import type { SectionProps } from '../../App';
import { Drawer } from '../../components/primitives/Drawer';
import { gsap, useGSAP } from '../../lib/gsap';
import { drawerOf, onDrawerEnter } from '../../lib/enter';
import { useReducedMotion } from '../../lib/motion';
import { instagram, photos } from '../../data/photos';
import type { View } from './geometry';
import { Stage } from './Stage';
import { Lightbox, type LightboxState } from './Lightbox';
import './Photos.css';
import './Stage.css';
import './Lightbox.css';
import { Meme } from '../../components/primitives/Meme';

const byDate = [...photos].sort((a, b) => a.iso.localeCompare(b.iso));
const SPAN = `${byDate[0].date} — ${byDate[byDate.length - 1].date}`;
const HANDLE = `@${instagram.replace(/\/$/, '').split('/').pop()}`;

/** One way to see the roll now: round a colour wheel. (Stage still knows the line and the contact sheet.) */
const VIEW: View = 'wheel';
const noView = () => {};

/**
 * The Darkroom — Manas's photographs sorted round a colour wheel: hue around the wheel, saturation out from the grey
 * centre. Spin it, rest on a frame to preview it, open it in the viewer.
 */
export function Photos({ index }: SectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const view = VIEW;
  const [entered, setEntered] = useState(false);
  const [viewer, setViewer] = useState<LightboxState>(null);

  const open = useCallback((i: number, from: HTMLElement) => setViewer({ index: i, from }), []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const drawer = drawerOf(root);
      if (!root || !drawer) return;
      if (reduced) {
        setEntered(true);
        return;
      }
      gsap.set('[data-rise]', { y: 26, opacity: 0 });
      const trigger = onDrawerEnter(drawer, () => {
        gsap.to('[data-rise]', { y: 0, opacity: 1, duration: 0.8, ease: 'expoOut', stagger: 0.07 });
        setEntered(true);
      });
      return () => trigger.kill();
    },
    { scope: rootRef, dependencies: [reduced] }
  );

  return (
    <Drawer id="photos" index={index} label="Photos" className="photos">
      <div ref={rootRef} className="photos__room" data-view={view}>
        <div className="photos__safelight" aria-hidden="true" />
        <div className="tx tx-grain photos__grain" aria-hidden="true" />

        <header className="photos__head">
          <div className="photos__title-block">
            <Meme name="loading" place="photos" />
            <p className="photos__lamp" data-rise>
              <i className="photos__bulb loop" aria-hidden="true" />
              <span>Safelight on</span>
            </p>
            <h2 className="photos__title" data-rise>
              Darkroom
            </h2>
            <p className="photos__meta" data-rise>
              {photos.length} frames · {SPAN}
            </p>
          </div>
          <div className="photos__intro" data-rise>
            <p className="photos__lede">Things I stopped to photograph — Delhi, Daegu and the road between.</p>
            <div className="photos__controls">
              <a className="photos__insta" href={instagram} target="_blank" rel="noreferrer">
                More on Instagram <span aria-hidden="true">↗</span>
                <span className="photos__handle">{HANDLE}</span>
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </header>

        <Stage view={view} reduced={reduced} entered={entered} onView={noView} onOpen={open} />

        <Lightbox
          state={viewer}
          reduced={reduced}
          onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))}
          onClosed={() => setViewer(null)}
        />
      </div>
    </Drawer>
  );
}
