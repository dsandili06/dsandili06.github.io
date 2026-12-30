import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WRITEUP_MARKS } from "@/data/writeupMarks";

const DIR = "src/data/writeups/";
const text = readdirSync(DIR)
  .filter((file) => file.endsWith(".md"))
  .map((file) => readFileSync(DIR + file, "utf8"))
  .join("\n");

describe("writeupMarks", () => {
  it("only has captures that are in the writeups, with the same shape", () => {
    for (const [id, { width, height }] of Object.entries(WRITEUP_MARKS)) {
      const own = new RegExp(`src="(/investigations/[^"]*/${id})"`).exec(text)?.[1];
      if (own) expect(existsSync(`public${own}`), id).toBe(true);
      else expect(text, id).toContain(`https://github.com/user-attachments/assets/${id}`);
      // One capture is written as `![alt](address)`, without its size.
      const size = new RegExp(`<img width="(\\d+)" height="(\\d+)"[^>]*${id}`).exec(text);
      if (!size) continue;
      const shown = Number(size[1]) / Number(size[2]);
      expect(Math.abs(shown / (width / height) - 1), id).toBeLessThan(0.05);
    }
  });

  it("has every mark inside its capture", () => {
    for (const [id, { width, height, marks }] of Object.entries(WRITEUP_MARKS)) {
      expect(marks.length, id).toBeGreaterThan(0);
      for (const [left, top, right, bottom] of marks) {
        expect(left >= 0 && top >= 0 && left < right && top < bottom, id).toBe(true);
        expect(right <= width && bottom <= height, id).toBe(true);
      }
    }
  });
});
