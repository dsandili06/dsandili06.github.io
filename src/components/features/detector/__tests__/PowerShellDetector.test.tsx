import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { detectPowerShell } from "@/components/features/detector/detectPowerShell";
import { PowerShellDetector } from "@/components/features/detector/PowerShellDetector";
import { POWERSHELL_EXAMPLES, POWERSHELL_RULES } from "@/data/powershellRules";

const [ENCODED, DOWNLOAD, NORMAL] = POWERSHELL_EXAMPLES.map((example) => example.command);
const names = (command: string) => detectPowerShell(command).hits.map((hit) => hit.name);

describe("detectPowerShell", () => {
  it("finds the rules of each example and keeps the highest severity", () => {
    expect(names(ENCODED)).toEqual(["Encoded Command", "Bypass Execution Policy", "Hidden Window"]);
    expect(detectPowerShell(ENCODED).max).toBe("HIGH");
    expect(names(DOWNLOAD)).toEqual(["DownloadString", "Net Download"]);
    expect(detectPowerShell(DOWNLOAD).max).toBe("MEDIUM");
    expect(detectPowerShell(NORMAL)).toMatchObject({ hits: [], max: null });
  });

  it("ignores case, like the script", () => {
    expect(names("invoke-expression $a")).toEqual(["Invoke Expression"]);
  });

  it("marks the matched text without changing the command", () => {
    const { segments } = detectPowerShell(ENCODED);
    expect(segments.map((segment) => segment.text).join("")).toBe(ENCODED);
    expect(segments.find((segment) => segment.severity === "LOW")?.text).toBe("-W Hidden");
  });

  it("handles an empty command", () => {
    expect(detectPowerShell("")).toEqual({ hits: [], max: null, segments: [] });
  });
});

describe("PowerShellDetector", () => {
  const field = () => screen.getByRole("textbox", { name: /comando de PowerShell/ });

  it("analyzes what the visitor types", () => {
    const { container } = render(<PowerShellDetector />);
    expect(screen.getByText("HIGH")).toBeInTheDocument();

    fireEvent.change(field(), { target: { value: "Get-Date" } });
    expect(screen.getByText("Limpio")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-lit]")).toHaveLength(0);

    fireEvent.change(field(), { target: { value: "reg add\nHKCU" } });
    expect(field()).toHaveValue("reg add HKCU");
    expect(screen.getByText("MEDIUM")).toBeInTheDocument();
    expect(screen.getByText(/Saltó 1 regla de 12/)).toHaveTextContent(
      "Saltó 1 regla de 12: Registry Modification.",
    );
  });

  it("loads the examples and lists every rule with its expression", () => {
    render(<PowerShellDetector />);
    fireEvent.click(screen.getByRole("button", { name: "Descarga" }));
    expect(field()).toHaveValue(DOWNLOAD);
    const rules = within(screen.getByRole("list", { name: "Reglas del detector" }));
    expect(rules.getAllByRole("listitem")).toHaveLength(POWERSHELL_RULES.length);
  });

  it("keeps the rules that did not fire behind a button on narrow screens", () => {
    render(<PowerShellDetector />);
    fireEvent.change(field(), { target: { value: "reg add HKCU" } });
    const rules = screen.getByRole("list", { name: "Reglas del detector" });
    const hidden = () => rules.querySelectorAll("li.max-sm\\:hidden").length;
    expect(hidden()).toBe(POWERSHELL_RULES.length - 1);

    const toggle = screen.getByRole("button", { name: "Ver las 12 reglas" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", rules.id);
    fireEvent.click(toggle);
    expect(hidden()).toBe(0);
    expect(screen.getByRole("button", { name: "Ver solo las que saltaron" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("shows markup as text", () => {
    const { container } = render(<PowerShellDetector />);
    fireEvent.change(field(), { target: { value: "<img src=x onerror=alert(1)>" } });
    expect(container.querySelector("img")).toBeNull();
  });
});
