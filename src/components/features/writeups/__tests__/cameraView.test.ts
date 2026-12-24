import { describe, expect, it } from "vitest";
import { isLong, markView, wholeView, type View } from "@/components/features/writeups/cameraView";
import { WRITEUP_MARKS, type Mark } from "@/data/writeupMarks";

const DESKTOP = { width: 850, height: 470 };
const PHONE = { width: 390, height: 289 };

const onScreen = ({ x, y, scale }: View, [left, top, right, bottom]: Mark) => ({
  left: x + left * scale,
  top: y + top * scale,
  right: x + right * scale,
  bottom: y + bottom * scale,
});

describe("cameraView", () => {
  it("shows the whole capture in the center of the frame", () => {
    const view = wholeView({ width: 800, height: 600 }, { width: 1600, height: 800 });
    expect(view).toEqual({ x: 0, y: 100, scale: 0.5 });
  });

  it("goes to a mark without showing the outside of the capture", () => {
    const capture = { width: 1600, height: 900 };
    const view = markView(DESKTOP, capture, [0, 0, 200, 40]);
    expect(view.x).toBe(0);
    expect(view.y).toBe(0);
    expect(view.scale).toBeGreaterThan(wholeView(DESKTOP, capture).scale);
  });

  it("goes along a mark that does not fit in a size that can be read", () => {
    const capture = { width: 1900, height: 900 };
    const mark: Mark = [100, 300, 1500, 330];
    expect(isLong(PHONE, capture, mark)).toBe(true);
    const start = onScreen(markView(PHONE, capture, mark), mark);
    const end = onScreen(markView(PHONE, capture, mark, true), mark);
    expect(start.left).toBeGreaterThanOrEqual(0);
    expect(start.right).toBeGreaterThan(PHONE.width);
    expect(end.left).toBeLessThan(0);
    expect(end.right).toBeLessThanOrEqual(PHONE.width);
  });

  it("goes down a mark that is taller than the frame", () => {
    const capture = { width: 1900, height: 900 };
    const mark: Mark = [600, 60, 740, 860];
    const start = onScreen(markView(DESKTOP, capture, mark), mark);
    const end = onScreen(markView(DESKTOP, capture, mark, true), mark);
    expect(isLong(DESKTOP, capture, mark)).toBe(true);
    expect(start.top).toBeGreaterThanOrEqual(0);
    expect(start.bottom).toBeGreaterThan(DESKTOP.height);
    expect(end.bottom).toBeLessThanOrEqual(DESKTOP.height);
    expect(start.left).toBeCloseTo(end.left);
  });

  it.each([
    ["desktop", DESKTOP],
    ["phone", PHONE],
  ])("keeps every mark of the writeups in view on %s", (_, frame) => {
    for (const [id, { marks, ...capture }] of Object.entries(WRITEUP_MARKS)) {
      for (const mark of marks) {
        const start = onScreen(markView(frame, capture, mark), mark);
        const end = isLong(frame, capture, mark)
          ? onScreen(markView(frame, capture, mark, true), mark)
          : start;
        expect(start.left, id).toBeGreaterThanOrEqual(-1);
        expect(end.right, id).toBeLessThanOrEqual(frame.width + 1);
        expect(start.top, id).toBeGreaterThanOrEqual(-1);
        expect(end.bottom, id).toBeLessThanOrEqual(frame.height + 1);
      }
    }
  });
});
