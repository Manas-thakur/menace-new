import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { flags, prefersReducedMotion } from './lib/motion';
import { keepFocusVisible, startSmoothScroll } from './lib/scroll';
import { SvgDefs } from './components/primitives/Print';
import { Kit } from './components/primitives/Kit';
import { PondHome } from './sections/PondHome/PondHome';
import { SceneBackdrop } from './components/scene/SceneBackdrop';
import { INTRO_DONE } from './lib/intro';
import { SECTION_NEEDED, SECTIONS_CHANGED } from './lib/sections';
import { Navbar } from './sections/Navbar/Navbar';
import { LinerNotes } from './components/deep/LinerNotes';
import { ResumeViewer } from './components/resume/ResumeViewer';

export type SectionProps = { index: number };

/* The lake cover (मानसरोवर) is saved, not shipped on the page: its own chunk, at /?only=lake. */
const LakePage = lazy(() => import('./sections/Lake/Lake').then((m) => ({ default: m.LakePage })));
/* So is the arch-window cover (Humayun's Tomb under Delhi's sky): at /?only=arch. */
const ArchCover = lazy(() => import('./sections/Hero/Hero').then((m) => ({ default: m.Hero })));
/* And the pixel rooftop: at /?only=rooftop. */
const RooftopCover = lazy(() => import('./sections/Rooftop/RooftopCover').then((m) => ({ default: m.RooftopCover })));
type Section = ComponentType<SectionProps>;

/* The hero ships in the main bundle for a fast first paint; the drawers below the
 * fold are code-split and fetched in parallel. A drawer that fails to load renders
 * a quiet placeholder instead of taking the whole page down. */
const DRAWERS: { id: string; label: string; load: () => Promise<Section> }[] = [
  { id: 'about', label: 'About', load: () => import('./sections/About/About').then((m) => m.About) },
  { id: 'press', label: 'Press', load: () => import('./sections/Press/Press').then((m) => m.Press) },
  { id: 'work', label: 'Work', load: () => import('./sections/Work/Work').then((m) => m.Work) },
  { id: 'projects', label: 'Projects', load: () => import('./sections/Projects/Projects').then((m) => m.Projects) },
  { id: 'stack', label: 'Stack', load: () => import('./sections/Stack/Stack').then((m) => m.Stack) },
  { id: 'photos', label: 'Photos', load: () => import('./sections/Photos/Photos').then((m) => m.Photos) },
  { id: 'contact', label: 'Contact', load: () => import('./sections/Contact/Contact').then((m) => m.Contact) },
];

/** A drawer that throws while rendering is swapped for its placeholder, so one
 * broken section never takes the rest of the record down with it. */
class DrawerBoundary extends Component<{ id: string; label: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(`[drawer:${this.props.id}]`, error);
  }
  render() {
    return this.state.failed ? <Unavailable id={this.props.id} label={this.props.label} /> : this.props.children;
  }
}

function Unavailable({ id, label }: { id: string; label: string }) {
  return (
    <section id={id} className="drawer drawer--unavailable" aria-label={label}>
      <p>{label} could not load.</p>
    </section>
  );
}

function useSections(ids: string[]) {
  const [sections, setSections] = useState<(Section | null)[] | null>(null);
  const key = ids.join(',');
  useEffect(() => {
    let alive = true;
    const wanted = DRAWERS.filter((d) => ids.includes(d.id));
    Promise.allSettled(wanted.map((d) => d.load())).then((results) => {
      if (!alive) return;
      results.forEach((r, i) => r.status === 'rejected' && console.error(`[drawer:${wanted[i].id}]`, r.reason));
      setSections(results.map((r) => (r.status === 'fulfilled' ? r.value : null)));
    });
    return () => {
      alive = false;
    };
  }, [key]); // `ids` is keyed by its joined value
  return sections;
}

/**
 * How many drawers are on the page so far. Building them all at once asks a phone to style and lay out the whole
 * record (seconds on a weak one), so they're built only as the visitor comes near: once the intro has had the main
 * thread to itself, the next drawer is added whenever the end of the ones already built is within a couple of screens,
 * one per frame. A nav link asks for its section (lib/sections), which builds everything up to it at once.
 */
