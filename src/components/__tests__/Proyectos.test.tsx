import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Proyectos } from "@/components/sections/Proyectos";
import { BLUETEAM_SCRIPTS, TIMELINE_DRAWER } from "@/data/projects";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

const { title, href, detector, scripts } = BLUETEAM_SCRIPTS;
const matchMedia = window.matchMedia.bind(window);

/** Makes true the media queries that contain one of the texts. */
const media = (...texts: string[]) =>
  vi.stubGlobal("matchMedia", (query: string) => ({
    ...matchMedia(query),
    matches: texts.some((text) => query.includes(text)),
  }));

function expectSafeLink(name: string, target: string) {
  const link = screen.getByRole("link", { name: new RegExp(name) });
  expect(link).toHaveAttribute("href", target);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noreferrer");
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Proyectos", () => {
  it("links the repository and the detector in a safe new tab", () => {
    render(<Proyectos />);
    expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    expectSafeLink(`repositorio de ${title}`, href);
    expectSafeLink(`código de ${detector.name}`, detector.href);
  });

  it("shows TimelineDrawer with the writeup of its case", () => {
    render(<Proyectos />);
    expect(
      screen.getByRole("heading", { level: 3, name: TIMELINE_DRAWER.heading }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: TIMELINE_DRAWER.editor.alt })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Leer el writeup" })).toBeInTheDocument();
    expectSafeLink(`repositorio de ${TIMELINE_DRAWER.title}`, TIMELINE_DRAWER.href);
  });

  it("says that part of the rules of the script are left out", () => {
    render(<Proyectos />);
    expect(screen.getByText(/Son 12 de las 16 reglas del script\. Las otras 4/)).toBeVisible();
  });
});

describe("Questions of the scripts on a wide screen", () => {
  beforeEach(() => media("min-width"));

  const question = (index: number) => screen.getAllByRole("tab")[index];
  const panel = (index: number) =>
    document.getElementById(question(index).getAttribute("aria-controls")!)!;

  it("links every script in a safe new tab", () => {
    render(<Proyectos />);
    for (const script of scripts) expectSafeLink(`código de ${script.name}`, script.href);
  });

  it("shows below the answer of the chosen question, and the others cannot take the focus", () => {
    render(<Proyectos />);
    expect(screen.getAllByRole("tab")).toHaveLength(scripts.length);
    scripts.forEach((script, index) => expect(question(index)).toHaveTextContent(script.question));
    expect(question(0)).toHaveAttribute("aria-selected", "true");
    expect(panel(0)).not.toHaveAttribute("inert");
    expect(panel(1)).toHaveAttribute("inert");

    fireEvent.click(question(1));
    expect(question(0)).toHaveAttribute("aria-selected", "false");
    expect(question(1)).toHaveAttribute("aria-selected", "true");
    expect(panel(0)).toHaveAttribute("inert");
    expect(panel(1)).not.toHaveAttribute("inert");
    expect(panel(1)).toHaveTextContent(scripts[1].command);
  });

  it("walks through the questions with the arrow keys, with one stop of the Tab key", () => {
    render(<Proyectos />);
    const last = scripts.length - 1;
    question(0).focus();
    fireEvent.keyDown(question(0), { key: "ArrowLeft" });
    expect(question(last)).toHaveFocus();
    expect(question(last)).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(question(last), { key: "ArrowRight" });
    expect(question(0)).toHaveFocus();
    fireEvent.keyDown(question(0), { key: "End" });
    expect(question(last)).toHaveFocus();
    const stops = screen.getAllByRole("tab").filter((tab) => tab.tabIndex === 0);
    expect(stops).toEqual([question(last)]);
  });
});

describe("Questions of the scripts on a small screen", () => {
  const group = () => screen.getByRole("group", { name: "Preguntas de una investigación" });
  const question = (index: number) => within(group()).getAllByRole("button")[index];
  const answers = () => within(group()).queryAllByRole("region");

  it("opens each answer right under its question, one at a time", () => {
    render(<Proyectos />);
    expect(question(0)).toHaveAttribute("aria-expanded", "true");
    expect(answers()).toEqual([question(0).nextElementSibling]);

    for (const [index, script] of [...scripts.entries()].reverse()) {
      fireEvent.click(question(index));
      expect(question(index)).toHaveTextContent(script.question);
      expect(within(group()).getAllByRole("button", { expanded: true })).toEqual([question(index)]);
      const [answer, ...others] = answers();
      expect(others).toEqual([]);
      expect(question(index).nextElementSibling).toBe(answer);
      expect(question(index)).toHaveAttribute("aria-controls", answer.id);
      expect(answer).toHaveTextContent(script.command);
      expectSafeLink(`código de ${script.name}`, script.href);
    }
  });

  it("closes the open answer, and works with Enter and Space", () => {
    render(<Proyectos />);
    fireEvent.click(question(0));
    expect(answers()).toEqual([]);
    expect(question(0)).toHaveAttribute("aria-expanded", "false");
    expect(question(0)).not.toHaveAttribute("aria-controls");

    fireEvent.keyDown(question(3), { key: "Enter" });
    expect(answers()).toEqual([question(3).nextElementSibling]);
    fireEvent.keyDown(question(3), { key: " " });
    expect(answers()).toEqual([]);
    fireEvent.keyDown(question(3), { key: "Tab" });
    expect(answers()).toEqual([]);
    expect(within(group()).getAllByRole("button")).toHaveLength(scripts.length);
    for (const stop of within(group()).getAllByRole("button")) expect(stop.tabIndex).toBe(0);
  });

  it("keeps the question in its place when the answer that closes was above it", () => {
    render(<Proyectos />);
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const tops = [500, 180];
    vi.spyOn(question(2), "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, tops.shift() ?? 500, 100, 40),
    );
    fireEvent.click(question(2));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: -320, behavior: "auto" });
  });

  it("tells Lenis where the page is, because some browsers move it on their own", () => {
    const lenis = { scrollTo: vi.fn() };
    vi.stubGlobal("__lenis", lenis);
    render(<Proyectos />);
    fireEvent.click(question(2));
    expect(lenis.scrollTo).toHaveBeenCalledExactlyOnceWith(window.scrollY, { immediate: true });
  });

  it("does not animate with reduced motion", () => {
    const animate = vi.spyOn(Element.prototype, "animate");
    render(<Proyectos />);
    fireEvent.click(question(1));
    expect(animate).toHaveBeenCalledTimes(1);
    media("reduce");
    fireEvent.click(question(2));
    expect(animate).toHaveBeenCalledTimes(1);
  });
});
