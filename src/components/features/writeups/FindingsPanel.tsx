import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { ChevronUp } from "lucide-react";
import type { Finding } from "@/components/features/writeups/writeupFindings";
import type { TocEntry } from "@/components/features/writeups/writeupToc";

type FindingsPanelProps = {
  findings: Finding[];
  /** Sections after the last question. */
  rest: TocEntry[];
  /** How many answers the reader has reached. */
  known: number;
  activeId?: string;
  onSelect: (id: string) => void;
  /** The article: the bar of small screens is only there while it is being read. */
  article: RefObject<HTMLElement | null>;
};

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
const TITLE = "Lo que se sabe";

/**
 * The answers of the writeup, which are written down as the reader reaches them. It is also
 * its index. On large screens it stays at the side, and on small ones it is a bar at the bottom.
 */
export function FindingsPanel(props: FindingsPanelProps) {
  const { findings, rest, known, activeId, onSelect, article } = props;
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const shown = all ? findings.length : known;
  const last = findings[known - 1];

  // Keeps the current question in view when the list has its own scroll.
  useEffect(() => {
    const box = asideRef.current;
    const row = box?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!box || !row) return;
    const top = row.offsetTop;
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = Math.max(0, top - box.clientHeight / 3);
    }
  }, [activeId]);

  useEffect(() => {
    const element = article.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setReading(entry.isIntersecting);
        if (!entry.isIntersecting) setOpen(false);
      },
      { rootMargin: "-20% 0px -45% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [article]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const list = (inSheet: boolean) => (
    <>
      <div className="sticky top-0 z-10 flex min-h-[44px] items-center justify-between gap-4 border-b border-border-dim bg-inherit">
        <p className="font-display text-xl font-bold tracking-tight text-foreground">{TITLE}</p>
        {(all || known < findings.length) && (
          <button
            type="button"
            onClick={() => setAll(!all)}
            className={`min-h-[44px] shrink-0 text-sm text-[var(--accent)] hover:underline ${FOCUS}`}
          >
            {all ? "Taparlas" : "Ver todas"}
          </button>
        )}
      </div>
      <ol>
        {findings.map((finding, index) => (
          <li key={finding.number} className="border-b border-border-dim">
            <a
              href={`#${finding.id}`}
              aria-current={finding.id === activeId ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                setOpen(false);
                onSelect(finding.id);
              }}
              className={`group block py-2.5 text-sm leading-snug lg:py-1.5 text-[var(--muted-foreground)] transition-colors hover:text-foreground aria-[current]:text-foreground ${FOCUS}`}
            >
              {finding.title}
              <span className="mt-0.5 block">
                <span
                  className="finding"
                  data-covered={index >= shown || undefined}
                  data-finding={inSheet ? undefined : finding.number}
                >
                  {finding.answer}
                </span>
              </span>
            </a>
          </li>
        ))}
        {rest.map(({ id, text }) => (
          <li key={id} className="border-b border-border-dim">
            <a
              href={`#${id}`}
              aria-current={id === activeId ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                setOpen(false);
                onSelect(id);
              }}
              className={`block py-2.5 text-sm leading-snug lg:py-1.5 text-[var(--muted-foreground)] transition-colors hover:text-foreground aria-[current]:text-foreground ${FOCUS}`}
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </>
  );

  return (
    <>
      <nav
        ref={asideRef}
        aria-label={TITLE}
        data-lenis-prevent
        className="sticky top-24 hidden bg-background max-h-[calc(100dvh-7.5rem)] self-start overflow-y-auto [scrollbar-width:thin] lg:block"
      >
        {list(false)}
      </nav>

      <nav
        aria-label={TITLE}
        className="findings-bar lg:hidden"
        data-reading={reading || undefined}
        inert={!reading}
      >
        <div
          id="respuestas-halladas"
          data-lenis-prevent
          className="findings-sheet"
          data-open={open || undefined}
          inert={!open}
        >
          <div className="max-h-[62dvh] overflow-y-auto overscroll-contain bg-surface px-4 pb-3 sm:px-6 md:px-10">
            {list(true)}
          </div>
        </div>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="respuestas-halladas"
          onClick={() => setOpen(!open)}
          className={`relative flex min-h-[56px] w-full items-center gap-3 bg-surface px-4 text-left sm:px-6 md:px-10 ${FOCUS}`}
        >
          <span className="shrink-0 font-display text-base font-bold text-foreground">
            {known} de {findings.length}
          </span>
          <span
            key={last?.number ?? 0}
            className="findings-last min-w-0 flex-1 truncate font-mono text-sm text-[var(--accent-amber)]"
          >
            {last?.answer ?? <span className="text-[var(--muted-foreground)]">{TITLE}</span>}
          </span>
          <ChevronUp
            aria-hidden="true"
            className={`size-5 shrink-0 text-[var(--muted-foreground)] transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>
      </nav>
    </>
  );
}