function useMountedCount(total: number, loaded: boolean, immediate: boolean) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(immediate);

  useEffect(() => {
    if (started) return;
    const go = () => setStarted(true);
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    window.addEventListener(INTRO_DONE, go, { once: true });
    const fallback = window.setTimeout(go, 3600);
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener(INTRO_DONE, go);
      window.clearTimeout(fallback);
    };
  }, [started]);

  // asked for by id: build everything up to it now
  useEffect(() => {
    if (count >= total) return;
    const onNeed = (e: Event) => {
      const i = DRAWERS.findIndex((d) => d.id === (e as CustomEvent<string>).detail);
      if (i < 0) return;
      setStarted(true);
      setCount((c) => Math.max(c, i + 1));
    };
    window.addEventListener(SECTION_NEEDED, onNeed);
    return () => window.removeEventListener(SECTION_NEEDED, onNeed);
  }, [count, total]);

  // otherwise, the next one whenever the visitor is within a couple of screens of the end of what's built
  useEffect(() => {
    if (!loaded || !started || count >= total) return;
    let raf = 0;
    let timer = 0;
    const check = () => {
      raf = 0;
      const end = document.getElementById('drawers-end');
      if (!end || end.getBoundingClientRect().top < window.innerHeight * 2.5) {
        // in a fresh task, after this frame has painted
        timer = window.setTimeout(() => setCount((c) => Math.min(total, c + 1)), 0);
        window.removeEventListener('scroll', onScroll);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [loaded, started, count, total]);

  // each new drawer moves what's below it: let the page's measurers know, and ScrollTrigger re-measure
  useEffect(() => {
    if (!count) return;
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event(SECTIONS_CHANGED));
    });
    return () => cancelAnimationFrame(raf);
  }, [count]);

  return count;
}

function FullPage() {
  const sections = useSections(DRAWERS.map((d) => d.id));
  const mounted = useMountedCount(DRAWERS.length, sections !== null, flags.noIntro || prefersReducedMotion());
  const ready = sections !== null && mounted >= DRAWERS.length;

  useEffect(() => {
    const stop = startSmoothScroll();
    const release = keepFocusVisible();
    return () => {
      release();
      stop();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Drawer heights settle once web fonts land; re-measure every trigger then.
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [ready]);


  return (
    <>
      <SvgDefs />
      {/* the theme's scene behind every section, which float over it as the page scrolls */}
      <SceneBackdrop />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="stack">
        <PondHome index={0} />
        <Navbar />
        {/* holds the record's length while drawers are still arriving, so the page can scroll from the start */}
        <main id="main" style={ready ? undefined : { minHeight: `${(DRAWERS.length - mounted) * 100}svh` }}>
          {sections?.slice(0, mounted).map((Section, i) => {
            const d = DRAWERS[i];
            return Section ? (
              <DrawerBoundary key={d.id} id={d.id} label={d.label}>
                <Section index={i + 1} />
              </DrawerBoundary>
            ) : (
              <Unavailable key={d.id} id={d.id} label={d.label} />
            );
          })}
          {/* the end of what's built so far: when it comes near, the next drawer is added */}
          {!ready && <div id="drawers-end" aria-hidden="true" />}
        </main>
      </div>
      <div className="grain" aria-hidden="true" />
      <LinerNotes />
      <ResumeViewer />
    </>
  );
}

function Preview({ id }: { id: string }) {
  const isHero = id === 'top';
  const sections = useSections(isHero ? [] : [id]);
  const Section = sections?.[0];
  const index = DRAWERS.findIndex((d) => d.id === id) + 1;
  useEffect(() => {
    if (sections) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, [sections]);
  return (
    <div className="is-preview">
      <SvgDefs />
      <SceneBackdrop />
      {isHero ? <PondHome index={0} /> : <Navbar />}
      {!isHero && Section && (
        <DrawerBoundary id={id} label={id}>
          <Section index={index} />
        </DrawerBoundary>
      )}
      {!isHero && sections && !Section && <Unavailable id={id} label={id} />}
      <div className="grain" aria-hidden="true" />
      <LinerNotes />
    </div>
  );
}

export default function App() {
  if (flags.only === 'kit') {
    return (
      <>
        <SvgDefs />
        <Kit />
      </>
    );
  }
  if (flags.only === 'arch' || flags.only === 'rooftop') {
    const Saved = flags.only === 'arch' ? ArchCover : RooftopCover;
    return (
      <div className="is-preview">
        <SvgDefs />
        <Suspense fallback={null}>
          <Saved index={0} />
        </Suspense>
        <div className="grain" aria-hidden="true" />
        <LinerNotes />
      </div>
    );
  }
  if (flags.only === 'lake') {
    return (
      <div className="is-preview">
        <SvgDefs />
        <Suspense fallback={null}>
          <LakePage />
        </Suspense>
        <div className="grain" aria-hidden="true" />
        <LinerNotes />
      </div>
    );
  }
  if (flags.only) return <Preview id={flags.only} />;
  return <FullPage />;
}
