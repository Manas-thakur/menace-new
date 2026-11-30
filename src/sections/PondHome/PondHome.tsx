import { useEffect, useMemo, useState } from 'react';
import type { SectionProps } from '../../App';
import { Drawer } from '../../components/primitives/Drawer';
import { flags, prefersReducedMotion } from '../../lib/motion';
import { scrollToSection } from '../../lib/scroll';
import { INTRO_DONE } from '../../lib/intro';
import { profile } from '../../data/profile';
import { deepCut } from '../../data/deep';
import { discover } from '../../lib/deep';
import { useDelhiSky, type Sky } from '../../lib/delhiSky';
import { useReveal } from '../Hero/useReveal';
import { theme } from '../../themes';
import { DesktopIcons, MenuBar, NowPlaying } from './Desktop';
import { GitHubWidget, PhotoStack } from './Widgets';
import { useMedia } from '../../lib/media';
import './PondHome.css';
import { Meme } from '../../components/primitives/Meme';

/* Side A — मानस, the mind, the same word as the lake Mānasarovar: so the home page is a pond.
 * Squishkit's Lily pond (src/vendor/squishkit, MIT), in its doodle look, fixed behind the whole site (PondBackdrop):
 * koi gliding under the pads, water lilies, a frog, dragonflies, ripples. Over it, a note pinned to the page:
 * a taped card with the name and the line, a sticky note for right now, pencil marks in the margin. Touch the water and an old poem surfaces. */

const SKY_MARK: Record<Sky, string> = { night: '☾', dawn: '◐', day: '☀', dusk: '◑' };

function useLocalTime(timeZone: string) {
  const fmt = useMemo(() => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }), [timeZone]);
  const [time, setTime] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt.format(new Date())), 15_000);
    return () => window.clearInterval(id);
  }, [fmt]);
  return time;
}

