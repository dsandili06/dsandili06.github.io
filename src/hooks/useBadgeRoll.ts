import { useEffect, type RefObject } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
/** Milliseconds between rows that come into view at the same time. */
const STAGGER = 160;

/** Turn, in degrees, of a wheel of that size that rolls that distance without slipping. */
export function rollAngle(distance: number, size: number): number {
  return size > 0 ? (distance / (size / 2)) * (180 / Math.PI) : 0;
}

/** Seconds the roll takes: longer on wide rows, within limits. */
export function rollSeconds(distance: number): number {
  return Math.min(1.35, Math.max(0.9, 0.75 + distance / 1900));
}

/** Fits the turn and the duration to the current width of the row. */
function measure(row: HTMLElement) {
  const size = row.querySelector<HTMLElement>(".cert-badge")?.offsetWidth ?? 0;
  const width = row.querySelector<HTMLElement>(".cert-stage")?.clientWidth ?? 0;
  const distance = Math.max(0, width - size);
  row.style.setProperty("--roll", `${-rollAngle(distance, size)}deg`);
  row.style.setProperty("--go", `${rollSeconds(distance)}s`);
}

/**
 * Rolls the badge of each `.cert-row` across its row, once, the first time it is seen (see
 * styles.css). `data-roll` is only present until the animation ends: without it, which is also
 * the case with reduced motion or without JavaScript, the row is complete and still.
 */
export function useBadgeRoll(listRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia(REDUCED).matches) return;

    const rows = [...list.querySelectorAll<HTMLElement>(".cert-row")];

    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting);
        seen.forEach(({ target }, order) => {
          const row = target as HTMLElement;
          observer.unobserve(row);
          measure(row);
          row.style.setProperty("--wait", `${order * STAGGER}ms`);
          // Restart from scratch, in case the row changed size while it waited.
          delete row.dataset.roll;
          void row.offsetWidth;
          row.dataset.roll = "run";
          const running = row.getAnimations({ subtree: true }).map(({ finished }) => finished);
          void Promise.allSettled(running).then(() => delete row.dataset.roll);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.5 },
    );

    for (const row of rows) {
      measure(row);
      row.dataset.roll = "ready";
      observer.observe(row);
    }
    return () => {
      observer.disconnect();
      for (const row of rows) delete row.dataset.roll;
    };
  }, [listRef]);
}
