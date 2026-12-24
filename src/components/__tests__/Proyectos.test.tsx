import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Proyectos } from "@/components/sections/Proyectos";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

describe("Proyectos", () => {
  it("links the repository and every script in a safe new tab", () => {
    render(<Proyectos />);
    const { title, href, detector, scripts } = BLUETEAM_SCRIPTS;
    expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument();
    for (const [name, target] of [
      [`repositorio de ${title}`, href],
      [`código de ${detector.name}`, detector.href],
      ...scripts.map((script) => [script.name, script.href]),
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
});
