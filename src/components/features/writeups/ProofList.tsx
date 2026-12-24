import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { STRETCHED_LINK_CLASS } from "@/components/ui/actionLinkStyles";
import { INVESTIGATIONS } from "@/data/investigations";
import type { Investigation, Proof } from "@/types";

type View = "seemed" | "was";

const VIEWS: { id: View; label: string }[] = [
  { id: "seemed", label: "Lo que parecía" },
  { id: "was", label: "Lo que era" },
];

/** Milliseconds to read the sentence before it is corrected, and between two sentences. */
const READ = 350;
const NEXT_SENTENCE = 380;
/** The same, between the sentences on screen when the view changes. */
const NEXT_IN_VIEW = 70;

/** Strokes of the pen, so that two sentences in a row are not struck out in the same way. */
const STROKES = [
  "M0 12C18 5 34 15 52 9S84 13 100 6",
  "M0 8C15 13 38 6 57 11S86 6 100 11",
  "M0 13C24 10 41 4 63 9S88 14 100 8",
];
const CARET = "M1 15 10 2l9 13";
const DELEATUR =
  "M16 5c-3-2.600-8.500-.8-8 3.200.5 3.500 5.600 4.300 5.800 8 .2 3.300-4.300 5.200-6 2.600-1.800-2.800 2.200-6.600 5-8.600 2-1.400 4-2.200 6.200-2.200";

function ProofSentence({ proof, stroke }: { proof: Proof; stroke: string }) {
  const { before, wrong, right, after } = proof;
  return (
    <>
      <p className="sr-only">
        Parecía: {before}
        {wrong}
        {after} Era: {before}
        {right}
        {after}
      </p>
      <p aria-hidden="true" className="proof-text">
        {before}
        <span className="proof-mark">
          {/* The zero-width space gives the caret the height of the line. */}
          {wrong ?? "\u200b"}
          <svg
            className={wrong ? "proof-strike" : "proof-caret"}
            viewBox={wrong ? "0 0 100 20" : "0 0 20 16"}
            preserveAspectRatio="none"
          >
            <path d={wrong ? stroke : CARET} />
          </svg>
          <span className="proof-right">{right.trim()}</span>
        </span>
        {after}
      </p>
    </>
  );
}

function ProofRow({ investigation, index }: { investigation: Investigation; index: number }) {
  const { title, slug, categories, proof } = investigation;
  return (
    <li className="proof group relative border-b border-border-dim">
      <div>
        <h2 className="font-display text-lg font-medium leading-tight text-foreground">
          <Link
            to="/writeups/$slug"
            params={{ slug }}
            className={`scroll-mt-40 transition-colors duration-300 group-hover:text-[var(--accent)] ${STRETCHED_LINK_CLASS}`}
          >
            {title}
          </Link>
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">{categories.join(", ")}</p>
      </div>
      <ProofSentence proof={proof} stroke={STROKES[index % STROKES.length]} />
      <svg aria-hidden="true" className="proof-sign" viewBox="0 0 24 24">
        <path d={proof.wrong ? DELEATUR : "M5 16l7-9 7 9"} />
      </svg>
    </li>
  );
}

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

/**
 * The writeups as proofs. Each sentence shows what the case seemed, and it is corrected when it
 * is read. The switch takes the corrections off and puts them back. See `.proof` in styles.css.
 */
export function ProofList() {
  const [view, setView] = useState<View>("was");
  const listRef = useRef<HTMLUListElement>(null);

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
  }, []);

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
  }, []);

  const changeView = (next: View) => {
    let order = 0;
    for (const row of listRef.current?.querySelectorAll<HTMLElement>(".proof") ?? []) {
      const { top, bottom } = row.getBoundingClientRect();
      const onScreen = bottom > 0 && top < window.innerHeight;
      row.style.setProperty("--wait", onScreen ? `${order++ * NEXT_IN_VIEW}ms` : "0ms");
    }
    setView(next);
  };

  return (
    <>
      <div
        role="group"
        aria-label="Versión de las frases"
        // `before` covers the margin: the strokes start a little before the text.
        className="sticky top-14 z-20 flex gap-6 border-b border-foreground/20 bg-background before:absolute before:inset-y-0 before:-left-4 before:w-4 before:bg-background sm:top-16 md:gap-8"
      >
        {VIEWS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => changeView(id)}
            className={`min-h-14 cursor-pointer border-b-2 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              view === id
                ? "border-[var(--accent-amber)] text-foreground"
                : "border-transparent text-[var(--muted-foreground)] hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <ul ref={listRef} data-view={view} className="proofs">
        {INVESTIGATIONS.map((investigation, index) => (
          <ProofRow key={investigation.id} investigation={investigation} index={index} />
        ))}
      </ul>
    </>
  );
}
