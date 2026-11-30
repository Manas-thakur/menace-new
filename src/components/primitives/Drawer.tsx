import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';

type DrawerProps = {
  id: string;
  /** Stack order; later drawers slide over earlier ones. */
  index: number;
  /** Accessible name of the region. */
  label: string;
  className?: string;
  /** Tall drawers scroll through fully, then pin by their bottom edge. */
  children: ReactNode;
  style?: CSSProperties;
};

/* the ripple rule between sections: waves rolling out from a small ring on the water, dying away toward the ends, an
 * echo under them, and a lotus on a pad at the middle (drawn here; the waves are a decaying sine, generated) */
const WAVE_L = 'M312.0 22.0c-7.8 -6.5 -23.2 -6.5 -31.0 0c-7.8 5.9 -23.2 5.9 -31.0 0c-7.8 -5.3 -23.2 -5.3 -31.0 0c-7.8 4.7 -23.2 4.7 -31.0 0c-7.8 -4.1 -23.2 -4.1 -31.0 0c-7.8 3.6 -23.2 3.6 -31.0 0c-7.8 -3.0 -23.2 -3.0 -31.0 0c-7.8 2.4 -23.2 2.4 -31.0 0c-7.8 -1.8 -23.2 -1.8 -31.0 0c-7.8 1.2 -23.2 1.2 -31.0 0';
const WAVE_R = 'M388.0 22.0c7.8 -6.5 23.2 -6.5 31.0 0c7.8 5.9 23.2 5.9 31.0 0c7.8 -5.3 23.2 -5.3 31.0 0c7.8 4.7 23.2 4.7 31.0 0c7.8 -4.1 23.2 -4.1 31.0 0c7.8 3.6 23.2 3.6 31.0 0c7.8 -3.0 23.2 -3.0 31.0 0c7.8 2.4 23.2 2.4 31.0 0c7.8 -1.8 23.2 -1.8 31.0 0c7.8 1.2 23.2 1.2 31.0 0';
const ECHO_L = 'M298.0 30.0c-7.5 -3.2 -22.5 -3.2 -30.0 0c-7.5 2.8 -22.5 2.8 -30.0 0c-7.5 -2.4 -22.5 -2.4 -30.0 0c-7.5 2.0 -22.5 2.0 -30.0 0c-7.5 -1.6 -22.5 -1.6 -30.0 0c-7.5 1.2 -22.5 1.2 -30.0 0c-7.5 -0.8 -22.5 -0.8 -30.0 0';
const ECHO_R = 'M402.0 30.0c7.5 -3.2 22.5 -3.2 30.0 0c7.5 2.8 22.5 2.8 30.0 0c7.5 -2.4 22.5 -2.4 30.0 0c7.5 2.0 22.5 2.0 30.0 0c7.5 -1.6 22.5 -1.6 30.0 0c7.5 1.2 22.5 1.2 30.0 0c7.5 -0.8 22.5 -0.8 30.0 0';
/**
 * A full-bleed sticky panel. Each drawer pins to the viewport and the next one
 * slides over it with a heavy upward shadow (studied from rendezvous-iitd.org).
 * Drawers taller than the viewport pin by their bottom edge so nothing is cut off.
 * `data-offscreen` pauses every `.loop` animation inside while it is not visible.
 */
export function Drawer({ id, index, label, className = '', children, style }: DrawerProps) {
  const ref = useRef<HTMLElement>(null);
  const fade = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ro = new ResizeObserver(([entry]) => {
      el.style.setProperty('--drawer-h', `${Math.ceil(entry.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight)}px`);
    });
    ro.observe(el);

    // A pinned drawer that is fully covered still "intersects"; the stack
    // controller in App marks those as covered via data-covered.
    const io = new IntersectionObserver(
      ([entry]) => {
        el.dataset.offscreen = String(!entry.isIntersecting);
      },
      { rootMargin: '10% 0px' }
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      aria-label={label}
      data-drawer={index}
      data-offscreen="true"
      className={`drawer ${className}`}
      style={{ ...style, ['--i' as string]: index }}
    >
      <div className="drawer__inner">{children}</div>
      <div className="drawer__shade" aria-hidden="true" />
      {/* where this section begins (every one after the cover): a ripple across the water, a lotus at its middle */}
      {index >= 1 && (
        <div className="drawer__seam" aria-hidden="true">
          <svg className="seam__ripple" viewBox="0 0 700 44" focusable="false">
            <defs>
              {/* the waves are brightest by the lotus and die away toward the ends */}
              <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="700" y2="0">
                <stop offset="0" stopColor="var(--color-cream)" stopOpacity="0" />
                <stop offset="0.24" stopColor="var(--color-cream)" stopOpacity="0.42" />
                <stop offset="0.5" stopColor="var(--color-cream)" stopOpacity="0.62" />
                <stop offset="0.76" stopColor="var(--color-cream)" stopOpacity="0.42" />
                <stop offset="1" stopColor="var(--color-cream)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <ellipse className="seam__ring" cx="350" cy="24" rx="34" ry="8" />
            <ellipse className="seam__ring seam__ring--in" cx="350" cy="24" rx="21" ry="4.6" />
            <path className="seam__wave" d={WAVE_L} pathLength={1} stroke={`url(#${fade})`} />
            <path className="seam__wave" d={WAVE_R} pathLength={1} stroke={`url(#${fade})`} />
            <path className="seam__wave seam__wave--echo" d={ECHO_L} pathLength={1} stroke={`url(#${fade})`} />
            <path className="seam__wave seam__wave--echo" d={ECHO_R} pathLength={1} stroke={`url(#${fade})`} />
            <g className="seam__bloom">
              <g className="seam__float">
                <ellipse className="seam__lilypad" cx="350" cy="23.5" rx="13" ry="3.6" />
                <g transform="translate(338 7.5)">
                  <path className="seam__petal" d="M12 13.5C7.5 14 4 12.5 2.5 10c3-1 7 .5 9.5 3.5ZM12 13.5c4.5.5 8-1 9.5-3.5-3-1-7 .5-9.5 3.5Z" />
                  <path className="seam__petal" d="M12 13C8 12 6.5 9 7 5.5c2.5 1.5 4 4 5 7.5ZM12 13c4-1 5.5-4 5-7.5-2.5 1.5-4 4-5 7.5Z" />
                  <path className="seam__petal seam__petal--top" d="M12 2c2.5 3 2.5 7 0 11-2.5-4-2.5-8 0-11Z" />
                  <circle className="seam__heart" cx="12" cy="11.6" r="1.3" />
                </g>
              </g>
            </g>
          </svg>
        </div>
      )}
    </section>
  );
}
