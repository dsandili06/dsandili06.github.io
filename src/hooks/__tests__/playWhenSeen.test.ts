import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playWhenSeen, rememberBuilt } from "@/hooks/playWhenSeen";

const OPTIONS = { name: "roll", stagger: 0, threshold: 0.5 };

/** An element with its top at that height of the window. */
function elementAt(top: number): HTMLElement {
  const element = document.createElement("div");
  element.getBoundingClientRect = () => ({ top, bottom: top + 100 }) as DOMRect;
  document.body.append(element);
  return element;
}

beforeEach(() => {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("playWhenSeen", () => {
  it("hides what waits for its entrance", () => {
    const element = elementAt(100);
    playWhenSeen([element], OPTIONS);
    expect(element.dataset.roll).toBe("ready");
  });

  it("leaves in place what the visitor was reading before React started", () => {
    const [passed, read, below] = [-300, 100, window.innerHeight + 50].map(elementAt);
    rememberBuilt(document.body);
    playWhenSeen([passed, read, below], OPTIONS);

    expect(read).not.toHaveAttribute("data-roll");
    expect(passed.dataset.roll).toBe("ready");
    expect(below.dataset.roll).toBe("ready");
  });
});
