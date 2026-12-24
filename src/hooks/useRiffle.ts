import { useCallback, useEffect, useRef, type RefObject } from "react";

const DURATION_MS = 1500;

/** Position after `elapsed` ms going from one index to another, slowing down at the end. */
export function riffleIndex(from: number, to: number, elapsed: number): number {
  const progress = Math.min(1, Math.max(0, elapsed / DURATION_MS));
  return Math.round(from + (to - from) * (1 - (1 - progress) ** 3));
}

/**
 * Leafs through a deck once, from one index to another, the first time it is on
 * screen. Returns a function that stops it for good, for when the person takes over.
 */
export function useRiffle(
  ref: RefObject<HTMLElement | null>,
  { from, to, onChange }: { from: number; to: number; onChange: (index: number) => void },
): () => void {
  const done = useRef(false);
  const cleanup = useRef<(() => void) | null>(null);

  const stop = useCallback(() => {
    done.current = true;
    cleanup.current?.();
    cleanup.current = null;
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element || done.current || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    onChange(from);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let start: number | null = null;
        const step = (now: number) => {
          start ??= now;
          onChange(riffleIndex(from, to, now - start));
          if (now - start < DURATION_MS) frame = requestAnimationFrame(step);
          else done.current = true;
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.7 },
    );
    observer.observe(element);
    cleanup.current = () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    return () => {
      cleanup.current?.();
      cleanup.current = null;
      if (!done.current) onChange(to);
    };
  }, [ref, from, to, onChange]);

  return stop;
}
