import { useEffect, useState } from "react";

/**
 * Returns the id of the heading currently being read: the last heading whose
 * top edge is at or above `offset` px from the viewport top. Falls back to the
 * first id when none has been reached yet. Scroll-position based (not
 * IntersectionObserver) so fast scrolls and jumps never skip a section.
 */
export function useActiveHeading(ids: string[], offset = 120): string | undefined {
  const [active, setActive] = useState<string | undefined>(undefined);
  // Join to a string key so a new array with the same ids does not re-run the effect.
  const key = ids.join("|");

  useEffect(() => {
    const list = key === "" ? [] : key.split("|");
    if (list.length === 0) return;

    let frame = 0;
    let pending = false;
    let settle = 0;

    const update = () => {
      const found: string[] = [];
      let reached: string | undefined;
      for (const id of list) {
        const el = document.getElementById(id);
        if (!el) continue;
        found.push(id);
        if (el.getBoundingClientRect().top - offset <= 0) reached = id;
      }
      const total = document.documentElement.scrollHeight;
      const atBottom =
        total > 0 && window.innerHeight + window.scrollY >= total - 2 && found.length > 0;
      const next = atBottom ? found[found.length - 1] : (reached ?? list[0]);
      setActive((prev) => (prev === next ? prev : next));
    };

    // One frame at a time; the flag is cleared before update() so a synchronous rAF stub still works.
    const schedule = () => {
      // Trailing pass once scrolling settles: Lenis can deliver its last scroll
      // event before the final position is applied.
      window.clearTimeout(settle);
      settle = window.setTimeout(update, 120);
      if (pending) return;
      pending = true;
      frame = window.requestAnimationFrame(() => {
        pending = false;
        update();
      });
    };

    update();
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (pending) window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
    };
  }, [key, offset]);

  return active;
}
