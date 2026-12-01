import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { SectionProps } from "../../App";
import { Drawer } from "../../components/primitives/Drawer";
import { stages, type Stage } from "../../data/profile";
import { deepCut } from "../../data/deep";
import { discover } from "../../lib/deep";
import { useReveal } from "../Hero/useReveal";
import "./Work.css";
import { Meme } from '../../components/primitives/Meme';

/**
 * WORK — Side A. Contact at the bottom of the page is Side B, a record; this is the other side: the tracklist, one
 * track for every place he's worked, played in order from where it began (A1) to now. Pick a track and its sleeve
 * turns up on the left (the place's own logo, the role, what was done) while the record slides out of it and spins.
 * Studied from record-sleeve-and-tracklist layouts on Pinterest, not copied. It floats over the theme's scene like the
 * rest: the sleeve is its own paper, the tracklist its own dark panel. Phones: the sleeve on top, the tracklist below.
 * Deep cut 05 ("One step") is the stamp on A1's sleeve, where it began.
 */

/** oldest first: A1 is where it began, the last track is now */
/** newest first, as a résumé reads */
const TRACKS = [...stages];
const NOW = stages[0].id;
/** where it all began: the oldest job (its sleeve carries deep cut 05) */
const FIRST = TRACKS[TRACKS.length - 1].id;
const STEP = deepCut("step");
const TONES = [
  "saffron",
  "sky",
  "lotus",
  "mint",
  "gold",
  "lilac",
  "peach",
  "crimson",
] as const;

const toneOf = (i: number) => TONES[i % TONES.length];
const num = (i: number) => `A${i + 1}`;

/** the stamp on the first track's sleeve: rest on it, focus it or tap it, and the proverb turns up */
function FirstStep() {
  const r = useReveal(() => discover(STEP.id), { linger: 4200 });
  const id = useId();
  return (
    <div
      className="sleeve__step"
      data-open={r.open || undefined}
      {...r.pointer}
    >
      <button
        type="button"
        className="sleeve__stamp"
        aria-expanded={r.open}
        aria-controls={id}
        onClick={r.toggle}
      >
        Where it began
      </button>
      <div className="sleeve__proverb" id={id} aria-hidden={!r.open}>
        <div>
          {STEP.lines.map((l, i) => (
            <p key={i} lang={l.lang}>
              {l.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

/** the place's own logo(s), or its initials when it has none */
function Logo({ s }: { s: Stage }) {
  if (s.logos?.length) {
    return (
      <span className="sleeve__logos">
        {s.logos.map((l) => (
          <img key={l.src} src={l.src} alt={l.alt} decoding="async" />
        ))}
      </span>
    );
  }
  const initials = s.org
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  return (
    <span className="sleeve__initials" aria-hidden="true">
      {initials}
    </span>
  );
}

export function Work({ index }: SectionProps) {
  const [pick, setPick] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const panelId = useId();
  const s = TRACKS[pick];
  const tone = toneOf(pick);

  // up and down walk the tracklist, home and end jump to the first and last track
  const onKey = (e: KeyboardEvent<HTMLOListElement>) => {
    const last = TRACKS.length - 1;
    const keys: Record<string, number> = {
      ArrowDown: Math.min(pick + 1, last),
      ArrowUp: Math.max(pick - 1, 0),
      Home: 0,
      End: last,
    };
    const to = keys[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setPick(to);
    listRef.current?.querySelectorAll<HTMLButtonElement>(".track")[to]?.focus();
  };

  return (
    <Drawer id="work" index={index} label="Work" className="work">
      <div className="work__root">
        <header className="work__head">
          <p className="work__kicker">Manas Thakur · Vol. 26 · Side A</p>
          <h2 className="work__title">
            Where I’ve <span>worked</span>
          </h2>
        </header>

        <div className="work__deck">
          <div className="work__side">
            {/* the sleeve, with the record sliding out of it */}
            <div
              className={`player player--${tone}`}
              id={panelId}
              aria-live="polite"
            >
              <div
                key={`disc-${s.id}`}
                className="player__disc"
                aria-hidden="true"
              >
                <div className="player__vinyl loop">
                  <span className="player__label">
                    <span className="player__no">{num(pick)}</span>
                    <span className="player__hole" />
                    <span className="player__side">{s.year}</span>
                  </span>
                </div>
                <span className="player__sheen" />
              </div>

              <article key={`sleeve-${s.id}`} className="sleeve">
                <div className="sleeve__top">
                  <span className="sleeve__badge">
                    <Logo s={s} />
                  </span>
                  <span className="sleeve__no">
                    {num(pick)}
                    {s.id === NOW && <em>now playing</em>}
                  </span>
                </div>
                <p className="sleeve__when">{s.when}</p>
                <h3 className="sleeve__role">{s.role}</h3>
                <p className="sleeve__org">
                  {s.org}
                  {s.orgNote && <span> · {s.orgNote}</span>}
                </p>
                {s.id === FIRST && <FirstStep />}
              </article>
            </div>

            {/* everything about the job, under the record: where, every point, every tool. Every track's notes sit
                in the same grid cell, only the picked one showing, so the panel is always as tall as the longest
                and nothing on the page moves when another track is picked. */}
            <div className={`work__notes player--${tone}`}>
              {TRACKS.map((t, i) => {
                const on = i === pick;
                return (
                  <div
                    key={t.id}
                    className={`work__entry player--${toneOf(i)}`}
                    data-on={on || undefined}
                    aria-hidden={!on || undefined}
                    inert={!on}
                  >
                    <p className="work__where">
                      {t.city} · {t.mode}
                    </p>
                    {t.points.length > 0 && (
                      <ul className="work__points">
                        {t.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    )}
                    {t.tags.length > 0 && (
                      <ul className="work__tags" aria-label="Tools">
                        {t.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* the tracklist */}
          <div className="tracklist">
            <Meme name="crying" place="work" />
            <p className="tracklist__head" aria-hidden="true">
              <span>Side A</span>
              <span>{TRACKS.length} tracks · 2023 — now</span>
            </p>
            <ol
              ref={listRef}
              className="tracklist__list"
              aria-label="Places I’ve worked, newest first"
              onKeyDown={onKey}
            >
              {TRACKS.map((t, i) => {
                const on = i === pick;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={`track track--${toneOf(i)}`}
                      aria-pressed={on}
                      aria-controls={panelId}
                      tabIndex={on ? 0 : -1}
                      onClick={() => setPick(i)}
                    >
                      <span className="track__no" aria-hidden="true">
                        {on ? (
                          <span className="track__eq loop">
                            <i />
                            <i />
                            <i />
                          </span>
                        ) : (
                          num(i)
                        )}
                      </span>
                      <span className="track__role">{t.role}</span>
                      <span className="track__org">{t.org}</span>
                      <span className="track__year">
                        {t.id === NOW ? "now" : t.year}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