export function PondHome({ index }: SectionProps) {
  const [intro] = useState(() => !flags.noIntro && !prefersReducedMotion());
  const [introDone, setIntroDone] = useState(() => !intro);
  const [poem, setPoem] = useState(false);
  const time = useLocalTime(profile.timeZone);
  // the widgets only where they're shown (Widgets.css): hidden, they'd still fetch GitHub and cycle photos
  const widgets = useMedia('(min-width: 75rem) and (min-height: 40rem)');
  const prints = useMedia('(min-width: 88rem) and (min-height: 50rem)');
  const { sky } = useDelhiSky();

  // Deep cut 01 — rest on the name (or tap it): Manas turns to मानस and says what it means.
  const mind = deepCut('mind');
  const name = useReveal(() => discover('mind'), { linger: 3200, enabled: introDone });
  const oldPond = deepCut('pond');

  useEffect(() => {
    if (!intro) return;
    const id = window.setTimeout(() => {
      setIntroDone(true);
      window.dispatchEvent(new Event(INTRO_DONE));
    }, 900);
    return () => window.clearTimeout(id);
  }, [intro]);

  // Deep cut 02 — touch the water: Bashō's old pond.
  useEffect(() => {
    if (!poem) return;
    const id = window.setTimeout(() => setPoem(false), 7000);
    return () => window.clearTimeout(id);
  }, [poem]);
  const touch = () => {
    discover('pond');
    setPoem(true);
  };

  const go = (id: string) => (e: { preventDefault: () => void }) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <Drawer id="top" index={index} label="Introduction" className="pondhome">
      <div className={`pondhome__stage ${intro ? 'is-intro' : ''}`}>
        {/* the pond itself is behind the whole site (PondBackdrop); this is the water you can touch on the cover */}
        <div className="pondhome__water" aria-hidden="true" onClick={touch} />
        <p className="visually-hidden">{theme.cover.description}</p>

        {/* the cover is a desktop: the pond its wallpaper, a menu bar on top, icons down the right, the navbar its dock */}
        <MenuBar />
        <Meme name="typing" place="cover" />
        <DesktopIcons />
        <NowPlaying />
        {/* live GitHub beside the icons, a stack of instant prints under it */}
        {widgets && (
          <div className="desk-widgets">
            <GitHubWidget />
            {prints && <PhotoStack />}
          </div>
        )}

        {/* A note pinned over the pond: taped card, a sticky note, pencil marks in the margin. */}
        <div className="pondhome__note">
          <span className="pondhome__tape" aria-hidden="true" />

          <aside className="pondhome__sticky" aria-label="Right now">
            <span className="pondhome__sticky-head">right now →</span>
            <span>
              AI infra &amp; agent harnesses at{' '}
              <span className="pondhome__sticky-org">
                <img src="/logos/ocally.svg" alt="" width="16" height="16" decoding="async" />
                Ocally
              </span>
            </span>
            <span className="pondhome__sticky-time">
              Delhi {time} <span aria-hidden="true">{SKY_MARK[sky]}</span>
            </span>
          </aside>

          <div className="pondhome__name-wrap">
            <p className="pondhome__hi" aria-hidden="true">
              hi, I’m
              <svg className="pondhome__arrow" viewBox="0 0 64 40" focusable="false">
                <path d="M3 5C17 6 33 14 46 30" />
                <path d="M36 27L46 30L47 19" />
              </svg>
            </p>
            <h1 className="pondhome__name" aria-label={`${profile.first} ${profile.last}`} data-open={name.open || undefined}>
              <span className="pondhome__first" aria-hidden="true" onClick={name.toggle} {...name.pointer}>
                <svg className="pondhome__swipe" viewBox="0 0 120 30" preserveAspectRatio="none" focusable="false">
                  <path d="M3 13C31 8 76 9 117 5L118 21C79 26 39 23 5 27Z" />
                </svg>
                {/* only the word that's showing takes up room, so the swipe and "Thakur" follow it */}
                {name.open ? (
                  <span key="deva" className="pondhome__deva" lang="sa">
                    {mind.lines[0].text}
                  </span>
                ) : (
                  <span key="latin" className="pondhome__latin">
                    {profile.first}
                  </span>
                )}
              </span>{' '}
              <span aria-hidden="true">{profile.last}</span>
            </h1>
            <button type="button" className="pondhome__sr-btn" aria-expanded={name.open} aria-controls="pondhome-tag" onClick={name.toggle}>
              What does “{profile.first}” mean?
            </button>
            {/* the meaning opens in its own room under the name, pushing the line down, never over it */}
            <div className="pondhome__meaning" data-open={name.open || undefined}>
              <p id="pondhome-tag" aria-hidden={!name.open}>
                ↳ <span lang="sa">{mind.lines[0].text}</span> is Sanskrit for the mind. {mind.lines[2].text}
              </p>
            </div>
          </div>

          <p className="pondhome__line">
            I build AI that doesn’t stop at the demo: agents that think a task through, reach for the right tools, and{' '}
            <mark>finish the job</mark>.
          </p>

          {/* the way in is the dock now, so the foot of the note is its hello and a pencil note. Touch the pond and the
              foot turns into the old pond, across the card, then back: two faces in one spot, so the card never grows. */}
          <div className="pondhome__foot" data-poem={poem || undefined}>
            <div className="pondhome__face pondhome__face--hello" inert={poem || undefined}>
              <a className="pondhome__hello" href="#contact" onClick={go('contact')}>
                Say hello
                <svg className="pondhome__ring" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <path d="M14 10C40 1 103 2 114 15C124 29 64 38 26 34C2 31 3 15 22 8C38 3 62 3 78 5" />
                </svg>
              </a>
              <p className="pondhome__psst" aria-hidden="true">
                {theme.cover.psst}
              </p>
            </div>
            <p className="pondhome__face pondhome__poem" aria-hidden="true">
              <span lang="ja">{oldPond.lines[0].text}</span>
              <span>{oldPond.lines[1].text.toLowerCase()}</span>
            </p>
            <p className="visually-hidden" aria-live="polite">
              {poem ? `${oldPond.lines[0].text} — ${oldPond.lines[1].text}` : ''}
            </p>
          </div>
          <button type="button" className="pondhome__sr-btn" onClick={touch}>
            Touch the water
          </button>
        </div>

      </div>
    </Drawer>
  );
}
