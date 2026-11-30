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
import { prefersReducedMotion } from '../../lib/motion';
import { siSpotify } from 'simple-icons';
import { profile, stations } from '../../data/profile';
import './Desktop.css';

/* The cover is a desktop: the pond is its wallpaper, the navbar its dock on the bottom edge (Navbar.css), the note
 * pinned to it a widget. This adds the rest of a desktop: a menu bar across the top (the monogram, the app's menus, a
 * live clock in Delhi, wifi and battery); icons down the right, folders and files that open the sections, and a trash;
 * a terminal window that types out who he is; a now-playing widget for Side A. With a mouse, the icons and windows can
 * be dragged about the desktop (a drag that moves is not a click); on touch they stay put, so a swipe still scrolls.
 * On phones the menu bar is a status bar and the icons sit in a row under it; the windows are for bigger screens. */

type Icon = { label: string; kind: 'folder' | 'txt' | 'pdf'; to: string; external?: boolean };

const ICONS: Icon[] = [
  { label: 'About me.txt', kind: 'txt', to: 'about' },
  { label: 'Press', kind: 'folder', to: 'press' },
  { label: 'Work', kind: 'folder', to: 'work' },
  { label: 'Projects', kind: 'folder', to: 'projects' },
  { label: 'Stack', kind: 'folder', to: 'stack' },
  { label: 'Photos', kind: 'folder', to: 'photos' },
  { label: 'Résumé.pdf', kind: 'pdf', to: profile.links.resume, external: true },
];

const MENUS = ['File', 'Edit', 'View', 'Go', 'Window', 'Help'];

/* ── Dragging ─────────────────────────────────────────── */

/** whatever was picked up last sits on top of the rest */
let topZ = 10;

/**
 * Drag an item about the desktop with a mouse or pen, kept inside the cover. A press that moves less than a few
 * pixels is still a click; one that moves is a drag, and the click it would end in is swallowed.
 */
function useDrag() {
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
      <div className="menubar__left">
        <span className="menubar__badge">MT</span>
        <span className="menubar__app">Manas</span>
        {MENUS.map((m) => (
          <span key={m} className="menubar__menu">
            {m}
          </span>
        ))}
      </div>
      <div className="menubar__right">
        <svg className="menubar__icon" viewBox="0 0 24 24" focusable="false">
          <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0" />
          <circle cx="12" cy="19.2" r="1.3" />
        </svg>
        <svg className="menubar__icon menubar__icon--battery" viewBox="0 0 30 16" focusable="false">
          <rect x="1" y="2" width="24" height="12" rx="3.5" />
          <rect className="menubar__charge" x="3.5" y="4.5" width="17" height="7" rx="1.6" />
          <path d="M27.5 6v4" />
        </svg>
        <span className="menubar__day">{day}</span>
        <span className="menubar__time">{time}</span>
      </div>
    </div>
  );
}

/* ── Icons ────────────────────────────────────────────── */

