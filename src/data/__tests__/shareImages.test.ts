import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE } from "@/data/site";
import { listPrerenderPages } from "../../../scripts/prerenderRoutes";

const PUBLIC = resolve(process.cwd(), "public");
const images = [SITE.image, ...listPrerenderPages().map(({ meta }) => meta.image)];
const files = images.map((image) => image.replace(SITE.url, ""));

describe("pictures of the shared links", () => {
  it("gives every page its own", () => {
    expect(new Set(files).size).toBe(files.length);
  });

  it.each(files)("has %s (if not, run `node scripts/generate-og.mjs`)", (file) => {
    const path = resolve(PUBLIC, file);
    expect(existsSync(path)).toBe(true);
    // The size of a PNG is in its first bytes.
    const png = readFileSync(path);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)].map(String)).toEqual([
      SITE.imageWidth,
      SITE.imageHeight,
    ]);
  });

  it("keeps none that no page uses", () => {
    expect(readdirSync(resolve(PUBLIC, "og")).sort()).toEqual(
      files.map((file) => file.replace("og/", "")).sort(),
    );
  });
});
