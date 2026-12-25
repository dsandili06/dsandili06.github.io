const REDUCED = "(prefers-reduced-motion: reduce)";

type PlayOptions = {
  /** Name of the data attribute, without `data-`. styles.css has the animation of each one. */
  name: string;
  /** Milliseconds between the elements that are seen at the same time, in `--wait`. */
  stagger: number;
  /** Part of the element that must be on screen, from 0 to 1. */
  threshold: number;
  /** Sets what the animation needs from the size of the element. */
  measure?: (element: HTMLElement) => void;
};

/** Elements that came in the HTML of the build, which the visitor sees before React starts. */
const built = new WeakSet<Element>();

/** Remembers them, so that no entrance hides something that is being read. */
export function rememberBuilt(root: Element) {
  for (const element of root.querySelectorAll("*")) built.add(element);
}

function isBeingRead(element: Element): boolean {
  if (!built.has(element)) return false;
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}

/**
 * Plays the animation of each element once, the first time it is seen. The attribute is
 * `ready` while it waits and `run` while it moves. Then it is removed: without it, which is
 * also the case with reduced motion or without JavaScript, the element is complete and still.
 */
export function playWhenSeen(elements: HTMLElement[], options: PlayOptions): () => void {
  const { name, stagger, threshold, measure } = options;
  if (typeof IntersectionObserver === "undefined") return () => {};
  if (window.matchMedia(REDUCED).matches) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      const seen = entries.filter((entry) => entry.isIntersecting);
      seen.forEach(({ target }, order) => {
        const element = target as HTMLElement;
        observer.unobserve(element);
        measure?.(element);
        element.style.setProperty("--wait", `${order * stagger}ms`);
        // Restart from scratch, in case the element changed size while it waited.
        delete element.dataset[name];
        void element.offsetWidth;
        element.dataset[name] = "run";
        const running = element.getAnimations({ subtree: true }).map(({ finished }) => finished);
        void Promise.allSettled(running).then(() => delete element.dataset[name]);
      });
    },
    { rootMargin: "0px 0px -6% 0px", threshold },
  );

  for (const element of elements) {
    if (isBeingRead(element)) continue;
    measure?.(element);
    element.dataset[name] = "ready";
    observer.observe(element);
  }
  return () => {
    observer.disconnect();
    for (const element of elements) delete element.dataset[name];
  };
}
