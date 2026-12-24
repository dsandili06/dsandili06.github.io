import { readdirSync, readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WriteupMarkdown } from "@/components/features/writeups/WriteupMarkdown";
import { parseFindings } from "@/components/features/writeups/writeupFindings";

const DIR = "src/data/writeups/";
const FILES = readdirSync(DIR).filter((file) => file.endsWith(".md"));

const MD = `## Escenario

Un caso.

## Preguntas

### Contexto

Sin pregunta.

### 1. IP del atacante

**Q1.** Which IP?

Se ve en Wireshark.

<img width="1919" height="705" alt="Conversaciones" src="https://github.com/user-attachments/assets/no-existe">

Y en el filtro.

> **R:** \`10.0.2.4\`

### 2. Técnica

**Q2.** Which technique?

> **R:** \`T1046\`, \`T1595\`

## Herramientas

- Wireshark
`;

function renderMarkdown(markdown: string) {
  return render(
    <WriteupMarkdown
      markdown={markdown}
      investigationHref="https://github.com/usuario/repo"
      onOpenImage={vi.fn()}
    />,
  ).container;
}

describe("the questions of a writeup", () => {
  afterEach(cleanup);

  it("lists what each question leaves known and the sections after them", () => {
    const { findings, rest } = parseFindings(MD);
    expect(findings).toEqual([
      {
        number: 1,
        title: "IP del atacante",
        id: "writeup-content-1-ip-del-atacante",
        answer: "10.0.2.4",
      },
      { number: 2, title: "Técnica", id: "writeup-content-2-técnica", answer: "T1046, T1595" },
    ]);
    expect(rest.map(({ text }) => text)).toEqual(["Herramientas"]);
  });

  it("puts the explanation next to the question and keeps the order of the rest", () => {
    const container = renderMarkdown(MD);
    const [first, second] = container.querySelectorAll(".question");
    expect(first.querySelector(".question-lead")).toHaveTextContent(
      /^Q1\. Which IP\?\s*Se ve en Wireshark\.$/,
    );
    expect([...first.children].map(({ tagName }) => tagName)).toEqual([
      "H3",
      "DIV",
      "FIGURE",
      "P",
      "ASIDE",
    ]);
    expect(second.querySelector(".answer")).toHaveTextContent("R: T1046, T1595");
    expect(second.querySelector(".answer .redacted")).toHaveTextContent(/^T1046, T1595$/);
    expect(container.querySelector(".question")).not.toHaveTextContent("Sin pregunta.");
  });

  it.each(FILES)("loses no text of %s and matches each answer with the list", (file) => {
    const markdown = readFileSync(DIR + file, "utf8");
    const container = renderMarkdown(markdown);
    const { findings } = parseFindings(markdown);
    const questions = [...container.querySelectorAll(".question")];

    expect(findings.length).toBe(markdown.match(/^\*\*Q\d+\.\*\*/gm)?.length);
    expect(
      questions.map((question) => ({
        id: question.querySelector("h3")?.id,
        number: Number(question.querySelector<HTMLElement>(".answer")?.dataset.answer),
        answer: question.querySelector(".redacted")?.textContent,
      })),
    ).toEqual(findings.map(({ id, number, answer }) => ({ id, number, answer })));
    // Each paragraph that starts with bold text is still there, and in the same order.
    const bold = [...markdown.matchAll(/^(?:> )?\*\*([^*`]+)\*\*/gm)].map(([, text]) => text);
    const all = container.textContent ?? "";
    let from = 0;
    for (const text of bold) {
      const at = all.indexOf(text, from);
      expect(at, text).toBeGreaterThanOrEqual(0);
      from = at + text.length;
    }
  });
});
