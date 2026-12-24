import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SECTIONS } from "@/data/sections";
import { CONTACT } from "@/data/site";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Nav } from "@/components/layout/Nav";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

/** Container of the desktop links. */
const DESKTOP = "div.hidden.lg\\:flex";

const originalInnerWidth = window.innerWidth;

describe("Nav component", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
  });

  afterEach(() => {
    document.body.style.overflow = "";
    window.innerWidth = originalInnerWidth;
    delete (window as unknown as Record<string, unknown>).__lenis;
  });

  it("links the brand and every section, in order", () => {
    const { container } = render(<Nav />);
    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Santiago Sandili, inicio" })).toHaveAttribute(
      "href",
      "#top",
    );
    const links = [...container.querySelectorAll(`${DESKTOP} > a:not([download])`)];
    expect(links.map((a) => [a.getAttribute("href"), a.textContent])).toEqual(
      SECTIONS.map(({ id, navLabel }) => [`#${id}`, navLabel]),
    );
    expect(container.querySelector("[aria-current]")).toBeNull();
  });

  it("points to the home sections and marks the current one on inner pages", () => {
    const { container } = render(<Nav onHome={false} currentSection="investigaciones" />);
    const links = [...container.querySelectorAll(`${DESKTOP} > a:not([download])`)];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(SECTIONS.map(({ id }) => `/#${id}`));
    expect(container.querySelector("[aria-current]")).toHaveTextContent("Investigaciones");
    expect(screen.getByRole("link", { name: "Santiago Sandili, inicio" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("toggles mobile menu on hamburger button click and manages body scroll lock", async () => {
    render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    expect(menuBtn).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");

    // Open menu
    fireEvent.click(menuBtn);
    expect(screen.getByRole("button", { name: /^Cerrar menú$/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(document.body.style.overflow).toBe("hidden");

    // Close menu via button
    const closeBtn = screen.getByRole("button", { name: /^Cerrar menú$/i });
    fireEvent.click(closeBtn);
    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
  });

  it("exposes the mobile drawer as a named modal connected to its trigger", () => {
    render(<Nav />);
    const menuButton = screen.getByRole("button", { name: /Abrir menú/i });

    expect(menuButton).toHaveAttribute("aria-controls", "mobile-navigation-drawer");
    expect(menuButton).toHaveAttribute("aria-haspopup", "dialog");

    fireEvent.click(menuButton);
    const drawer = screen.getByRole("dialog", { name: "Menú principal" });
    expect(drawer).toHaveAttribute("id", "mobile-navigation-drawer");
    expect(drawer).toHaveAttribute("aria-modal", "true");
    expect(drawer.className).toContain("top-[calc(3.5rem+env(safe-area-inset-top))]");
    expect(drawer.className).toContain(
      "max-h-[calc(100dvh-3.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))]",
    );
    expect(drawer.querySelector("button")).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Cerrar menú/i })).toHaveLength(1);
  });

  it("offers the CV download in the desktop nav and the mobile menu", () => {
    render(<Nav />);
    const desktopCv = screen.getByRole("link", { name: "Descargar CV (PDF)" });
    expect(desktopCv).toHaveAttribute("href", CONTACT.cv);
    expect(desktopCv).toHaveAttribute("download");

    fireEvent.click(screen.getByRole("button", { name: /Abrir menú/i }));
    expect(screen.getAllByRole("link", { name: "Descargar CV (PDF)" })).toHaveLength(2);
  });

  it("keeps body scroll locked until the backdrop exit completes", async () => {
    const { container } = render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    fireEvent.click(menuBtn);
    expect(document.body.style.overflow).toBe("hidden");

    // Find backdrop element
    const backdrop = container.querySelector('[role="presentation"]');
    expect(backdrop).not.toBeNull();

    // Click backdrop to close
    fireEvent.click(backdrop!);
    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
  });

  it("unlocks scroll and navigates after the mobile drawer exits", async () => {
    const lenis = { stop: vi.fn(), start: vi.fn(), scrollTo: vi.fn() };
    (window as unknown as Record<string, unknown>).__lenis = lenis;
    const target = document.createElement("section");
    target.id = "proyectos";
    document.body.appendChild(target);
    const { container } = render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    fireEvent.click(menuBtn);
    expect(document.body.style.overflow).toBe("hidden");
    expect(lenis.stop).toHaveBeenCalledTimes(1);
    const mobileLink = container.querySelector(
      '.nav-mobile-link[href="#proyectos"]',
    ) as HTMLElement;
    expect(mobileLink).not.toBeNull();
    fireEvent.click(mobileLink);

    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(document.body.style.overflow).toBe("hidden");
    // The scroll lock is released when the drawer node detaches, which can happen
    // before AnimatePresence fires onExitComplete (where navigation runs).
    await waitFor(() => {
      expect(document.body.style.overflow).toBe("");
      expect(lenis.scrollTo).toHaveBeenCalledWith(target, { offset: 0 });
    });
    expect(lenis.start).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toBe("#proyectos");
    target.remove();
    history.replaceState(null, "", window.location.pathname);
  });

  it("focuses the mobile drawer on open and restores focus to its trigger on close", async () => {
    const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
    render(<Nav />);
    const menuButton = screen.getByRole("button", { name: /Abrir menú/i });
    menuButton.focus();
    fireEvent.click(menuButton);

    const drawer = screen.getByRole("dialog", { name: "Menú principal" });
    expect(drawer.contains(document.activeElement)).toBe(true);
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(menuButton));
    expect(focusSpy.mock.calls.filter(([options]) => options?.preventScroll === true)).toHaveLength(
      2,
    );
    focusSpy.mockRestore();
  });

  it("keeps body scroll locked until Escape exit completes", async () => {
    render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    fireEvent.click(menuBtn);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
  });

  it("keeps the drawer open and scroll locked at tablet widths below 1024px", () => {
    window.innerWidth = 375;
    render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    fireEvent.click(menuBtn);
    expect(document.body.style.overflow).toBe("hidden");

    for (const width of [768, 1023]) {
      window.innerWidth = width;
      fireEvent(window, new Event("resize"));
      expect(screen.getByRole("button", { name: /^Cerrar menú$/i })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      expect(document.body.style.overflow).toBe("hidden");
    }
  });

  it("moves focus to the first desktop link after a 1024px resize exit", async () => {
    window.innerWidth = 375;
    const { container } = render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    const firstDesktopLink = container.querySelector<HTMLElement>(`${DESKTOP} > a`)!;
    const desktopLinkFocus = vi.spyOn(firstDesktopLink, "focus");
    menuBtn.focus();
    fireEvent.click(menuBtn);

    window.innerWidth = 1023;
    fireEvent(window, new Event("resize"));
    expect(screen.getByRole("button", { name: /^Cerrar menú$/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    window.innerWidth = 1024;
    fireEvent(window, new Event("resize"));

    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
    await waitFor(() => expect(document.activeElement).toBe(firstDesktopLink));
    expect(desktopLinkFocus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).not.toBe(menuBtn);
    expect(document.activeElement).not.toBe(document.body);
    desktopLinkFocus.mockRestore();
  });

  it("does not focus the hidden desktop navigation if the viewport returns below 1024px before exit", async () => {
    window.innerWidth = 375;
    render(<Nav />);
    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    menuBtn.focus();
    fireEvent.click(menuBtn);

    window.innerWidth = 1024;
    fireEvent(window, new Event("resize"));
    expect(screen.getByRole("button", { name: /Abrir menú/i })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    window.innerWidth = 1023;
    await waitFor(() => expect(document.body.style.overflow).toBe(""));
    expect(document.activeElement).toBe(menuBtn);
  });

  it("omits backdrop-blur on nav root when menu is open to prevent containing-block trap, and drawer has data-lenis-prevent", () => {
    const { container } = render(<Nav />);
    const nav = container.querySelector("nav")!;
    expect(nav.className).toContain("backdrop-blur-xl");

    const menuBtn = screen.getByRole("button", { name: /Abrir menú/i });
    fireEvent.click(menuBtn);

    // When open, backdrop-blur is disabled on nav so fixed inset-0 spans full viewport
    expect(nav.className).not.toContain("backdrop-blur-xl");

    const drawer = container.querySelector("[data-lenis-prevent]");
    expect(drawer).not.toBeNull();
    expect(drawer?.className).toContain("overflow-y-auto");
  });
});
