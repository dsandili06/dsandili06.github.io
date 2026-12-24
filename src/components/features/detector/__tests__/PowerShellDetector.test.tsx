import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(detectPowerShell("")).toEqual({
      hits: [],
      max: null,
      matches: [],
      segments: [],
    });
  });
});

describe("PowerShellDetector", () => {
  const field = () => screen.getByRole("textbox", { name: "Comando de PowerShell" });
  const type = (value: string) => fireEvent.change(field(), { target: { value } });
  /** The layer with the glosses. The other one has the plain command. */
  const glossed = (container: HTMLElement) => container.querySelector(".glossed")!;

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("translates and analyzes what the visitor types", () => {
    const { container } = render(<PowerShellDetector />);
    expect(screen.getByText("HIGH")).toBeInTheDocument();
    expect(screen.getByText(/^Abre PowerShell sin mostrar la ventana/)).toHaveTextContent(
      'y corre algo escondido. Lo escondido dice: Write-Output "hola"',
    );

    type("Get-Date");
    expect(screen.getByText("Limpio")).toBeInTheDocument();
    expect(screen.getByText("Ninguna de las 12 reglas saltó")).toBeInTheDocument();
    expect(screen.getByText("Da la fecha y la hora.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Reglas que saltaron" })).toBeNull();

    type("reg add\nHKCU");
    expect(field()).toHaveValue("reg add HKCU");
    expect(screen.getByText("MEDIUM")).toBeInTheDocument();
    expect(screen.getByText("Saltó 1 regla de 12")).toBeInTheDocument();
    expect(glossed(container).querySelector(".gloss-text")).toHaveTextContent(
      "escribe en el registro de Windows1",
    );
    const fired = within(screen.getByRole("list", { name: "Reglas que saltaron" }));
    expect(fired.getByRole("listitem")).toHaveTextContent(/^1 Registry Modification/);
  });

  it("shows the plain command while the visitor writes, and the glosses after Enter", () => {
    const { container } = render(<PowerShellDetector />);
    expect(glossed(container)).not.toHaveClass("invisible");

    fireEvent.focus(field());
    expect(glossed(container)).toHaveClass("invisible");
    type("whoami");
    expect(glossed(container)).toHaveClass("invisible");

    fireEvent.keyDown(field(), { key: "Enter" });
    expect(glossed(container)).not.toHaveClass("invisible");
    expect(field()).toHaveValue("whoami");

    fireEvent.keyDown(field(), { key: "a" });
    expect(glossed(container)).toHaveClass("invisible");
    fireEvent.blur(field());
    expect(glossed(container)).not.toHaveClass("invisible");
  });

  it("types the example that the visitor picks", () => {
    vi.useFakeTimers();
    const { container } = render(<PowerShellDetector />);
    fireEvent.click(screen.getByRole("button", { name: "Descarga" }));
    expect(field()).toHaveValue(DOWNLOAD);
    expect(screen.getByRole("button", { name: "Descarga" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(glossed(container)).toHaveClass("invisible");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(glossed(container)).not.toHaveClass("invisible");
  });

  it("does not type the example with reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    const { container } = render(<PowerShellDetector />);
    fireEvent.click(screen.getByRole("button", { name: "Descarga" }));
    expect(glossed(container)).not.toHaveClass("invisible");
  });

  it("empties the field to write another command, and keeps the one in progress", () => {
    render(<PowerShellDetector />);
    const own = screen.getByRole("button", { name: "Escribí el tuyo" });
    fireEvent.click(own);
    expect(field()).toHaveValue("");
    expect(field()).toHaveFocus();
    expect(screen.getByText("Escribí un comando y acá aparece qué hace.")).toBeInTheDocument();
    expect(screen.queryByText("Limpio")).toBeNull();

    type("foo bar");
    expect(screen.getByText("No tengo traducción para este comando.")).toBeInTheDocument();
    fireEvent.click(own);
    expect(field()).toHaveValue("foo bar");
  });

  it("keeps the rules that did not fire behind a button", () => {
    render(<PowerShellDetector />);
    type("reg add HKCU");
    const toggle = screen.getByRole("button", { name: "Ver las reglas que no saltaron" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list", { name: "Reglas que no saltaron" })).toBeNull();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const quiet = screen.getByRole("list", { name: "Reglas que no saltaron" });
    expect(toggle).toHaveAttribute("aria-controls", quiet.id);
    expect(within(quiet).getAllByRole("listitem")).toHaveLength(POWERSHELL_RULES.length - 1);
  });

  it("shows markup as text", () => {
    const { container } = render(<PowerShellDetector />);
    type("<img src=x onerror=alert(1)>");
    expect(container.querySelector("img")).toBeNull();
  });
});
