import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { scrollToSection } from '../../lib/scroll';
import { siSpotify } from 'simple-icons';
import { profile } from '../../data/profile';
import { openResume } from '../../lib/resume';
import { DockIcon } from '../Navbar/DockIcons';
import './Desktop.css';

/* The cover is a desktop: the pond is its wallpaper, the navbar its dock on the bottom edge (Navbar.css), the note
 * pinned to it a widget. This adds the rest of a desktop: a menu bar across the top (the monogram, the app's menus, a
 * live clock in Delhi, wifi and battery); icons down the right, folders and files that open the sections, and a trash;
 * a now-playing widget for Side A. With a mouse, the icons and windows can
 * be dragged about the desktop (a drag that moves is not a click); on touch they stay put, so a swipe still scrolls.
 * On phones the cover is a phone's home screen instead: the menu bar a status bar, now playing a widget, and the icons
 * not in the dock (Navbar) a row of apps, drawn like the dock's. */

/** a desktop icon; `app` is its app on the phone's home screen (its art in DockIcons, the colour of its tile), if it
 * has one there: the ones in the phone's dock don't */
type Icon = { label: string; kind: 'folder' | 'txt' | 'pdf'; to: string; external?: boolean; app?: { name: string; label: string; tile: string } };

const ICONS: Icon[] = [
  { label: 'About me.txt', kind: 'txt', to: 'about' },
  { label: 'Press', kind: 'folder', to: 'press', app: { name: 'press', label: 'Press', tile: 'var(--color-paper)' } },
  { label: 'Work', kind: 'folder', to: 'work' },
  { label: 'Projects', kind: 'folder', to: 'projects' },
  { label: 'Stack', kind: 'folder', to: 'stack', app: { name: 'stack', label: 'Stack', tile: 'var(--color-lotus)' } },
  {
    label: 'Photos',
    kind: 'folder',
    to: 'photos',
    app: { name: 'photos', label: 'Photos', tile: 'color-mix(in oklch, var(--color-peacock-green) 60%, var(--color-paper))' },
  },
  { label: 'Résumé.pdf', kind: 'pdf', to: profile.links.resume, external: true, app: { name: 'resume', label: 'Résumé', tile: 'oklch(26% 0.02 60)' } },
];

/* ── Dragging ─────────────────────────────────────────── */

/** whatever was picked up last sits on top of the rest */
let topZ = 10;

/**
 * Drag an item about the desktop with a mouse or pen, kept inside the cover. A press that moves less than a few
 * pixels is still a click; one that moves is a drag, and the click it would end in is swallowed.
 */
export function useDrag() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [z, setZ] = useState<number | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const posRef = useRef(pos);
  posRef.current = pos;
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean; min: { x: number; y: number }; max: { x: number; y: number } } | null>(null);
  const swallow = useRef(false);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const stage = el.closest<HTMLElement>('.pondhome__stage');
    if (!stage) return;
    const r = el.getBoundingClientRect();
    const b = stage.getBoundingClientRect();
    const { x, y } = posRef.current;
    // how far it may go each way, from where it sits now, before it leaves the desktop (the menu bar and dock stay clear)
    const top = b.top + 30;
    const bottom = b.bottom - 72;
    drag.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: x,
      oy: y,
      moved: false,
      min: { x: x + (b.left + 4 - r.left), y: y + (top - r.top) },
      max: { x: x + (b.right - 4 - r.right), y: y + (bottom - r.bottom) },
    };
    swallow.current = false;
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      d.moved = true;
      swallow.current = true;
      setDragging(true);
      setZ(++topZ);
    }
    setPos({
      x: Math.min(d.max.x, Math.max(d.min.x, d.ox + dx)),
      y: Math.min(d.max.y, Math.max(d.min.y, d.oy + dy)),
    });
  };
  const onPointerUp = () => {
    drag.current = null;
    setDragging(false);
  };
  const onClickCapture = (e: MouseEvent) => {
    if (!swallow.current) return;
    swallow.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return {
    dragging,
    style: { translate: `${pos.x}px ${pos.y}px`, zIndex: z } as CSSProperties,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture, onDragStart: (e: { preventDefault: () => void }) => e.preventDefault() },
  };
}

/* ── Menu bar ─────────────────────────────────────────── */

/** the date and time in Delhi, as a menu bar shows it: "Mon 30 Nov  12:07" */
function useMenuClock(timeZone: string) {
  const fmt = useMemo(
    () => ({
      day: new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone }),
      time: new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }),
    }),
    [timeZone]
  );
  const [clock, setClock] = useState(() => ({ day: fmt.day.format(new Date()).replace(',', ''), time: fmt.time.format(new Date()) }));
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = new Date();
      setClock({ day: fmt.day.format(now).replace(',', ''), time: fmt.time.format(now) });
    }, 15_000);
    return () => window.clearInterval(id);
  }, [fmt]);
  return clock;
}

