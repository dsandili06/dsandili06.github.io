import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Proyectos } from "@/components/sections/Proyectos";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

const { title, href, detector, scripts } = BLUETEAM_SCRIPTS;

describe("Proyectos", () => {
  it("links the repository and every script in a safe new tab", () => {
    render(<Proyectos />);
    expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    for (const [name, target] of [
      [`repositorio de ${title}`, href],
      [`código de ${detector.name}`, detector.href],
      ...scripts.map((script) => [`código de ${script.name}`, script.href]),
    ]) {
      const link = screen.getByRole("link", { name: new RegExp(name) });
      expect(link).toHaveAttribute("href", target);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer");
    }
  });

  it("says that part of the rules of the script are left out", () => {
    render(<Proyectos />);
    expect(screen.getByText(/Son 12 de las 16 reglas del script\. Las otras 4/)).toBeVisible();
  });

  const question = (index: number) => screen.getAllByRole("tab")[index];
  const panel = (index: number) =>
    document.getElementById(question(index).getAttribute("aria-controls")!)!;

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
