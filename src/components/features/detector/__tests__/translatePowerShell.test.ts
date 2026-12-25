import { describe, expect, it } from "vitest";
import { detectPowerShell } from "@/components/features/detector/detectPowerShell";
import {
  cutSegments,
  decodeCommand,
  translatePowerShell,
} from "@/components/features/detector/translatePowerShell";
import { POWERSHELL_EXAMPLES, POWERSHELL_RULES } from "@/data/powershellRules";

const translate = (command: string) => translatePowerShell(command, detectPowerShell(command));
const textOf = (segments: { text: string }[]) => segments.map(({ text }) => text).join("");
/** Base64 of UTF-16 text, for letters of one byte. */
const encode = (text: string) => btoa([...text].map((char) => `${char}\0`).join(""));

/** Text for the rules that are more than a list of words. */
const SAMPLES: Record<string, string[]> = {
  "Encoded Command": [`-enc ${encode("Get-Date; Get-Date")}`],
  "Bypass Execution Policy": ["-Exec bypass", "-exec unrestricted", "-exec remotesigned"],
  "Registry Modification": ["Set-ItemProperty HKLM:", "reg add", "RegWrite"],
  "Hidden Window": ["-W Hidden", "-WindowStyle Hidden", "-NonInteractive"],
  "String Concatenation Obf": ["'a' + 'b' + 'c'"],
  "Long Base64 String": ["A".repeat(120)],
};

/** The words of a rule like `\bA\b|B\.C`, so that a new word here also needs a gloss. */
function wordsOf(pattern: string): string[] {
  return pattern
    .replace(/^\(|\)$/g, "")
    .split("|")
    .map((word) => word.replace(/\\b/g, "").replace(/\\/g, ""));
}

