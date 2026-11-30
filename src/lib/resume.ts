/* The résumé opens in a preview window on the page (components/resume/ResumeViewer) rather than a new tab. Every link to
 * it keeps its real href, so a ⌘/Ctrl/middle click still opens a tab, and where the browser can't show a PDF inside a
 * page (most phones) the link simply does what it always did. */

export const RESUME_EVENT = 'resume:open';

type ClickLike = { preventDefault(): void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; button?: number };

/** Open the résumé preview for this click, if it's a plain click and the browser can show the PDF; true if it did. */
export function openResume(e?: ClickLike): boolean {
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button ?? 0) !== 0)) return false;
  const canShow = typeof navigator !== 'undefined' && (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false;
  if (!canShow) return false;
  e?.preventDefault();
  window.dispatchEvent(new Event(RESUME_EVENT));
  return true;
}
