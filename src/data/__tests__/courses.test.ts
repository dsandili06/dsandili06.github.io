import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  COURSES,
  COURSES_BY_DATE,
  courseThumb,
  FEATURED_COURSES,
  INSTITUTIONS,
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

  it("each course has a valid date, and they can be read from first to last", () => {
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

describe("INSTITUTIONS data integrity", () => {
  it("every course org should map to an existing registered institution", () => {
    for (const { org } of COURSES) expect(INSTITUTIONS[org]).toBeDefined();
  });

  it("each institution should have valid metadata and an existing badge", () => {
    for (const { id, code, domain, description, shortName, badge } of Object.values(INSTITUTIONS)) {
      expect(id).toBeTruthy();
      expect(code).toMatch(/^[A-Z]{3,4}$/);
      expect(domain).toBeTruthy();
      expect(description).toBeTruthy();
      expect(shortName).toBeTruthy();
      expect(shortName.length).toBeLessThanOrEqual(25);
      if (!badge) continue;
      expect(badge).toMatch(/^\/badges\/.+/);
      expect(fs.existsSync(path.resolve(process.cwd(), "public", badge.slice(1)))).toBe(true);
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
});
