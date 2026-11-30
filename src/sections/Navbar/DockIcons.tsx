import { useId, type ReactNode } from 'react';

/* The dock's app icons, drawn as real objects in the old skeuomorphic way: leather, paper, brass, glass. Each sits on
 * its tile's own colour (Navbar.css), in a 64-unit box with a margin, so the tile shows round it like an app icon's
 * ground. */

/** each icon draws itself with ids made unique to it (u), and refers to them (r): the same icon is on the page more
 * than once (the dock, the phone's dock and home screen), and a gradient in a hidden copy draws nothing */
type Art = (u: (id: string) => string, r: (id: string) => string) => ReactNode;

const ICONS: Record<string, Art> = {
  // About: a leather address book, stitched, with coloured index tabs and an embossed portrait
  about: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-ab-cover")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a86e3c" />
          <stop offset="1" stopColor="#56300f" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="19" ry="2.4" fill="#000" opacity=".22" />
      <rect x="15" y="10" width="36" height="46" rx="3" fill="#f4ecd8" />
      <path d="M48.6 12v42M50 13v40" stroke="#cbbd9c" strokeWidth=".6" />
      <rect x="48.5" y="15" width="5" height="6.5" rx="1.2" fill="#d6463a" />
      <rect x="48.5" y="23.5" width="5" height="6.5" rx="1.2" fill="#3f7fd0" />
      <rect x="48.5" y="32" width="5" height="6.5" rx="1.2" fill="#55a646" />
      <rect x="48.5" y="40.5" width="5" height="6.5" rx="1.2" fill="#e8b23a" />
      <rect x="12" y="8" width="37" height="47" rx="3.5" fill={r("dk-ab-cover")} />
      <rect x="12" y="8" width="5.5" height="47" rx="2.5" fill="#000" opacity=".22" />
      <rect x="15.5" y="11.5" width="30" height="40" rx="2" fill="none" stroke="#f0d9a8" strokeOpacity=".75" strokeWidth=".9" strokeDasharray="2 1.5" />
      <g fill="#fff" opacity=".18" transform="translate(0 .9)">
        <circle cx="31" cy="26" r="5.4" />
        <path d="M21.5 43c1-6.8 4.8-9.8 9.5-9.8s8.5 3 9.5 9.8Z" />
      </g>
      <g fill="#3a1d08" opacity=".85">
        <circle cx="31" cy="26" r="5.4" />
        <path d="M21.5 43c1-6.8 4.8-9.8 9.5-9.8s8.5 3 9.5 9.8Z" />
      </g>
    </>
  ),

  // Press: a folded newspaper, masthead, headline, a photo and columns
  press: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-pr-paper")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdfbf4" />
          <stop offset="1" stopColor="#e4dcc6" />
        </linearGradient>
        <linearGradient id={u("dk-pr-photo")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb8d8" />
          <stop offset="1" stopColor="#d8e6ee" />
        </linearGradient>
      </defs>
      <g transform="rotate(-6 32 32)">
        <rect x="14.5" y="13" width="38" height="44" rx="1.5" fill="#000" opacity=".25" />
        <rect x="13" y="11" width="38" height="44" rx="1.5" fill={r("dk-pr-paper")} />
        <rect x="17" y="15" width="30" height="5" rx=".5" fill="#1d1b18" />
        <path d="M17 22.4h30M17 23.6h30" stroke="#1d1b18" strokeWidth=".5" />
        <rect x="17" y="26" width="30" height="3" fill="#45403a" />
        <rect x="17" y="31" width="14" height="11" fill={r("dk-pr-photo")} />
        <path d="M17 42l5-6 3.5 3.5 2.5-2.5 3 5Z" fill="#5a7a5a" />
        <circle cx="27" cy="34" r="1.6" fill="#fff3c4" />
        <path d="M33.5 31.5h13.5M33.5 34h13.5M33.5 36.5h13.5M33.5 39h13.5M33.5 41.5h10M17 45.5h30M17 48h30M17 50.5h22" stroke="#9a9388" strokeWidth="1.1" />
        <path d="M13 33h38" stroke="#000" opacity=".07" />
      </g>
    </>
  ),

  // Work: a leather briefcase with brass clasps and stitching
  work: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-wk-case")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#94582a" />
          <stop offset="1" stopColor="#552a0e" />
        </linearGradient>
        <linearGradient id={u("dk-wk-brass")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe795" />
          <stop offset="1" stopColor="#b9821b" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="53" rx="22" ry="2.6" fill="#000" opacity=".25" />
      <path d="M25 19.5V15a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4.5" fill="none" stroke="#3a1c07" strokeWidth="3.4" />
      <path d="M25.8 15.2a2.2 2.2 0 0 1 2.2-2.2h8" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth=".8" />
      <rect x="9" y="19" width="46" height="32" rx="4" fill={r("dk-wk-case")} />
      <rect x="10" y="20" width="44" height="3" rx="1.5" fill="#fff" opacity=".18" />
      <path d="M9 31.5h46" stroke="#2e1505" strokeWidth="1.3" opacity=".7" />
      <path d="M9 32.6h46" stroke="#fff" strokeWidth=".6" opacity=".12" />
      <rect x="11.5" y="21.5" width="41" height="27" rx="2.5" fill="none" stroke="#e9b97c" strokeOpacity=".6" strokeWidth=".8" strokeDasharray="1.6 1.2" />
      <rect x="18" y="28.5" width="6.5" height="6.5" rx="1.2" fill={r("dk-wk-brass")} stroke="#7a5310" strokeWidth=".5" />
      <rect x="39.5" y="28.5" width="6.5" height="6.5" rx="1.2" fill={r("dk-wk-brass")} stroke="#7a5310" strokeWidth=".5" />
      <rect x="20" y="30.5" width="2.5" height="2.5" rx=".5" fill="#7a5310" opacity=".6" />
      <rect x="41.5" y="30.5" width="2.5" height="2.5" rx=".5" fill="#7a5310" opacity=".6" />
    </>
  ),

  // Projects: a manila folder holding a blueprint and a sheet, with a paperclip
  projects: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-pj-back")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8a556" />
          <stop offset="1" stopColor="#ad7a2e" />
        </linearGradient>
        <linearGradient id={u("dk-pj-front")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d38c" />
          <stop offset="1" stopColor="#d79f48" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="22" ry="2.2" fill="#000" opacity=".22" />
      <path d="M9 17a2 2 0 0 1 2-2h13l4 4h25a2 2 0 0 1 2 2v30a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2Z" fill={r("dk-pj-back")} />
      <rect x="14" y="16" width="34" height="24" fill="#fbfaf5" transform="rotate(-5 31 28)" />
      <g transform="rotate(5 34 29)">
        <rect x="18" y="17" width="33" height="24" fill="#2f6db3" />
        <path d="M18 21h33M18 25h33M18 29h33M18 33h33M18 37h33M22 17v24M26 17v24M30 17v24M34 17v24M38 17v24M42 17v24M46 17v24" stroke="#fff" strokeOpacity=".22" strokeWidth=".5" />
        <path d="M24 34v-9h10v5h8" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1" />
      </g>
      <path d="M8 27.5a2 2 0 0 1 2-2h44a2 2 0 0 1 2 2l-2 23.5a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2Z" fill={r("dk-pj-front")} />
      <path d="M10 26.6h44" stroke="#fff" strokeOpacity=".55" />
      <path d="M43 12v13a3 3 0 0 0 6 0V11.5a2 2 0 0 0-4 0V24" fill="none" stroke="#d3d8df" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),

  // Stack: a red steel toolbox
  stack: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-st-box")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e64c3c" />
          <stop offset="1" stopColor="#9b2117" />
        </linearGradient>
        <linearGradient id={u("dk-st-lid")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f46a58" />
          <stop offset="1" stopColor="#c42e22" />
        </linearGradient>
        <linearGradient id={u("dk-st-steel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset="1" stopColor="#8f99a4" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="53.5" rx="23" ry="2.4" fill="#000" opacity=".25" />
      <path d="M22 20.5V15a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5.5" fill="none" stroke={r("dk-st-steel")} strokeWidth="3.2" />
      <path d="M44 22l7-11" stroke="#c9a46a" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M49.5 10.5l3 1.8-1.6 2.6" fill="none" stroke={r("dk-st-steel")} strokeWidth="2" />
      <path d="M10 23a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v6H10Z" fill={r("dk-st-lid")} />
      <rect x="12" y="21.4" width="40" height="1.6" rx=".8" fill="#fff" opacity=".4" />
      <rect x="10" y="29" width="44" height="22" rx="2.5" fill={r("dk-st-box")} />
      <path d="M10 29h44" stroke="#5a0f08" strokeWidth="1.3" />
      <path d="M14 36.5h36M14 41.5h36M14 46.5h36" stroke="#000" strokeOpacity=".14" />
      <path d="M14 37.3h36M14 42.3h36M14 47.3h36" stroke="#fff" strokeOpacity=".12" />
      <rect x="28" y="26" width="8" height="6.5" rx="1" fill={r("dk-st-steel")} stroke="#68727e" strokeWidth=".5" />
      <circle cx="32" cy="29.2" r="1" fill="#68727e" />
    </>
  ),

  // Photos: a camera lens in a brushed-steel body
  photos: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-ph-body")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f3f5" />
          <stop offset="1" stopColor="#9da5ae" />
        </linearGradient>
        <linearGradient id={u("dk-ph-barrel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#45484e" />
          <stop offset="1" stopColor="#0e0f11" />
        </linearGradient>
        <radialGradient id={u("dk-ph-glass")} cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#5b82c4" />
          <stop offset=".55" stopColor="#14254a" />
          <stop offset="1" stopColor="#03060d" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="55.5" rx="18" ry="2.2" fill="#000" opacity=".22" />
      <circle cx="32" cy="32" r="22" fill={r("dk-ph-body")} />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth=".8" />
      <circle cx="32" cy="32" r="17" fill={r("dk-ph-barrel")} />
      <circle cx="32" cy="32" r="15.4" fill="none" stroke="#5f646b" strokeWidth="1.6" strokeDasharray=".8 .9" />
      <circle cx="32" cy="32" r="12" fill={r("dk-ph-glass")} />
      <circle cx="32" cy="32" r="7.5" fill="none" stroke="#7a9ad6" strokeOpacity=".45" />
      <circle cx="32" cy="32" r="4" fill="#04060c" />
      <ellipse cx="27.5" cy="27" rx="4.3" ry="2.6" fill="#fff" opacity=".55" transform="rotate(-35 27.5 27)" />
      <circle cx="37.5" cy="37.5" r="1.6" fill="#fff" opacity=".35" />
      <circle cx="35.5" cy="27.5" r="1.3" fill="#c9a2ff" opacity=".6" />
    </>
  ),

  // Contact: an airmail envelope with a stamp
  contact: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-ct-paper")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e7e3d8" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="51.5" rx="23" ry="2.4" fill="#000" opacity=".22" />
      <rect x="8" y="15" width="48" height="34" rx="2.5" fill={r("dk-ct-paper")} />
      <rect x="9.6" y="16.6" width="44.8" height="30.8" rx="1.5" fill="none" stroke="#d63f38" strokeWidth="2.4" strokeDasharray="4 4" />
      <rect x="9.6" y="16.6" width="44.8" height="30.8" rx="1.5" fill="none" stroke="#2f62b6" strokeWidth="2.4" strokeDasharray="4 4" strokeDashoffset="4" />
      <path d="M11 18 32 34l21-16Z" fill="#000" opacity=".05" />
      <path d="M11 18 32 34l21-16" fill="none" stroke="#b9b2a2" strokeWidth="1.2" />
      <path d="M11 46l15-11M53 46 38 35" fill="none" stroke="#b9b2a2" strokeWidth=".8" opacity=".7" />
      <rect x="43" y="20.5" width="7.5" height="9" fill="#f1bf4b" stroke="#fff" strokeWidth="1.1" strokeDasharray="1 .7" />
      <path d="M46.8 27.2c-1.9-1.2-2.6-2.1-2.6-3a1.3 1.3 0 0 1 2.6-.4 1.3 1.3 0 0 1 2.6.4c0 .9-.7 1.8-2.6 3Z" fill="#d63f38" />
    </>
  ),

  // Résumé: a sheet on a wooden clipboard
  resume: (u, r) => (
    <>
      <defs>
        <linearGradient id={u("dk-cv-board")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d29a5e" />
          <stop offset="1" stopColor="#8a5428" />
        </linearGradient>
        <linearGradient id={u("dk-cv-clip")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f5f7" />
          <stop offset="1" stopColor="#8c96a1" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56.5" rx="17" ry="2" fill="#000" opacity=".3" />
      <rect x="14" y="10" width="36" height="46" rx="3" fill={r("dk-cv-board")} />
      <path d="M17 14c6 3 14 1 22 4s8 1 9 0" fill="none" stroke="#6e3f18" strokeOpacity=".25" />
      <rect x="18" y="16" width="28" height="36" rx="1" fill="#fbfaf6" />
      <rect x="21" y="21" width="14" height="2.6" fill="#2b2a28" />
      <rect x="21" y="25" width="9" height="1.4" fill="#e0952a" />
      <path d="M21 29.5h22M21 32.5h22M21 35.5h22M21 38.5h18M21 41.5h22M21 44.5h22M21 47.5h14" stroke="#aaa49a" />
      <path d="M24 13.5a2 2 0 0 1 2-2h3a3 3 0 0 1 6 0h3a2 2 0 0 1 2 2V19H24Z" fill={r("dk-cv-clip")} stroke="#6f7883" strokeWidth=".6" />
      <circle cx="32" cy="11.3" r="1.2" fill="#6e3f18" />
    </>
  ),
};

export function DockIcon({ name }: { name: string }) {
  const uid = useId().replace(/:/g, '');
  const u = (id: string) => `${id}-${uid}`;
  return (
    <svg className="navbar__art" viewBox="0 0 64 64" focusable="false">
      {ICONS[name]?.(u, (id) => `url(#${u(id)})`)}
    </svg>
  );
}
