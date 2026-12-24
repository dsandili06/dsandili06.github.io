import { useId, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { CourseBranches } from "@/components/features/courses/CourseBranches";
import { openCertificateBySrc } from "@/components/features/modals/modalRequests";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { courseThumb, COURSES_BY_DATE, INSTITUTIONS } from "@/data/courses";
import { useRiffle } from "@/hooks/useRiffle";
import type { Course } from "@/types";

const LAST = COURSES_BY_DATE.length - 1;
/** The deck rests on the longest course, the one that matters most for a SOC. */
const RESTING = COURSES_BY_DATE.findIndex((course) => course.title === "SOC L1 Path");

const orgName = (course: Course) => INSTITUTIONS[course.org]?.shortName ?? course.org;
const dayMonthYear = (iso: string) => iso.split("-").reverse().join("/");

function indexAt(event: PointerEvent<HTMLElement>): number {
  const { left, width } = event.currentTarget.getBoundingClientRect();
  if (!width) return 0;
  const position = Math.floor(((event.clientX - left) / width) * COURSES_BY_DATE.length);
  return Math.min(LAST, Math.max(0, position));
}

/**
 * Every course certificate in one pile, leafed through by pointer, finger or arrow keys, and
 * the drawing of the way they make. The two show the same course, with one caption.
 */
export function CourseDeck() {
  const stackRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [active, setActive] = useState(RESTING);
  const stopRiffle = useRiffle(stackRef, { from: LAST, to: RESTING, onChange: setActive });
  /** Sheet that was already chosen when the press began: only that one opens. */
  const pressed = useRef<number | null>(null);

  const course = COURSES_BY_DATE[active];
  const open = () => course.cert && openCertificateBySrc(course.cert);
  const choose = (index: number) => {
    stopRiffle();
    setActive(index);
  };

  return (
    <div className="course-deck">
      <CourseBranches active={active} onChoose={choose} />
      <div className="course-caption">
        <p className="flex min-h-[2lh] items-end font-display text-[1.3rem] font-bold leading-tight tracking-[-0.02em] text-balance text-foreground max-[23rem]:min-h-[3lh] md:text-3xl xl:min-h-0">
          {course.title}
        </p>
        <div className="mt-1 flex items-center justify-between gap-x-6 max-[23rem]:gap-x-3">
          <p className="text-base tabular-nums text-[var(--muted-foreground)] max-[23rem]:min-h-[2lh]">
            {[
              orgName(course),
              dayMonthYear(course.date),
              course.duration?.replaceAll(" ", "\u00a0"),
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          {course.cert && (
            <button
              type="button"
              onClick={open}
              aria-label={`Ver certificado de ${course.title}`}
              className={`${ACTION_TEXT_CLASS} shrink-0 cursor-pointer md:text-base`}
            >
              Ver certificado
            </button>
          )}
        </div>
      </div>
      <span id={labelId} className="sr-only">
        Elegir un curso
      </span>
      <input
        type="range"
        min={0}
        max={LAST}
        value={active}
        aria-labelledby={labelId}
        aria-valuetext={`${course.title}, ${orgName(course)}`}
        onChange={(event) => choose(Number(event.target.value))}
        onKeyDown={(event) => event.key === "Enter" && open()}
        className="sr-only"
      />
      <div
        ref={stackRef}
        aria-hidden="true"
        className="course-stack"
        style={{ "--n": COURSES_BY_DATE.length } as CSSProperties}
        onPointerDown={(event) => {
          const index = indexAt(event);
          pressed.current = index === active ? index : null;
          choose(index);
        }}
        onPointerMove={(event) => {
          const index = indexAt(event);
          if (index === active) return;
          pressed.current = null;
          choose(index);
        }}
        onClick={() => pressed.current === active && open()}
      >
        {COURSES_BY_DATE.map((item, index) => (
          <div
            key={item.n}
            data-active={index === active || undefined}
            className="course-sheet"
            style={
              {
                "--i": index,
                "--d": index - active,
                "--far": Math.abs(index - active),
              } as CSSProperties
            }
          >
            <img
              src={courseThumb(item)}
              alt=""
              width={640}
              height={454}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="size-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
