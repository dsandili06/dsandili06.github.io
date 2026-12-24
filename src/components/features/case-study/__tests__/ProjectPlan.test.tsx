import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectPlan } from "@/components/features/case-study/ProjectPlan";
import { TI_POT } from "@/data/tiPot";

const { plan } = TI_POT;
const entries = [...plan.findings, ...plan.pieces];
const tab = (name: string) => screen.getByRole("tab", { name });
const panel = () => screen.getByRole("tabpanel");

describe("ProjectPlan", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("opens on the first real attack", () => {
    render(<ProjectPlan plan={plan} />);
    expect(screen.getAllByRole("tab")).toHaveLength(entries.length);
    expect(tab("Proxy SOCKS")).toHaveAttribute("aria-selected", "true");
    expect(panel()).toHaveTextContent(plan.findings[0].paragraphs![0]);
  });

  it("explains the piece that is chosen", () => {
    render(<ProjectPlan plan={plan} />);
    fireEvent.click(tab("Cebos"));
    expect(panel()).toHaveAccessibleName("Cebos");
    expect(within(panel()).getByText("Honeyfiles").tagName).toBe("DT");
    expect(tab("Proxy SOCKS")).toHaveAttribute("aria-selected", "false");
  });

  it("draws the real attacks and not the pieces", () => {
    render(<ProjectPlan plan={plan} />);
    plan.findings.forEach(({ id }, index) => {
      fireEvent.click(screen.getAllByRole("tab")[index]);
      expect(within(panel()).getByRole("img"), id).toHaveAccessibleName();
    });
    fireEvent.click(tab("Cebos"));
    expect(within(panel()).queryByRole("img")).not.toBeInTheDocument();
  });

  it("lights the pieces in the order of the attack", () => {
    vi.useFakeTimers();
    render(<ProjectPlan plan={plan} />);
    const lit = (...names: string[]) =>
      names.map((name) => tab(name).className.includes("border-foreground/70"));
    expect(lit("Redis", "Docker", "Detección")).toEqual([true, true, true]);
    fireEvent.click(tab("Key de AWS"));
    // Only the start both attacks share stays lit: the detection waits for the new traffic.
    expect(lit("Anti-detección", "Redis", "HTTP", "Detección")).toEqual([
      true,
      false,
      false,
      false,
    ]);
    const hop = () => act(() => void vi.advanceTimersByTime(280));
    hop();
    hop();
    expect(lit("HTTP", "Cebos", "Detección")).toEqual([true, false, false]);
    hop();
    expect(lit("HTTP", "Cebos", "Detección")).toEqual([true, true, false]);
    hop();
    expect(lit("HTTP", "Cebos", "Detección")).toEqual([true, true, true]);
  });

  it("lights the whole path at once with reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) => ({ matches: query.includes("reduce") }) as MediaQueryList,
    );
    render(<ProjectPlan plan={plan} />);
    fireEvent.click(tab("Key de AWS"));
    for (const name of ["Anti-detección", "HTTP", "Cebos", "Detección"]) {
      expect(tab(name)).toHaveClass("border-foreground/70");
    }
  });

  it("walks through everything with the arrow keys and keeps one tab stop", () => {
    render(<ProjectPlan plan={plan} />);
    fireEvent.keyDown(tab("Proxy SOCKS"), { key: "ArrowRight" });
    expect(tab("Escape al host")).toHaveFocus();
    fireEvent.keyDown(tab("Escape al host"), { key: "End" });
    expect(tab("Reporte diario")).toHaveFocus();
    fireEvent.keyDown(tab("Reporte diario"), { key: "ArrowDown" });
    expect(tab("Proxy SOCKS")).toHaveFocus();
    expect(screen.getAllByRole("tab").filter((item) => item.tabIndex === 0)).toEqual([
      tab("Proxy SOCKS"),
    ]);
  });

  it("moves to the neighbours from the explanation", () => {
    render(<ProjectPlan plan={plan} />);
    fireEvent.click(screen.getByRole("button", { name: "Siguiente: Escape al host" }));
    expect(tab("Escape al host")).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("button", { name: "Anterior: Proxy SOCKS" }));
    expect(tab("Proxy SOCKS")).toHaveAttribute("aria-selected", "true");
  });

  it("scrolls only when the explanation is off screen", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<ProjectPlan plan={plan} />);
    const box = vi.spyOn(panel(), "getBoundingClientRect");
    box.mockReturnValue(new DOMRect(0, 100, 300, 300));
    fireEvent.click(tab("Redis"));
    expect(scrollTo).not.toHaveBeenCalled();
    box.mockReturnValue(new DOMRect(0, window.innerHeight, 300, 300));
    fireEvent.click(tab("Docker"));
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it("offers the whole text together", () => {
    render(<ProjectPlan plan={plan} />);
    const toggle = screen.getByRole("button", { name: "Ver todo el detalle junto" });
    const list = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(list).not.toBeVisible();
    fireEvent.click(toggle);
    expect(list).toBeVisible();
    for (const entry of entries) {
      expect(
        within(list).getByRole("heading", { level: 3, name: entry.title }),
      ).toBeInTheDocument();
      for (const text of [entry.intro, ...(entry.paragraphs ?? []), entry.outro]) {
        if (text) expect(list).toHaveTextContent(text);
      }
      for (const item of entry.items ?? []) expect(list).toHaveTextContent(item.detail);
    }
    expect(within(list).getAllByText(/^Cinco servicios que imitan/)).toHaveLength(1);
  });
});
