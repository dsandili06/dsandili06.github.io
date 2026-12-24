import { useRef } from "react";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rollAngle, rollSeconds, useBadgeRoll } from "@/hooks/useBadgeRoll";

let notify: (entries: { target: Element; isIntersecting: boolean }[]) => void;
const disconnect = vi.fn();
let finish: () => void;

function mockMotion(reduced: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
}

function Rows() {
  const ref = useRef<HTMLUListElement>(null);
  useBadgeRoll(ref);
  return (
    <ul ref={ref}>
      {[1, 2].map((n) => (
        <li key={n} className="cert-row">
          <div className="cert-stage">
            <div className="cert-badge" />
          </div>
        </li>
      ))}
    </ul>
  );
}

beforeEach(() => {
  mockMotion(false);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof notify) {
        notify = callback;
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = disconnect;
    },
  );
  const finished = new Promise<void>((resolve) => (finish = resolve));
  HTMLElement.prototype.getAnimations = () => [{ finished } as unknown as Animation];
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  delete (HTMLElement.prototype as Partial<HTMLElement>).getAnimations;
});

describe("useBadgeRoll", () => {
  it("turns once per circumference travelled", () => {
    expect(rollAngle(Math.PI * 100, 100)).toBeCloseTo(360);
    expect(rollAngle(500, 0)).toBe(0);
  });

  it("keeps the duration within limits", () => {
    expect(rollSeconds(0)).toBe(0.9);
    expect(rollSeconds(5000)).toBe(1.35);
  });

  it("waits, rolls when seen and leaves the row clean at the end", async () => {
    const { container } = render(<Rows />);
    const rows = [...container.querySelectorAll<HTMLElement>(".cert-row")];
    expect(rows.map((row) => row.dataset.roll)).toEqual(["ready", "ready"]);

    notify([{ target: rows[0], isIntersecting: true }]);
    expect(rows.map((row) => row.dataset.roll)).toEqual(["run", "ready"]);

    await act(async () => {
      finish();
      await Promise.resolve();
    });
    expect(rows[0]).not.toHaveAttribute("data-roll");
  });

  it("staggers the rows that are seen together", () => {
    const { container } = render(<Rows />);
    const rows = [...container.querySelectorAll<HTMLElement>(".cert-row")];
    notify(rows.map((target) => ({ target, isIntersecting: true })));
    expect(rows.map((row) => row.style.getPropertyValue("--wait"))).toEqual(["0ms", "160ms"]);
  });

  it("does nothing with reduced motion", () => {
    mockMotion(true);
    const { container } = render(<Rows />);
    expect(container.querySelector("[data-roll]")).toBeNull();
  });

  it("cleans up on unmount", () => {
    render(<Rows />).unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
