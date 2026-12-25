import { getLenis } from "@/lib/lenis";

/** Pixels of the panel to show, and the most they take of the window. */
const PEEK = 300;
const PEEK_PART = 0.36;

/**
 * On small screens what a choice opens can be below the fold: this brings it in, just enough.
 * It does not move the page when the start of the panel is already on screen.
 */
export function revealBelow(panel: HTMLElement | null) {
  if (!panel) return;
  const peek = Math.min(PEEK, window.innerHeight * PEEK_PART);
  const missing = panel.getBoundingClientRect().top + peek - window.innerHeight;
  if (missing <= 0) return;
  const top = window.scrollY + missing;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = getLenis();
  if (lenis && !reduced) lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}
