import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CourseDeck } from "@/components/features/courses/CourseDeck";
import {
  courseNear,
  layoutBranches,
  NARROW_VIEW,
  WIDE_VIEW,
  type BranchLayout,
} from "@/components/features/courses/branchLayout";
import { COURSE_ROUTES, LOOSE_COURSES } from "@/data/courseRoutes";
import { COURSES_BY_DATE } from "@/data/courses";

const pointsOf = (layout: BranchLayout) => [
  ...layout.loose,
  ...layout.branches.flatMap(({ courses }) => courses),
];

describe("course routes", () => {
  it("puts every course in one place only", () => {
    const placed = [...LOOSE_COURSES, ...COURSE_ROUTES.flatMap(({ courses }) => courses)];
    expect(placed.sort((a, b) => a - b)).toEqual(COURSES_BY_DATE.map((_, index) => index));
  });

  it("joins each certification with the courses that came before it", () => {
    const count = Object.fromEntries(COURSE_ROUTES.map((r) => [r.code, r.courses.length]));
    expect(count).toEqual({ SAL1: 3, "SY0-701": 1, GOOGLE: 9, "CYSA+": 0 });
    for (const { date, courses } of COURSE_ROUTES) {
      for (const index of courses) expect(COURSES_BY_DATE[index].date <= date!).toBe(true);
    }
  });

  it("leaves the certification in progress without a date", () => {
    expect(COURSE_ROUTES.filter(({ date }) => !date).map(({ code }) => code)).toEqual(["CYSA+"]);
  });
});

describe.each([
  ["wide", WIDE_VIEW],
  ["narrow", NARROW_VIEW],
])("branch layout, %s", (_, view) => {
  const layout = layoutBranches(view);

  it("draws every course apart from the others and inside the drawing", () => {
    const points = pointsOf(layout);
    expect(points).toHaveLength(COURSES_BY_DATE.length);
    points.forEach((point, index) => {
      expect(point.x).toBeGreaterThan(0);
      expect(point.x).toBeLessThan(view.width);
      expect(point.y).toBeGreaterThan(0);
      expect(point.y).toBeLessThan(view.height);
      for (const other of points.slice(index + 1)) {
        expect(Math.hypot(point.x - other.x, point.y - other.y)).toBeGreaterThan(view.radius * 2);
      }
    });
  });

  it("finds the course under the pointer, and none far from all", () => {
    for (const point of pointsOf(layout)) {
      expect(courseNear(layout, point, 20)).toBe(point.index);
    }
    expect(courseNear(layout, { x: -500, y: -500 }, 20)).toBeNull();
  });
});

describe("CourseBranches", () => {
  beforeEach(() => vi.stubGlobal("IntersectionObserver", undefined));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function renderWide() {
    render(<CourseDeck />);
    const drawing = document.querySelector<SVGSVGElement>("[data-branches] svg")!;
    vi.spyOn(drawing, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, WIDE_VIEW.width, WIDE_VIEW.height),
    );
    return drawing;
  }

  it("brings the certificate of the chosen course to the front", () => {
    const drawing = renderWide();
    for (const { index, x, y } of pointsOf(layoutBranches(WIDE_VIEW))) {
      fireEvent.click(drawing, { clientX: x, clientY: y });
      expect(screen.getByText(COURSES_BY_DATE[index].title, { selector: "p" })).toBeVisible();
      const sheets = [...document.querySelectorAll<HTMLElement>(".course-sheet")];
      expect(sheets.findIndex((sheet) => sheet.dataset.active)).toBe(index);
    }
  });

  it("keeps the chosen course when the click is far from all", () => {
    const drawing = renderWide();
    fireEvent.click(drawing, { clientX: 5, clientY: 5 });
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "SOC L1 Path, TryHackMe");
  });

  it("says in words which courses led to each certification", () => {
    renderWide();
    expect(
      screen.getByText(
        "Cursos que llevaron a SAL1: Pre Security, Cyber Security 101, SOC L1 Path.",
      ),
    ).toBeInTheDocument();
  });

  it("is whole when it cannot know that it is seen", () => {
    renderWide();
    expect(document.querySelectorAll("[data-trace]")).toHaveLength(0);
  });
});
