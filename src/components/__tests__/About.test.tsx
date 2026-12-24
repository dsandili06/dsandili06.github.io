import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";

describe("About", () => {
  it("shows the bio and the role sought", () => {
    render(<About />);
    expect(screen.getByText(/^Mi interés por la informática nació/)).toBeInTheDocument();
    expect(screen.getByText(/primera experiencia profesional en un SOC/)).toBeInTheDocument();
  });

  it("shows the portrait", () => {
    render(<About />);
    expect(screen.getByAltText("Retrato de Santiago Daniel Sandili")).toHaveAttribute(
      "src",
      "/profile.webp",
    );
  });
});
