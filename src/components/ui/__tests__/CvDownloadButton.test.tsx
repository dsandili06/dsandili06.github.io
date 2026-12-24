import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CvDownloadButton } from "@/components/ui/CvDownloadButton";
import { CONTACT } from "@/data/site";

describe("CvDownloadButton", () => {
  it("exposes a single accessible download link", () => {
    render(<CvDownloadButton />);
    const link = screen.getByRole("link", { name: "Descargar CV (PDF)" });
    expect(link).toHaveAttribute("href", CONTACT.cv);
    expect(link).toHaveAttribute("download");
  });

  it("accepts extra classes", () => {
    render(<CvDownloadButton className="w-full" />);
    const link = screen.getByRole("link", { name: "Descargar CV (PDF)" });
    expect(link.className).toContain("w-full");
  });
});
