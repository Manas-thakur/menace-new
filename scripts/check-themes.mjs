/* Checks that the sections read on any theme's scene. For each scene below (src/vendor/squishkit/scenes), at a desktop
 * and a phone size, it loads the site with ?scene=<name>, scrolls through every section a screen at a time, and fails
 * on:
 *   - errors on the page or in the console
 *   - a page wider than the screen (sideways scroll)
 *   - a scene that didn't draw (a blank or one-colour canvas)
 *   - words that don't read: for every word on screen it finds what is really behind it, the component's own
 *     surface, or the scene itself (its pixels under the word, with the veil laid over them, and the word's own
 *     soft dark halo if it has one), and measures the WCAG
 *     contrast; under 4.5 : 1 fails (3 : 1 for large text). Words on a gradient, photo or texture are left to the eye.
 * It also saves a screenshot of a few sections per scene to look at.
 *
 *   npm run dev            (or npm run preview, with BASE=http://127.0.0.1:4173)
 *   npm run check:themes   [SCENES=pond,meadow] [OUT=shots/themes]
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.BASE ?? 'http://127.0.0.1:5173';
const OUT = process.env.OUT ?? 'shots/themes';
const SCENES = (process.env.SCENES ?? 'pond,meadow,starry,snowy,lavender,sunset,bamboo,rainy,beach,autumn,storm,tulips').split(',');
const SIZES = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'phone', width: 375, height: 812, mobile: true },
];
const SHOTS = ['about', 'work', 'stack', 'photos', 'contact'];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const failures = [];

/* runs in the page: walks it a screen at a time and returns the words that don't read */
async function unreadable() {
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  /** any CSS colour → [r, g, b, a] (0–255, a 0–1) */
  const rgba = (css) => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#000';
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const lum = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const over = (top, a, under) => top.slice(0, 3).map((c, i) => c * a + under[i] * (1 - a));

  const host = document.querySelector('.scene-backdrop');
  const canvas = host?.querySelector('squish-scene')?.shadowRoot?.querySelector('canvas');
  const sceneCtx = canvas?.getContext('2d', { willReadFrequently: true });
  /** the scene's colour at a point on screen, with the veil over it */
  const sceneAt = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const px = Math.min(canvas.width - 1, Math.max(0, Math.floor(((x - r.left) / r.width) * canvas.width)));
    const py = Math.min(canvas.height - 1, Math.max(0, Math.floor(((y - r.top) / r.height) * canvas.height)));
    // as the eye sees it: the scene is blurred behind the sections, so average it over the blur's reach
    const hs = getComputedStyle(host);
    const blur = parseFloat(hs.getPropertyValue('--veil-blur')) * Number(hs.getPropertyValue('--veil') || 0);
    const rad = Math.max(0, Math.round((blur * canvas.width) / r.width));
    const x0 = Math.max(0, px - rad), y0 = Math.max(0, py - rad);
    const w = Math.min(canvas.width - x0, rad * 2 + 1), h = Math.min(canvas.height - y0, rad * 2 + 1);
    const d = sceneCtx.getImageData(x0, y0, w, h).data;
    const s = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k];
    for (let k = 0; k < 3; k++) s[k] /= d.length / 4;
    const veil = getComputedStyle(host, '::after');
    const [vr, vg, vb, va] = rgba(veil.backgroundColor);
    return over([vr, vg, vb], va * Number(veil.opacity), s);
  };

  const found = new Map();
  const look = () => {
    for (const root of document.querySelectorAll('#top, #main, .navbar')) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        if (!el || el.closest('.visually-hidden, dialog:not([open]), [aria-hidden="true"]:not(svg *)') && el.closest('.visually-hidden, dialog:not([open])')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.clipPath.includes('inset(50%')) continue;
        let unseen = false;
        for (let a = el; a && a !== document.body; a = a.parentElement) {
          if (Number(getComputedStyle(a).opacity) < 0.05) {
            unseen = true;
            break;
          }
        }
        if (unseen) continue;
        // stickers are die-cut artwork, each on its own printed surface, the same over any scene
        if (el.closest('.sticker')) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const box = range.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const stack = document.elementsFromPoint(x, y);
        if (!stack.length || (!el.contains(stack[0]) && !stack[0].contains(el) && stack[0] !== el)) continue; // something else is on top

        const ink = rgba(cs.color);
        if (ink[3] < 0.3) continue;
        // what is behind: the first painted thing under the word, or the scene
        let backs = null;
        for (const s of stack) {
          if (s.closest('.scene-backdrop') || s === document.body || s === document.documentElement) break;
          const sc = getComputedStyle(s);
          if (sc.backgroundImage !== 'none' || s instanceof HTMLImageElement || s instanceof HTMLCanvasElement || (s instanceof SVGElement && s !== el && !el.contains(s))) {
            backs = 'art';
            break;
          }
          const bg = rgba(sc.backgroundColor);
          if (bg[3] > 0.5) {
            backs = [bg.slice(0, 3)];
            break;
          }
          // a surface painted by a pseudo-element (a sticker's die-cut, a card's paper)
          const pseudo = ['::before', '::after'].map((p) => getComputedStyle(s, p)).find((p) => p.content !== 'none' && (p.backgroundImage !== 'none' || rgba(p.backgroundColor)[3] > 0.5));
          if (pseudo) {
            backs = 'art';
            break;
          }
        }
        if (backs === 'art') continue;
        if (!backs) {
          if (!sceneCtx) continue;
          // the scene under the word, at five points across it
          backs = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => sceneAt(box.left + box.width * f, y));
          // a soft dark halo round the word (a blurred text-shadow) darkens what is right behind it
          const halo = [...cs.textShadow.matchAll(/(rgba?\([^)]*\)|oklch\([^)]*\)|color\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g)]
            .map((m) => ({ c: rgba(m[1]), blur: Number(m[4]) }))
            .filter((h) => h.blur >= 2 && h.c[3] >= 0.6 && lum(h.c) < 0.05)[0];
          if (halo) backs = backs.map((b) => over(halo.c, 0.7, b));
        }
        const size = parseFloat(cs.fontSize);
        const bold = Number(cs.fontWeight) >= 700;
        const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
        const worst = Math.min(...backs.map((b) => ratio(ink.slice(0, 3), b)));
        if (worst < need) {
          const key = `${(el.className?.baseVal ?? el.className) || el.tagName}: “${n.textContent.trim().slice(0, 32)}” ${worst.toFixed(1)}:1`;
          found.set(key.replace(/ [\d.]+:1$/, ''), key);
        }
      }
    }
  };
  for (let y = 0; y < document.body.scrollHeight; y += Math.round(innerHeight * 0.6)) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 900));
    look();
  }
  window.scrollTo(0, 0);
  return [...found.values()];
}

