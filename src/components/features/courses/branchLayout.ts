import { COURSES_BY_DATE } from "@/data/courses";
import { COURSE_ROUTES, LOOSE_COURSES, type CourseRoute } from "@/data/courseRoutes";

/** The time the drawing covers. */
const FROM = "2025-05-01";
const TO = "2027-01-01";
const DAY = 86_400_000;
const DAYS = (Date.parse(TO) - Date.parse(FROM)) / DAY;
const MONTHS = "ene feb mar abr may jun jul ago sep oct nov dic".split(" ");

/** Time goes to the right on wide screens and downwards on narrow ones. */
export type BranchView = {
  width: number;
  height: number;
  vertical: boolean;
  /** Where the time starts, and how long it is. */
  start: number;
  length: number;
  /** Side position of the trunk, and of the branch of each certification. */
  trunk: number;
  levels: Record<string, number>;
  /** How long a branch takes to leave the trunk. */
  lead: number;
  radius: number;
  badge: { size: number; offset: number };
};

export const WIDE_VIEW: BranchView = {
  width: 1200,
  height: 440,
  vertical: false,
  start: 12,
  length: 1104,
  trunk: 360,
  levels: { SAL1: 120, "SY0-701": 64, GOOGLE: 210, "CYSA+": 268 },
  lead: 44,
  radius: 5.5,
  badge: { size: 72, offset: 34 },
};

export const NARROW_VIEW: BranchView = {
  width: 358,
  height: 900,
  vertical: true,
  start: 14,
  length: 820,
  trunk: 66,
  levels: { SAL1: 150, "SY0-701": 300, GOOGLE: 200, "CYSA+": 130 },
  lead: 24,
  radius: 5,
  badge: { size: 46, offset: 21 },
};

export type BranchPoint = { x: number; y: number };
type CoursePoint = BranchPoint & {
  /** Position in `COURSES_BY_DATE`. */
  index: number;
  /** Part of the time that has passed, from 0 to 1. */
  when: number;
};
export type Branch = {
  route: CourseRoute;
  path: string;
  from: number;
  to: number;
  courses: CoursePoint[];
  badge: BranchPoint;
};

export type BranchLayout = {
  trunk: string;
  loose: CoursePoint[];
  branches: Branch[];
  months: (BranchPoint & { label: string; year?: string })[];
};

/** Part of the time that has passed on a date, from 0 to 1. */
export const progress = (date: string) => (Date.parse(date) - Date.parse(FROM)) / DAY / DAYS;

/** Side steps of a point that would touch another one, from the smallest. */
const STEPS = [0, -1, 1, -2, 2];

export function layoutBranches(view: BranchView): BranchLayout {
  const { vertical, start, length, trunk, levels, lead, radius, badge } = view;
  const along = (when: number) => start + when * length;
  const at = (time: number, side: number): BranchPoint =>
    vertical ? { x: side, y: time } : { x: time, y: side };
  const pair = (time: number, side: number) => {
    const { x, y } = at(time, side);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };

  /** Courses of the same week step aside, so each one can be seen and pointed at. */
  const place = (indexes: number[], side: number): CoursePoint[] => {
    const room = radius * 2 + 1;
    const placed: { time: number; side: number }[] = [];
    return indexes.map((index) => {
      const when = progress(COURSES_BY_DATE[index].date);
      const time = along(when);
      const free = STEPS.map((step) => side + step * room).find((candidate) =>
        placed.every((other) => Math.hypot(other.time - time, other.side - candidate) >= room),
      );
      placed.push({ time, side: free ?? side });
      return { index, when, ...at(time, free ?? side) };
    });
  };

  const lastDate = COURSE_ROUTES.reduce((last, { date = "" }) => (date > last ? date : last), "");
  const branches = COURSE_ROUTES.map((route): Branch => {
    const side = levels[route.code];
    const first = COURSES_BY_DATE[route.courses[0]];
    // What is in progress leaves the trunk after the last certification and has no end yet.
    const turn = along(first ? progress(first.date) : progress(lastDate)) + (first ? 0 : lead);
    const end = along(route.date ? progress(route.date) : 1);
    const path =
      `M${pair(turn - lead, trunk)}C${pair(turn - lead * 0.27, trunk)} ` +
      `${pair(turn - lead * 0.73, side)} ${pair(turn, side)}L${pair(end, side)}`;
    return {
      route,
      path,
      from: (turn - lead - start) / length,
      to: (end - start) / length,
      courses: place(route.courses, side),
      badge: at(end + badge.offset, side),
    };
  });

  const months: BranchLayout["months"] = [];
  for (
    let month = new Date(FROM);
    month < new Date(TO);
    month.setUTCMonth(month.getUTCMonth() + 1)
  ) {
    const number = month.getUTCMonth();
    const point = at(along(progress(month.toISOString().slice(0, 10))), vertical ? 0 : trunk);
    months.push({
      ...point,
      label: MONTHS[number],
      year: months.length === 0 || number === 0 ? String(month.getUTCFullYear()) : undefined,
    });
  }

  return {
    trunk: `M${pair(start, trunk)}L${pair(start + length, trunk)}`,
    loose: place(LOOSE_COURSES, trunk),
    branches,
    months,
  };
}

/** Course closest to a point of the drawing, if there is one within reach. */
export function courseNear(layout: BranchLayout, { x, y }: BranchPoint, reach: number) {
  let nearest: number | null = null;
  let distance = reach;
  for (const point of [...layout.loose, ...layout.branches.flatMap(({ courses }) => courses)]) {
    const away = Math.hypot(point.x - x, point.y - y);
    if (away > distance) continue;
    distance = away;
    nearest = point.index;
  }
  return nearest;
}
