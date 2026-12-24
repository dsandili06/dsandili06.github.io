/// <reference types="node" />
import { existsSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Investigaciones } from "@/components/sections/Investigaciones";
import { FEATURED_INVESTIGATIONS, INVESTIGATIONS } from "@/data/investigations";
import { ARTIFAKT_LABS_URL } from "@/data/projects";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("Investigaciones", () => {
  it("links every featured case to its writeup, with its summary visible", () => {
    render(<Investigaciones />);
    for (const { title, slug, summary } of FEATURED_INVESTIGATIONS) {
      expect(screen.getByRole("link", { name: title })).toHaveAttribute(
        "href",
        `/writeups/${slug}`,
      );
      expect(screen.getByText(summary)).toBeInTheDocument();
    }
  });

  it("offers a single way to the full index, with the real count", () => {
    render(<Investigaciones />);
    const links = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href") === "/writeups");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent(`Ver los ${INVESTIGATIONS.length} writeups`);
  });

  it("links the public repository of the writeups", () => {
    render(<Investigaciones />);
    const link = screen.getByRole("link", { name: /Repositorio Artifakt Labs/ });
    expect(link).toHaveAttribute("href", ARTIFAKT_LABS_URL);
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  it("describes the lead screenshot", () => {
    render(<Investigaciones />);
    expect(screen.getByAltText(FEATURED_INVESTIGATIONS[0].visual!.alt)).toBeInTheDocument();
  });

  describe("captures next to the mouse", () => {
    const rows = FEATURED_INVESTIGATIONS.slice(1);
    const card = () => document.querySelector(".cursor-card");
    const shown = () =>
      card()?.hasAttribute("data-visible")
        ? card()!.querySelector("[data-current]")?.getAttribute("src")
        : null;
    const row = (title: string) => screen.getByRole("link", { name: title }).closest("li")!;

    it.each(rows.map((item) => [item.title, item.preview!]))(
      "shows the one of %s while the mouse is over its row",
      (title, preview) => {
        render(<Investigaciones />);
        expect(existsSync(`public${preview}`)).toBe(true);
        fireEvent.pointerMove(row(title), { pointerType: "mouse", clientX: 10, clientY: 10 });
        expect(shown()).toBe(preview);
        fireEvent.pointerLeave(row(title).parentElement!, { pointerType: "mouse" });
        expect(shown()).toBeNull();
      },
    );

    it("closes with Escape", () => {
      render(<Investigaciones />);
      fireEvent.pointerMove(row(rows[0].title), { pointerType: "mouse" });
      fireEvent.keyDown(window, { key: "Escape" });
      expect(shown()).toBeNull();
    });

    it("does nothing on touch", () => {
      render(<Investigaciones />);
      fireEvent.pointerMove(row(rows[0].title), { pointerType: "touch" });
      expect(card()).toBeNull();
    });
  });
});