describe("translatePowerShell", () => {
  it("writes the examples as one sentence", () => {
    expect(POWERSHELL_EXAMPLES.map(({ command }) => translate(command).sentence)).toEqual([
      "Abre PowerShell sin mostrar la ventana, sin respetar la política de ejecución, y corre algo escondido.",
      "Crea un cliente web y baja un archivo de internet.",
      String.raw`Lista lo que hay en C:\Logs con todo lo de adentro, y ordena por tamaño.`,
    ]);
  });

  it("numbers the rules in the order of the command and shows what was encoded", () => {
    const { parts, notes } = translate(POWERSHELL_EXAMPLES[0].command);
    expect(notes.map((rule) => rule.name)).toEqual([
      "Hidden Window",
      "Bypass Execution Policy",
      "Encoded Command",
    ]);
    const glosses = parts.flatMap(({ gloss }) => gloss ?? []);
    expect(glosses.map((gloss) => gloss.notes)).toEqual([[], [1], [2], [3]]);
    expect(glosses.map((gloss) => gloss.severity)).toEqual([null, "LOW", "HIGH", "HIGH"]);
    expect(glosses[3].encoded?.text).toBe('Write-Output "hola"');
  });

  it("has a gloss for everything that the rules look for, and keeps every letter", () => {
    for (const { name, pattern } of POWERSHELL_RULES) {
      for (const command of SAMPLES[name] ?? wordsOf(pattern)) {
        const { parts, notes } = translate(command);
        const number = notes.findIndex((rule) => rule.name === name) + 1;
        expect(number, `${name}: ${command}`).toBeGreaterThan(0);
        expect(
          parts.some(({ gloss }) => gloss?.notes.includes(number)),
          `${name}: ${command}`,
        ).toBe(true);
        expect(textOf(parts.flatMap(({ segments }) => segments))).toBe(command);
      }
    }
  });

  it("knows the short forms that PowerShell accepts", () => {
    const encoded = encode("Get-Date; Get-Date");
    const short: [string, string[]][] = [
      ["Hidden Window", ["-w h", "-w 1", "-win hidden", "-windowstyle hidden", "-NonI"]],
      ["Bypass Execution Policy", ["-ep bypass", "-ex bypass", "-ExecutionPolicy Bypass"]],
      ["Encoded Command", [`-e ${encoded}`, `-ec ${encoded}`, `-EncodedCommand ${encoded}`]],
      ["DownloadString", ["irm https://ejemplo.com", "Invoke-RestMethod"]],
    ];
    for (const [rule, commands] of short) {
      for (const command of commands) {
        const { parts, notes } = translate(command);
        expect(notes[0]?.name, command).toBe(rule);
        expect(parts[0].gloss?.notes, command).toContain(1);
      }
    }
  });

  it("does not mistake other options for the suspicious ones", () => {
    for (const command of [
      "Remove-Item a.txt -WhatIf",
      "Get-Content a.txt -Wait",
      "Out-File a.txt -Encoding utf8 -Width 100",
      "Get-ChildItem -Exclude bypass.txt",
      "firma.exe confirma",
    ]) {
      expect(detectPowerShell(command).hits, command).toEqual([]);
    }
  });

  it("translates everyday commands, only where a command can start", () => {
    expect(translate("Get-Process chrome").sentence).toBe("Busca el proceso chrome.");
    expect(translate("ls | sort").sentence).toBe("Lista lo que hay en la carpeta y ordena.");
    expect(translate(String.raw`del C:\Temp\a.txt -WhatIf`).sentence).toBe(
      String.raw`Borra C:\Temp\a.txt solo como simulacro.`,
    );
    expect(translate("mi-programa ls").sentence).toBe("");
    expect(translate("ls-propio").sentence).toBe("");
  });

  it("keeps next to each part the punctuation that comes after it", () => {
    const partsOf = (command: string) =>
      translate(command).parts.map(({ segments, gloss }) => [textOf(segments), Boolean(gloss)]);
    expect(partsOf(POWERSHELL_EXAMPLES[2].command)).toEqual([
      [String.raw`Get-ChildItem C:\Logs`, true],
      [" ", false],
      ["-Recurse |", true],
      [" ", false],
      ["Sort-Object Length", true],
    ]);
    expect(partsOf("ls|sort;")).toEqual([
      ["ls|", true],
      ["sort;", true],
    ]);
    expect(partsOf("ls  -foo |sort")).toEqual([
      ["ls", true],
      ["  -foo |", false],
      ["sort", true],
    ]);
  });

  it("says nothing about what it does not know", () => {
    expect(translate("")).toEqual({ parts: [], sentence: "", notes: [] });
    const { parts, sentence } = translate("  foo bar  ");
    expect(sentence).toBe("");
    expect(parts).toEqual([{ segments: [{ text: "  foo bar  ", severity: null }], gloss: null }]);
  });

  it("answers fast to a long command", () => {
    const start = performance.now();
    for (const piece of ["'a'+", "ls ", "((((", "-W ", "New-Object ", "A", "\"' "]) {
      translate(piece.repeat(400).slice(0, 400));
    }
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe("decodeCommand", () => {
  it("reads UTF-16 text in one line, as PowerShell does", () => {
    expect(decodeCommand(encode("Get-Date\r\n  whoami"))).toBe("Get-Date whoami");
  });

  it("shortens a long command", () => {
    expect(decodeCommand(encode("a".repeat(130)))).toBe(`${"a".repeat(120)}…`);
  });

  it("gives up when there is no readable text", () => {
    expect(decodeCommand("A".repeat(24))).toBeNull();
    expect(decodeCommand("no es base64")).toBeNull();
    expect(decodeCommand(btoa("texto de un byte"))).toBeNull();
  });
});

describe("cutSegments", () => {
  it("cuts across segments and drops the empty ones", () => {
    const segments = [
      { text: "abc", severity: null },
      { text: "def", severity: "LOW" as const },
    ];
    expect(cutSegments(segments, 2, 4)).toEqual([
      { text: "c", severity: null },
      { text: "d", severity: "LOW" },
    ]);
    expect(cutSegments(segments, 3, 6)).toEqual([{ text: "def", severity: "LOW" }]);
  });
});
