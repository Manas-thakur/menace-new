import { useEffect, useRef, useState } from 'react';
import { profile } from '../../data/profile';
import { lockScroll } from '../../lib/scroll';
import { RESUME_EVENT } from '../../lib/resume';
import './ResumeViewer.css';

/* The résumé, previewed in a window on the page: a desktop window like the cover's (three lights, a title bar) holding
 * the PDF in the browser's own viewer, which zooms, downloads and prints it. Opened by openResume() (lib/resume) from
 * the dock, the menu, the desktop's Résumé.pdf and Contact. Esc, the close button or a click outside closes it, and the
 * focus goes back where it was. The page behind is held still and out of the tab order while it's open. */

export function ResumeViewer() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement;
      setOpen(true);
    };
    window.addEventListener(RESUME_EVENT, show);
    return () => window.removeEventListener(RESUME_EVENT, show);
  }, []);

  useEffect(() => {
    lockScroll(open, 'resume');
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>('.skip-link, .stack, #top, #main');
    behind.forEach((el) => (el.inert = true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      behind.forEach((el) => (el.inert = false));
      lockScroll(false, 'resume');
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  const url = profile.links.resume;
  return (
    <div className="resume" role="dialog" aria-modal="true" aria-labelledby="resume-title">
      <div className="resume__backdrop" onClick={() => setOpen(false)} />
      <div className="resume__window">
        <div className="resume__bar">
          <span className="resume__lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <h2 className="resume__title" id="resume-title">
            Résumé — {profile.first} {profile.last}
          </h2>
          <a className="resume__action" href={url} target="_blank" rel="noreferrer">
            Open in new tab <span aria-hidden="true">↗</span>
          </a>
          <button ref={closeRef} type="button" className="resume__close" aria-label="Close the résumé" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <iframe className="resume__doc" src={`${url}#view=FitH&navpanes=0`} title={`Résumé of ${profile.first} ${profile.last} (PDF)`} />
      </div>
    </div>
  );
}
