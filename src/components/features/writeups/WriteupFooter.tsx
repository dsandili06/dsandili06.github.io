import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { ProofSentence } from "@/components/features/writeups/ProofSentence";
import { useProofs } from "@/components/features/writeups/useProofs";
import { STRETCHED_LINK_CLASS } from "@/components/ui/actionLinkStyles";
import { INVESTIGATIONS } from "@/data/investigations";
import type { Investigation } from "@/types";

const LINK_CLASS =
  "inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

type CaseProps = { index: number; rel: "prev" | "next" };

function Case({ index, rel }: CaseProps) {
  const { slug, title, proof } = INVESTIGATIONS[index];
  return (
    <div className="proof proof-case group relative border-t border-border-dim">
      <Link
        to="/writeups/$slug"
        params={{ slug }}
        rel={rel}
        className={`flex flex-col gap-1 ${STRETCHED_LINK_CLASS}`}
      >
        <span className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          {rel === "prev" && <ArrowLeft size={14} strokeWidth={1.5} aria-hidden />}
          {rel === "prev" ? "Anterior" : "Siguiente"}
          {rel === "next" && <ArrowRight size={14} strokeWidth={1.5} aria-hidden />}
        </span>
        <span className="font-display text-lg font-medium leading-tight text-foreground transition-colors duration-300 group-hover:text-[var(--accent)]">
          {title}
        </span>
      </Link>
      <ProofSentence proof={proof} index={index} />
    </div>
  );
}

/** Where to go after a writeup. The last one goes on to the first, so there are always two. */
export function WriteupFooter({ investigation }: { investigation: Investigation }) {
  const casesRef = useRef<HTMLDivElement>(null);
  useProofs(casesRef);
  const total = INVESTIGATIONS.length;
  const index = INVESTIGATIONS.findIndex(({ id }) => id === investigation.id);

  return (
    <footer className="mt-20">
      <div className="flex flex-wrap justify-between gap-x-6 border-t border-border-dim py-2 md:grid md:grid-cols-2 md:gap-x-12">
        <div>
          <Link to="/writeups" className={LINK_CLASS}>
            Todos los writeups
          </Link>
        </div>
        <div>
          <a
            href={investigation.href}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            Original en GitHub <ExternalLink size={14} strokeWidth={1.5} aria-hidden />
          </a>
        </div>
      </div>
      <nav aria-label="Otros writeups">
        <div ref={casesRef} className="grid md:grid-cols-2 md:gap-x-12">
          <Case index={(index - 1 + total) % total} rel="prev" />
          <Case index={(index + 1) % total} rel="next" />
        </div>
      </nav>
    </footer>
  );
}
