import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Proyectos } from "@/components/sections/Proyectos";
import { PROJECTS } from "@/data/projects";
import { INVESTIGATIONS } from "@/data/investigations";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("Proyectos section - Tactical Repository Dossiers", () => {
  it("renders the section header and kicker", () => {
    render(<Proyectos />);
    expect(screen.getByRole("heading", { name: /Proyectos/i })).toBeInTheDocument();
    expect(screen.getByText(/SECTION_03 \/\/ REPOSITORIES/i)).toBeInTheDocument();
  });

  it("renders both tactical project dossier cards with titles and descriptions", () => {
    render(<Proyectos />);
    for (const p of PROJECTS) {
      expect(screen.getByRole("heading", { name: p.title })).toBeInTheDocument();
      expect(screen.getByText(p.description)).toBeInTheDocument();
    }
  });

  it("renders project IDs without domain labels or main/MIT telemetry", () => {
    render(<Proyectos />);
    expect(screen.getByText("PRJ_01")).toBeInTheDocument();
    expect(screen.getByText("PRJ_02")).toBeInTheDocument();
    expect(screen.queryByText(/LABS_SOC\.REPO/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AUTOMATION_BT\.REPO/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\/\/ MIT/i)).not.toBeInTheDocument();
  });

  it("renders direct GitHub repository links with secure attributes", () => {
    render(<Proyectos />);
    for (const p of PROJECTS.filter((project) => project.href)) {
      const link = screen.getByRole("link", {
        name: new RegExp(`Ver repositorio ${p.title}`, "i"),
      });
      expect(link).toHaveAttribute("href", p.href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer");
    }
  });

  it("marks the ti-pot card as private with a muted badge", () => {
    render(<Proyectos />);
    expect(screen.getByText("CÓDIGO PRIVADO")).toBeInTheDocument();
    expect(screen.getByText("HONEYPOT // SOC")).toBeInTheDocument();
  });

  it("links the ti-pot card to its internal case study page", () => {
    render(<Proyectos />);
    const link = screen.getByRole("link", { name: /Leer el caso de estudio de ti-pot/i });
    expect(link).toHaveAttribute("href", "/proyectos/ti-pot");
  });

  it("does not link the private ti-pot repository to GitHub", () => {
    render(<Proyectos />);
    const githubLinks = Array.from(document.querySelectorAll("a")).filter((a) =>
      a.getAttribute("href")?.includes("github.com/dsandili06/ti-pot"),
    );
    expect(githubLinks).toHaveLength(0);
  });

  it("renders verified scripts in BlueTeam-Scripts arsenal", () => {
    render(<Proyectos />);
    expect(screen.getByText("event_log_parser.py")).toBeInTheDocument();
    expect(screen.getByText("autoruns_analyzer.ps1")).toBeInTheDocument();
    expect(screen.getByText("dll_checker.ps1")).toBeInTheDocument();
    expect(screen.getByText("suspicious_powershell_detector.py")).toBeInTheDocument();
  });

  it("renders in-page bridge link from Artifakt Labs to #investigaciones", () => {
    render(<Proyectos />);
    const bridgeLink = screen.getByRole("link", { name: /Explorar Writeups \(#04\)/i });
    expect(bridgeLink).toHaveAttribute("href", "#investigaciones");
  });

  it("renders verified arsenal modules in Artifakt Labs", () => {
    render(<Proyectos />);
    expect(screen.getByText("Disk Forensics")).toBeInTheDocument();
    expect(screen.getByText("Memory Forensics")).toBeInTheDocument();
    expect(screen.getByText("Network Forensics")).toBeInTheDocument();
    expect(screen.getByText("TTPs Mapping")).toBeInTheDocument();
  });

  it("renders tactical bento metrics on both projects", () => {
    render(<Proyectos />);
    expect(screen.getByText(`${INVESTIGATIONS.length} Writeups`)).toBeInTheDocument();
    expect(screen.getByText("12+ Scripts")).toBeInTheDocument();
    expect(screen.getByText("CyberDefenders · THM")).toBeInTheDocument();
    expect(screen.getByText("Blue Team · DFIR")).toBeInTheDocument();
  });

  it("does not render a placeholder progress card", () => {
    render(<Proyectos />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.queryByText(/Próximo proyecto en construcción/i)).not.toBeInTheDocument();
  });
});
