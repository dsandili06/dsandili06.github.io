import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Formacion } from "@/components/sections/Formacion";
import { STACK_GROUPS } from "@/data/stack";
import { CERTIFICATIONS } from "@/data/certifications";
import { COURSES } from "@/data/courses";
import { captureModalRequests } from "@/test/modalRequests";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("Formacion", () => {
  let capture: ReturnType<typeof captureModalRequests>;
  beforeEach(() => {
    capture = captureModalRequests();
  });
  afterEach(() => capture.stop());

  it("lists every certification with its score", () => {
    render(<Formacion />);
    for (const { title, score } of CERTIFICATIONS) {
      const row = screen.getByRole("heading", { name: title }).closest("li")!;
      if (score) expect(within(row).getByText(score)).toBeInTheDocument();
    }
  });

  it("opens the certificate of a certification without a review", () => {
    render(<Formacion />);
    fireEvent.click(
      screen.getByRole("button", { name: "Ver certificado de Google Cybersecurity" }),
    );
    expect(capture.requests).toEqual([{ type: "cert", id: "google" }]);
  });

  it.each([
    ["CompTIA Security+", "security-plus"],
    ["SAL1 (Security Analyst L1)", "sal1"],
  ])("links %s to the page of its review", (title, slug) => {
    render(<Formacion />);
    expect(
      screen.getByRole("link", { name: `Ver certificado y reseña de ${title}` }),
    ).toHaveAttribute("href", `/certificaciones/${slug}`);
  });

  it("marks the certification in progress and offers no certificate for it", () => {
    render(<Formacion />);
    const row = screen.getByRole("heading", { name: /CySA\+/ }).closest("li")!;
    expect(row).toHaveTextContent("en curso");
    expect(within(row).queryByRole("button")).not.toBeInTheDocument();
    // The outline-only name depends on this mark, and only pending rows carry it.
    expect(document.querySelectorAll("[data-pending]")).toHaveLength(1);
    expect(row).toHaveAttribute("data-pending");
  });

  it("links to Credly", () => {
    render(<Formacion />);
    expect(screen.getByRole("link", { name: /Credly/ })).toHaveAttribute(
      "href",
      "https://www.credly.com/users/sdsandili",
    );
  });

  it("shows the courses once, in the deck, with the certifications free of them", () => {
    render(<Formacion />);
    expect(screen.getByRole("heading", { name: "Cursos" })).toBeInTheDocument();
    expect(screen.getByText(/^21 cursos terminados en 8 instituciones\./)).toBeInTheDocument();
    expect(document.querySelectorAll(".course-sheet")).toHaveLength(COURSES.length);
    expect(document.querySelectorAll("[aria-expanded]")).toHaveLength(0);
  });

  it("shows the tools of the chosen group", () => {
    render(<Formacion />);
    for (const { title, tools } of STACK_GROUPS) {
      fireEvent.click(screen.getByRole("button", { name: title }));
      const group = screen.getByRole("group", { name: title });
      const names = [...group.querySelectorAll("[data-name]")].map((name) => name.textContent);
      expect(names).toEqual(tools.map(({ name }) => name));
    }
  });
});
