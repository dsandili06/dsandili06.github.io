import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";

describe("About", () => {
  it("shows the bio and leaves the role sought to the hero", () => {
    render(<About />);
    expect(screen.getByText(/^Mi interés por la informática nació/)).toBeInTheDocument();
    expect(screen.getByText(/más allá de la alerta\.$/)).toBeInTheDocument();
    expect(screen.queryByText(/primera experiencia profesional/)).not.toBeInTheDocument();
  });

  it("shows the portrait", () => {
    render(<About />);
    expect(screen.getByAltText("Retrato de Santiago Daniel Sandili")).toHaveAttribute(
      "src",
      "/profile.webp",
    );
  });
});
