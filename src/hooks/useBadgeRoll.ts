import { useEffect, type RefObject } from "react";
import { playWhenSeen } from "@/hooks/playWhenSeen";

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

/** Rolls the badge of each `.cert-row` across its row, once, the first time it is seen. */
export function useBadgeRoll(listRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const rows = [...list.querySelectorAll<HTMLElement>(".cert-row")];
    return playWhenSeen(rows, { name: "roll", stagger: STAGGER, threshold: 0.5, measure });
  }, [listRef]);
}
