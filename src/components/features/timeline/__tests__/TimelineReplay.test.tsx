import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { existsSync } from "node:fs";
import path from "node:path";
import { TimelineReplay } from "@/components/features/timeline/TimelineReplay";
import { INVESTIGATIONS } from "@/data/investigations";
import { TIMELINE_DRAWER } from "@/data/projects";

const { editor, images, seconds, writeup } = TIMELINE_DRAWER;
const picture = () => screen.getByRole("img", { name: /Línea de tiempo de Tomcat Takeover/ });
const source = () => document.querySelector("source")!;

describe("TimelineReplay", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is still until the visitor plays it, and then goes back to the still picture", () => {
    render(<TimelineReplay project={TIMELINE_DRAWER} />);
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.webp`);
    expect(source()).toHaveAttribute("srcset", `${images.landscape.src}.webp`);

    fireEvent.click(screen.getByRole("button", { name: "Ver el ataque en orden" }));
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.svg?1`);
    expect(source()).toHaveAttribute("srcset", `${images.landscape.src}.svg?1`);

    // The time counts from when the picture arrives.
    act(() => {
      vi.advanceTimersByTime(seconds * 1000);
    });
    expect(screen.getByRole("button", { name: "Detener" })).toBeInTheDocument();
    fireEvent.load(picture());
    act(() => {
      vi.advanceTimersByTime(seconds * 1000);
    });
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.webp`);
  });

  it("can be stopped, and starts again from the beginning", () => {
    render(<TimelineReplay project={TIMELINE_DRAWER} />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.load(picture());
    fireEvent.click(button);
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.webp`);
    fireEvent.click(button);
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.svg?2`);
  });

  it("shows the still picture when the moving one does not arrive", () => {
    render(<TimelineReplay project={TIMELINE_DRAWER} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.error(picture());
    expect(picture()).toHaveAttribute("src", `${images.portrait.src}.webp`);
  });

  it("has every file and the writeup of its case", () => {
    for (const { src } of Object.values(images)) {
      for (const type of ["webp", "svg"]) {
        expect(existsSync(path.resolve("public", `.${src}.${type}`))).toBe(true);
      }
    }
    for (const { src } of [editor.landscape, editor.portrait]) {
      expect(existsSync(path.resolve("public", `.${src}.webp`))).toBe(true);
    }
    expect(INVESTIGATIONS.map(({ slug }) => slug)).toContain(writeup);
  });
});
