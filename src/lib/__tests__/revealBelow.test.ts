import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revealWith } from "@/lib/revealBelow";
import { scrollPage } from "@/lib/scrollPage";

const HEADER = 64;
const WINDOW = 700;

/** An element from `top` to `bottom` of the window. */
function box(top: number, bottom: number): HTMLElement {
  const element = document.createElement("div");
  element.getBoundingClientRect = () => new DOMRect(0, top, 300, bottom - top);
  return element;
}

let scrollTo: ReturnType<typeof vi.fn>;

beforeEach(() => {
  scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("innerHeight", WINDOW);
  document.documentElement.style.setProperty("scroll-padding-top", `${HEADER}px`);
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("style");
  delete (window as { __lenis?: unknown }).__lenis;
});

describe("revealWith", () => {
  it("brings in the whole panel", () => {
    revealWith(box(500, 540), box(540, 900));
    expect(scrollTo).toHaveBeenCalledWith({ top: 220, behavior: "smooth" });
  });

  it("does not move the page when the panel is already on screen", () => {
    revealWith(box(100, 140), box(140, 500));
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("keeps the owner below the header when the panel is taller than the window", () => {
    revealWith(box(300, 340), box(340, 1500));
    expect(scrollTo).toHaveBeenCalledWith({ top: 300 - HEADER, behavior: "smooth" });
    scrollTo.mockClear();
    revealWith(box(HEADER, 100), box(100, 1500));
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe("scrollPage", () => {
  it("goes through Lenis when it runs, also for a jump", () => {
    const lenis = { scrollTo: vi.fn() };
    (window as { __lenis?: unknown }).__lenis = lenis;
    scrollPage(120);
    expect(lenis.scrollTo).toHaveBeenLastCalledWith(120, { immediate: false });
    scrollPage(80, { instant: true });
    expect(lenis.scrollTo).toHaveBeenLastCalledWith(80, { immediate: true });
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("jumps with reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    scrollPage(120);
    expect(scrollTo).toHaveBeenCalledWith({ top: 120, behavior: "auto" });
  });
});
