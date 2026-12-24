import { CERTIFICATIONS } from "@/data/certifications";
import { COURSES_BY_DATE } from "@/data/courses";
import type { Course } from "@/types";

/** The way to a certification: the courses that led to it, and the day it was passed. */
export type CourseRoute = {
  code: string;
  name: string;
  /** For narrow screens. */
  shortName: string;
  /** `2026-03-19`. Missing while it is in progress. */
  date?: string;
  logo?: string;
  tint?: string;
  /** Positions in `COURSES_BY_DATE`. */
  courses: number[];
};

const isoDate = (date: string) => date.split("/").reverse().join("-");

function route(
  code: string,
  name: string,
  leadsTo: (course: Course) => boolean = () => false,
  shortName = name,
): CourseRoute {
  const certification = CERTIFICATIONS.find((item) => item.code === code);
  return {
    code,
    name,
    shortName,
    date: certification?.href ? isoDate(certification.year) : undefined,
    logo: certification?.logo,
    tint: certification?.tint,
    courses: COURSES_BY_DATE.flatMap((course, index) => (leadsTo(course) ? [index] : [])),
  };
}

export const COURSE_ROUTES: CourseRoute[] = [
  route("SAL1", "SAL1", ({ org }) => org === "TryHackMe"),
  route("SY0-701", "Security+", ({ title }) => title.includes("Security+")),
  route("GOOGLE", "Google Cybersecurity", ({ org }) => org === "Coursera/Google", "Google"),
  route("CYSA+", "CySA+"),
];

/** Courses that were taken on their own. */
export const LOOSE_COURSES = COURSES_BY_DATE.map((_, index) => index).filter(
  (index) => !COURSE_ROUTES.some(({ courses }) => courses.includes(index)),
);
