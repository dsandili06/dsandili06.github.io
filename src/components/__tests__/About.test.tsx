import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { About } from "@/components/sections/About";
import { STACK_GROUPS } from "@/data/stack";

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

  it("lists every tool of a group together", () => {
    render(<About />);
    for (const { title, tools } of STACK_GROUPS) {
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText(tools.join(", "))).toBeInTheDocument();
    }
    expect(screen.queryByText(/También/)).not.toBeInTheDocument();
  });
});
