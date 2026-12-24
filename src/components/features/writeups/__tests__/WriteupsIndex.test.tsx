import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { INVESTIGATIONS } from "@/data/investigations";
import { WriteupsIndex } from "@/components/features/writeups/WriteupsIndex";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

const rows = () => [...document.querySelectorAll<HTMLElement>(".proof")];

describe("WriteupsIndex", () => {
  let see: (elements: Element[]) => void;
  const disconnect = vi.fn();

  beforeEach(() => {
    disconnect.mockClear();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: unknown[], observer: unknown) => void) {
          see = (elements) =>
            callback(
              elements.map((target) => ({ target, isIntersecting: true })),
              this,
            );
        }
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = disconnect;
      },
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("lists every writeup with its link and its categories", () => {
    render(<WriteupsIndex />);
    expect(rows()).toHaveLength(INVESTIGATIONS.length);
    INVESTIGATIONS.forEach(({ title, slug, categories }, index) => {
      const link = rows()[index].querySelector("h2 a");
      expect(link).toHaveTextContent(title);
      expect(link).toHaveAttribute("href", `/writeups/${slug}`);
      expect(rows()[index]).toHaveTextContent(categories.join(", "));
    });
  });

  it("gives screen readers both versions of each sentence, and hides the drawn one", () => {
    render(<WriteupsIndex />);
    INVESTIGATIONS.forEach(({ proof: { before, wrong = "", right, after } }, index) => {
      expect(rows()[index].querySelector("p.sr-only")).toHaveTextContent(
        `Parecía: ${before}${wrong}${after} Era: ${before}${right}${after}`,
      );
      expect(rows()[index].querySelector(".proof-text")).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("strikes out the wrong words, or marks where the missing ones go", () => {
    render(<WriteupsIndex />);
    INVESTIGATIONS.forEach(({ proof }, index) => {
      expect(rows()[index].querySelectorAll(".proof-strike")).toHaveLength(proof.wrong ? 1 : 0);
      expect(rows()[index].querySelectorAll(".proof-caret")).toHaveLength(proof.wrong ? 0 : 1);
    });
  });

  it("corrects each sentence when it is seen, one after the other", () => {
    render(<WriteupsIndex />);
    expect(document.querySelectorAll("[data-seen]")).toHaveLength(0);
    act(() => see(rows().slice(0, 2)));
    expect(document.querySelectorAll("[data-seen]")).toHaveLength(2);
    const wait = (row: HTMLElement) => parseInt(row.style.getPropertyValue("--wait"));
    expect(wait(rows()[1])).toBeGreaterThan(wait(rows()[0]));
  });

  it("switches between what the cases seemed and what they were", () => {
    render(<WriteupsIndex />);
    const seemed = screen.getByRole("button", { name: "Lo que parecía" });
    const was = screen.getByRole("button", { name: "Lo que era" });
    const list = document.querySelector(".proofs");
    expect(was).toHaveAttribute("aria-pressed", "true");
    expect(list).toHaveAttribute("data-view", "was");

    fireEvent.click(seemed);
    expect(seemed).toHaveAttribute("aria-pressed", "true");
    expect(was).toHaveAttribute("aria-pressed", "false");
    expect(list).toHaveAttribute("data-view", "seemed");

    fireEvent.click(was);
    expect(list).toHaveAttribute("data-view", "was");
  });

  it("shows the corrections at once without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<WriteupsIndex />);
    expect(document.querySelectorAll("[data-seen]")).toHaveLength(INVESTIGATIONS.length);
  });

  it("stops watching when it unmounts", () => {
    render(<WriteupsIndex />).unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
