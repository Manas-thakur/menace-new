import { useRef, useState, type KeyboardEvent } from 'react';
import type { SectionProps } from '../../App';
import { Drawer } from '../../components/primitives/Drawer';
import { stations } from '../../data/profile';
import { deepCut } from '../../data/deep';
import { discover } from '../../lib/deep';
import { gsap, useGSAP } from '../../lib/gsap';
import { SplitText } from '../../lib/split';
import { Draggable } from '../../lib/drag';
import { drawerOf, onDrawerEnter } from '../../lib/enter';
import { prefersReducedMotion } from '../../lib/motion';
import { FMAX, FMIN, Radio, scaleX } from './Radio';
import { StationCard } from './StationCard';
import './Projects.css';
import './Radio.css';
import { Meme } from '../../components/primitives/Meme';

/* Knob travel: two full turns sweep the whole band. */
const TURN = 720;
const rotToFreq = (r: number) => FMIN + (r / TURN) * (FMAX - FMIN);
const freqToRot = (f: number) => ((f - FMIN) / (FMAX - FMIN)) * TURN;
const needleX = (f: number) => scaleX(f) - scaleX(FMIN);
const LAST = stations.length - 1;
const pad = (n: number) => String(n).padStart(2, '0');

/* Deep cut: a hidden station at 108.0, the very end of the band (and the number
 * of beads on a mala). It has no mark, no label and no place in the prev/next
 * cycle; it answers to the knob turned all the way, End, ArrowRight past the last
 * station, or a click on the very end of the scale. */
const SECRET = stations.length;
const SECRET_FREQ = FMAX;
/** Released past this point, the knob settles on the hidden station. */
const SECRET_ZONE = 107.6;
const quietCut = deepCut('frequency');
const freqOf = (i: number) => (i === SECRET ? SECRET_FREQ : stations[i].freq);

const nearest = (f: number) => {
  let best = 0;
  stations.forEach((s, i) => {
    if (Math.abs(s.freq - f) < Math.abs(stations[best].freq - f)) best = i;
  });
  return { index: best, distance: Math.abs(stations[best].freq - f) };
};

const valueTextFor = (i: number) => `${freqOf(i).toFixed(1)} FM — ${i === SECRET ? quietCut.title : stations[i].name}`;

