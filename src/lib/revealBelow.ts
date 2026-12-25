import { scrollPage } from "@/lib/scrollPage";

/** Pixels of the panel to show, and the most they take of the window. */
const PEEK = 300;
const PEEK_PART = 0.36;
/** Pixels that stay free between the panel and the bottom of the window. */
const MARGIN = 20;

/**
 * On small screens what a choice opens can be below the fold: this brings it in, just enough.
 * It does not move the page when the start of the panel is already on screen.
 */
export function revealBelow(panel: HTMLElement | null) {
  if (!panel) return;
  const peek = Math.min(PEEK, window.innerHeight * PEEK_PART);
  const missing = panel.getBoundingClientRect().top + peek - window.innerHeight;
  if (missing > 0) scrollPage(window.scrollY + missing);
}

/** The same, for a panel right under its `owner`: all of it, while the owner stays on screen. */
export function revealWith(owner: HTMLElement, panel: HTMLElement) {
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const room = owner.getBoundingClientRect().top - header;
  const missing = panel.getBoundingClientRect().bottom + MARGIN - window.innerHeight;
  const distance = Math.min(missing, room);
  if (distance > 0) scrollPage(window.scrollY + distance);
}
