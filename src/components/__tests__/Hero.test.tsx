import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/sections/Hero";

import { CONTACT, SITE } from "@/data/site";

describe("Hero", () => {
  it("introduces the person, the role and the summary", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Santiago Sandili");
    expect(screen.getByText("Analista de seguridad L1, Blue Team")).toBeInTheDocument();
    expect(screen.getByText(SITE.description)).toBeInTheDocument();
  });

  it("introduces the person and leaves the honeypot to its own section", () => {
    const { container } = render(<Hero />);
    expect(container).not.toHaveTextContent(/honeypot|ti-pot/i);
  });

  it("leads to the investigations first and to the CV second", () => {
    render(<Hero />);
    const work = screen.getByRole("link", { name: "Ver investigaciones" });
    const cv = screen.getByRole("link", { name: "Descargar CV (PDF)" });
    expect(work).toHaveAttribute("href", "#investigaciones");
    expect(cv).toHaveAttribute("href", CONTACT.cv);
    expect(cv).toHaveAttribute("download");
    expect(work.compareDocumentPosition(cv) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("points to the certifications without duplicating them", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "CompTIA Security+ y SAL1" })).toHaveAttribute(
      "href",
      "#formacion",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
