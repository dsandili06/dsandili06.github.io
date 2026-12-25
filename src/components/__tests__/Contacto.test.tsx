import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Contacto } from "@/components/sections/Contacto";
import { CONTACT } from "@/data/site";

const writeText = vi.fn<(text: string) => Promise<void>>();
const copyButton = () => screen.getByRole("button", { name: "Copiar el correo" });

async function clickCopy() {
  await act(async () => {
    fireEvent.click(copyButton());
    await Promise.resolve();
  });
}

function wait(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

describe("Contacto", () => {
  beforeEach(() => {
    writeText.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    window.getSelection()?.removeAllRanges();
  });

  it("states where and how, in one line", () => {
    render(<Contacto />);
    expect(screen.getByText(/^Tucumán/)).toHaveTextContent(
      /^Tucumán, Argentina\. Remoto o híbrido\.$/,
    );
  });

  it("offers the address, the profiles and the CV, in that order", () => {
    render(<Contacto />);
    const links = screen.getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      [CONTACT.email, `mailto:${CONTACT.email}`],
      ["LinkedIn", CONTACT.linkedin],
      ["GitHub", CONTACT.github],
      ["CV", CONTACT.cv],
    ]);
    const [email, linkedin, github, cv] = links;
    for (const profile of [linkedin, github]) {
      expect(profile).toHaveAttribute("target", "_blank");
      expect(profile).toHaveAttribute("rel", "noreferrer noopener");
    }
    expect(email).not.toHaveAttribute("target");
    expect(cv).toHaveAttribute("download");
  });

  it("copies the address and confirms it for a moment", async () => {
    render(<Contacto />);
    await clickCopy();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(CONTACT.email);
    expect(copyButton()).toHaveTextContent("Copiado");
    expect(screen.getByText("Correo copiado")).toHaveAttribute("aria-live", "polite");

    wait(2200);
    expect(copyButton()).toHaveTextContent("Copiar");
    expect(screen.queryByText("Correo copiado")).not.toBeInTheDocument();
  });

  it("starts the confirmation again with each copy", async () => {
    render(<Contacto />);
    await clickCopy();
    wait(1500);
    await clickCopy();
    wait(1500);
    expect(copyButton()).toHaveTextContent("Copiado");
  });

  it("leaves the address selected when the browser refuses to copy", async () => {
    writeText.mockRejectedValue(new Error("NotAllowedError"));
    render(<Contacto />);
    await clickCopy();
    expect(copyButton()).toHaveTextContent("Copiar");
    expect(window.getSelection()?.toString()).toBe(CONTACT.email);
  });
});