export function MenuBar() {
  const { day, time } = useMenuClock(profile.timeZone);
  return (
    <div className="menubar" aria-hidden="true">
      {/* on a phone: the time */}
      <span className="menubar__ptime">{time}</span>
      <div className="menubar__left">
        <span className="menubar__badge">MT</span>
        <span className="menubar__app">Manas</span>
      </div>
      <div className="menubar__right">
        <span className="menubar__day">{day}</span>
        <span className="menubar__time">{time}</span>
      </div>
    </div>
  );
}

/* ── Icons ────────────────────────────────────────────── */

function Glyph({ kind }: { kind: Icon['kind'] }) {
  if (kind === 'folder') {
    return (
      <svg className="desk-icon__glyph desk-icon__glyph--folder" viewBox="0 0 64 52" aria-hidden="true" focusable="false">
        <path className="desk-icon__back" d="M4 10a4 4 0 0 1 4-4h15l6 6h27a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
        <path className="desk-icon__front" d="M4 20a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
      </svg>
    );
  }
  return (
    <svg className={`desk-icon__glyph desk-icon__glyph--${kind}`} viewBox="0 0 52 64" aria-hidden="true" focusable="false">
      <path className="desk-icon__page" d="M8 3h26l14 14v40a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" />
      <path className="desk-icon__fold" d="M34 3v10a4 4 0 0 0 4 4h10" />
      {kind === 'txt' ? (
        <path className="desk-icon__lines" d="M12 26h26M12 33h28M12 40h22M12 47h26" />
      ) : (
        <>
          <rect className="desk-icon__tag" x="9" y="34" width="34" height="15" rx="3" />
          <text className="desk-icon__tag-text" x="26" y="45.5" textAnchor="middle">
            PDF
          </text>
        </>
      )}
    </svg>
  );
}

function DeskIcon({ icon, i }: { icon: Icon; i: number }) {
  const d = useDrag();
  const open = (e: MouseEvent) => {
    e.preventDefault();
    scrollToSection(icon.to);
  };
  return (
    <li style={{ '--i': i, ...d.style } as CSSProperties} data-dragging={d.dragging || undefined} data-app={icon.app ? '' : undefined}>
      <a
        className="desk-icon"
        href={icon.external ? icon.to : `#${icon.to}`}
        draggable={false}
        {...(icon.external ? { target: '_blank', rel: 'noreferrer', onClick: (e: MouseEvent) => openResume(e) } : { onClick: open })}
        {...d.handlers}
      >
        <Glyph kind={icon.kind} />
        {icon.app && (
          <span className="desk-icon__app" style={{ '--tile': icon.app.tile } as CSSProperties} aria-hidden="true">
            <DockIcon name={icon.app.name} />
          </span>
        )}
        <span className="desk-icon__label">
          {icon.app ? (
            <>
              <span className="desk-icon__name">{icon.label}</span>
              <span className="desk-icon__appname" aria-hidden="true">
                {icon.app.label}
              </span>
            </>
          ) : (
            icon.label
          )}
        </span>
      </a>
    </li>
  );
}

export function DesktopIcons() {
  return (
    <nav className="desk-icons" aria-label="Desktop">
      <ul className="desk-icons__list">
        {ICONS.map((icon, i) => (
          <DeskIcon key={icon.label} icon={icon} i={i} />
        ))}
      </ul>
    </nav>
  );
}

/* ── Windows ─────────────────────────────────────────── */

/** a window on the desktop: three lights and a title on a bar you can drag it by */
export function DeskWindow({ title, className, children }: { title: string; className: string; children: ReactNode }) {
  const d = useDrag();
  return (
    <section className={`desk-window ${className}`} style={d.style} data-dragging={d.dragging || undefined} aria-label={title}>
      <div className="desk-window__bar" {...d.handlers}>
        <span className="desk-window__lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="desk-window__title">{title}</span>
      </div>
      {children}
    </section>
  );
}

/* ── Now playing: his Spotify ─────────────────────────── */

type SpotifyTrack = { title: string; artist: string; album: string; year?: string | null; art: string | null; url: string | null; durationMs: number };
type SpotifyPlay = { title: string; artist: string; art: string | null; url: string | null; playedAt: string; times: number };
type SpotifyNow = {
  configured: boolean;
  error?: boolean;
  playing?: boolean;
  progressMs?: number;
  playedAt?: string;
  /** when Spotify said this, by the server's clock */
  at?: number;
  track?: SpotifyTrack | null;
  /** the public playlist, artist or Liked Songs it's playing from */
  context?: { type: string; name: string; url: string | null } | null;
  /** how many times today this song has played, this one included */
  plays?: number;
  /** the songs before it, newest first */
  recent?: SpotifyPlay[];
  /** his Spotify profile */
  profile?: { name: string; url: string; image: string | null } | null;
};

