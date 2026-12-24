import { describe, expect, it } from "vitest";
import { cardPosition } from "@/hooks/useCursorCard";

const card = { width: 480, height: 266 };
const viewport = { width: 1440, height: 900 };

describe("cardPosition", () => {
  it("goes below and to the right of the pointer", () => {
    expect(cardPosition({ x: 200, y: 300 }, { top: 200, bottom: 260 }, card, viewport)).toEqual({
      x: 220,
      y: 320,
    });
  });

  it("starts after the text being read", () => {
    expect(cardPosition({ x: 200, y: 210 }, { top: 200, bottom: 280 }, card, viewport).y).toBe(288);
  });

  it("changes sides near the right and bottom edges, without covering the text", () => {
    const at = cardPosition({ x: 1300, y: 820 }, { top: 780, bottom: 850 }, card, viewport);
    expect(at.x + card.width).toBeLessThan(1300);
    expect(at.y + card.height).toBeLessThan(780);
  });

  it("never leaves a narrow window sideways", () => {
    const at = cardPosition({ x: 300, y: 300 }, { top: 200, bottom: 260 }, card, {
      width: 600,
      height: 900,
    });
    expect(at.x).toBeGreaterThanOrEqual(16);
    expect(at.x + card.width).toBeLessThanOrEqual(584);
  });
});
