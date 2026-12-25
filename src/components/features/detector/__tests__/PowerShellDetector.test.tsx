import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { detectPowerShell, detectSoFar } from "@/components/features/detector/detectPowerShell";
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

describe("detectSoFar", () => {
  it("only rises while the command is written, and ends in the whole result", () => {
    for (const command of [ENCODED, DOWNLOAD, NORMAL]) {
      const detection = detectPowerShell(command);
      let before = detectSoFar(detection, 0);
      expect(before).toEqual({ hits: [], max: null });
      for (let length = 1; length <= command.length; length++) {
        const now = detectSoFar(detection, length);
        expect(now.hits, command.slice(0, length)).toEqual(expect.arrayContaining(before.hits));
        before = now;
      }
      expect(before).toEqual({ hits: detection.hits, max: detection.max });
    }
  });

  it("waits for the whole match", () => {
    const detection = detectPowerShell(ENCODED);
    const end = ENCODED.indexOf("-W Hidden") + "-W Hidden".length;
    expect(detectSoFar(detection, end - 1).max).toBeNull();
    expect(detectSoFar(detection, end).max).toBe("LOW");
  });
});

describe("PowerShellDetector", () => {
  const matchMedia = window.matchMedia.bind(window);
  /** Makes true the media queries that contain one of the texts. */
  const media = (...texts: string[]) =>
    vi.stubGlobal("matchMedia", (query: string) => ({
      ...matchMedia(query),
      matches: texts.some((text) => query.includes(text)),
    }));

  const field = () => screen.getByRole("textbox", { name: "Comando de PowerShell" });
  const type = (value: string) => fireEvent.change(field(), { target: { value } });
  const pick = (example: string) => fireEvent.click(screen.getByRole("button", { name: example }));
  /** The layer with the glosses. The other one has the plain command. */
  const glossed = (container: HTMLElement) => container.querySelector(".glossed")!;
  const severity = () => screen.getByText(/^(—|Limpio|LOW|MEDIUM|HIGH)$/);
  const isBefore = (first: Element, second: Element) =>
    Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe.each([
    { size: "small", queries: [] },
    { size: "wide", queries: ["min-width"] },
  ])("on any screen, here a $size one", ({ queries }) => {
    beforeEach(() => media(...queries));

    it("analyzes what the visitor types, in one line, and translates each part", () => {
      const { container } = render(<PowerShellDetector />);
      expect(severity()).toHaveTextContent("HIGH");
      expect(screen.getByText(/Abre PowerShell sin mostrar la ventana/)).toHaveTextContent(
        'y corre algo escondido. Lo escondido dice: Write-Output "hola"',
      );

      type("Get-Date");
      expect(severity()).toHaveTextContent("Limpio");
      expect(screen.getByText("Ninguna de las 12 reglas saltó")).toBeInTheDocument();
      expect(screen.getByText(/Da la fecha y la hora\./)).toBeInTheDocument();
      expect(screen.queryByRole("list", { name: "Reglas que saltaron" })).toBeNull();

      type("reg add\nHKCU");
      expect(field()).toHaveValue("reg add HKCU");
      expect(severity()).toHaveTextContent("MEDIUM");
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
      pick("Descarga");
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
      media(...queries, "reduce");
      const { container } = render(<PowerShellDetector />);
      pick("Descarga");
      expect(glossed(container)).not.toHaveClass("invisible");
      expect(severity()).toHaveTextContent("MEDIUM");
    });

    it("empties the field to write another command, and keeps the one in progress", () => {
      render(<PowerShellDetector />);
      const own = screen.getByRole("button", { name: "Escribí el tuyo" });
      fireEvent.click(own);
      expect(field()).toHaveValue("");
      expect(field()).toHaveFocus();
      expect(severity()).toHaveTextContent("—");
      expect(screen.getByText(/Escribí un comando y acá aparece qué hace\./)).toBeInTheDocument();

      type("foo bar");
      expect(screen.getByText(/No tengo traducción para este comando\./)).toBeInTheDocument();
      fireEvent.click(own);
      expect(field()).toHaveValue("foo bar");
    });

    it("shows markup as text", () => {
      const { container } = render(<PowerShellDetector />);
      type("<img src=x onerror=alert(1)>");
      expect(container.querySelector("img")).toBeNull();
    });
  });

  describe("on a wide screen", () => {
    beforeEach(() => media("min-width"));

    it("puts the severity and the whole sentence below the command", () => {
      render(<PowerShellDetector />);
      expect(isBefore(field(), severity())).toBe(true);
      expect(screen.getByText(/^Abre PowerShell/)).not.toHaveClass("sr-only");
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
  });

  describe("on a small screen", () => {
    it("puts the severity above the command, and leaves the sentence for screen readers", () => {
      render(<PowerShellDetector />);
      expect(isBefore(severity(), field())).toBe(true);
      const sentence = screen.getByText(/Abre PowerShell sin mostrar la ventana/);
      expect(sentence).toHaveClass("sr-only");
      expect(sentence).toHaveTextContent(/^HIGH\. Saltaron 3 reglas de 12\. Abre PowerShell/);
    });

    it("raises the severity while an example types itself, and reads the result once", () => {
      vi.useFakeTimers();
      render(<PowerShellDetector />);
      pick("Codificado");
      const spoken = screen.getByText(/^HIGH\. Saltaron 3 reglas/);
      expect(spoken).toHaveAttribute("aria-live", "polite");
      const rules = () =>
        within(screen.getByRole("list", { name: "Reglas que saltaron" }))
          .getAllByRole("listitem")
          .filter((item) => !item.classList.contains("invisible")).length;

      const steps: string[] = [];
      for (let time = 0; time < 1600; time += 24) {
        const step = `${severity().textContent} ${rules()}`;
        if (steps.at(-1) !== step) steps.push(step);
        expect(spoken).toHaveTextContent(/^HIGH\. Saltaron 3 reglas/);
        act(() => {
          vi.advanceTimersByTime(24);
        });
      }
      expect(steps).toEqual(["— 0", "Limpio 0", "LOW 1", "HIGH 2", "HIGH 3"]);
    });

    it("opens the 12 rules with their expressions, first the ones that fired", () => {
      render(<PowerShellDetector />);
      type("reg add HKCU");
      const toggle = screen.getByRole("button", { name: "Ver las 12 reglas" });
      fireEvent.click(toggle);
      expect(toggle).toHaveAccessibleName("Ocultar las 12 reglas");
      const list = screen.getByRole("list", { name: "12 reglas" });
      const texts = within(list)
        .getAllByRole("listitem")
        .map((rule) => rule.textContent);
      expect(texts[0]).toMatch(/^Registry Modification/);
      expect(texts.sort()).toEqual(
        POWERSHELL_RULES.map(({ name, pattern }) => name + pattern).sort(),
      );
    });

    it("says that it has no translation when the visitor finishes, not at each letter", () => {
      render(<PowerShellDetector />);
      const messages = () => screen.queryAllByText("No tengo traducción para este comando.");
      fireEvent.focus(field());
      type("foo bar");
      expect(messages()).toHaveLength(0);
      fireEvent.keyDown(field(), { key: "Enter" });
      expect(messages()).toHaveLength(1);
      type("whoami");
      fireEvent.keyDown(field(), { key: "Enter" });
      expect(messages()).toHaveLength(0);
    });
  });
});
