import { describe, expect, it } from "vitest";
import {
  ATTACK_TECHNIQUES,
  AWS_REGIONS,
  createSeeds,
  HERO_SHAPES,
  MESSAGES_GLOBE,
  placeNoise,
  storyProgress,
  TI_POT_SHAPES,
  type Point,
} from "@/components/fx/signalShapes";
import { TI_POT } from "@/data/tiPot";

const ALL_SHAPES = [...HERO_SHAPES, ...TI_POT_SHAPES, MESSAGES_GLOBE];
const COUNT = 1500;
const seeds = createSeeds(COUNT);

function points(id: string, time: number): Point[] {
  const shape = ALL_SHAPES.find((candidate) => candidate.id === id)!;
  return seeds.map((seed, i) => {
    const out: Point = { x: 0, y: 0, size: 0, alpha: 0, tone: 0 };
    shape.place(i, COUNT, seed, time, out);
    return out;
  });
}

describe("signalShapes", () => {
  it("has one drawing for the hero, and one for ti-pot, each finding and the ATT&CK coverage", () => {
    expect(HERO_SHAPES).toHaveLength(1);
    expect(TI_POT_SHAPES).toHaveLength(TI_POT.highlights.length + 2);
  });

  it("starts from noise spread over the whole canvas", () => {
    const out: Point = { x: 0, y: 0, size: 0, alpha: 0, tone: 0 };
    const xs = seeds.map((seed) => (placeNoise(seed, 0, out), out.x));
    expect(Math.min(...xs)).toBeLessThan(-0.9);
    expect(Math.max(...xs)).toBeGreaterThan(0.9);
  });

  it("shows the messages landing inside the visible part of the horizon", () => {
    const arrivals = points("mensajes", 0).filter((point) => point.tone === 3 && point.alpha > 0);
    expect(arrivals.length).toBeGreaterThan(20);
    const { scale, cy } = MESSAGES_GLOBE.frame!(1440, 480);
    const target = arrivals.reduce((sum, point) => sum + point.y, 0) / arrivals.length;
    expect(cy + target * scale).toBeGreaterThan(0);
    expect(cy + target * scale).toBeLessThan(480);
  });

  it.each(ALL_SHAPES.map((shape) => shape.id))("keeps %s inside the canvas", (id) => {
    for (const time of [0, 3.7, 120]) {
      for (const { x, y, size, alpha } of points(id, time)) {
        expect(Math.abs(x)).toBeLessThanOrEqual(1);
        expect(Math.abs(y)).toBeLessThanOrEqual(1);
        expect(size).toBeGreaterThan(0);
        expect(alpha).toBeGreaterThanOrEqual(0);
        expect(alpha).toBeLessThanOrEqual(1);
      }
    }
  });

  it("never lets an AWS request past the barrier", () => {
    const requests = points("aws", 8).filter((point) => point.tone === 2);
    expect(Math.max(...requests.map((p) => Math.hypot(p.x, p.y)))).toBeLessThan(0.6);
  });

  it("draws the figures quoted in the text", () => {
    expect(AWS_REGIONS).toBe(16);
    expect(ATTACK_TECHNIQUES).toBe(44);
  });

  it("maps the scroll position to a step, clamped at both ends", () => {
    const centers = [100, 300, 700];
    expect(storyProgress(centers, 0)).toBe(0);
    expect(storyProgress(centers, 200)).toBe(0.5);
    expect(storyProgress(centers, 300)).toBe(1);
    expect(storyProgress(centers, 500)).toBe(1.5);
    expect(storyProgress(centers, 9000)).toBe(2);
    expect(storyProgress([], 10)).toBe(0);
  });
});
