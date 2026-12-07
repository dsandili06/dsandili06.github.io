import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useActiveHeading } from "@/hooks/useActiveHeading";

function Probe() {
  const active = useActiveHeading(["a", "b", "c"]);
  return (
    <>
      <div id="a" />
      <div id="b" />
      <div id="c" />
      <output data-testid="active">{active ?? ""}</output>
    </>
  );
}

describe("useActiveHeading", () => {
  const tops: Record<string, number> = {};

  beforeEach(() => {
    tops.a = 200;
    tops.b = 300;
    tops.c = 400;
    // Run rAF callbacks synchronously so each scroll update is observable.
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    // Keep the page "not at bottom" under jsdom (scrollHeight is 0 there).
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 5000,
    });
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      const top = tops[this.id] ?? 0;
      return {
        top,
        bottom: top + 100,
        left: 0,
        right: 800,
        width: 800,
        height: 100,
        x: 0,
        y: top,
        toJSON: () => ({}),
      };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (document.documentElement as unknown as Record<string, unknown>).scrollHeight;
  });

  it("falls back to the first id when no heading has been reached", () => {
    render(<Probe />);
    expect(screen.getByTestId("active")).toHaveTextContent("a");
  });

  it("selects the last heading whose top is above the offset after scrolling", () => {
    render(<Probe />);
    tops.a = -500;
    tops.b = 50;
    tops.c = 900;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(screen.getByTestId("active")).toHaveTextContent("b");
  });

  it("follows a large jump past several headings", () => {
    render(<Probe />);
    tops.a = -900;
    tops.b = -400;
    tops.c = -10;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(screen.getByTestId("active")).toHaveTextContent("c");
  });
});
