import { useEffect, type RefObject } from "react";

export type Point = { x: number; y: number };
type Box = { top: number; bottom: number };
type Size = { width: number; height: number };

const GAP = 20;
const EDGE = 16;
/** How far behind the pointer the card trails, and how much it leans, like dragged paper. */
const DELAY_MS = 150;
const MAX_TILT = 12;
/** Height of the fixed header plus some air. */
const TOP = 80;

/**
 * Top left corner of the card for a pointer position. It goes below and to the right of
 * the pointer, and to the other side when there is no room. `text` is what the person is
 * reading: the card starts after it, so it never covers it.
 */
export function cardPosition(pointer: Point, text: Box, card: Size, viewport: Size): Point {
  const right = pointer.x + GAP;
  const left = pointer.x - GAP - card.width;
  const x = right + card.width <= viewport.width - EDGE ? right : left;

  const below = Math.max(pointer.y + GAP, text.bottom + 8);
  const above = Math.min(pointer.y - GAP, text.top - 8) - card.height;
  const fitsBelow = below + card.height <= viewport.height - EDGE;
  const y = fitsBelow || above < TOP ? below : above;

  return {
    x: Math.max(EDGE, Math.min(x, viewport.width - EDGE - card.width)),
    y,
  };
}

/** Moves the card after the pointer every frame while it is visible, scroll included. */
export function useCursorCard(
  cardRef: RefObject<HTMLElement | null>,
  pointerRef: RefObject<Point>,
  text: HTMLElement | null,
) {
  useEffect(() => {
    const card = cardRef.current;
    if (!card || !text) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last: number | null = null;
    // Coming from another row, it glides from where it was; the first time, it starts in place.
    const from = card.dataset.at?.split(",").map(Number);
    let at: Point | null = from ? { x: from[0], y: from[1] } : null;
    let tilt = 0;

    const step = (now: number) => {
      const target = cardPosition(
        pointerRef.current,
        text.getBoundingClientRect(),
        { width: card.offsetWidth, height: card.offsetHeight },
        { width: document.documentElement.clientWidth, height: window.innerHeight },
      );
      const elapsed = last === null ? 16 : Math.min(64, now - last);
      last = now;
      if (!at || reduced) at = target;
      const ease = 1 - Math.exp(-elapsed / DELAY_MS);
      const dx = (target.x - at.x) * ease;
      at = { x: at.x + dx, y: at.y + (target.y - at.y) * ease };
      const lean = reduced ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, (dx / elapsed) * 8));
      tilt += (lean - tilt) * (1 - Math.exp(-elapsed / 90));
      card.dataset.at = `${at.x},${at.y}`;
      card.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [cardRef, pointerRef, text]);
}
