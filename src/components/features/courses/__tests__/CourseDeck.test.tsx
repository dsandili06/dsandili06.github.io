import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CourseDeck } from "@/components/features/courses/CourseDeck";
import { COURSES_BY_DATE } from "@/data/courses";
import { riffleIndex } from "@/hooks/useRiffle";
import { captureModalRequests } from "@/test/modalRequests";

const LAST = COURSES_BY_DATE.length - 1;

function renderDeck() {
  render(<CourseDeck />);
  const stack = document.querySelector<HTMLElement>(".course-stack")!;
  const width = COURSES_BY_DATE.length * 10;
  vi.spyOn(stack, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, width, 100));
  return { stack, slider: screen.getByRole("slider", { name: "Elegir un curso" }) };
}
const activeSheets = () => document.querySelectorAll("[data-active]");
const at = (index: number) => ({ clientX: index * 10 + 5 });

describe("CourseDeck", () => {
  let capture: ReturnType<typeof captureModalRequests>;
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", undefined);
    capture = captureModalRequests();
  });
  afterEach(() => {
    capture.stop();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows every certificate and rests on the SOC L1 Path", () => {
    const { slider } = renderDeck();
    expect(document.querySelectorAll(".course-sheet")).toHaveLength(COURSES_BY_DATE.length);
    expect(slider).toHaveAttribute("aria-valuetext", "SOC L1 Path, TryHackMe");
    expect(screen.getByText("TryHackMe, 27/02/2026, 65 h 29 min")).toBeInTheDocument();
  });

  it("brings the certificate under the pointer to the front", () => {
    const { stack } = renderDeck();
    fireEvent.pointerMove(stack, at(0));
    expect(screen.getByText(COURSES_BY_DATE[0].title)).toBeInTheDocument();
    fireEvent.pointerMove(stack, { clientX: 99999 });
    expect(screen.getByText(COURSES_BY_DATE[LAST].title)).toBeInTheDocument();
    expect(activeSheets()).toHaveLength(1);
  });

  it("opens a certificate only when it was already in front", () => {
    const { stack } = renderDeck();
    fireEvent.pointerDown(stack, at(3));
    fireEvent.click(stack, at(3));
    expect(capture.requests).toHaveLength(0);

    fireEvent.pointerDown(stack, at(3));
    fireEvent.click(stack, at(3));
    expect(capture.requests).toEqual([{ type: "cert", id: `curso-${COURSES_BY_DATE[3].n}` }]);
  });

  it("works from the keyboard", () => {
    const { slider } = renderDeck();
    fireEvent.change(slider, { target: { value: "1" } });
    expect(screen.getByText(COURSES_BY_DATE[1].title)).toBeInTheDocument();
    fireEvent.keyDown(slider, { key: "Enter" });
    expect(capture.requests).toEqual([{ type: "cert", id: `curso-${COURSES_BY_DATE[1].n}` }]);
  });

  it("leafs from one end to the resting place without going past it", () => {
    expect(riffleIndex(20, 6, 0)).toBe(20);
    expect(riffleIndex(20, 6, 400)).toBeLessThan(20);
    expect(riffleIndex(20, 6, 99999)).toBe(6);
  });
});
