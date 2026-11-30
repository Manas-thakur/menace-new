/* The sections below the cover are built only as the visitor scrolls near them (App.tsx). Anything that needs one
 * sooner (a nav link, the dock, a desktop icon) asks for it here, and anything that measures the page listens for
 * SECTIONS_CHANGED to measure again when one arrives. */

export const SECTION_NEEDED = 'sections:needed';
export const SECTIONS_CHANGED = 'sections:changed';

/** Ask for the section with this id (and every one above it) to be built now. */
export function needSection(id: string) {
  window.dispatchEvent(new CustomEvent(SECTION_NEEDED, { detail: id }));
}

/** The section's element, once it's on the page (a few frames after asking), or null if it never arrives. */
export function whenSection(id: string, frames = 240): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    let n = 0;
    const look = () => {
      const el = document.getElementById(id);
      if (el) return resolve(el);
      if (++n > frames) return resolve(null);
      requestAnimationFrame(look);
    };
    look();
  });
}
