import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { placeName, placesOf, TOOL_PLACES } from "@/components/features/tools/toolPlaces";
import { INVESTIGATIONS } from "@/data/investigations";
import { STACK_GROUPS } from "@/data/stack";

const TOOLS = STACK_GROUPS.flatMap((group) => group.tools);
const SLUGS = INVESTIGATIONS.map(({ slug }) => slug);

/** Other words that the writeups use for a tool. */
const WORDS: Record<string, RegExp> = {
  "Volatility 3": /volatility/i,
  "CRX Viewer": /crx ?viewer/i,
  "Zimmerman Tools": /zimmerman|LECmd/i,
};
const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

describe("STACK_GROUPS data integrity", () => {
  it("has unique groups and tools", () => {
    const titles = STACK_GROUPS.map((g) => g.title);
    const tools = TOOLS.map(({ name }) => name);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(tools).size).toBe(tools.length);
  });

  it("says where each tool was used, always in a place that can be opened", () => {
    for (const { name, usedIn } of TOOLS) {
      expect(usedIn, name).not.toHaveLength(0);
      expect(new Set(usedIn).size, name).toBe(usedIn.length);
      for (const id of usedIn) expect(TOOL_PLACES.map((place) => place.id)).toContain(id);
    }
  });

  it("only gives a writeup when its text names the tool", () => {
    for (const { name, usedIn } of TOOLS) {
      for (const slug of usedIn.filter((id) => SLUGS.includes(id))) {
        const file = path.resolve(process.cwd(), "src/data/writeups", `${slug}.md`);
        const word = WORDS[name] ?? new RegExp(escaped(name), "i");
        expect(fs.readFileSync(file, "utf8"), `${name} en ${slug}`).toMatch(word);
      }
    }
  });

  it("gives every writeup at least one tool", () => {
    const used = new Set(TOOLS.flatMap(({ usedIn }) => usedIn));
    expect(SLUGS.filter((slug) => !used.has(slug))).toEqual([]);
  });

  it("puts each place near its tools", () => {
    const names = placesOf(STACK_GROUPS[1]).map(({ name }) => name);
    expect(names).toEqual(["FakeGPT", "Oski", "Red Stealer", "SOC L1 Path"]);
  });

  it("opens the certificate of the course and names the places", () => {
    const course = TOOL_PLACES.find((place) => place.kind === "course");
    expect(course?.kind === "course" && course.cert).toMatch(/^\/certs\//);
    expect(placeName("psexec-hunt")).toBe("PsExec Hunt");
  });
});
