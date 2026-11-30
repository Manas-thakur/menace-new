import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/motion';
import { lockScroll, naturalTop, scrollToSection } from '../../lib/scroll';
import { profile } from '../../data/profile';
import { openResume } from '../../lib/resume';
import { toggleMode, useMode } from '../../lib/mode';
import { DockIcon } from './DockIcons';
import './Navbar.css';

/** the sections, each with the colour of the tile its icon (DockIcons) sits on in the dock on the cover */
const LINKS: { id: string; label: string; tone: string }[] = [
  { id: 'about', label: 'About', tone: 'saffron' },
  { id: 'press', label: 'Press', tone: 'paper' },
  { id: 'work', label: 'Work', tone: 'crimson' },
  { id: 'projects', label: 'Projects', tone: 'sky' },
  { id: 'stack', label: 'Stack', tone: 'lotus' },
  { id: 'photos', label: 'Photos', tone: 'mint' },
  { id: 'contact', label: 'Contact', tone: 'gold' },
];

/** the four apps in the phone's dock; the rest are on its home screen (the cover's icons) */
const PHONE_DOCK = ['about', 'work', 'projects', 'contact'];

export function VinylMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`vinyl-mark ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="31" className="vinyl-mark__disc" />
      <circle cx="32" cy="32" r="25" className="vinyl-mark__groove" />
      <circle cx="32" cy="32" r="20" className="vinyl-mark__groove" />
      <circle cx="32" cy="32" r="14" className="vinyl-mark__label" />
      <path d="M24 37V27l4 6 4-6v10M34 27h8m-4 0v10" className="vinyl-mark__mono" />
      <circle cx="32" cy="32" r="1.8" className="vinyl-mark__hole" />
    </svg>
  );
}

export function Navbar() {
  const [active, setActive] = useState<string>('');
  const [open, setOpen] = useState(false);
  const mode = useMode();
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const turnRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);

  // On the cover the bar is the desktop's dock (tiles); pinned at the top it is the navbar (words). Between the two it
  // morphs with the scroll itself: over the last MORPH px before it pins, --morph runs 0 (dock) to 1 (navbar), and the
  // tiles, words, padding and the active tab all follow it, so the change is as smooth as the scroll and reverses
  // exactly. Each link's width runs from its tile's to its word's (both measured); the tile shrinks and fades out in the
  // first half, the word fades in over the second, always scaled to fit, so nothing overlaps or is cut mid-letter.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const MORPH = 160;
    const still = prefersReducedMotion();
    let last = -1;
    let pinAt = 0; // the bar's sticky top, measured with the rest (reading styles on every scroll frame costs)
    // each link's two widths, in px: as a tile (the tile and a little room) and as a word (the word and its padding)
    const measureWords = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      bar.querySelectorAll<HTMLElement>('.navbar__link, .navbar__cta').forEach((a) => {
        const label = a.querySelector<HTMLElement>('.navbar__label');
        if (!label) return;
        const em = parseFloat(getComputedStyle(a).fontSize) || 14;
        const border = a.classList.contains('navbar__cta') ? 4 : 0;
        a.style.setProperty('--twn', String(rem * 3.5));
        a.style.setProperty('--lwn', String(label.scrollWidth + em * (a.classList.contains('navbar__cta') ? 2.1 : 1.7) + border));
      });
      // the name, which folds away in the dock
      const name = bar.querySelector<HTMLElement>('.navbar__name');
      if (name) name.style.setProperty('--nw', `${name.scrollWidth}px`);
    };
    // where the bar sits in the page while it's docked (the section before it, less the margin that pulls it up onto
    // the cover's edge): measured with the layout, so a scroll frame only reads the scroll position
    let restAt = 0;
    const update = () => {
      const above = restAt - window.scrollY - pinAt; // how far it still has to go to pin
      let m = Math.min(1, Math.max(0, 1 - above / MORPH));
      if (still) m = m < 1 ? 0 : 1;
      m = Math.round(m * 1000) / 1000;
      if (m === last) return;
      last = m;
      bar.style.setProperty('--morph', String(m));
      // the dock's own touches (magnify, names above the tiles) only while it's fully a dock
      if (m === 0) bar.dataset.docked = '';
      else delete bar.dataset.docked;
      // and once it's wholly the navbar, the phone's dock icons are out of the way (and out of reach)
      if (m === 1) bar.dataset.pinned = '';
      else delete bar.dataset.pinned;
    };
    const refresh = () => {
      const cs = getComputedStyle(bar);
      pinAt = parseFloat(cs.top) || 0;
      restAt = naturalTop(bar) + (parseFloat(cs.marginTop) || 0);
      measureWords();
      last = -1;
      update();
    };
    refresh();
    document.fonts?.ready.then(refresh);
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: refresh });
    window.addEventListener('resize', refresh);
    return () => {
      st.kill();
      window.removeEventListener('resize', refresh);
    };
  }, []);

  // The dock's magnify wave, as on a Mac: while it's fully a dock, the tile under the pointer grows most and its
  // neighbours less the further they are, each by how close the pointer is to where it sits at rest (measured as the
  // pointer comes in), and the tiles spread apart as they grow. Only for a mouse, and not with reduced motion; a key
  // focus magnifies the one tile in CSS.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const RANGE = 2.6; // tiles either side the wave reaches
    let items: { el: HTMLElement; x: number }[] = [];
    let tile = 48;
    let frame = 0;
    let px = 0;
    const measure = () => {
      items = [...bar.querySelectorAll<HTMLElement>('.navbar__link, .navbar__cta')].map((el) => {
        const r = el.querySelector('.navbar__slot')?.getBoundingClientRect() ?? el.getBoundingClientRect();
        tile = r.width || tile;
        return { el, x: r.left + r.width / 2 };
      });
    };
    const rest = () => items.forEach(({ el }) => el.style.removeProperty('--mag'));
    const wave = () => {
      frame = 0;
      if (!('docked' in bar.dataset)) return rest();
      for (const { el, x } of items) {
        const d = Math.abs(px - x) / (tile * RANGE);
        const mag = d >= 1 ? 0 : (Math.cos(d * Math.PI) + 1) / 2;
        el.style.setProperty('--mag', mag.toFixed(3));
      }
    };
    const onEnter = () => {
      rest();
      measure();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if ((e.target as Element).closest?.('.navbar__scroll')) {
        cancelAnimationFrame(frame);
        frame = 0;
        return rest();
      }
      if (!items.length) measure();
      px = e.clientX;
      if (!frame) frame = requestAnimationFrame(wave);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      rest();
      items = [];
    };
    bar.addEventListener('pointerenter', onEnter);
    bar.addEventListener('pointermove', onMove);
    bar.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      bar.removeEventListener('pointerenter', onEnter);
      bar.removeEventListener('pointermove', onMove);
      bar.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Track the drawer currently filling the viewport, from natural (unpinned) positions.
  useEffect(() => {
    let tops: { id: string; top: number }[] = [];
    const measure = () => {
      tops = LINKS.map(({ id }) => {
        const el = document.getElementById(id);
        return { id, top: el ? naturalTop(el) : Infinity };
      });
    };
    const update = (y: number) => {
      const probe = y + window.innerHeight * 0.45;
      let current = '';
      for (const t of tops) if (probe >= t.top) current = t.id;
      setActive((prev) => (prev === current ? prev : current));
    };
    const remeasure = () => {
      measure();
      update(window.scrollY);
    };
    measure();
    // the record in the bar turns as the page plays: about a third of a turn per screen
    const still = prefersReducedMotion();
    let lastTurn = '';
    const turn = (y: number) => {
      if (still || !turnRef.current) return;
      const t = `rotate(${((y / window.innerHeight) * 120).toFixed(1)}deg)`;
      if (t === lastTurn) return;
      lastTurn = t;
      turnRef.current.style.transform = t;
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        update(self.scroll());
        turn(self.scroll());
      },
    });
    ScrollTrigger.addEventListener('refresh', remeasure);
    update(window.scrollY);
    return () => {
      st.kill();
      ScrollTrigger.removeEventListener('refresh', remeasure);
    };
  }, []);

  // Sheet open/close: circular reveal from the menu button, links rise in.
  useGSAP(
    () => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const reduced = prefersReducedMotion();
      const btn = toggleRef.current?.getBoundingClientRect();
      const cx = btn ? btn.left + btn.width / 2 : window.innerWidth - 40;
      const cy = btn ? btn.top + btn.height / 2 : 30;
      const r = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      const items = sheet.querySelectorAll('.nav-sheet__link, .nav-sheet__foot');
      if (open) {
        gsap.set(sheet, { visibility: 'visible' });
        if (reduced) {
          gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.15 });
          return;
        }
        gsap.fromTo(
          sheet,
          { clipPath: `circle(0px at ${cx}px ${cy}px)` },
          { clipPath: `circle(${r}px at ${cx}px ${cy}px)`, duration: 0.7, ease: 'expoOut' }
        );
        gsap.fromTo(items, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.045, delay: 0.12, ease: 'riot' });
      } else {
        if (reduced) {
          gsap.to(sheet, { opacity: 0, duration: 0.15, onComplete: () => gsap.set(sheet, { visibility: 'hidden' }) });
          return;
        }
        gsap.to(sheet, {
          clipPath: `circle(0px at ${cx}px ${cy}px)`,
          duration: 0.45,
          ease: 'power3.in',
          onComplete: () => gsap.set(sheet, { visibility: 'hidden' }),
        });
      }
    },
    { dependencies: [open] }
  );

  useEffect(() => {
    lockScroll(open, 'menu');
    if (!open) return;
    // the sheet is modal: everything behind it leaves the tab order until it closes
    const behind = document.querySelectorAll<HTMLElement>('.skip-link, #top, #main');
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    sheetRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      behind.forEach((el) => (el.inert = false));
    };
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    // the open sheet holds the page still; let go before moving it, or the scroll is dropped
    lockScroll(false, 'menu');
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header ref={barRef} className="navbar">
      <a className="navbar__brand" href="#top" onClick={go('top')} inert={open}>
        {/* the monogram, on a little record label */}
        <span className="navbar__badge" aria-hidden="true">
          MT
        </span>
        {/* he goes by Menace (@Menace_thakur); his full name stays for screen readers */}
        <span className="navbar__name">Menace</span>
        <span className="visually-hidden">
          {' '}
          ({profile.first} {profile.last}) — back to top
        </span>
      </a>

      <nav className="navbar__nav" aria-label="Sections" inert={open}>
        <ul className="navbar__list">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`navbar__link navbar__link--${l.tone} ${active === l.id ? 'is-active' : ''}`}
                aria-current={active === l.id ? 'true' : undefined}
                onClick={go(l.id)}
              >
                {/* the dock's tile, and the name it shows above it there; the word itself in the navbar */}
                <span className="navbar__slot" aria-hidden="true">
                  <span className="navbar__tile">
                    <DockIcon name={l.id} />
                  </span>
                </span>
                <span className="navbar__tip" aria-hidden="true">
                  {l.label}
                </span>
                <span className="navbar__label">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* in the dock: a divider, then the résumé as a document, the way a dock keeps its trash apart */}
      {/* light ↔ dark: in the dock, the bar and the phone's pill */}
      <button
        type="button"
        className="navbar__mode"
        aria-pressed={mode === 'dark'}
        aria-label={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={mode === 'dark' ? 'Light mode' : 'Dark mode'}
        onClick={toggleMode}
        inert={open}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {mode === 'dark' ? (
            <>
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
            </>
          ) : (
            <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
          )}
        </svg>
      </button>
      <span className="navbar__divider" aria-hidden="true" />
      <a className="navbar__cta" href={profile.links.resume} target="_blank" rel="noreferrer" inert={open} onClick={(e) => openResume(e)}>
        <span className="navbar__slot" aria-hidden="true">
          <span className="navbar__tile navbar__tile--cv">
            <DockIcon name="resume" />
          </span>
        </span>
        <span className="navbar__tip" aria-hidden="true">
          Résumé ↗
        </span>
        <span className="navbar__label">
          Résumé <span aria-hidden="true">↗</span>
        </span>
      </a>

      {/* above the dock on the cover: a nudge to scroll, which also takes you down; it fades as the dock turns navbar */}
      <a className="navbar__scroll" href="#about" onClick={go('about')} tabIndex={-1} aria-hidden="true" inert={open}>
        <span className="navbar__scroll-mouse" />
        <span>Scroll</span>
      </a>

      {/* phones and tablets: on the cover the bar is a phone's dock, four apps on glass, and it turns into the pill with
          the name and the menu as it pins at the top (the same --morph) */}
      <nav className="navbar__pdock" aria-label="Dock" inert={open}>
        {PHONE_DOCK.map((id) => {
          const l = LINKS.find((x) => x.id === id)!;
          return (
            <a key={id} href={`#${id}`} className={`navbar__papp navbar__link--${l.tone} ${active === id ? 'is-active' : ''}`} onClick={go(id)}>
              <span className="navbar__slot" aria-hidden="true">
                <span className="navbar__tile">
                  <DockIcon name={id} />
                </span>
              </span>
              <span className="visually-hidden">{l.label}</span>
            </a>
          );
        })}
      </nav>

      <button
        ref={toggleRef}
        className="navbar__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="nav-sheet"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="navbar__toggle-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {open ? 'Close' : 'Menu'}
      </button>

      <div id="nav-sheet" ref={sheetRef} className="nav-sheet" role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
        <ul className="nav-sheet__list">
          {LINKS.map((l) => (
            <li key={l.id} className="nav-sheet__row">
              <a
                href={`#${l.id}`}
                className={`nav-sheet__link ${active === l.id ? 'is-active' : ''}`}
                aria-current={active === l.id ? 'true' : undefined}
                onClick={go(l.id)}
                tabIndex={open ? 0 : -1}
              >
                {/* its app, the same as on the home screen and in the dock */}
                <span className={`nav-sheet__icon navbar__link--${l.tone}`} aria-hidden="true">
                  <DockIcon name={l.id} />
                </span>
                <span className="nav-sheet__word">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="nav-sheet__foot">
          <a href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1}>
            {profile.email}
          </a>
          <a
            href={profile.links.resume}
            target="_blank"
            rel="noreferrer"
            tabIndex={open ? 0 : -1}
            onClick={(e) => {
              // close the menu first, then the preview opens over the page
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              lockScroll(false, 'menu');
              setOpen(false);
              openResume(e);
            }}
          >
            Résumé ↗
          </a>
        </div>
      </div>
    </header>
  );
}
