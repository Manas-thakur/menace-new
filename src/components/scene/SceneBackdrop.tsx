import { SECTIONS_CHANGED } from '../../lib/sections';
import { getMode, onMode } from '../../lib/mode';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { prefersReducedMotion } from '../../lib/motion';
import { theme } from '../../themes';
import './SceneBackdrop.css';

/* The scene behind the whole site: the theme's Squishkit scene (src/vendor/squishkit, MIT), fixed to the screen,
 * so every section floats over the same world. A scene that can (the theme says so) answers the scroll: what
 * floats in it drifts past, slower than the page (its shader's uS), and the day goes by as you read, morning at
 * the top, golden by the photographs, night at the end (uO). Any other scene simply plays. Past the cover, the
 * scene softens behind the theme's veil, a blur and a wash of colour, so the sections read over any scene: the
 * veil keeps looking at the scene and is only as strong as it needs to be, light over a dark pond or a night sky,
 * stronger over snow or a bright meadow, so light words on it always read. It holds still only while the tab is
 * hidden. */

/** how far the scene drifts, in screen heights, for each screen of page */
const DRIFT = 0.22;
const ease = (a: number, b: number, x: number) => {
  // a section that hasn't arrived yet has no place on the page: it's still morning there
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Scene = HTMLElement & { driftTo?: number; orbitTo?: [number, number, number] };

/** how bright, at most, the veiled scene may get behind light words (relative luminance: cream reads at 8 : 1, a small pale label at 4.5) */
const VEIL_TARGET = 0.075;
const VEIL_MAX = 0.9;
const lum = (r: number, g: number, b: number) => {
  const f = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
/** any CSS colour, as the page resolves it, into r, g, b */
function rgbOf(css: string, host: HTMLElement): [number, number, number] {
  const c = document.createElement('canvas').getContext('2d')!;
  c.fillStyle = getComputedStyle(host).getPropertyValue('--veil-color').trim() || css;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

export function SceneBackdrop() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let scene: Scene | null = null;
    let raf = 0;
    let ro: ResizeObserver | null = null;
    let stopMode = () => {};
    const { name, look, drift, dayCycle } = theme.scene;
    const sync = () => scene?.toggleAttribute('still', document.hidden);

    const top = (id: string) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
    };
    // where Photos and Contact start, measured when the layout changes rather than on every scroll frame (reading
    // a position there makes the browser lay the page out again, each frame)
    const tops = { photos: Infinity, contact: Infinity };
    const measure = () => {
      tops.photos = top('photos');
      tops.contact = top('contact');
    };
    const follow = () => {
      raf = 0;
      if (!scene) return;
      const y = window.scrollY;
      const vh = window.innerHeight;
      // the veil: none over the cover, all of it once the sections begin
      hostRef.current?.style.setProperty('--veil', ease(vh * 0.08, vh * 0.55, y).toFixed(3));
      if (drift && !prefersReducedMotion()) scene.driftTo = (y / vh) * DRIFT;
      // the light: golden toward evening and night by Contact (a theme with a day cycle), and dark mode on top
      const golden = dayCycle ? ease(tops.photos - vh * 1.5, tops.photos, y) : 0;
      const night = dayCycle ? ease(tops.contact - vh * 1.3, tops.contact - vh * 0.2, y) : 0;
      scene.orbitTo = [golden, night, getMode() === 'dark' ? 1 : 0];
    };
    let scrolledAt = 0;
    const onScroll = () => {
      scrolledAt = performance.now();
      if (!raf) raf = requestAnimationFrame(follow);
    };
    const onLayout = () => {
      measure();
      onScroll();
    };

    /* the veil looks at the scene (a small, softened copy of it, the way the blur sees it) and sets its own
       strength: the least that keeps the brighter parts behind the words dark enough */
    const peek = document.createElement('canvas');
    peek.width = 48;
    peek.height = 30;
    const lookCtx = peek.getContext('2d', { willReadFrequently: true });
    let veilRGB: [number, number, number] | null = null;
    const adapt = () => {
      const host = hostRef.current;
      const cv = scene?.shadowRoot?.querySelector('canvas');
      if (!host || !cv || !cv.width || !lookCtx || document.hidden) return;
      // reading the pond back from the GPU stalls a frame: never while the page is moving
      if (performance.now() - scrolledAt < 400) return;
      veilRGB ??= rgbOf(theme.veil.color, host);
      lookCtx.drawImage(cv, 0, 0, peek.width, peek.height);
      const d = lookCtx.getImageData(0, 0, peek.width, peek.height).data;
      const px: [number, number, number, number][] = [];
      for (let i = 0; i < d.length; i += 4) px.push([lum(d[i], d[i + 1], d[i + 2]), d[i], d[i + 1], d[i + 2]]);
      px.sort((a, b) => a[0] - b[0]);
      const [, r, g, b] = px[Math.floor(px.length * 0.97)];
      let a = theme.veil.alpha;
      const was = Number(host.style.getPropertyValue('--veil-alpha')) || theme.veil.alpha;
      const [vr, vg, vb] = veilRGB;
      while (a < VEIL_MAX && lum(vr * a + r * (1 - a), vg * a + g * (1 - a), vb * a + b * (1 - a)) > VEIL_TARGET) a += 0.02;
      // stronger at once (words must read now), lighter slowly
      host.style.setProperty('--veil-alpha', (a >= was ? a : was + (a - was) * 0.35).toFixed(3));
    };
    let adaptT = 0;

    import('../../vendor/squishkit/scenes/index.js').then(() => {
      if (!alive || !hostRef.current) return;
      scene = document.createElement('squish-scene') as Scene;
      scene.setAttribute('name', name);
      scene.setAttribute('look', look);
      scene.setAttribute('px', window.innerWidth < 600 ? '3' : '4');
      scene.setAttribute('aria-hidden', 'true');
      hostRef.current.appendChild(scene);
      document.addEventListener('visibilitychange', sync);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onLayout, { passive: true });
      // the sections are built as the visitor scrolls near them: measure again as each arrives
      window.addEventListener(SECTIONS_CHANGED, onLayout);
      // light ↔ dark: the pond eases over to the new light
      stopMode = onMode(follow);
      // the sections arrive one by one and change the page's length: measure again whenever it does
      ro = new ResizeObserver(onLayout);
      ro.observe(document.body);
      measure();
      follow();
      // the veil's look at the pond reads the picture back from the GPU, which stalls a phone: there it looks once,
      // with a mouse it keeps an eye on it
      if (!window.matchMedia('(pointer: coarse)').matches) adaptT = window.setInterval(adapt, 2000);
      window.setTimeout(adapt, 400);
      sync();
      requestAnimationFrame(() => alive && setReady(true));
    });
    return () => {
      alive = false;
      window.clearInterval(adaptT);
      ro?.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayout);
      window.removeEventListener(SECTIONS_CHANGED, onLayout);
      stopMode();
      scene?.remove();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={`scene-backdrop ${ready ? 'is-ready' : ''} ${theme.veil.blur > 0 ? 'has-blur' : ''}`}
      style={
        {
          background: theme.scene.base,
          '--veil-blur': `${theme.veil.blur}px`,
          '--veil-color': theme.veil.color,
          '--veil-alpha': theme.veil.alpha,
        } as CSSProperties
      }
      data-scene={theme.scene.name}
      aria-hidden="true"
    />
  );
}
