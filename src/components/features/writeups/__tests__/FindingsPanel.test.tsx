import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FindingsPanel } from "@/components/features/writeups/FindingsPanel";

const FINDINGS = [
  { number: 1, title: "IP del atacante", id: "q1", answer: "10.0.2.4" },
  { number: 2, title: "Técnica", id: "q2", answer: "T1046" },
  { number: 3, title: "Familia", id: "q3", answer: "AgentTesla" },
];
const REST = [{ id: "mitre", text: "MITRE ATT&CK Mapping", depth: 2 as const }];

let read: (reading: boolean) => void;

function renderPanel(known: number, activeId = "q2") {
  const onSelect = vi.fn();
  const article = { current: document.createElement("div") };
  const props = { findings: FINDINGS, rest: REST, activeId, onSelect, article };
  const { rerender } = render(<FindingsPanel {...props} known={known} />);
  const [aside, bar] = screen.getAllByRole("navigation", { name: "Lo que se sabe", hidden: true });
  return {
    aside,
    bar,
    onSelect,
    reach: (next: number) => rerender(<FindingsPanel {...props} known={next} />),
  };
}

const covered = (box: HTMLElement) =>
  [...box.querySelectorAll("[data-covered]")].map(({ textContent }) => textContent);

describe("FindingsPanel", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          read = (isIntersecting) => act(() => callback([{ isIntersecting }]));
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("uncovers the answers that the reader reached", () => {
    const { aside, reach } = renderPanel(1);
    expect(covered(aside)).toEqual(["T1046", "AgentTesla"]);
    reach(2);
    expect(covered(aside)).toEqual(["AgentTesla"]);
  });

  it("shows all of them, and covers them again, with the button", () => {
    const { aside } = renderPanel(1);
    fireEvent.click(within(aside).getByRole("button", { name: "Ver todas" }));
    expect(covered(aside)).toEqual([]);
    fireEvent.click(within(aside).getByRole("button", { name: "Taparlas" }));
    expect(covered(aside)).toEqual(["T1046", "AgentTesla"]);
  });

  it("has no button when there is nothing left to uncover", () => {
    const { aside } = renderPanel(3);
    expect(within(aside).queryByRole("button")).not.toBeInTheDocument();
  });

  it("is the index of the writeup", () => {
    const { aside, onSelect } = renderPanel(1);
    expect(within(aside).getByRole("link", { current: "location" })).toHaveTextContent("Técnica");
    fireEvent.click(within(aside).getByRole("link", { name: /Familia/ }));
    expect(onSelect).toHaveBeenLastCalledWith("q3");
    fireEvent.click(within(aside).getByRole("link", { name: "MITRE ATT&CK Mapping" }));
    expect(onSelect).toHaveBeenLastCalledWith("mitre");
  });

  it("has a bar on small screens, only while the writeup is being read", () => {
    const { bar, onSelect } = renderPanel(2);
    expect(bar).toHaveAttribute("inert");
    read(true);
    expect(bar).not.toHaveAttribute("inert");

    const toggle = within(bar).getByRole("button", { name: /2 de 3/ });
    expect(toggle).toHaveTextContent("T1046");
    const sheet = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(sheet).toHaveAttribute("inert");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(sheet).not.toHaveAttribute("inert");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();

    fireEvent.click(toggle);
    fireEvent.click(within(sheet).getByRole("link", { name: /Familia/ }));
    expect(onSelect).toHaveBeenLastCalledWith("q3");
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    read(false);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(bar).toHaveAttribute("inert");
  });
});
