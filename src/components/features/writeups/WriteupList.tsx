import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { STRETCHED_LINK_CLASS } from "@/components/ui/actionLinkStyles";
import type { Investigation } from "@/types";

type Visual = NonNullable<Investigation["visual"]>;

type WriteupItemProps = {
  investigation: Investigation;
  /** Heading level that fits the page outline. */
  headingLevel: "h2" | "h3";
};

const ZOOM = 1.7;

/**
 * What the close-up in styles.css needs: the point that stays still, so that it frames the
 * start of the finding, and the place of the finding itself.
 */
function zoomStyle({ left, top, width, height }: Visual["evidence"]): CSSProperties {
  const seen = 100 / ZOOM;
  const origin = (start: number) => (Math.min(Math.max(start, 0), 100 - seen) * 100) / (100 - seen);
  return {
    "--zoom": ZOOM,
    "--origin": `${origin(left - 2)}% ${origin(top + height / 2 - seen / 2)}%`,
    "--left": `${left}%`,
    "--top": `${top}%`,
    "--right": `${left + width}%`,
    "--bottom": `${top + height}%`,
  } as CSSProperties;
}

/** Lead entry: large title, full summary and screenshot. */
export function WriteupLead({ investigation, headingLevel: Heading }: WriteupItemProps) {
  return (
    <article className="group relative grid items-center gap-8 border-b border-border-dim pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
      <div>
        <Heading className="font-display text-4xl font-bold leading-none tracking-[-0.035em] text-foreground md:text-5xl">
          <Link
            to="/writeups/$slug"
            params={{ slug: investigation.slug }}
            className={`transition-colors duration-300 group-hover:text-[var(--accent)] ${STRETCHED_LINK_CLASS}`}
          >
            {investigation.title}
          </Link>
        </Heading>
        <p className="mt-4 text-sm text-[var(--muted-foreground)]">
          {investigation.categories.join(", ")}
        </p>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-pretty text-foreground/80">
          {investigation.summary}
        </p>
        <span
          aria-hidden="true"
          className="mt-6 inline-flex items-center gap-2 text-base font-medium text-[var(--accent)]"
        >
          Leer el writeup
          <ArrowRight className="size-4" />
        </span>
      </div>
      {investigation.visual && (
        <div className="evidence overflow-hidden rounded-sm border border-border-dim">
          <div style={zoomStyle(investigation.visual.evidence)}>
            <img
              src={investigation.visual.src}
              alt={investigation.visual.alt}
              width={investigation.visual.width}
              height={investigation.visual.height}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </div>
        </div>
      )}
    </article>
  );
}

/** Compact entry for a ruled list. */
export function WriteupRow({ investigation, headingLevel: Heading }: WriteupItemProps) {
  return (
    <li className="group relative grid gap-x-10 gap-y-2 border-b border-border-dim py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)_auto]">
      <div>
        <Heading className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl">
          <Link
            to="/writeups/$slug"
            params={{ slug: investigation.slug }}
            className={`transition-colors duration-300 group-hover:text-[var(--accent)] ${STRETCHED_LINK_CLASS}`}
          >
            {investigation.title}
          </Link>
        </Heading>
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
          {investigation.categories.join(", ")}
        </p>
      </div>
      <p className="max-w-[65ch] text-base leading-relaxed text-pretty text-foreground/75">
        <span className="redacted">{investigation.summary}</span>
      </p>
      <ArrowRight
        aria-hidden="true"
        className="mt-1.5 hidden size-5 text-[var(--muted-foreground)] transition-[color,transform] duration-300 group-hover:text-[var(--accent)] motion-safe:group-hover:translate-x-1 md:block"
      />
    </li>
  );
}
