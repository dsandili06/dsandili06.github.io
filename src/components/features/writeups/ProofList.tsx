import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ProofSentence } from "@/components/features/writeups/ProofSentence";
import { useProofs } from "@/components/features/writeups/useProofs";
import { STRETCHED_LINK_CLASS } from "@/components/ui/actionLinkStyles";
import { INVESTIGATIONS } from "@/data/investigations";
import type { Investigation } from "@/types";

type View = "seemed" | "was";

const VIEWS: { id: View; label: string }[] = [
  { id: "seemed", label: "Lo que parecía" },
  { id: "was", label: "Lo que era" },
];

/** Milliseconds between the sentences on screen when the view changes. */
const NEXT_IN_VIEW = 70;

const DELEATUR =
  "M16 5c-3-2.600-8.500-.8-8 3.200.5 3.500 5.600 4.300 5.800 8 .2 3.300-4.300 5.200-6 2.600-1.800-2.800 2.200-6.600 5-8.600 2-1.400 4-2.200 6.200-2.200";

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
      <ProofSentence proof={proof} index={index} />
      <svg aria-hidden="true" className="proof-sign" viewBox="0 0 24 24">
        <path d={proof.wrong ? DELEATUR : "M5 16l7-9 7 9"} />
      </svg>
    </li>
  );
}

/**
 * The writeups as proofs. Each sentence shows what the case seemed, and it is corrected when it
 * is read. The switch takes the corrections off and puts them back. See `.proof` in styles.css.
 */
export function ProofList() {
  const [view, setView] = useState<View>("was");
  const listRef = useRef<HTMLUListElement>(null);
  useProofs(listRef);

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
