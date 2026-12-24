import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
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

  describe("reveals", () => {
    const summaries = FEATURED_INVESTIGATIONS.slice(1).map(({ summary }) => summary);
    const mockMotion = (reduced: boolean) => {
      vi.spyOn(window, "matchMedia").mockReturnValue({ matches: reduced } as MediaQueryList);
      vi.stubGlobal(
        "IntersectionObserver",
        class {
          observe() {}
          unobserve() {}
          disconnect() {}
        },
      );
    };
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it("prepares the summaries and the lead capture, with the text in the document", () => {
      mockMotion(false);
      const { container } = render(<Investigaciones />);
      for (const summary of summaries) {
        expect(screen.getByText(summary)).toHaveAttribute("data-redacted", "ready");
      }
      expect(container.querySelectorAll('[data-zoom="ready"]')).toHaveLength(1);
    });

    it("covers nothing with reduced motion", () => {
      mockMotion(true);
      const { container } = render(<Investigaciones />);
      expect(container.querySelector("[data-redacted], [data-zoom]")).toBeNull();
    });
  });
});
