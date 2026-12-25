import { getLenis } from "@/lib/lenis";

/** Scrolls the page to `top`, together with Lenis, which would otherwise take it back. */
export function scrollPage(top: number, { instant = false } = {}) {
  const lenis = getLenis();
  const jump = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) lenis.scrollTo(top, { immediate: jump });
  else window.scrollTo({ top, behavior: jump ? "auto" : "smooth" });
}
