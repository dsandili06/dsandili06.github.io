import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import {
  courseNear,
  layoutBranches,
  NARROW_VIEW,
  WIDE_VIEW,
  type Branch,
  type BranchView,
} from "@/components/features/courses/branchLayout";
import { COURSE_ROUTES } from "@/data/courseRoutes";
import { COURSES_BY_DATE } from "@/data/courses";
import { playWhenSeen } from "@/hooks/playWhenSeen";

/** Seconds the drawing takes to go through the whole time. */
const TRIP = 2.4;
/** Pixels around a course where the mouse, or a tap, chooses it. */
const MOUSE_REACH = 22;
const TAP_REACH = 40;

const TEXT = "trace-mark text-[16px] fill-[var(--foreground)]";
const NOTE = "trace-mark text-[16px] fill-[var(--muted-foreground)]";

const timing = (from: number, to = from) =>
  ({
    "--at": `${(from * TRIP).toFixed(2)}s`,
    "--for": `${((to - from) * TRIP).toFixed(2)}s`,
    "--pace": "linear",
  }) as CSSProperties;

const dayMonthYear = (iso: string) => iso.split("-").reverse().join("/");

type CourseBranchesProps = {
  /** Position in `COURSES_BY_DATE` of the chosen course. */
  active: number;
  onChoose: (index: number) => void;
};

/**
 * The courses over time. The loose ones stay on the trunk, and each certification is a branch
 * with the courses that led to it and its badge at the end. For the pointer only: the deck next
 * to it has the keyboard control, and the list says the same in words.
 */
export function CourseBranches({ active, onChoose }: CourseBranchesProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const drawings = [...(ref.current?.querySelectorAll<HTMLElement>("[data-branches]") ?? [])];
    return playWhenSeen(drawings, { name: "trace", stagger: 0, threshold: 0.25 });
  }, []);

  return (
    <div ref={ref} className="mt-10 md:mt-14">
      <ul className="sr-only">
        {COURSE_ROUTES.filter(({ courses }) => courses.length > 0).map((route) => (
          <li key={route.code}>
            Cursos que llevaron a {route.name}:{" "}
            {route.courses.map((index) => COURSES_BY_DATE[index].title).join(", ")}.
          </li>
        ))}
      </ul>
      <div data-branches aria-hidden="true" className="hidden lg:block">
        <Drawing view={WIDE_VIEW} active={active} onChoose={onChoose} />
      </div>
      <div data-branches aria-hidden="true" className="max-w-[26rem] lg:hidden">
        <Drawing view={NARROW_VIEW} active={active} onChoose={onChoose} />
      </div>
    </div>
  );
}

function Drawing({ view, active, onChoose }: CourseBranchesProps & { view: BranchView }) {
  const layout = LAYOUTS.get(view)!;
  const { trunk, loose, branches, months } = layout;
  const { vertical, radius } = view;
  const points = [...loose, ...branches.flatMap(({ courses }) => courses)];
  const current = points.find(({ index }) => index === active);

  const pick = (event: MouseEvent<SVGSVGElement>, pixels: number) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width) return;
    const scale = view.width / box.width;
    const point = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    const index = courseNear(layout, point, pixels * scale);
    if (index !== null && index !== active) onChoose(index);
  };

  return (
    <svg
      viewBox={`0 0 ${view.width} ${view.height}`}
      className="w-full overflow-visible"
      onPointerMove={(event) => event.pointerType === "mouse" && pick(event, MOUSE_REACH)}
      onClick={(event) => pick(event, TAP_REACH)}
    >
      {months.map(({ x, y, label, year }, index) =>
        vertical && index % 2 === 1 ? null : (
          <g key={index}>
            <text x={x} y={vertical ? y + 5 : y + 50} className={NOTE} style={timing(0)}>
              {label}
              {vertical && year ? ` ${year.slice(2)}` : ""}
            </text>
            {!vertical && year && (
              <text x={x} y={y + 72} className={NOTE} style={timing(0)}>
                {year}
              </text>
            )}
          </g>
        ),
      )}
      <path
        d={trunk}
        pathLength={1}
        strokeWidth={2}
        className="trace-line fill-none stroke-[var(--muted-foreground)] opacity-45"
        style={timing(0, 1)}
      />
      {branches.map((branch) => (
        <BranchArt key={branch.route.code} branch={branch} view={view} />
      ))}
      {points.map(({ index, x, y, when }) => {
        const tint = branches.find(({ route }) => route.courses.includes(index))?.route.tint;
        return (
          <circle
            key={index}
            data-course={index}
            cx={x}
            cy={y}
            r={radius}
            fill={tint ?? "var(--muted-foreground)"}
            strokeWidth={1.5}
            className="trace-mark cursor-pointer stroke-[var(--background)]"
            style={timing(when)}
          />
        );
      })}
      {current && (
        <circle
          r={radius + 5}
          strokeWidth={2}
          className="trace-mark pointer-events-none fill-none stroke-[var(--foreground)] motion-safe:transition-transform motion-safe:duration-200"
          style={{
            ...timing(current.when),
            transform: `translate(${current.x}px, ${current.y}px)`,
          }}
        />
      )}
    </svg>
  );
}

/** Where the name of a certification goes, from the center of its badge. */
type NamePlace = [dx: number, dy: number, anchor: "start" | "middle" | "end"];
const NAMES: Record<string, { wide: NamePlace; narrow: NamePlace }> = {
  SAL1: { wide: [-44, 38, "end"], narrow: [36, -2, "start"] },
  "SY0-701": { wide: [0, 62, "middle"], narrow: [0, 46, "middle"] },
  GOOGLE: { wide: [50, -2, "start"], narrow: [0, 46, "middle"] },
  "CYSA+": { wide: [0, 48, "middle"], narrow: [36, -2, "start"] },
};

function BranchArt({ branch, view }: { branch: Branch; view: BranchView }) {
  const { route, path, from, to, badge } = branch;
  const [dx, dy, anchor] = NAMES[route.code][view.vertical ? "narrow" : "wide"];
  const size = view.badge.size * (route.date ? 1 : 0.8);
  return (
    <>
      <path
        d={path}
        pathLength={route.date ? 1 : undefined}
        strokeWidth={route.date ? 3 : 2}
        strokeDasharray={route.date ? undefined : "3 6"}
        stroke={route.tint ?? "var(--muted-foreground)"}
        className={`fill-none ${route.date ? "trace-line" : "trace-mark"}`}
        style={timing(from, to)}
      />
      <image
        href={route.logo}
        x={badge.x - size / 2}
        y={badge.y - size / 2}
        width={size}
        height={size}
        className={`trace-mark ${route.date ? "" : "opacity-45"}`}
        style={timing(to)}
      />
      <text
        x={badge.x + dx}
        y={badge.y + dy}
        textAnchor={anchor}
        className={route.date ? TEXT : NOTE}
        style={timing(to)}
      >
        {view.vertical ? route.shortName : route.name}
      </text>
      <text
        x={badge.x + dx}
        y={badge.y + dy + 21}
        textAnchor={anchor}
        className={NOTE}
        style={timing(to)}
      >
        {route.date ? dayMonthYear(route.date) : "en curso"}
      </text>
    </>
  );
}

const LAYOUTS = new Map([WIDE_VIEW, NARROW_VIEW].map((view) => [view, layoutBranches(view)]));
