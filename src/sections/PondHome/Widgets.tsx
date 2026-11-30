import { useEffect, useState, type CSSProperties } from 'react';
import { siGithub, siWakatime } from 'simple-icons';
import { scrollToSection } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/motion';
import { photos, photoSrc } from '../../data/photos';
import { DeskWindow } from './Desktop';
import './Widgets.css';

/* More widgets on the desktop, each a window like the rest (drag it by its bar):
 *   GitHub: his real contribution graph (the last ~20 weeks), the year's total, and his latest push, from
 *     /api/github (no keys; read from his public profile and cached for 10 minutes)
 *   Coding this week: hours and top languages from WakaTime, via /api/wakatime (his key lives in Vercel); off the
 *     desktop until that key is set
 *   Photos: a frame slowly turning through his own photographs; click it for the Photos section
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

/* ── Coding this week (WakaTime) ─────────────────────── */

type Waka = {
  configured: boolean;
  error?: boolean;
  total?: string;
  seconds?: number;
  daily?: string;
  languages?: { name: string; percent: number; text: string }[];
};

const LANG_TONES = ['var(--color-saffron)', 'var(--color-sky)', 'var(--color-lotus)', 'oklch(78% 0.14 150)'];

export function CodingWidget() {
  const w = useLive<Waka>('/api/wakatime', 30 * 60_000);
  if (!w?.configured || w.error || !w.seconds) return null;
  return (
    <DeskWindow title="Coding this week" className="codew">
      <div className="codew__body">
        <p className="codew__total">
          <b>{w.total}</b>
          {w.daily && <span>{w.daily} a day</span>}
        </p>
        <ul className="codew__langs">
          {w.languages?.map((l, i) => (
            <li key={l.name} style={{ '--p': `${l.percent}%`, '--tone': LANG_TONES[i % LANG_TONES.length] } as CSSProperties}>
              <span className="codew__name">{l.name}</span>
              <span className="codew__bar" aria-hidden="true">
                <i />
              </span>
              <span className="codew__pct">{l.percent}%</span>
            </li>
          ))}
        </ul>
        <p className="codew__src">
          <Mark path={siWakatime.path} className="codew__mark" /> via WakaTime
        </p>
      </div>
    </DeskWindow>
  );
}

/* ── Photo frame ─────────────────────────────────────── */

const TURN = 6500; // ms on each photo

export function PhotoFrame() {
  const [at, setAt] = useState(() => Math.floor(Math.random() * photos.length));
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = window.setInterval(() => setAt((i) => (i + 1) % photos.length), TURN);
    return () => window.clearInterval(id);
  }, [paused]);
  // the next one, loaded ahead so it's ready to fade in
  useEffect(() => {
    const next = new Image();
    next.src = photoSrc(photos[(at + 1) % photos.length].slug, 'sm');
  }, [at]);

  const p = photos[at];
  const prev = photos[(at - 1 + photos.length) % photos.length];
  return (
    <DeskWindow title="Photo frame" className="photow">
      <a
        className="photow__frame"
        href="#photos"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('photos');
        }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <span className="visually-hidden">Open the photographs: </span>
        <img className="photow__img photow__img--under" src={photoSrc(prev.slug, 'sm')} alt="" aria-hidden="true" decoding="async" />
        <img key={p.slug} className="photow__img" src={photoSrc(p.slug, 'sm')} alt="" decoding="async" />
        <span className="photow__cap">
          <span>{p.caption || p.place || p.alt}</span>
          <span className="photow__date">{p.date}</span>
        </span>
      </a>
    </DeskWindow>
  );
}
