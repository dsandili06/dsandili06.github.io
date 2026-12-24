import { Link } from "@tanstack/react-router";
import { INVESTIGATIONS } from "@/data/investigations";
import { WriteupLead, WriteupRow } from "@/components/features/writeups/WriteupList";
import { WRITEUP_CATEGORIES } from "@/components/features/writeups/writeupCategories";

const TAB_BASE =
  "inline-flex min-h-[44px] items-center border-b-2 px-1 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
const TAB_IDLE = "border-transparent text-[var(--muted-foreground)] hover:text-foreground";
const TAB_ACTIVE = "border-[var(--accent)] text-foreground";

const ACTIVE = { exact: true, includeSearch: true } as const;

type WriteupsIndexProps = {
  /** Active category filter, already validated. */
  cat?: string;
};

/** Editorial list of every published writeup with a category filter. */
export function WriteupsIndex({ cat }: WriteupsIndexProps) {
  const items = cat
    ? INVESTIGATIONS.filter((investigation) => investigation.categories.includes(cat))
    : INVESTIGATIONS;
  const [lead, ...rest] = items;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <header className="pb-10 pt-4 md:pt-8">
        <h1 className="font-display text-5xl font-bold leading-[0.9] tracking-[-0.04em] text-foreground md:text-7xl lg:text-8xl">
          Writeups
        </h1>
        <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]">
          {INVESTIGATIONS.length} investigaciones de DFIR, threat hunting y análisis de malware
          resueltas en laboratorios prácticos.
        </p>
      </header>

      <nav aria-label="Filtrar por categoría" className="border-b border-foreground/20">
        <ul className="flex flex-wrap gap-x-6 gap-y-1">
          <li>
            <Link
              to="/writeups"
              search={{}}
              replace
              activeOptions={ACTIVE}
              className={`${TAB_BASE} ${cat ? TAB_IDLE : TAB_ACTIVE}`}
            >
              Todos
            </Link>
          </li>
          {WRITEUP_CATEGORIES.map((category) => (
            <li key={category}>
              <Link
                to="/writeups"
                search={{ cat: category }}
                replace
                activeOptions={ACTIVE}
                className={`${TAB_BASE} ${cat === category ? TAB_ACTIVE : TAB_IDLE}`}
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="sr-only" role="status" aria-live="polite">
        {items.length} {items.length === 1 ? "writeup" : "writeups"}
      </p>

      <div className="pt-12">
        {lead && <WriteupLead investigation={lead} headingLevel="h2" />}
        <ul>
          {rest.map((investigation) => (
            <WriteupRow key={investigation.id} investigation={investigation} headingLevel="h2" />
          ))}
        </ul>
      </div>
    </div>
  );
}