export function Projects({ index }: SectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const grilleRef = useRef<SVGGElement>(null);
  const readoutRef = useRef<SVGTextElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const staticRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dragRef = useRef<Draggable | null>(null);

  const [current, setCurrent] = useState(0);
  const [tuning, setTuning] = useState(false);
  const [live, setLive] = useState(() => prefersReducedMotion());
  const currentRef = useRef(0);
  const freqRef = useRef(stations[0].freq);

  const show = (i: number) => {
    currentRef.current = i;
    setCurrent(i);
  };

  /** Needle, readout and slider value follow a frequency (knob optional: Draggable owns it mid-drag). */
  const paint = (f: number, moveKnob: boolean) => {
    freqRef.current = f;
    gsap.set(needleRef.current, { x: needleX(f) });
    if (moveKnob) gsap.set(knobRef.current, { rotation: freqToRot(f) });
    if (readoutRef.current) readoutRef.current.textContent = f.toFixed(1);
    knobRef.current?.setAttribute('aria-valuenow', f.toFixed(1));
  };

  const { contextSafe } = useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      paint(stations[0].freq, true);

      // ── Tuning knob: drag passes through stations like a real dial; release snaps.
      const [drag] = Draggable.create(knobRef.current, {
        type: 'rotation',
        bounds: { minRotation: 0, maxRotation: TURN },
        onPress() {
          // Draggable cancels the pointer's default, which would otherwise focus the
          // knob; focus it ourselves so the arrow, Home and End keys work after a click.
          knobRef.current?.focus({ preventScroll: true });
          setTuning(true);
          setLive(false);
        },
        onDrag() {
          const f = rotToFreq(this.rotation);
          paint(f, false);
          const { index: n, distance } = nearest(f);
          if (distance < 0.35 && n !== currentRef.current) show(n);
        },
        onRelease() {
          const f = freqRef.current;
          settle(f > SECRET_ZONE ? SECRET : nearest(f).index);
        },
      });
      dragRef.current = drag;

      // the entrance only with a mouse and full motion: on a phone the section is simply there
      if (reduced || window.matchMedia('(pointer: coarse)').matches) return () => drag.kill();

      // ── Entrance: outline draws, needle seeks across the band and locks, title lands.
      const root = rootRef.current!;
      const draws = root.querySelectorAll<SVGGeometryElement>('.radio .draw');
      const fades = root.querySelectorAll('.radio__scale, .radio__slat, .radio__knob, .radio__eq, .radio__live-text, .radio__readout, .radio__tiny, .radio__brand');
      const split = SplitText.create(titleRef.current, { type: 'chars' });
      const lower = root.querySelectorAll('.projects__sub, .radio__note');
      const cardWrap = root.querySelector('.station-wrap');

      gsap.set(draws, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(fades, { opacity: 0 });
      gsap.set(split.chars, { yPercent: -120, opacity: 0 });
      gsap.set(lower, { opacity: 0, y: 18 });
      gsap.set(cardWrap, { clipPath: 'inset(100% 0% 0% 0%)', y: 40 });
      paint(FMIN, true);

      const trigger = onDrawerEnter(drawerOf(root)!, () => {
        const seek = { f: FMIN };
        gsap
          .timeline({ defaults: { ease: 'expoOut' }, onComplete: () => setLive(true) })
          .to(draws, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut', stagger: 0.015 }, 0)
          .to(fades, { opacity: 1, duration: 0.5, stagger: 0.03 }, 0.45)
          .to(split.chars, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.045, ease: 'riot' }, 0.05)
          .to(lower, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06 }, 0.35)
          .to(cardWrap, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 0.95, clearProps: 'clipPath' }, 0.25)
          .to(seek, { f: 105.6, duration: 0.55, ease: 'power2.inOut', onUpdate: () => paint(seek.f, true) }, 0.2)
          .to(seek, { f: stations[0].freq, duration: 0.6, onUpdate: () => paint(seek.f, true) }, 0.75)
          .add(() => drag.update(), 1.3);
      });

      return () => {
        trigger.kill();
        drag.kill();
        split.revert();
      };
    },
    { scope: rootRef }
  );

  /** Tune to station `n`: the needle, knob and list go straight there, no animation (it should feel instant, on a
   * phone too). */
  const settle = contextSafe((n: number) => {
    paint(freqOf(n), true);
    show(n);
    dragRef.current?.update();
    setTuning(false);
    setLive(true);
    // found only once it locks on — never on load, never mid-drag
    if (n === SECRET) discover(quietCut.id);
  });

  /** Slider keys. Past the last station lies the end of the band. */
  const onKnobKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = currentRef.current;
    const up = i >= LAST ? SECRET : i + 1;
    const down = i === SECRET ? LAST : Math.max(0, i - 1);
    const map: Record<string, number> = {
      ArrowRight: up,
      ArrowUp: up,
      PageUp: up,
      ArrowLeft: down,
      ArrowDown: down,
      PageDown: down,
      Home: 0,
      End: SECRET,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    const n = map[e.key];
    if (n !== i) settle(n);
  };

  const onAir = current === SECRET;

  return (
    <Drawer id="projects" index={index} label="Projects" className="projects">
      <div className="projects__root" ref={rootRef}>
        <div className="projects__stage">
          <header className="projects__head">
            <h2 className="projects__title" ref={titleRef}>
              Projects
            </h2>
            <p className="projects__sub">Tune into the builds.</p>
          </header>

          <div className="projects__radio">
            <Meme name="thumbsup" place="projects" />
            <Radio
              stations={stations}
              current={current}
              valueNow={freqOf(current)}
              valueText={valueTextFor(current)}
              knobRef={knobRef}
              needleRef={needleRef}
              grilleRef={grilleRef}
              readoutRef={readoutRef}
              live={live}
              quiet={onAir}
              onMark={(i) => settle(i)}
              onEnd={() => settle(SECRET)}
              onKnobKey={onKnobKey}
            />
          </div>

          {/* every project at once, a list beside the radio: tune to one (with the knob, or by picking its row) and
              its row opens to say more. The hidden station still has its own card. */}
          <div className="station-wrap">
            {onAir ? (
              <StationCard
                station={null}
                secret={{ cut: quietCut, freq: SECRET_FREQ }}
                tuning={tuning}
                artRef={artRef}
                bodyRef={bodyRef}
                staticRef={staticRef}
              />
            ) : (
              <div className={`projlist ${tuning ? 'is-tuning' : ''}`} id="projects-station">
                <ol className="projlist__list">
                  {stations.map((s, i) => {
                    const on = i === current;
                    return (
                      <li key={s.id} className={`projlist__row ${on ? 'is-on' : ''}`}>
                        <button
                          type="button"
                          className="projlist__head"
                          aria-expanded={on}
                          aria-controls={`track-${s.id}`}
                          onClick={() => (on ? undefined : settle(i))}
                        >
                          <span className="projlist__no" aria-hidden="true">
                            {pad(i + 1)}
                          </span>
                          <span className="projlist__name">{s.name}</span>
                          <span className="projlist__freq" aria-hidden="true">
                            {s.freq.toFixed(1)}
                          </span>
                        </button>
                        {on && (
                          <div id={`track-${s.id}`} className="projlist__body" ref={bodyRef}>
                            <p className="projlist__kicker">{s.kicker}</p>
                            <ul className="projlist__points">
                              {s.points.map((p) => (
                                <li key={p}>{p}</li>
                              ))}
                            </ul>
                            <div className="projlist__foot">
                              <ul className="projlist__stack" aria-label="Built with">
                                {s.stack.map((t) => (
                                  <li key={t}>{t}</li>
                                ))}
                              </ul>
                              {s.links.length > 0 && (
                                <p className="projlist__links">
                                  {s.links.map((l) => (
                                    <a
                                      key={l.href}
                                      href={l.href}
                                      target="_blank"
                                      rel="noreferrer"
                                      aria-label={`${s.name} on ${l.label} (opens in a new tab)`}
                                    >
                                      {l.label} <span aria-hidden="true">↗</span>
                                    </a>
                                  ))}
                                </p>
                              )}
                            </div>
                            {s.credit && <p className="projlist__credit">{s.credit}</p>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
