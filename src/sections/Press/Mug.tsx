import { useId } from 'react';
import './Mug.css';

/*
 * An enamel mug with coffee poured into it from above, drawn by hand on a 600 × 1000 board: cream enamel with a blue
 * rim, a handle, a "</>" printed on its side. Two stacked SVGs share one viewBox:
 *   .mug__art  — the still mug and pour, wrapped in the die-cut sticker filter
 *   .mug__live — the moving parts (the pour's flow and the steam), kept outside the filter so the loops never force a
 *                filter repaint. The steam group is what the "Slowly" deep cut gathers into a word (DohaCut).
 */

// Mug body: straight sides from the rim's front lip down to a softly rounded base.
const BODY = 'M150 700L150 936Q150 976 192 976L408 976Q450 976 450 936L450 700A150 28 0 0 1 150 700Z';
// Rim seen from above: outer ellipse minus the mouth (even-odd).
const RIM = 'M150 700A150 28 0 1 1 450 700A150 28 0 1 1 150 700ZM168 702A132 21 0 1 0 432 702A132 21 0 1 0 168 702Z';
// The handle: a D-shaped loop on the right, drawn as a thick stroke.
const HANDLE = 'M446 770C536 768 548 890 446 900';
// Coffee from a kettle: a steady, narrow stream, necking as it falls.
const STREAM = 'M352 -20C334 160 360 320 330 470C306 590 296 640 293 704L307 704C309 640 320 590 344 470C374 320 352 160 372 -20Z';
const STREAM_CORE = 'M362 -20C344 160 368 320 338 470C314 590 302 640 300 704';
const STREAM_LIGHT = 'M357 -20C339 160 364 320 334 470C310 590 299 640 296 692';
// The splash where it lands: a low crown of crema.
const CROWN = 'M262 708C264 699 270 696 274 704C277 690 285 686 290 700L310 700C315 686 323 690 326 704C330 696 336 699 338 708Q300 716 262 708Z';
// "</>" printed on the side
const PRINT = ['M268 806L240 830L268 854', 'M332 806L360 830L332 854', 'M312 798L288 862'];
const STEAM = [
  'M222 660C196 620 252 590 224 548S198 478 230 436S250 380 226 344',
  'M390 656C416 618 360 586 392 544S414 474 384 432S360 378 386 340',
  'M244 650C232 622 266 604 250 572S236 528 254 502',
];

export function Mug() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <div className="mug">
      <svg className="mug__art" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={id('enamel')} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" className="mug__enamel-light" />
            <stop offset="0.5" className="mug__enamel-mid" />
            <stop offset="1" className="mug__enamel-dark" />
          </linearGradient>
          <linearGradient id={id('shade')} gradientUnits="userSpaceOnUse" x1="230" y1="0" x2="452" y2="0">
            <stop offset="0" className="mug__mask-off" />
            <stop offset="1" className="mug__mask-on" />
          </linearGradient>
          <mask id={id('shadeMask')} maskUnits="userSpaceOnUse" x="140" y="660" width="320" height="330">
            <rect x="140" y="660" width="320" height="330" fill={url('shade')} />
          </mask>
          <pattern id={id('dots')} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
            <circle cx="4.5" cy="4.5" r="2.2" className="mug__dot" />
          </pattern>
          <clipPath id={id('body')}>
            <path d={BODY} />
          </clipPath>
          <clipPath id={id('mouth')}>
            <ellipse cx="300" cy="702" rx="132" ry="21" />
          </clipPath>
        </defs>

        {/* The pour, behind the mug so the coffee's surface swallows its end */}
        <g>
          <path className="mug__stream" d={STREAM} />
          <path className="mug__stream-light" d={STREAM_LIGHT} />
          <path className="mug__line mug__line--stream" d={STREAM} />
        </g>

        {/* Handle, under the body so the body covers its ends */}
        <path className="mug__handle-line" d={HANDLE} />
        <path className="mug__handle" d={HANDLE} />

        {/* Body: enamel, a halftone shadow on the far side, a shine down the near one, the print */}
        <path d={BODY} fill={url('enamel')} />
        <g clipPath={url('body')}>
          <rect x="140" y="660" width="320" height="330" fill={url('dots')} mask={url('shadeMask')} className="mug__halftone" />
          <path className="mug__shine" d="M184 734L184 940" />
          <path className="mug__shine mug__shine--thin" d="M206 740L206 912" />
          <path className="mug__foot" d="M150 958Q300 972 450 958" />
          {PRINT.map((d) => (
            <path key={d} className="mug__print" d={d} />
          ))}
        </g>
        <path className="mug__line" d={BODY} />

        {/* Mouth: the inner wall, the coffee and its crema, then the enamel rim on top */}
        <ellipse className="mug__inner" cx="300" cy="702" rx="132" ry="21" />
        <g clipPath={url('mouth')}>
          <ellipse className="mug__coffee" cx="300" cy="708" rx="129" ry="18" />
          <ellipse className="mug__crema" cx="300" cy="708" rx="104" ry="12" />
          <ellipse className="mug__crema-light" cx="262" cy="711" rx="44" ry="4.5" />
        </g>
        <path className="mug__rim" d={RIM} fillRule="evenodd" />
        <path className="mug__rim-shine" d="M170 713Q214 728 262 731" />
        <path className="mug__line mug__line--rim" d={RIM} fillRule="evenodd" />

        {/* The splash where the stream lands */}
        <path className="mug__crown" d={CROWN} />
      </svg>

      <svg className="mug__live" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <g className="loop">
          <path className="mug__flow" d={STREAM_CORE} pathLength={100} />
        </g>
        <g className="loop mug__steam-group">
          {STEAM.map((d, i) => (
            <path key={d} className={`mug__steam mug__steam--${i}`} d={d} pathLength={100} />
          ))}
        </g>
      </svg>
    </div>
  );
}
