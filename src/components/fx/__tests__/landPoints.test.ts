import { describe, expect, it } from "vitest";
import { createLandPoints, isLand, toVector } from "@/components/fx/landPoints";

describe("landPoints", () => {
  it.each([
    ["Madrid", -3.7, 40.4],
    ["Córdoba", -64, -31],
    ["Nairobi", 37, -1],
    ["Delhi", 77, 28],
    ["Alice Springs", 134, -24],
  ])("puts %s on land", (_name, lon, lat) => {
    expect(isLand(lon, lat)).toBe(true);
  });

  it.each([
    ["the Atlantic", -35, 25],
    ["the Pacific", -150, 0],
    ["the Indian Ocean", 80, -20],
    ["the Mediterranean", 18, 35],
    ["the Caspian Sea", 51, 41],
  ])("leaves %s empty", (_name, lon, lat) => {
    expect(isLand(lon, lat)).toBe(false);
  });

  it("returns points on the unit sphere", () => {
    const points = createLandPoints(2000);
    expect(points.length).toBeGreaterThan(400);
    for (const { x, y, z } of points) expect(Math.hypot(x, y, z)).toBeCloseTo(1);
  });

  it("points longitude 0 at the viewer and north up", () => {
    expect(toVector(0, 0).z).toBeCloseTo(1);
    expect(toVector(0, 90).y).toBeCloseTo(-1);
  });
});
