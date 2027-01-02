import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INVESTIGATIONS } from "@/data/investigations";
import { TACTIC_ICONS } from "@/data/tacticIcons";

const DIR = path.resolve(__dirname, "../writeups");
const files = readdirSync(DIR).filter((name) => name.endsWith(".md"));

describe("writeups content", () => {
  it("has exactly one markdown file per investigation slug", () => {
    const names = files.map((f) => f.replace(/\.md$/, "")).sort();
    const slugs = INVESTIGATIONS.map((i) => i.slug).sort();
    expect(names).toEqual(slugs);
  });

  describe.each(files)("%s", (file) => {
    const text = readFileSync(path.join(DIR, file), "utf8");
    const lines = text.split(/\r?\n/);

    it("has no H1", () => {
      expect(lines.filter((l) => l.startsWith("# "))).toEqual([]);
    });
    it("raw img tags carry width, height, alt and an https or own src", () => {
      // `<img>` as inline code is prose about the HTML element, not a raw tag.
      const stripped = text.replace(/`[^`\n]*`/g, "");
      const tags = stripped.match(/<img\b[^>]*>/g) ?? [];
      for (const tag of tags) {
        expect(tag).toMatch(
          /<img width="\d+" height="\d+" alt="[^"]+" src="(?:https:\/\/|\/investigations\/)[^"]+" \/>/,
        );
      }
    });
    it("has no horizontal rules or front matter", () => {
      expect(lines.filter((l) => l.trim() === "---")).toEqual([]);
    });
    it("pairs every lab question with an answer callout", () => {
      const questions = lines.filter((l) => /^\*\*Q\d+\.\*\* /.test(l)).length;
      const answers = lines.filter((l) => l.startsWith("> **R:**")).length;
      expect(questions).toBeGreaterThan(0);
      expect(answers).toBe(questions);
    });
    it("has the tactics in a paragraph of their own, each one with an icon", () => {
      const paragraph = text.split(/\r?\n\r?\n/).find((p) => /^\*\*Tácticas?\*\*/.test(p));
      if (!paragraph) return;
      const names = /^\*\*Tácticas?\*\*: (.+)\.\s*$/.exec(paragraph)?.[1].split(" | ");
      expect(names?.length).toBeGreaterThan(0);
      // The page writes the label again, from how many there are.
      expect(paragraph.startsWith("**Táctica**")).toBe(names?.length === 1);
      for (const name of names ?? []) expect(Object.keys(TACTIC_ICONS)).toContain(name);
    });
    it("contains sections", () => {
      expect(text).toContain("## ");
    });
  });
});
