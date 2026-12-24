import type { Severity } from "@/data/powershellRules";

export const SEVERITY_TEXT: Record<Severity, string> = {
  HIGH: "text-[var(--accent-error)]",
  MEDIUM: "text-[var(--accent-amber)]",
  LOW: "text-[var(--accent)]",
};

/** Milliseconds between two glosses. The same time is in `--wait`, for `.gloss-text`. */
export const NEXT_GLOSS = 320;
