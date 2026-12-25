import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TiPot } from "@/components/sections/TiPot";
import { TI_POT_SHAPES } from "@/components/fx/signalShapes";
import { TI_POT } from "@/data/tiPot";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("TiPot section", () => {
  it("shows the summary, every highlight and the case study link", () => {
    render(<TiPot />);
    expect(screen.getByRole("region", { name: "ti-pot" })).toHaveAttribute("id", "ti-pot");
    expect(screen.getByText(TI_POT.summary)).toBeInTheDocument();
    for (const { term, detail } of TI_POT.highlights) {
      expect(screen.getByText(term)).toBeInTheDocument();
      expect(screen.getByText(detail)).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Leer el caso de estudio" })).toHaveAttribute(
      "href",
      "/proyectos/ti-pot",
    );
  });

  it("has one button and one drawing per slide", () => {
    const { container } = render(<TiPot />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(TI_POT_SHAPES.length);
    expect(container.querySelectorAll("[data-signal-slide]")).toHaveLength(TI_POT_SHAPES.length);
    expect(buttons[0]).toHaveAttribute("aria-current", "true");
  });

  it("moves the list to the chosen slide", () => {
    const { container } = render(<TiPot />);
    const list = container.querySelector("ol")!;
    const scrollTo = vi.fn();
    list.scrollTo = scrollTo;
    const slides = [...container.querySelectorAll("[data-signal-slide]")];
    slides.forEach((slide, i) =>
      Object.defineProperty(slide, "offsetLeft", { value: 16 + i * 300 }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mirai" }));
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 900 }));
  });

  it("does not publish IP addresses", () => {
    const { container } = render(<TiPot />);
    expect(container.textContent).not.toMatch(/\d{1,3}(\.\d{1,3}){3}/);
  });
});

describe("TiPot section on a wide screen", () => {
  const matchMedia = window.matchMedia.bind(window);
  const renderWide = () => {
    window.matchMedia = (query) => ({ ...matchMedia(query), matches: query.includes("min-width") });
    return render(<TiPot />);
  };
  afterEach(() => {
    window.matchMedia = matchMedia;
  });
  const opened = () =>
    screen.getAllByRole("button", { expanded: true }).map((button) => button.textContent);

  it("lists one case per drawing, with the first one open", () => {
    renderWide();
    expect(screen.getAllByRole("button")).toHaveLength(TI_POT_SHAPES.length);
    expect(opened()).toEqual(["Lo que recibe"]);
    expect(screen.getAllByRole("link", { name: "Leer el caso de estudio" })).toHaveLength(1);
  });

  it("opens the chosen case and closes the previous one", () => {
    renderWide();
    const button = screen.getByRole("button", { name: "Mirai" });
    fireEvent.click(button);
    expect(opened()).toEqual(["Mirai"]);
    const text = document.getElementById(button.getAttribute("aria-controls")!);
    expect(text).toHaveTextContent(TI_POT.highlights[2].detail);
  });

  it("opens the case under the mouse, but not the one that a finger scrolls over", () => {
    renderWide();
    const item = (name: string) => screen.getByRole("button", { name }).closest("li")!;
    fireEvent.pointerEnter(item("Proxy SOCKS"), { pointerType: "mouse" });
    expect(opened()).toEqual(["Proxy SOCKS"]);
    fireEvent.pointerEnter(item("Key de AWS"), { pointerType: "touch" });
    expect(opened()).toEqual(["Proxy SOCKS"]);
  });
});
