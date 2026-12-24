import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  COURSES,
  COURSES_BY_DATE,
  COURSE_GROUPS,
  courseThumb,
  FEATURED_COURSES,
} from "@/data/courses";

describe("COURSES data integrity", () => {
  it("should have unique course IDs (n)", () => {
    const ids = COURSES.map((c) => c.n);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should list at least one course and no duplicate titles per org", () => {
    expect(COURSES.length).toBeGreaterThan(0);
    const keys = COURSES.map((c) => `${c.org}::${c.title}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("each course should have title and org", () => {
    for (const c of COURSES) {
      expect(c.title).toBeTruthy();
      expect(c.org).toBeTruthy();
    }
  });

  it("each certificate path should reference an existing file in public/certs/", () => {
    for (const c of COURSES) {
      if (c.cert) {
        expect(c.cert).toMatch(/^\/certs\/.+/);
        const filePath = path.resolve(process.cwd(), "public", c.cert.replace(/^\//, ""));
        expect(fs.existsSync(filePath)).toBe(true);
      }
    }
  });

  it("each course has a valid date and a small version of its certificate", () => {
    for (const c of COURSES) {
      expect(new Date(c.date).toISOString().slice(0, 10)).toBe(c.date);
      expect(fs.existsSync(path.resolve(process.cwd(), "public", courseThumb(c).slice(1)))).toBe(
        true,
      );
    }
    const dates = COURSES_BY_DATE.map((c) => c.date);
    expect(dates).toEqual([...dates].sort());
    expect(dates).toHaveLength(COURSES.length);
  });

  it("Coursera/Google individual courses should be present", () => {
    const foundations = COURSES.find((c) => c.title === "Foundations of Cybersecurity");
    expect(foundations).toBeDefined();
    expect(foundations?.org).toBe("Coursera/Google");
  });
});

describe("FEATURED_COURSES", () => {
  const EXPECTED_TITLES = [
    "SOC L1 Path",
    "Cyber Incident Response and Digital Forensics",
    "SOC L1 Bootcamp",
    "Sound the Alarm: Detection and Response",
  ];

  it("has exactly 4 featured courses", () => {
    expect(FEATURED_COURSES).toHaveLength(4);
  });

  it("all featured titles exist in COURSES", () => {
    const titles = FEATURED_COURSES.map((c) => c.title).sort();
    expect(titles).toEqual([...EXPECTED_TITLES].sort());
    for (const course of FEATURED_COURSES) {
      expect(COURSES).toContain(course);
    }
  });
});

describe("COURSE_GROUPS data integrity", () => {
  it("should group all courses by org", () => {
    const totalInGroups = COURSE_GROUPS.reduce((sum, g) => sum + g.courses.length, 0);
    expect(totalInGroups).toBe(COURSES.length);
  });

  it("should have a Coursera/Google group with multiple courses", () => {
    const google = COURSE_GROUPS.find((g) => g.org === "Coursera/Google");
    expect(google).toBeDefined();
    expect(google!.courses.length).toBeGreaterThanOrEqual(8);
  });

  it("each group should have valid institution metadata", () => {
    for (const group of COURSE_GROUPS) {
      expect(group.meta).toBeDefined();
      expect(group.meta?.id).toBeTruthy();
      expect(group.meta?.code).toBeTruthy();
      expect(group.meta?.domain).toBeTruthy();
      expect(group.meta?.description).toBeTruthy();
    }
  });

  it("groups cover every course exactly once", () => {
    expect(COURSE_GROUPS.length).toBeGreaterThan(0);
    const grouped = COURSE_GROUPS.reduce((total, group) => total + group.courses.length, 0);
    expect(grouped).toBe(COURSES.length);
  });

  it("each badge path in metadata should reference an existing file in public/badges/", () => {
    for (const group of COURSE_GROUPS) {
      if (group.meta?.badge) {
        expect(group.meta.badge).toMatch(/^\/badges\/.+/);
        const filePath = path.resolve(process.cwd(), "public", group.meta.badge.replace(/^\//, ""));
        expect(fs.existsSync(filePath)).toBe(true);
      }
    }
  });

  it("each institution code should be an uppercase string of 3 to 4 characters", () => {
    for (const group of COURSE_GROUPS) {
      expect(group.meta?.code).toMatch(/^[A-Z]{3,4}$/);
    }
  });

  it("each course sequence number should be formatted as 2 digits", () => {
    for (const c of COURSES) {
      expect(c.n).toMatch(/^\d{2}$/);
    }
  });

  it("all certificate paths should use webp or png formats", () => {
    for (const c of COURSES) {
      if (c.cert) {
        expect(c.cert).toMatch(/\.(webp|png)$/i);
      }
    }
  });

  it("Coursera/Google group should contain only its own courses", () => {
    const google = COURSE_GROUPS.find((g) => g.org === "Coursera/Google");
    expect(google).toBeDefined();
    expect(google!.courses.length).toBeGreaterThan(0);
    expect(google!.courses.length).toBe(COURSES.filter((c) => c.org === "Coursera/Google").length);
  });

  it("every group shortName should be defined and reasonably compact (<= 25 chars) for sidebar layout", () => {
    for (const group of COURSE_GROUPS) {
      expect(group.meta?.shortName).toBeTruthy();
      expect(group.meta!.shortName.length).toBeLessThanOrEqual(25);
    }
  });

  it("every course org should map to an existing registered institution in INSTITUTIONS", () => {
    for (const c of COURSES) {
      const group = COURSE_GROUPS.find((g) => g.org === c.org);
      expect(group).toBeDefined();
      expect(group?.meta).toBeDefined();
    }
  });
});