/** what he's listening to, from /api/now-playing (a Vercel function; see api/now-playing.js), while the tab is in
 * view: every 10 seconds while a song plays and again the moment it should end, every 30 when nothing does, and at
 * once when the tab comes back. Null until Spotify has answered with a song (not set up yet, or local dev with no
 * functions). `at` is when the answer was true: the edge may hand over a copy a few seconds old, and says how old. */
function useSpotify() {
  const [now, setNow] = useState<{ data: SpotifyNow; at: number } | null>(null);
  useEffect(() => {
    let stop = false;
    let timer = 0;
    let busy = false;
    let newest = 0; // when the answer showing was true, by the server's clock
    let next = 30_000;
    const load = async () => {
      window.clearTimeout(timer);
      if (stop || document.hidden || busy) return;
      busy = true;
      try {
        const res = await fetch('/api/now-playing', { headers: { Accept: 'application/json' }, cache: 'no-store' });
        if (res.headers.get('content-type')?.includes('application/json')) {
          const data: SpotifyNow = await res.json();
          const age = (Number(res.headers.get('age')) || 0) * 1000;
          if (!stop && data.track && (data.at ?? 0) >= newest) {
            newest = data.at ?? 0;
            setNow({ data, at: Date.now() - age });
            next = 30_000;
            if (data.playing && data.track.durationMs) {
              const left = data.track.durationMs - (data.progressMs ?? 0) - age;
              next = left > 0 ? Math.min(10_000, left + 1500) : 3000;
            }
          }
        }
      } catch {
        /* offline, or no functions here: keep what's showing */
      }
      busy = false;
      if (!stop && !document.hidden) timer = window.setTimeout(load, next);
    };
    const onVisibility = () => load();
    document.addEventListener('visibilitychange', onVisibility);
    load();
    return () => {
      stop = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return now;
}

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function playedAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return ago.format(-Math.max(1, mins), 'minute');
  if (mins < 60 * 24) return ago.format(-Math.round(mins / 60), 'hour');
  return ago.format(-Math.round(mins / 1440), 'day');
}

/** how long ago, shortly: 4m, 2h, 3d */
function agoShort(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h`;
  return `${Math.round(mins / 1440)}d`;
}

/** 3:07 */
function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const ordinal = new Intl.PluralRules('en', { type: 'ordinal' });
const SUFFIX: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
const nth = (n: number) => `${n}${SUFFIX[ordinal.select(n)]}`;

/** the song's position in ms, ticking along between answers from Spotify */
function useProgress(now: { data: SpotifyNow; at: number } | null) {
  const [, tick] = useState(0);
  const playing = Boolean(now?.data.playing);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  const duration = now?.data.track?.durationMs ?? 0;
  if (!now || !duration) return 0;
  return Math.min(duration, (now.data.progressMs ?? 0) + (playing ? Date.now() - now.at : 0));
}

function SpotifyMark() {
  return (
    <svg className="nowplaying__spotify-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={siSpotify.path} />
    </svg>
  );
}

/** now playing: his actual Spotify (the song on now, or the last one, with its album, where it's playing from, its
 * time, and the few songs before it); until it answers, Side A of his own record */
export function NowPlaying() {
  const spotify = useSpotify();
  const progress = useProgress(spotify);
  const [playing, setPlaying] = useState(true);
  // the songs before it: open where there's room for them under the window, a click away where there isn't
  const [earlier, setEarlier] = useState(() => window.matchMedia('(min-height: 62rem)').matches);
  const track = spotify?.data.track;

  if (spotify && track) {
    const live = Boolean(spotify.data.playing);
    const { context, plays = 1, recent = [], profile } = spotify.data;
    const title = context?.name ? `${live ? 'Playing' : 'Last played'} from ${context.name}` : live ? 'Now playing on Spotify' : 'Last played on Spotify';
    return (
      <DeskWindow title={title} className="nowplaying">
        <div className="nowplaying__body" data-playing={live || undefined} data-spotify="">
          {/* the cover as a sleeve, its record peeking out, turning while it plays */}
          <span className="nowplaying__sleeve">
            <span className="nowplaying__disc nowplaying__disc--behind" aria-hidden="true">
              <span />
            </span>
            {track.art ? (
              <img className="nowplaying__cover" src={track.art} alt={`Cover of ${track.album}`} width="64" height="64" decoding="async" />
            ) : (
              <span className="nowplaying__cover nowplaying__cover--none" aria-hidden="true" />
            )}
          </span>
          <div className="nowplaying__text">
            <p className="nowplaying__state">
              {live ? (
                <>
                  <span className="nowplaying__eq" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  Listening now
                </>
              ) : spotify.data.playedAt ? (
                `Played ${playedAgo(spotify.data.playedAt)}`
              ) : (
                'Paused'
              )}
              {plays > 1 && (
                <span className="nowplaying__repeat" title={`On repeat: its ${nth(plays)} play today`}>
                  <span aria-hidden="true">×{plays}</span>
                  <span className="visually-hidden">, on repeat: its {nth(plays)} play today</span>
                </span>
              )}
            </p>
            {track.url ? (
              <a className="nowplaying__track" href={track.url} target="_blank" rel="noreferrer">
                {track.title}
              </a>
            ) : (
              <p className="nowplaying__track">{track.title}</p>
            )}
            <p className="nowplaying__artist">{track.artist}</p>
            {track.album && (
              <p className="nowplaying__album">
                <span className="visually-hidden">From the album </span>
                {track.album}
                {track.year && <span className="nowplaying__year"> · {track.year}</span>}
              </p>
            )}
            {live && track.durationMs > 0 && (
              /* a new song gets a new bar, so it doesn't sweep back from the old one's end */
              <p className="nowplaying__time" key={track.url ?? track.title}>
                <span>{clock(progress)}</span>
                <span className="nowplaying__bar" aria-hidden="true">
                  <i style={{ scale: `${progress / track.durationMs} 1` }} />
                </span>
                <span>
                  <span className="visually-hidden"> of </span>
                  {clock(track.durationMs)}
                </span>
              </p>
            )}
          </div>
          {/* the logo: his profile on Spotify (the song itself is linked by its title) */}
          {(profile?.url ?? track.url) && (
            <a
              className="nowplaying__spotify"
              href={profile?.url ?? track.url ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-label={profile ? `${profile.name} on Spotify` : `Open ${track.title} on Spotify`}
              title={profile ? `${profile.name} on Spotify` : undefined}
            >
              <SpotifyMark />
            </a>
          )}
        </div>
        {(recent.length > 0 || profile) && (
          <div className="nowplaying__earlier">
            <div className="nowplaying__foot">
              {recent.length > 0 && (
                <button type="button" className="nowplaying__toggle" aria-expanded={earlier} aria-controls="nowplaying-earlier" onClick={() => setEarlier((o) => !o)}>
                  Before this
                  <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    <path d="M3 4.5 6 7.5 9 4.5" />
                  </svg>
                </button>
              )}
              {profile && (
                <a className="nowplaying__profile" href={profile.url} target="_blank" rel="noreferrer">
                  {profile.image ? <img src={profile.image} alt="" width="20" height="20" loading="lazy" decoding="async" /> : <SpotifyMark />}
                  <span>
                    {profile.name}
                    <span className="visually-hidden"> on Spotify</span>
                  </span>
                  <svg className="nowplaying__out" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    <path d="M4 3h5v5M9 3 3.5 8.5" />
                  </svg>
                </a>
              )}
            </div>
            <ol id="nowplaying-earlier" className="nowplaying__recent" hidden={!earlier || recent.length === 0}>
              {recent.map((song) => (
                <li key={song.playedAt}>
                  {song.art ? <img src={song.art} alt="" width="32" height="32" loading="lazy" decoding="async" /> : <span className="nowplaying__thumb" />}
                  <span className="nowplaying__song">
                    {song.url ? (
                      <a href={song.url} target="_blank" rel="noreferrer">
                        {song.title}
                      </a>
                    ) : (
                      song.title
                    )}
                    <span className="nowplaying__by">{song.artist}</span>
                  </span>
                  <span className="nowplaying__when">
                    {song.times > 1 && <span className="nowplaying__times">×{song.times} </span>}
                    <time dateTime={song.playedAt}>{agoShort(song.playedAt)}</time>
                    <span className="visually-hidden"> ago</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </DeskWindow>
    );
  }

  return (
    <DeskWindow title="Now playing" className="nowplaying">
      <div className="nowplaying__body" data-playing={playing || undefined}>
        <span className="nowplaying__disc" aria-hidden="true">
          <span />
        </span>
        <div className="nowplaying__text">
          <a
            className="nowplaying__track"
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('work');
            }}
          >
            Where I’ve worked
          </a>
          <p className="nowplaying__artist">Manas Thakur · Side A</p>
          <span className="nowplaying__bar" aria-hidden="true">
            <i />
          </span>
        </div>
        <button type="button" className="nowplaying__play" aria-pressed={playing} aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M4 2.5v11l9.5-5.5Z" />
            </svg>
          )}
        </button>
      </div>
    </DeskWindow>
  );
}
