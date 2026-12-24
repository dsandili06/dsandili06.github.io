import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { playWhenSeen } from "@/hooks/playWhenSeen";
import type { Finding } from "@/components/features/writeups/writeupFindings";

/** The answer is uncovered in the text, and then it goes to the list. */
const UNCOVER = 750;
const FLIGHT = 750;

/** Sends a copy of the answer to its place in the list, when both are in view in one line. */
function fly(answer: HTMLElement, number: number): Animation | null {
  const target = document.querySelector<HTMLElement>(`[data-finding="${number}"]`);
  if (!target || answer.getClientRects().length !== 1) return null;
  const from = answer.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!to.width || from.bottom < 0 || from.top > window.innerHeight) return null;

  const copy = document.createElement("div");
  const { font, letterSpacing, fontSize } = getComputedStyle(answer);
  copy.className = "finding-flight";
  copy.setAttribute("aria-hidden", "true");
  copy.textContent = answer.textContent;
  Object.assign(copy.style, { font, letterSpacing, left: `${from.left}px`, top: `${from.top}px` });
  document.body.append(copy);

  const scale = parseFloat(getComputedStyle(target).fontSize) / parseFloat(fontSize);
  const end = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scale})`;
  const flight = copy.animate(
    [
      { transform: "none", opacity: 1 },
      { opacity: 1, offset: 0.7 },
      { transform: end, opacity: 0 },
    ],
    { duration: FLIGHT, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
  );
  const remove = () => copy.remove();
  void flight.finished.then(remove, remove);
  return flight;
}

/**
 * How many answers are known: every one above the place where the reader is, also after a
 * jump. Without motion, all of them are known from the start.
 */
export function useKnownFindings(root: RefObject<HTMLElement | null>, findings: Finding[]) {
  const [known, setKnown] = useState(0);

  useEffect(() => {
    const answers = [...(root.current?.querySelectorAll<HTMLElement>("[data-answer]") ?? [])];
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setKnown(findings.length);
      return;
    }
    setKnown(0);
    const covered = answers.map((answer) => answer.querySelector<HTMLElement>(".redacted")!);
    const uncover = playWhenSeen(covered, { name: "redacted", stagger: 0, threshold: 0.6 });

    let reached = 0;
    let timers: number[] = [];
    const flights = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting);
        const last = Math.max(
          0,
          ...seen.map(({ target }) => answers.indexOf(target as HTMLElement) + 1),
        );
        if (last <= reached) return;
        const next = last === reached + 1;
        reached = last;
        if (!next) {
          setKnown(last);
          return;
        }
        const wait = window.setTimeout(() => {
          const flight = fly(covered[last - 1], findings[last - 1]?.number ?? last);
          if (flight) flights.add(flight);
          const write = () => setKnown((before) => Math.max(before, last));
          timers.push(window.setTimeout(write, flight ? FLIGHT * 0.8 : 0));
        }, UNCOVER);
        timers.push(wait);
      },
      // Everything above the window counts as seen.
      { rootMargin: "1000000px 0px -12% 0px" },
    );
    for (const answer of answers) observer.observe(answer);
    return () => {
      observer.disconnect();
      uncover();
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
      flights.forEach((flight) => flight.cancel());
    };
  }, [root, findings]);

  return known;
}
