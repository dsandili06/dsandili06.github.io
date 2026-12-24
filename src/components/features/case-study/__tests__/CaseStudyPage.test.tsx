import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CaseStudyPage } from "@/components/features/case-study/CaseStudyPage";
import { TI_POT } from "@/data/tiPot";

describe("CaseStudyPage", () => {
  it("renders the project title as the only h1", () => {
    render(<CaseStudyPage study={TI_POT} />);
    expect(screen.getByRole("heading", { level: 1, name: "ti-pot" })).toBeInTheDocument();
  });

  it("renders every section title as an h2", () => {
    render(<CaseStudyPage study={TI_POT} />);
    for (const section of TI_POT.sections) {
      expect(screen.getByRole("heading", { level: 2, name: section.title })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 2, name: "Galería" })).toBeInTheDocument();
  });

  it("shows the security facts and no programming section", () => {
    render(<CaseStudyPage study={TI_POT} />);
    expect(screen.getByText("Superficie expuesta")).toBeInTheDocument();
    expect(screen.getByText("MITRE ATT&CK, 44 técnicas")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /Ingeniería/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/FastAPI|React|SQLite/)).not.toBeInTheDocument();
  });

  it("renders section items as term and detail pairs", () => {
    render(<CaseStudyPage study={TI_POT} />);
    expect(screen.getByText("Honeyfiles").tagName).toBe("DT");
    expect(screen.getByRole("heading", { level: 3, name: "Próximos pasos" })).toBeInTheDocument();
  });

  it("renders a section outro after its items", () => {
    render(<CaseStudyPage study={TI_POT} />);
    const section = TI_POT.sections.find((s) => s.outro);
    expect(section).toBeDefined();
    const outro = screen.getByText(section!.outro!);
    expect(outro.tagName).toBe("P");
    const list = outro.previousElementSibling;
    expect(list?.tagName).toBe("DL");
  });

  it("renders one zoom button per gallery image", () => {
    render(<CaseStudyPage study={TI_POT} />);
    expect(screen.getAllByRole("button", { name: /Ampliar imagen/i })).toHaveLength(
      TI_POT.gallery.length,
    );
    expect(TI_POT.gallery).toHaveLength(4);
  });

  it("links back to the ti-pot section of the home page", () => {
    render(<CaseStudyPage study={TI_POT} />);
    const backLinks = screen.getAllByRole("link", { name: /Volver al inicio/i });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of backLinks) expect(link).toHaveAttribute("href", "/#ti-pot");
  });

  it("does not link to any GitHub URL", () => {
    const { container } = render(<CaseStudyPage study={TI_POT} />);
    expect(container.querySelectorAll('a[href*="github.com"]')).toHaveLength(0);
  });
});