for (const scene of SCENES) {
  for (const size of SIZES) {
    const page = await browser.newPage({ viewport: { width: size.width, height: size.height }, isMobile: size.mobile, hasTouch: size.mobile, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('console', (m) => m.type() === 'warning' && m.text().includes('[squishkit]') && errors.push(m.text()));

    await page.goto(`${BASE}/?nointro&scene=${scene}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => document.querySelector('#contact') && document.querySelector('.scene-backdrop squish-scene'), null, { timeout: 30000 });
    await page.waitForTimeout(1200);
    const poor = await page.evaluate(unreadable);

    const report = await page.evaluate(() => {
      // the scene drew: its canvas has more than a couple of colours in it
      const host = document.querySelector('.scene-backdrop');
      const canvas = host?.querySelector('squish-scene')?.shadowRoot?.querySelector('canvas');
      let drew = false;
      if (canvas && canvas.width && canvas.height) {
        const ctx = canvas.getContext('2d');
        const seen = new Set();
        for (let i = 0; i < 40; i++) {
          const x = Math.floor((((i * 37) % 97) / 97) * (canvas.width - 1));
          const y = Math.floor((((i * 53) % 89) / 89) * (canvas.height - 1));
          const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
          seen.add(`${r >> 4},${g >> 4},${b >> 4}`);
        }
        drew = seen.size > 3;
      }
      return { drew, scene: host?.getAttribute('data-scene'), overflow: document.documentElement.scrollWidth - innerWidth };
    });

    const problems = [];
    if (report.scene !== scene) problems.push(`scene is ${report.scene}, not ${scene}`);
    if (!report.drew) problems.push('the scene did not draw');
    if (report.overflow > 1) problems.push(`page is ${report.overflow}px wider than the screen`);
    const SHOW = process.env.FULL ? poor.length : 10;
    if (poor.length) problems.push(`hard to read: ${poor.slice(0, SHOW).join(' · ')}${poor.length > SHOW ? ` · and ${poor.length - SHOW} more` : ''}`);
    if (errors.length) problems.push(`errors: ${[...new Set(errors)].slice(0, 4).join(' · ')}`);
    console.log(`${problems.length ? '✗' : '✓'} ${scene.padEnd(9)} ${size.name.padEnd(7)} ${problems.join(' | ')}`);
    if (problems.length) failures.push({ scene, size: size.name, problems });

    if (size.name === 'desktop' || scene === SCENES[0]) {
      for (const id of SHOTS) {
        await page.evaluate((i) => document.getElementById(i)?.scrollIntoView(), id);
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${OUT}/${scene}-${size.name}-${id}.png` });
      }
    }
    await page.close();
  }
}

await browser.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nall scenes pass');
process.exit(failures.length ? 1 : 0);
