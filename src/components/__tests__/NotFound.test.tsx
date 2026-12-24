/// <reference types="node" />
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { NotFound } from "@/components/layout/NotFound";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("NotFound", () => {
  it("offers the home page and the writeups inside the site frame", () => {
    render(<NotFound />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Esta página no existe");
    expect(screen.getByRole("link", { name: "Ir al inicio" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Ver los writeups" })).toHaveAttribute(
      "href",
      "/writeups",
    );
    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
  });

  it("says the same as the static 404.html", () => {
    const html = readFileSync("public/404.html", "utf8");
    for (const text of [
      "Esta página no existe",
      "El enlace puede estar mal escrito o la página cambió de lugar.",
      "Ir al inicio",
      "Ver los writeups",
    ]) {
      expect(html).toContain(text);
    }
  });
});
