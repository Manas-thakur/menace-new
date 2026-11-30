import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { siGithub } from 'simple-icons';
import { scrollToSection } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/motion';
import { photos, photoSrc } from '../../data/photos';
import { Tape } from '../../components/primitives/Print';
import { DeskWindow, useDrag } from './Desktop';
import './Widgets.css';

/* More widgets on the desktop, each a window like the rest (drag it by its bar):
 *   GitHub: his real contribution graph (the last ~20 weeks), the year's total, and his latest push, from
 *     /api/github (no keys; read from his public profile and cached for 10 minutes)
 *   Photos: a little stack of instant prints of his photographs taped to the desktop, the top one flying off
 *     every few seconds (or when clicked) to show the next; "see the roll" opens the Photos section
 * The live ones show nothing until their data arrives, so the desktop never shows an empty window. */

/** a JSON endpoint, fetched now and every `every` ms while the tab is in view; null until it answers with JSON */
function useLive<T>(url: string, every: number) {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => {
    let stop = false;
    let timer = 0;
    const load = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch(url, { headers: { Accept: 'application/json' } });
          if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
            const json = (await res.json()) as T;
            if (!stop) setData(json);
          }
        } catch {
          /* offline, or no functions here (local dev): keep what's showing */
        }
      }
      if (!stop) timer = window.setTimeout(load, every);
    };
    load();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, [url, every]);
  return data;
}

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return ago.format(-Math.max(1, mins), 'minute');
  if (mins < 60 * 24) return ago.format(-Math.round(mins / 60), 'hour');
  return ago.format(-Math.round(mins / 1440), 'day');
}

function Mark({ path, className }: { path: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}

/* ── GitHub ──────────────────────────────────────────── */

type GitHub = {
  error?: boolean;
  user: string;
  url: string;
  total: number;
  /** [date, level 0-4, count], oldest first, starting on a Sunday */
  days: [string, number, number][];
  push: { repo: string; branch: string; at: string; message: string; url: string } | null;
};

const dayLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export function GitHubWidget() {
  const gh = useLive<GitHub>('/api/github', 10 * 60_000);
  if (!gh || gh.error || !gh.days?.length) return null;

  const weeks: GitHub['days'][] = [];
  for (let i = 0; i < gh.days.length; i += 7) weeks.push(gh.days.slice(i, i + 7));
  const recent = gh.days.slice(-7).reduce((n, d) => n + d[2], 0);

  return (
    <DeskWindow title={`GitHub — @${gh.user}`} className="ghw">
      <div className="ghw__body">
        <div className="ghw__grid" role="img" aria-label={`Contribution graph: ${gh.total.toLocaleString('en-IN')} contributions in the last year, ${recent} in the last 7 days`}>
          {weeks.map((w) => (
            <span key={w[0][0]} className="ghw__week">
              {w.map(([date, level, count]) => (
                <i key={date} data-l={level} title={`${count || 'No'} contribution${count === 1 ? '' : 's'} on ${dayLabel.format(new Date(`${date}T00:00:00Z`))}`} />
              ))}
            </span>
          ))}
        </div>
        <div className="ghw__foot">
          <p className="ghw__total">
            <b>{gh.total.toLocaleString('en-IN')}</b> contributions in the last year
          </p>
          <span className="ghw__legend" aria-hidden="true">
            less <i data-l="0" />
            <i data-l="1" />
            <i data-l="2" />
            <i data-l="3" />
            <i data-l="4" /> more
          </span>
        </div>
        {gh.push && (
          <a className="ghw__push" href={gh.push.url} target="_blank" rel="noreferrer">
            <span className="ghw__push-head">
              Pushed to <b>{gh.push.repo}</b>
              {gh.push.branch && gh.push.branch !== 'main' && <span className="ghw__branch">{gh.push.branch}</span>} · {timeAgo(gh.push.at)}
            </span>
            {gh.push.message && <span className="ghw__msg">{gh.push.message}</span>}
          </a>
        )}
        <a className="ghw__profile" href={gh.url} target="_blank" rel="noreferrer" aria-label={`@${gh.user} on GitHub`}>
          <Mark path={siGithub.path} className="ghw__mark" />
        </a>
      </div>
    </DeskWindow>
  );
}

/* ── Photos: a stack of instant prints ─────────────────── */

const TURN = 7000; // ms on each print
const FLY = 650; // ms for the top print to fly off
/** how the prints under the top one lie: a turn and a nudge each, so the pile looks dropped by hand */
const PILE = [
  { r: -2.5, x: 0, y: 0 },
  { r: 5, x: 7, y: 5 },
  { r: -7, x: -6, y: 8 },
];

export function PhotoStack() {
  const [at, setAt] = useState(() => Math.floor(Math.random() * photos.length));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const flyTimer = useRef(0);
  const d = useDrag();

  const next = () => {
    window.clearTimeout(flyTimer.current);
    setLeaving(at);
    setAt((i) => (i + 1) % photos.length);
    flyTimer.current = window.setTimeout(() => setLeaving(null), FLY);
  };

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setTimeout(next, TURN);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, paused]);
  useEffect(() => () => window.clearTimeout(flyTimer.current), []);
  // the one after next, loaded ahead
  useEffect(() => {
    const img = new Image();
    img.src = photoSrc(photos[(at + PILE.length) % photos.length].slug, 'sm');
  }, [at]);

  const pile = PILE.map((_, k) => (at + k) % photos.length);
  const top = photos[at];

  return (
    <div className="pstack" style={d.style} data-dragging={d.dragging || undefined}>
      <div className="pstack__pile" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        {/* the prints underneath first, then the top one; the one flying off goes over everything */}
        {[...pile].reverse().map((i) => {
          const depth = pile.indexOf(i);
          const ph = photos[i];
          const lie = PILE[depth];
          const isTop = depth === 0;
          const card = (
            <>
              <span className="pstack__photo">
                <img src={photoSrc(ph.slug, 'sm')} alt="" decoding="async" draggable={false} />
              </span>
              <span className="pstack__caption">{ph.caption || ph.place || ph.alt}</span>
              <span className="pstack__date">{ph.date}</span>
            </>
          );
          return isTop ? (
            <button
              key={ph.slug}
              type="button"
              className="pstack__print pstack__print--top"
              style={{ '--r': `${lie.r}deg`, '--x': `${lie.x}px`, '--y': `${lie.y}px` } as CSSProperties}
              onClick={next}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              {...d.handlers}
            >
              <span className="visually-hidden">Next photo. Showing: </span>
              <Tape className="pstack__tape" rotate={-4} />
              {card}
            </button>
          ) : (
            <span
              key={ph.slug}
              className="pstack__print"
              aria-hidden="true"
              style={{ '--r': `${lie.r}deg`, '--x': `${lie.x}px`, '--y': `${lie.y}px` } as CSSProperties}
            >
              {card}
            </span>
          );
        })}
        {leaving !== null && (
          <span key={`leaving-${photos[leaving].slug}`} className="pstack__print pstack__print--leaving" aria-hidden="true">
            <span className="pstack__photo">
              <img src={photoSrc(photos[leaving].slug, 'sm')} alt="" decoding="async" draggable={false} />
            </span>
            <span className="pstack__caption">{photos[leaving].caption || photos[leaving].place || photos[leaving].alt}</span>
            <span className="pstack__date">{photos[leaving].date}</span>
          </span>
        )}
      </div>
      <a
        className="pstack__roll"
        href="#photos"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('photos');
        }}
      >
        see the roll →
      </a>
      <p className="visually-hidden" aria-live="polite">
        {top.alt}
      </p>
    </div>
  );
}
