import { inject } from '@vercel/analytics';

/* Who visits, and what they do. Two tools, both started only on the deployed site (never in dev):
 * - Vercel Web Analytics: page views, where visitors came from (X, LinkedIn, search), countries and devices. Cookie-free.
 *   It only records once Analytics is switched on in the Vercel project ("menace-new" → Analytics).
 * - Microsoft Clarity: heatmaps and session recordings. It loads once the page is idle, so it never competes with the
 *   pond or the first paint, and it is told up front that no consent was given, so it runs without cookies (each visit
 *   counts on its own) and the site needs no cookie banner. The project is "Manas Thakur Portfolio" in Clarity; its id
 *   is public anyway (it ships in the page). VITE_CLARITY_ID overrides it, and an empty one turns Clarity off. */
const CLARITY_ID: string = import.meta.env.VITE_CLARITY_ID ?? 'zm8x9qkutl';

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

function whenIdle(fn: () => void) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 5000 });
  else setTimeout(fn, 3000);
}

function loadClarity(id: string) {
  const w = window as unknown as { clarity?: ClarityFn };
  if (!w.clarity) {
    const q: ClarityFn = (...args: unknown[]) => {
      (q.q = q.q ?? []).push(args);
    };
    w.clarity = q;
  }
  // no consent given: Clarity keeps no cookies
  w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

export function startAnalytics() {
  if (import.meta.env.DEV) return;
  inject({ mode: 'production' });
  if (CLARITY_ID) whenIdle(() => loadClarity(CLARITY_ID));
}
