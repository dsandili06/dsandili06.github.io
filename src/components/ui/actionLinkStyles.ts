const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

const BASE = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xs px-5 text-base font-medium transition-colors ${FOCUS}`;

/** Solid accent call to action. */
export const ACTION_PRIMARY_CLASS = `${BASE} bg-[var(--accent)] text-[var(--background)] hover:bg-[var(--accent-secondary)]`;

/** Outlined call to action. */
export const ACTION_SECONDARY_CLASS = `${BASE} border border-foreground/25 text-foreground hover:border-[var(--accent)] hover:text-[var(--accent)]`;

/** Inline action without a box: "Ver certificado", "Volver a…". */
export const ACTION_TEXT_CLASS = `inline-flex min-h-[44px] items-center gap-2 rounded-xs text-sm font-medium text-[var(--accent)] transition-colors hover:text-[var(--accent-secondary)] ${FOCUS}`;

/** Link whose hit area covers its nearest positioned ancestor. */
export const STRETCHED_LINK_CLASS =
  "after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[var(--accent)]";
