import { describe, expect, it } from "vitest";
import { ARTIFAKT_LABS_URL, BLUETEAM_SCRIPTS } from "@/data/projects";

describe("public repositories", () => {
  it("points every link to a public repository", () => {
    const { href, detector, scripts } = BLUETEAM_SCRIPTS;
    for (const url of [ARTIFAKT_LABS_URL, href, detector.href, ...scripts.map((s) => s.href)]) {
      expect(url).toMatch(/^https:\/\/github\.com\/dsandili06\//);
      expect(url).not.toMatch(/ti-pot/i);
    }
  });
});
