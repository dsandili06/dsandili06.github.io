import { useEffect, type RefObject } from "react";

/** Milliseconds to read the sentence before it is corrected, and between two sentences. */
const READ = 350;
const NEXT_SENTENCE = 380;

/** Keeps each correction inside its column: it starts over its mark, or before if it is long. */
function fitCorrections(list: HTMLElement) {
  for (const text of list.querySelectorAll<HTMLElement>(".proof-text")) {
    const right = text.querySelector<HTMLElement>(".proof-right");
    if (!right) continue;
    right.style.removeProperty("--shift");
    const excess = right.getBoundingClientRect().right - text.getBoundingClientRect().right;
    if (excess > 0) right.style.setProperty("--shift", `${-Math.ceil(excess)}px`);
  }
}

/** Corrects each `.proof` of `listRef` when it is read, and fits its correction in its column. */
export function useProofs(listRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = [...list.querySelectorAll<HTMLElement>(".proof")];

    if (typeof IntersectionObserver === "undefined") {
      for (const row of rows) row.dataset.seen = "";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, order) => {
            const row = target as HTMLElement;
            observer.unobserve(row);
            row.style.setProperty("--wait", `${READ + order * NEXT_SENTENCE}ms`);
            row.dataset.seen = "";
          });
      },
      { rootMargin: "0px 0px -200px 0px" },
    );
    for (const row of rows) observer.observe(row);
    return () => observer.disconnect();
  }, [listRef]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    // Also when the fonts arrive: they change the width of the text.
    let mounted = true;
    void document.fonts?.ready.then(() => mounted && fitCorrections(list));
    const observer = new ResizeObserver(() => fitCorrections(list));
    observer.observe(list);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [listRef]);
}
