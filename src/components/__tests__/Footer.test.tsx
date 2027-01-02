import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";
import { CONTACT } from "@/data/site";

describe("Footer", () => {
  it("shows identity, role and copyright", () => {
    render(<Footer />);
    expect(screen.getByText("Santiago Daniel Sandili")).toBeInTheDocument();
    expect(screen.getByText(/Analista de seguridad L1, Blue Team.*© \d{4}$/)).toBeInTheDocument();
  });

  it("shows the current year", () => {
    vi.useFakeTimers({ now: new Date(2031, 5, 1) });
    try {
      render(<Footer />);
      expect(screen.getByText(/© 2031$/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("links to profiles, email, CV and top with safe attributes", () => {
    render(<Footer />);

    for (const [name, href] of [
      ["LinkedIn", CONTACT.linkedin],
      ["GitHub", CONTACT.github],
    ] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      `mailto:${CONTACT.email}`,
    );
    const cv = screen.getByRole("link", { name: "CV" });
    expect(cv).toHaveAttribute("href", CONTACT.cv);
    expect(cv).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: "Volver arriba" })).toHaveAttribute("href", "#top");
  });

  it("leaves out the contact links when the page already ends with them", () => {
    render(<Footer compact />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Volver arriba" })).toBeInTheDocument();
  });
});
