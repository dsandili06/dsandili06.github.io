import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ToolThreads } from "@/components/features/tools/ToolThreads";
import { placesOf } from "@/components/features/tools/toolPlaces";
import { STACK_GROUPS } from "@/data/stack";
import { captureModalRequests } from "@/test/modalRequests";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

const lit = (container: string) =>
  [...document.querySelectorAll(`${container}[data-lit] [data-name]`)].map(
    (name) => name.textContent,
  );
const litTools = () => lit("label");
const litPlaces = () => lit("li").sort();
const chooseGroup = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const tool = (name: RegExp) => screen.getByRole("radio", { name });

describe("ToolThreads", () => {
  let capture: ReturnType<typeof captureModalRequests>;
  beforeEach(() => {
    capture = captureModalRequests();
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<ToolThreads />);
  });
  afterEach(() => {
    capture.stop();
    vi.unstubAllGlobals();
  });

  it("starts with the first tool and lights the places where it was used", () => {
    expect(tool(/^Volatility 3/)).toBeChecked();
    expect(litTools()).toEqual(["Volatility 3"]);
    expect(litPlaces()).toEqual(["BlackEnergy", "Brave", "Lockdown", "RamnIt"]);
  });

  it("says in words what the lines show", () => {
    chooseGroup("Red y SIEM");
    expect(
      tool(/^Wireshark, en Lockdown, PsExec Hunt, Tomcat Takeover, Web Investigation y WebStrike$/),
    ).toBeInTheDocument();
  });

  it("follows the chosen tool, and the one under the mouse", () => {
    fireEvent.click(tool(/^FTK Imager/));
    expect(litPlaces()).toEqual(["Insider", "Silent Breach"]);
    fireEvent.pointerEnter(tool(/^HxD/).closest("label")!, { pointerType: "mouse" });
    expect(litPlaces()).toEqual(["Brave"]);
  });

  it("lights the tools of the place under the pointer, and then goes back to the chosen one", () => {
    const place = screen.getByRole("link", { name: "Writeup de Kraken Keylogger" });
    fireEvent.focus(place);
    expect(litPlaces()).toEqual(["Kraken Keylogger"]);
    expect(litTools()).toEqual(["Autopsy", "Timeline Explorer", "DB Browser", "Zimmerman Tools"]);
    fireEvent.blur(place);
    expect(litTools()).toEqual(["Volatility 3"]);
  });

  it("opens each place", () => {
    const link = (name: string) => screen.getByRole("link", { name });
    expect(link("Writeup de RamnIt")).toHaveAttribute("href", "/writeups/ramnit");
    fireEvent.click(screen.getByRole("button", { name: "Ver certificado de SOC L1 Path" }));
    expect(capture.requests).toHaveLength(1);
    chooseGroup("Scripting y OSINT");
    expect(link("Proyecto ti-pot")).toHaveAttribute("href", "/proyectos/ti-pot");
    expect(link("Sección Scripts")).toHaveAttribute("href", "#proyectos");
  });

  it("changes the group, with its first tool chosen and only its tools and places", () => {
    const group = STACK_GROUPS[2];
    chooseGroup(group.title);
    expect(screen.getByRole("button", { name: group.title })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(tool(/^Wireshark/)).toBeChecked();
    const shown = [...document.querySelectorAll("[data-name]")].map((name) => name.textContent);
    expect(shown).toEqual([
      ...group.tools.map(({ name }) => name),
      ...placesOf(group).map(({ name }) => name),
    ]);
  });
});
