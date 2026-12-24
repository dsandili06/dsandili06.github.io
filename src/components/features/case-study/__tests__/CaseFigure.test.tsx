import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { CaseFigure } from "@/components/features/case-study/CaseFigure";
import { BEDROCK_CALLS, TI_POT } from "@/data/tiPot";

const CASES = [
  "proxy-socks",
  "escape-al-host",
  "mirai",
  "key-de-aws",
  "llmjacking",
  "toma-de-redis",
  "detector",
];

/** Points of a row drawn as a dashed line: `M<start> <y>H<end>` with a dash per point. */
function pointsIn(drawing: Element) {
  const rows = [...drawing.querySelectorAll('path[stroke-linecap="round"]')];
  return rows.reduce((total, row) => {
    const [, start, end] = /^M([\d.]+) [\d.]+H([\d.]+)$/.exec(row.getAttribute("d")!)!;
    const step = Number(row.getAttribute("stroke-dasharray")!.split(" ")[1]) + 0.01;
    return total + Math.floor((Number(end) - Number(start)) / step) + 1;
  }, 0);
}

describe("CaseFigure", () => {
  beforeEach(() => vi.stubGlobal("IntersectionObserver", undefined));
  afterEach(() => vi.unstubAllGlobals());

  it("has a drawing with a name for every real case, for wide and narrow screens", () => {
    const ids = JSON.stringify(TI_POT);
    for (const id of CASES) {
      expect(ids).toContain(`"${id}"`);
      const { unmount } = render(<CaseFigure id={id} />);
      const figure = screen.getByRole("img");
      expect(figure).toHaveAccessibleName(/\w+ .+\./);
      expect(figure.querySelectorAll("svg")).toHaveLength(2);
      unmount();
    }
  });

  it("draws nothing for a piece of the system", () => {
    const { container } = render(<CaseFigure id="no-es-un-caso" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("draws one point every 10 calls to Bedrock", () => {
    render(<CaseFigure id="llmjacking" />);
    const expected = BEDROCK_CALLS.reduce((total, calls) => total + Math.round(calls / 10), 0);
    for (const drawing of screen.getByRole("img").querySelectorAll("svg")) {
      expect(pointsIn(drawing)).toBe(expected);
    }
    expect(screen.getByRole("img")).toHaveAccessibleName(/1\.104 llamadas.+98 llamadas/);
  });

  it("counts for the detector only what is known: 25 tests and six differences", () => {
    render(<CaseFigure id="detector" />);
    for (const drawing of screen.getByRole("img").querySelectorAll("svg")) {
      const cells = [...drawing.querySelectorAll("path")].filter((path) =>
        path.getAttribute("d")!.endsWith("z"),
      );
      expect(cells).toHaveLength(1);
      expect(cells[0].getAttribute("d")!.match(/M/g)).toHaveLength(25);
      expect(drawing.querySelectorAll('path[d$="v-22"]')).toHaveLength(6);
    }
  });

  it("is whole when it cannot know that it is seen", () => {
    render(<CaseFigure id="mirai" />);
    expect(screen.getByRole("img")).not.toHaveAttribute("data-trace");
  });
});
