import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  waitFor,
  waitForElementToBeRemoved,
} from "@testing-library/react";
import { CommandPalette } from "@/components/features/command-palette/CommandPalette";
import { openCommandPalette } from "@/hooks/useCommandPalette";
import { INVESTIGATIONS } from "@/data/investigations";
import { SECTIONS } from "@/data/sections";
import { CONTACT } from "@/data/site";
import { captureModalRequests } from "@/test/modalRequests";
import { navigateMock } from "@/test/routerMock";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("CommandPalette", () => {
  let capture: ReturnType<typeof captureModalRequests>;
  beforeEach(() => {
    // Reset body style
    document.body.style.overflow = "";
    navigateMock.mockClear();
    capture = captureModalRequests();
  });

  afterEach(() => {
    capture.stop();
  });

  it("does not render dialog initially", () => {
    render(<CommandPalette />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens when openCommandPalette() is called", () => {
    render(<CommandPalette />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      openCommandPalette();
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Buscar investigaciones, herramientas o secciones"),
    ).toBeInTheDocument();
  });

  it("opens on Ctrl+K key combination", () => {
    render(<CommandPalette />);

    act(() => {
      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes when Escape key is pressed", async () => {
    render(<CommandPalette />);

    act(() => {
      openCommandPalette();
    });
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });

    await waitForElementToBeRemoved(dialog);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("restores focus to the opener after the palette closes", async () => {
    const opener = document.createElement("button");
    opener.textContent = "Open palette";
    document.body.appendChild(opener);
    opener.focus();

    render(<CommandPalette />);
    act(() => openCommandPalette());
    const dialog = screen.getByRole("dialog");
    const input = screen.getByPlaceholderText("Buscar investigaciones, herramientas o secciones");
    await waitFor(() => expect(document.activeElement).toBe(input));

    fireEvent.keyDown(window, { key: "Escape" });
    await waitForElementToBeRemoved(dialog);
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it("renders system sections and writeups", () => {
    render(<CommandPalette />);

    act(() => {
      openCommandPalette();
    });

    // Check presence of sections
    for (const { navLabel, description } of SECTIONS) {
      // "Investigaciones" is also a group heading: look only at the selectable items.
      expect(screen.getByText(navLabel, { selector: "[cmdk-item] *" })).toBeInTheDocument();
      expect(screen.getByText(description)).toBeInTheDocument();
    }

    // Check presence of investigations
    expect(screen.getByText("FakeGPT")).toBeInTheDocument();
    expect(screen.getByText("3CX Supply Chain")).toBeInTheDocument();
  });

  it("finds the obtained CompTIA Security+ credential and opens its review", () => {
    render(<CommandPalette />);
    act(() => openCommandPalette());

    fireEvent.change(
      screen.getByPlaceholderText("Buscar investigaciones, herramientas o secciones"),
      { target: { value: "SY0-701" } },
    );

    expect(screen.getByText("791 / 900")).toBeInTheDocument();
    fireEvent.click(screen.getByText("CompTIA Security+"));

    expect(navigateMock).toHaveBeenCalledWith({
      to: "/certificaciones/$slug",
      params: { slug: "security-plus" },
    });
    expect(capture.requests).toEqual([]);
  });

  it("requests the certificate of a certification without a review", () => {
    render(<CommandPalette />);
    act(() => openCommandPalette());
    fireEvent.click(screen.getByText("Google Cybersecurity"));
    expect(capture.requests).toEqual([{ type: "cert", id: "google" }]);
  });

  it("provides 44px touch targets for compact actions and every command item", () => {
    render(<CommandPalette />);
    act(() => openCommandPalette());

    const closeButton = screen.getByRole("button", { name: "Cerrar buscador" });
    expect(closeButton.className).toContain("size-11");
    expect(closeButton.className).toContain("min-h-[44px]");
    expect(closeButton.className).toContain("min-w-[44px]");

    const commandItems = Array.from(document.querySelectorAll<HTMLElement>("[cmdk-item]"));
    expect(commandItems.length).toBeGreaterThan(0);
    for (const item of commandItems) {
      expect(item.className).toContain("min-h-[44px]");
    }

    fireEvent.change(
      screen.getByPlaceholderText("Buscar investigaciones, herramientas o secciones"),
      { target: { value: "FakeGPT" } },
    );
    const clearButton = screen.getByRole("button", { name: "Limpiar" });
    expect(clearButton.className).toContain("min-h-[44px]");
    expect(clearButton.className).toContain("min-w-[44px]");
  });

  it("selects a registry section and navigates after the palette exits", async () => {
    const section = document.createElement("section");
    section.id = "formacion";
    const scrollIntoView = vi.fn();
    section.scrollIntoView = scrollIntoView;
    document.body.appendChild(section);

    render(<CommandPalette />);
    act(() => openCommandPalette());
    fireEvent.click(screen.getByText("Formación"));
    expect(document.body.style.overflow).toBe("hidden");

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" }));
    expect(document.body.style.overflow).toBe("");
    expect(window.location.hash).toBe("#formacion");
    section.remove();
    history.replaceState(null, "", window.location.pathname);
  });

  it("uses an instant fallback scroll when reduced motion is preferred", async () => {
    const section = document.createElement("section");
    section.id = "formacion";
    const scrollIntoView = vi.fn();
    section.scrollIntoView = scrollIntoView;
    document.body.appendChild(section);
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<CommandPalette />);
    act(() => openCommandPalette());
    fireEvent.click(screen.getByText("Formación"));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto" }));
    section.remove();
    history.replaceState(null, "", window.location.pathname);
  });

  it("filters items when search text is entered", () => {
    render(<CommandPalette />);

    act(() => {
      openCommandPalette();
    });

    const input = screen.getByPlaceholderText("Buscar investigaciones, herramientas o secciones");

    act(() => {
      fireEvent.change(input, { target: { value: "FakeGPT" } });
    });

    expect(screen.getByText("FakeGPT")).toBeInTheDocument();
  });

  it("downloads the CV when the action is selected", () => {
    const clicked: string[] = [];
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(`${this.getAttribute("href")}|${this.hasAttribute("download")}`);
    });

    render(<CommandPalette />);
    act(() => openCommandPalette());

    fireEvent.click(screen.getByText("Descargar CV"));

    expect(clicked).toEqual([`${CONTACT.cv}|true`]);
    clickSpy.mockRestore();
  });

  it("copies analyst email to clipboard on select", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(<CommandPalette />);

    act(() => {
      openCommandPalette();
    });

    const copyItem = screen.getByText(/Copiar correo/i);
    await act(() => {
      fireEvent.click(copyItem);
      return Promise.resolve();
    });

    expect(writeTextMock).toHaveBeenCalledWith("sdsandili06@gmail.com");
  });

  it("navigates to the writeup page when a writeup is selected", async () => {
    render(<CommandPalette />);
    act(() => openCommandPalette());

    fireEvent.click(screen.getByText("FakeGPT"));

    const slug = INVESTIGATIONS.find((i) => i.title.includes("FakeGPT"))?.slug;
    expect(navigateMock).toHaveBeenCalledWith({ to: "/writeups/$slug", params: { slug } });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  describe("outside the home page", () => {
    beforeEach(() => history.replaceState(null, "", "/writeups/fakegpt"));
    afterEach(() => history.replaceState(null, "", "/"));

    it("navigates to the home section", () => {
      render(<CommandPalette />);
      act(() => openCommandPalette());
      fireEvent.click(screen.getByText("Formación"));
      expect(navigateMock).toHaveBeenCalledWith({ to: "/", hash: "formacion" });
    });

    it("opens a certificate through the home page, which hosts the dialog", () => {
      render(<CommandPalette />);
      act(() => openCommandPalette());
      fireEvent.click(screen.getByText("Google Cybersecurity"));
      expect(navigateMock).toHaveBeenCalledWith({ to: "/", search: { cert: "google" } });
      expect(capture.requests).toEqual([]);
    });
  });
});
