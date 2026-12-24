import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { CertModal } from "@/components/features/certificates/CertModal";

describe("CertModal component", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
  });

  afterEach(() => {
    cleanup();
    document.body.style.overflow = "";
  });

  it("renders modal with image, title and responsive close hints", () => {
    render(
      <CertModal
        isOpen={true}
        onClose={vi.fn()}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );

    expect(screen.getByText("Google Cybersecurity")).toBeInTheDocument();
    expect(screen.getByText("Tocá fuera para cerrar")).toBeInTheDocument();
    expect(screen.getByText("Esc para cerrar")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /Abrir en otra pestaña/i });
    expect(link).toHaveAttribute("href", "/certs/Google Cybersecurity Certificate.webp");
    expect(link.className).toContain("min-h-[44px]");

    const closeBtn = screen.getByRole("button", { name: /Cerrar/i });
    expect(closeBtn.className).toContain("min-h-[44px]");
    expect(closeBtn.className).toContain("min-w-[44px]");
  });

  it("restores focus inside the new credential after the real lightbox exit", async () => {
    const { rerender } = render(
      <CertModal isOpen onClose={vi.fn()} cert="/certs/a.webp" title="Curso A" />,
    );
    const enlargeButton = screen.getByRole("button", {
      name: /Ampliar certificado oficial de Curso A/i,
    });
    enlargeButton.focus();
    fireEvent.keyDown(enlargeButton, { key: "Enter" });
    // jsdom does not synthesize native button activation from Enter keydown.
    fireEvent.click(enlargeButton);
    await waitFor(() => expect(document.querySelector(".yarl__portal")).toBeInTheDocument());

    rerender(<CertModal isOpen onClose={vi.fn()} cert="/certs/b.webp" title="Curso B" />);

    await waitFor(() => expect(document.querySelector(".yarl__portal")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cerrar" }));
    expect(document.activeElement).not.toBe(document.body);
  });

  it("does not restore focus into the dialog after it has closed", async () => {
    const outsideButton = document.createElement("button");
    document.body.append(outsideButton);
    try {
      outsideButton.focus();
      const onExitComplete = vi.fn();
      const { rerender } = render(
        <CertModal
          isOpen
          onClose={vi.fn()}
          onExitComplete={onExitComplete}
          cert="/certs/a.webp"
          title="Curso A"
        />,
      );
      const enlargeButton = screen.getByRole("button", {
        name: /Ampliar certificado oficial de Curso A/i,
      });
      enlargeButton.focus();
      fireEvent.keyDown(enlargeButton, { key: "Enter" });
      fireEvent.click(enlargeButton);
      await waitFor(() => expect(document.querySelector(".yarl__portal")).toBeInTheDocument());

      rerender(
        <CertModal
          isOpen={false}
          onClose={vi.fn()}
          onExitComplete={onExitComplete}
          cert="/certs/b.webp"
          title="Curso B"
        />,
      );

      await waitFor(() => expect(onExitComplete).toHaveBeenCalledOnce());
      await waitFor(() => expect(document.querySelector(".yarl__portal")).not.toBeInTheDocument());
      expect(document.activeElement).toBe(outsideButton);
    } finally {
      outsideButton.remove();
    }
  });

  it("applies safe-area insets on modal backdrop container", () => {
    const { baseElement } = render(
      <CertModal
        isOpen={true}
        onClose={vi.fn()}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );

    const backdrop = baseElement.querySelector(".fixed.inset-0.z-\\[9999\\]");
    expect(backdrop).not.toBeNull();
    expect(backdrop?.className).toContain("pt-[max(1rem,env(safe-area-inset-top))]");
    expect(backdrop?.className).toContain("pb-[max(1rem,env(safe-area-inset-bottom))]");
  });

  it("does not touch browser history itself (the router owns it)", () => {
    const pushStateSpy = vi.spyOn(window.history, "pushState");
    const backSpy = vi.spyOn(window.history, "back");

    render(
      <CertModal
        isOpen={true}
        onClose={vi.fn()}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );
    screen.getByRole("button", { name: /Cerrar/i }).click();

    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(backSpy).not.toHaveBeenCalled();
  });

  it("calls onClose when closed via X button", () => {
    const onClose = vi.fn();

    render(
      <CertModal
        isOpen={true}
        onClose={onClose}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );

    screen.getByRole("button", { name: /Cerrar/i }).click();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when closed via backdrop click", () => {
    const onClose = vi.fn();

    const { baseElement } = render(
      <CertModal
        isOpen={true}
        onClose={onClose}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );

    const backdrop = baseElement.querySelector(".fixed.inset-0.z-\\[9999\\]") as HTMLElement;
    expect(backdrop).not.toBeNull();
    backdrop.click();

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when closed via Escape key", () => {
    const onClose = vi.fn();

    render(
      <CertModal
        isOpen={true}
        onClose={onClose}
        cert="/certs/Google Cybersecurity Certificate.webp"
        title="Google Cybersecurity"
      />,
    );

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
