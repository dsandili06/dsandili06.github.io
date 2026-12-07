import { describe, it, expect } from "vitest";
import { PROJECTS } from "@/data/projects";

describe("PROJECTS data integrity", () => {
  it("should have at least 2 projects", () => {
    expect(PROJECTS.length).toBeGreaterThanOrEqual(2);
  });

  it("each project should have required fields", () => {
    for (const p of PROJECTS) {
      expect(p.id).toBeTruthy();
      expect(p.title).toBeTruthy();
      expect(p.description).toBeTruthy();
      expect(p.label).toBeTruthy();
      if (p.href !== undefined) expect(p.href).toMatch(/^https?:\/\//);
    }
  });

  it("public project links should point to GitHub", () => {
    for (const p of PROJECTS.filter((project) => project.href)) {
      expect(p.href).toContain("github.com/dsandili06");
    }
  });

  it("private projects have a case study and no repository link", () => {
    for (const p of PROJECTS.filter((project) => project.visibility === "private")) {
      expect(p.href).toBeUndefined();
      expect(p.caseHref).toMatch(/^\/proyectos\/[a-z0-9-]+$/);
    }
  });
});