function Glyph({ kind }: { kind: Icon['kind'] | 'trash' }) {
  if (kind === 'folder') {
    return (
      <svg className="desk-icon__glyph desk-icon__glyph--folder" viewBox="0 0 64 52" aria-hidden="true" focusable="false">
        <path className="desk-icon__back" d="M4 10a4 4 0 0 1 4-4h15l6 6h27a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
        <path className="desk-icon__front" d="M4 20a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" />
      </svg>
    );
  }
  if (kind === 'trash') {
    return (
      <svg className="desk-icon__glyph desk-icon__glyph--trash" viewBox="0 0 52 60" aria-hidden="true" focusable="false">
        <path className="desk-icon__bin" d="M9 16h34l-3 38a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" />
        <path className="desk-icon__ribs" d="M19 24l1 26M26 24v26M33 24l-1 26" />
        <g className="desk-icon__lid">
          <rect className="desk-icon__bin" x="5" y="9" width="42" height="7" rx="2" />
          <path className="desk-icon__bin" d="M20 9V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
        </g>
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
    <li style={{ '--i': i, ...d.style } as CSSProperties} data-dragging={d.dragging || undefined}>
      <a
        className="desk-icon"
        href={icon.external ? icon.to : `#${icon.to}`}
        draggable={false}
        {...(icon.external ? { target: '_blank', rel: 'noreferrer' } : { onClick: open })}
        {...d.handlers}
      >
        <Glyph kind={icon.kind} />
        <span className="desk-icon__label">{icon.label}</span>
      </a>
    </li>
  );
}

/** the trash: empty, as it should be. Open it and it rattles and says so. */
function Trash({ i }: { i: number }) {
  const d = useDrag();
  const [said, setSaid] = useState(false);
  useEffect(() => {
    if (!said) return;
    const id = window.setTimeout(() => setSaid(false), 2600);
    return () => window.clearTimeout(id);
  }, [said]);
  return (
    <li className="desk-icons__trash" style={{ '--i': i, ...d.style } as CSSProperties} data-dragging={d.dragging || undefined}>
      <button type="button" className="desk-icon" data-said={said || undefined} onClick={() => setSaid(true)} {...d.handlers}>
        <Glyph kind="trash" />
        <span className="desk-icon__label">Trash</span>
      </button>
      <p className="desk-icon__bubble" role="status">
        {said ? 'Empty. Nothing shipped ends up here.' : ''}
      </p>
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
        <Trash i={ICONS.length} />
      </ul>
    </nav>
  );
}

/* ── Windows ─────────────────────────────────────────── */

/** a window on the desktop: three lights and a title on a bar you can drag it by */
function DeskWindow({ title, className, children }: { title: string; className: string; children: ReactNode }) {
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

type Line = { cmd: string; out: string };
const PROMPT = 'manas@pond ~ %';
const LINES: Line[] = [
  { cmd: 'whoami', out: 'AI engineer at Ocally · Delhi NCR' },
  { cmd: 'ls projects/', out: stations.map((s) => s.name.toLowerCase().replace(/\s+/g, '-')).join('  ') },
  { cmd: 'cat now.txt', out: 'Building AI infra & agent harnesses.' },
];

/** a terminal that types out who he is, a command at a time */
export function Terminal() {
  const still = useMemo(() => prefersReducedMotion(), []);
  // how far the typing has got: the line, and the characters of its command
  const [at, setAt] = useState(() => (still ? { line: LINES.length, ch: 0 } : { line: 0, ch: 0 }));
  useEffect(() => {
    if (at.line >= LINES.length) return;
    const cmd = LINES[at.line].cmd;
    const first = at.line === 0 && at.ch === 0;
    const id = window.setTimeout(
      () => setAt(at.ch < cmd.length ? { line: at.line, ch: at.ch + 1 } : { line: at.line + 1, ch: 0 }),
      first ? 1400 : at.ch < cmd.length ? 55 + Math.random() * 60 : 650
    );
    return () => window.clearTimeout(id);
  }, [at]);

  return (
    <DeskWindow title="Terminal — zsh" className="terminal">
      <div className="terminal__screen">
        {/* the whole of it for a screen reader, at once */}
        <p className="visually-hidden">
          {LINES.map((l) => `${l.cmd}: ${l.out}.`).join(' ')}
        </p>
        <div aria-hidden="true">
          {LINES.map((l, i) =>
            i > at.line ? null : (
              <div key={l.cmd}>
                <p>
                  <span className="terminal__prompt">{PROMPT}</span> {i < at.line ? l.cmd : l.cmd.slice(0, at.ch)}
                  {i === at.line && <span className="terminal__caret" />}
                </p>
                {i < at.line && <p className="terminal__out">{l.out}</p>}
              </div>
            )
          )}
          {at.line >= LINES.length && (
            <p>
              <span className="terminal__prompt">{PROMPT}</span> <span className="terminal__caret" />
            </p>
          )}
        </div>
      </div>
    </DeskWindow>
  );
}

/* ── Now playing: his Spotify ─────────────────────────── */

type SpotifyTrack = { title: string; artist: string; album: string; art: string | null; url: string | null; durationMs: number };
type SpotifyNow = {
  configured: boolean;
  error?: boolean;
  playing?: boolean;
  progressMs?: number;
  playedAt?: string;
  track?: SpotifyTrack | null;
};

/** what he's listening to, from /api/now-playing (a Vercel function; see api/now-playing.js), every 30 seconds while
 * the tab is in view. Null until Spotify has answered with a song (not set up yet, or local dev with no functions). */
function useSpotify() {
  const [now, setNow] = useState<{ data: SpotifyNow; at: number } | null>(null);
  useEffect(() => {
    let stop = false;
    let timer = 0;
    const load = async () => {
      if (!document.hidden) {
        try {
          const res = await fetch('/api/now-playing', { headers: { Accept: 'application/json' } });
          if (res.headers.get('content-type')?.includes('application/json')) {
            const data: SpotifyNow = await res.json();
            if (!stop && data.track) setNow({ data, at: Date.now() });
          }
        } catch {
          /* offline, or no functions here: keep what's showing */
        }
      }
      if (!stop) timer = window.setTimeout(load, 30_000);
    };
    load();
    return () => {
      stop = true;
      window.clearTimeout(timer);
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

/** the song's position, ticking along between answers from Spotify */
function useProgress(now: { data: SpotifyNow; at: number } | null) {
  const [, tick] = useState(0);
  const playing = Boolean(now?.data.playing);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  if (!now?.data.track?.durationMs) return 0;
  const ms = (now.data.progressMs ?? 0) + (playing ? Date.now() - now.at : 0);
  return Math.min(1, ms / now.data.track.durationMs);
}

function SpotifyMark() {
  return (
    <svg className="nowplaying__spotify-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={siSpotify.path} />
    </svg>
  );
}

/** now playing: his actual Spotify (the song on now, or the last one); until it answers, Side A of his own record */
export function NowPlaying() {
  const spotify = useSpotify();
  const progress = useProgress(spotify);
  const [playing, setPlaying] = useState(true);
  const track = spotify?.data.track;

  if (spotify && track) {
    const live = Boolean(spotify.data.playing);
    return (
      <DeskWindow title={live ? 'Now playing on Spotify' : 'Last played on Spotify'} className="nowplaying">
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
            </p>
            {track.url ? (
              <a className="nowplaying__track" href={track.url} target="_blank" rel="noreferrer">
                {track.title}
              </a>
            ) : (
              <p className="nowplaying__track">{track.title}</p>
            )}
            <p className="nowplaying__artist">{track.artist}</p>
            {live && (
              <span className="nowplaying__bar" aria-hidden="true">
                <i style={{ scale: `${progress} 1` }} />
              </span>
            )}
          </div>
          {track.url && (
            <a className="nowplaying__spotify" href={track.url} target="_blank" rel="noreferrer" aria-label={`Open ${track.title} on Spotify`}>
              <SpotifyMark />
            </a>
          )}
        </div>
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
