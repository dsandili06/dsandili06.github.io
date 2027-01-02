import { describe, expect, it } from "vitest";
import { ARTIFAKT_LABS_URL, BLUETEAM_SCRIPTS, TIMELINE_DRAWER } from "@/data/projects";

describe("public repositories", () => {
  it("points every link to a public repository", () => {
    const { href, detector, scripts } = BLUETEAM_SCRIPTS;
    for (const url of [
      ARTIFAKT_LABS_URL,
      TIMELINE_DRAWER.href,
      href,
      detector.href,
      ...scripts.map((s) => s.href),
    ]) {
      expect(url).toMatch(/^https:\/\/github\.com\/dsandili06\//);
      expect(url).not.toMatch(/ti-pot/i);
    }
  });

  it("lists the scripts that the description counts, each one with its own command", () => {
    const { description, detector, scripts } = BLUETEAM_SCRIPTS;
    const names = [detector.name, ...scripts.map((script) => script.name)];
    expect(new Set(names).size).toBe(Number.parseInt(description, 10));
    for (const { name, command, href } of scripts) {
      expect(command).toContain(name);
      expect(href.endsWith(`/${name}`)).toBe(true);
    }
  });
});
