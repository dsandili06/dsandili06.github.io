import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EvidenceCamera } from "@/components/features/writeups/EvidenceCamera";
import type { MarkedCapture } from "@/data/writeupMarks";

const CAPTURE: MarkedCapture = {
  width: 1600,
  height: 900,
  marks: [
    [100, 100, 300, 130],
    [900, 600, 1100, 640],
  ],
};

let arrive: () => void;
let disconnected: number;

function setup(capture = CAPTURE) {
  const onOpen = vi.fn();
  const { container, unmount } = render(
    <EvidenceCamera src="/a.png" alt="Consola" capture={capture} onOpen={onOpen} />,
  );
  act(() => {
    fireEvent.load(screen.getByRole("img", { name: "Consola" }));
  });
  return { onOpen, unmount, view: container.querySelector<HTMLElement>(".camera-capture")! };
}

const pressed = () => screen.getByRole("button", { pressed: true }).textContent;
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("EvidenceCamera", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    disconnected = 0;
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(450);
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          arrive = () => act(() => callback([{ isIntersecting: true }]));
        }
        observe() {}
        disconnect() {
          disconnected++;
        }
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("is seen whole and then goes to each mark", () => {
    const { view } = setup();
    expect(pressed()).toBe("Entera");
    expect(view).toHaveStyle({ transform: "translate(0.0px, 0.0px) scale(0.5000)" });

    arrive();
    wait(800);
    expect(pressed()).toBe("Marca 1");
    expect(view).toHaveAttribute("data-mark");
    expect(view.style.transform).not.toContain("scale(0.5000)");
    wait(2900);
    expect(pressed()).toBe("Marca 2");
    wait(10000);
    expect(pressed()).toBe("Marca 2");
  });

  it("stays where the reader chooses", () => {
    setup();
    arrive();
    wait(800);
    fireEvent.click(screen.getByRole("button", { name: "Entera" }));
    wait(10000);
    expect(pressed()).toBe("Entera");
    fireEvent.click(screen.getByRole("button", { name: "Marca 1" }));
    wait(10000);
    expect(pressed()).toBe("Marca 1");
  });

  it("does not start the trip if the reader chose first", () => {
    setup();
    arrive();
    fireEvent.click(screen.getByRole("button", { name: "Marca 2" }));
    wait(10000);
    expect(pressed()).toBe("Marca 2");
  });

  it.each([false, true])("keeps a view chosen before the capture arrives (still: %s)", (still) => {
    const preference = { ...window.matchMedia(""), matches: still };
    vi.stubGlobal("matchMedia", () => preference);
    arrive = () => {};
    render(<EvidenceCamera src="/a.png" alt="Consola" capture={CAPTURE} onOpen={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Marca 2" }));
    fireEvent.load(screen.getByRole("img", { name: "Consola" }));
    arrive();
    wait(10000);
    expect(pressed()).toBe("Marca 2");
  });

  it("goes along a mark that is wider than the frame", () => {
    const { view } = setup({ width: 1900, height: 900, marks: [[50, 300, 1800, 330]] });
    arrive();
    wait(800);
    expect(view).toHaveAttribute("data-travels", "to");
    const start = view.style.transform;
    wait(2100);
    expect(view).toHaveAttribute("data-travels", "along");
    expect(view.style.transform).not.toBe(start);
    expect(pressed()).toBe("Marca");
  });

  it("starts at the first mark and stays still with reduced motion", () => {
    const reduced = { ...window.matchMedia(""), matches: true };
    vi.stubGlobal("matchMedia", () => reduced);
    const { view } = setup();
    expect(pressed()).toBe("Marca 1");
    expect(view).not.toHaveAttribute("data-travels");
    wait(10000);
    expect(pressed()).toBe("Marca 1");
  });

  it("opens the capture in large, and leaves nothing running when it goes", () => {
    const { onOpen, unmount } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Ampliar imagen: Consola" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    arrive();
    unmount();
    expect(disconnected).toBeGreaterThan(0);
    expect(vi.getTimerCount()).toBe(0);
  });
});
