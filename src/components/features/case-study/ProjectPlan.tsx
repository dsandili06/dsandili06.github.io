import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { CaseFigure } from "@/components/features/case-study/CaseFigure";
import { PlanTraffic } from "@/components/features/case-study/PlanTraffic";
import {
  arrivalHops,
  hopSeconds,
  PLACED_CLASS,
  placeStyle,
  SENSORS,
  sharedStart,
} from "@/components/features/case-study/planLayout";
import { ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";
import { getLenis } from "@/lib/lenis";
import type { CaseStudy, CaseStudyPlanEntry } from "@/types";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

const TAB_CLASS = `min-h-[44px] cursor-pointer rounded-xs border text-sm font-medium leading-tight transition-colors duration-300 lg:text-base ${FOCUS}`;

const STEP_CLASS = `inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-foreground/20 text-foreground transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] ${FOCUS}`;

const NOTE_CLASS = "font-mono text-xs text-[var(--muted-foreground)]";

/** Pixels of the explanation to show after a choice, and the most they take of the window. */
const PEEK = 300;
const PEEK_PART = 0.36;

function toneClass(selected: boolean, lit: boolean): string {
  if (selected) return "border-[var(--accent)] bg-[var(--accent)] text-[var(--background)]";
  const base = "bg-[var(--background)] hover:border-[var(--accent)] hover:text-[var(--accent)]";
  return lit
    ? `${base} border-foreground/70 text-foreground`
    : `${base} border-foreground/20 text-[var(--muted-foreground)]`;
}

/**
 * The system on one drawing. Choosing a real attack lights the way it took, and choosing a
 * piece explains it below. It is a tab list, so the arrow keys walk through everything.
 */
export function ProjectPlan({ plan }: { plan: CaseStudy["plan"] }) {
  const entries = useMemo(() => [...plan.findings, ...plan.pieces], [plan]);
  /** `hop` is how far the traffic got, and `before` the pieces that never went dark. */
  const [trip, setTrip] = useState({
    id: entries[0].id,
    hop: Infinity,
    kept: [] as readonly string[],
  });
  const activeId = trip.id;
  const [listOpen, setListOpen] = useState(false);
  const planRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const listId = `${baseId}-list`;
  const tabId = (id: string) => `${baseId}-${id}`;

  const index = entries.findIndex((entry) => entry.id === activeId);
  const active = entries[index];
  const previous = entries[(index - 1 + entries.length) % entries.length];
  const next = entries[(index + 1) % entries.length];

  const arrivals = useMemo(() => arrivalHops(active.path), [active]);
  const isLit = (id: string) =>
    active.path.includes(id) && (arrivals[id] <= trip.hop || trip.kept.includes(id));

  // The pieces light up as the traffic drawn by `PlanTraffic` reaches them.
  useEffect(() => {
    if (trip.hop >= Math.max(...Object.values(arrivals))) return;
    const timer = window.setTimeout(
      () => setTrip((current) => ({ ...current, hop: current.hop + 1 })),
      hopSeconds(arrivals) * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [trip, arrivals]);

  const select = ({ id, path }: CaseStudyPlanEntry) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (id !== activeId) {
      const kept = sharedStart(path, active.path.filter(isLit));
      setTrip({ id, hop: reduced ? Infinity : 0, kept });
    }
    // On small screens the explanation can be below the fold: bring it in, just enough.
    const panel = panelRef.current;
    if (!panel) return;
    const peek = Math.min(PEEK, window.innerHeight * PEEK_PART);
    const missing = panel.getBoundingClientRect().top + peek - window.innerHeight;
    if (missing <= 0) return;
    const top = window.scrollY + missing;
    const lenis = getLenis();
    if (lenis && !reduced) lenis.scrollTo(top);
    else window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = {
      ArrowRight: next,
      ArrowDown: next,
      ArrowLeft: previous,
      ArrowUp: previous,
      Home: entries[0],
      End: entries[entries.length - 1],
    }[event.key];
    if (!target) return;
    event.preventDefault();
    select(target);
    tabsRef.current
      ?.querySelector<HTMLElement>(`[data-entry="${target.id}"]`)
      ?.focus({ preventScroll: true });
  };

  const tabProps = (entry: CaseStudyPlanEntry) => ({
    id: tabId(entry.id),
    type: "button" as const,
    role: "tab",
    "data-entry": entry.id,
    "aria-selected": entry.id === activeId,
    "aria-controls": panelId,
    tabIndex: entry.id === activeId ? 0 : -1,
    onClick: () => select(entry),
  });

  return (
    <div>
      <div ref={tabsRef} role="tablist" aria-label={plan.title} onKeyDown={onKeyDown}>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="text-base text-[var(--muted-foreground)]">
            Seguí un ataque real o tocá una pieza del plano:
          </p>
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap">
            {plan.findings.map((entry) => (
              <button
                key={entry.id}
                {...tabProps(entry)}
                className={`${TAB_CLASS} px-1 sm:px-4 ${toneClass(entry.id === activeId, false)}`}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={planRef}
          className="relative mx-auto mt-5 h-[500px] max-w-[34rem] lg:h-[460px] lg:max-w-none"
        >
          <PlanTraffic planRef={planRef} path={active.path} />
          <div
            data-plan-wall
            aria-hidden="true"
            className="absolute inset-x-0 top-[31%] h-[35%] lg:left-[32%] lg:right-auto lg:top-[3%] lg:h-[92%] lg:w-[30%]"
          />
          <span
            data-plan-node="internet"
            aria-hidden="true"
            className={`${PLACED_CLASS} size-20 lg:size-28`}
            style={placeStyle("internet")}
          />
          <span
            aria-hidden="true"
            className={`${NOTE_CLASS} absolute left-[64%] top-[7%] lg:left-[6%] lg:top-[65%] lg:-translate-x-1/2`}
          >
            internet
          </span>
          <span
            aria-hidden="true"
            className={`${NOTE_CLASS} absolute left-[47%] top-[3%] hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-[var(--background)] px-2 lg:block`}
          >
            sin salida a internet
          </span>
          {plan.pieces.map((entry) => (
            <button
              key={entry.id}
              {...tabProps(entry)}
              data-plan-node={entry.id}
              style={placeStyle(entry.id)}
              className={`${TAB_CLASS} ${PLACED_CLASS} lg:whitespace-nowrap lg:px-4 ${
                SENSORS.includes(entry.id) ? "w-[22%] px-1 lg:w-auto" : "whitespace-nowrap px-3"
              } ${toneClass(entry.id === activeId, isLit(entry.id))}`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={panelRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(activeId)}
        className="mt-6 border-t border-foreground/20 pt-6 lg:mt-8 lg:pt-8"
      >
        <PlanDetail
          key={activeId}
          entry={active}
          steps={
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={`Anterior: ${previous.label}`}
                onClick={() => select(previous)}
                className={STEP_CLASS}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Siguiente: ${next.label}`}
                onClick={() => select(next)}
                className={STEP_CLASS}
              >
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          }
        />
      </div>

      <button
        type="button"
        aria-expanded={listOpen}
        aria-controls={listId}
        onClick={() => setListOpen((open) => !open)}
        className={`${ACTION_SECONDARY_CLASS} mt-8 cursor-pointer`}
      >
        {listOpen ? "Ocultar el detalle" : "Ver todo el detalle junto"}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform duration-200 ${listOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div id={listId} hidden={!listOpen} className="mt-8 divide-y divide-border-dim">
        {entries.map((entry, position) => (
          <div key={entry.id} className="py-8 first:pt-0">
            {/* Pieces of the same group share their opening sentence: say it once. */}
            <PlanDetail entry={entry} hideIntro={entry.intro === entries[position - 1]?.intro} />
          </div>
        ))}
      </div>
    </div>
  );
}

type PlanDetailProps = { entry: CaseStudyPlanEntry; steps?: ReactNode; hideIntro?: boolean };

function PlanDetail({ entry, steps, hideIntro }: PlanDetailProps) {
  const animated = steps
    ? "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"
    : "";
  return (
    <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div className="flex items-start justify-between gap-6 lg:flex-col lg:justify-start">
        <div className={animated}>
          <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground md:text-3xl">
            {entry.title}
          </h3>
          {entry.intro && !hideIntro && (
            <p className="mt-2 max-w-[38ch] text-base leading-relaxed text-pretty text-[var(--muted-foreground)]">
              {entry.intro}
            </p>
          )}
        </div>
        {steps}
      </div>
      <div className={`min-w-0 ${animated}`}>
        <CaseFigure id={entry.id} still={!steps} />
        {entry.paragraphs?.map((text) => (
          <p
            key={text}
            className="max-w-[62ch] text-lg leading-relaxed text-pretty text-foreground/90 [p+&]:mt-4"
          >
            {text}
          </p>
        ))}
        {entry.items && (
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 [p+&]:mt-6">
            {entry.items.map((item) => (
              <div key={item.term} className="min-w-0">
                <dt className="font-display text-[17px] font-semibold leading-snug text-foreground">
                  {item.term}
                </dt>
                <dd className="mt-1.5 text-base leading-relaxed text-pretty text-foreground/75">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {entry.outro && (
          <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-pretty text-foreground/85">
            {entry.outro}
          </p>
        )}
      </div>
    </div>
  );
}
