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

  it("opens each question without closing the others, and the closed ones cannot take the focus", () => {
    render(<Proyectos />);
    const question = (index: number) =>
      screen.getByRole("button", { name: new RegExp(scripts[index].name) });
    const panel = (index: number) =>
      document.getElementById(question(index).getAttribute("aria-controls")!)!;

    expect(question(0)).toHaveAttribute("aria-expanded", "true");
    expect(panel(0)).not.toHaveAttribute("inert");
    expect(panel(1)).toHaveAttribute("inert");

    // If the first one closed, the second one would move up and away from the visitor.
    fireEvent.click(question(1));
    expect(question(0)).toHaveAttribute("aria-expanded", "true");
    expect(panel(0)).not.toHaveAttribute("inert");
    expect(panel(1)).not.toHaveAttribute("inert");
    expect(panel(1)).toHaveTextContent(scripts[1].command);

    fireEvent.click(question(1));
    expect(question(1)).toHaveAttribute("aria-expanded", "false");
    expect(panel(1)).toHaveAttribute("inert");
  });
});
