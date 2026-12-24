import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Contacto } from "@/components/sections/Contacto";
import { CONTACT } from "@/data/site";

describe("Contacto", () => {
  it("states availability, location, work mode and response time", () => {
    render(<Contacto />);
    expect(
      screen.getByText(/disponible.*SOC.*Tucumán, Argentina.*remoto o híbrido.*24 horas/),
    ).toBeInTheDocument();
  });

  it("links the channels with the right targets", () => {
    render(<Contacto />);
    for (const [name, href] of [
      [/LinkedIn/, CONTACT.linkedin],
      [/GitHub/, CONTACT.github],
    ] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer noopener");
    }
    const email = screen.getByRole("link", { name: /^Correo/ });
    expect(email).toHaveAttribute("href", `mailto:${CONTACT.email}`);
    expect(email).not.toHaveAttribute("target");
  });

  it("ends with the CV download", () => {
    render(<Contacto />);
    const cv = screen.getAllByRole("link").at(-1)!;
    expect(cv).toHaveAccessibleName(/^CV\s*Descargar en PDF$/);
    expect(cv).toHaveAttribute("href", CONTACT.cv);
    expect(cv).toHaveAttribute("download");
  });
});
