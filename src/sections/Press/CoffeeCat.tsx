import './CoffeeCat.css';

/*
 * The coffee cat beside the Build Log: the smug orange cat in a collar and tie with a latte (the meme), cut out, set on
 * the same 600 × 1000 board the "Slowly" deep cut is laid out on (DohaCut), with a die-cut sticker edge. Two layers
 * share the board's viewBox:
 *   .cat__art  — the cat, wrapped in the sticker filter
 *   .cat__live — a little steam off the cup, outside the filter so its loop never forces a filter repaint. It's what
 *                the deep cut gathers into a word.
 */

const IMG = { src: '/press/coffee-cat.webp', x: 120, y: 562, w: 360, h: 438 };
// the steam: two short curls off the latte, at about (346, 872) on the board
const STEAM = ['M338 866C318 838 360 818 340 786S324 744 346 712', 'M372 864C392 836 352 816 374 784S390 742 368 712'];

export function CoffeeCat() {
  return (
    <div className="cat">
      <svg className="cat__art" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <image href={IMG.src} x={IMG.x} y={IMG.y} width={IMG.w} height={IMG.h} preserveAspectRatio="xMidYMax meet" />
      </svg>
      <svg className="cat__live" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        <g className="loop cat__steam-group">
          {STEAM.map((d, i) => (
            <path key={d} className={`cat__steam cat__steam--${i}`} d={d} pathLength={100} />
          ))}
        </g>
      </svg>
    </div>
  );
}
