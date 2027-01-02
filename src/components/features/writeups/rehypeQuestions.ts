import type { ExtraProps } from "react-markdown";

type Element = NonNullable<ExtraProps["node"]>;
type Node = Element["children"][number];
/** Only the part of the tree that the plugin reads. */
type Tree = { children: (Node | { type: "doctype" })[] };

const HEADINGS = ["h1", "h2", "h3"];
/** Lengths of answer that need a smaller size. */
const LONG = 34;
const VERY_LONG = 90;

const isElement = (node: Tree["children"][number] | undefined): node is Element =>
  node?.type === "element";
const isBlank = (node: Tree["children"][number]) => node.type === "text" && !node.value.trim();

export function textOf(node: Tree["children"][number] | undefined): string {
  if (node?.type === "text") return node.value;
  return isElement(node) ? node.children.map(textOf).join("") : "";
}

/** The first thing in the element, when it is bold: "Q1." in a question, "R:" in an answer. */
function boldStart(node: Element | undefined): string {
  const first = node?.children.find((child) => !isBlank(child));
  return isElement(first) && first.tagName === "strong" ? textOf(first).trim() : "";
}

/** Number of the original lab question ("**Q3.** ..."), or 0 when it is another paragraph. */
export function questionNumber(node: Tree["children"][number] | undefined): number {
  if (!isElement(node) || node.tagName !== "p") return 0;
  return Number(/^Q(\d+)\.$/.exec(boldStart(node))?.[1] ?? 0);
}

/** The ATT&CK tactics of the lab ("**Tácticas**: Execution | Discovery."), one or more, or none. */
export function tacticsOf(node: Tree["children"][number] | undefined): string[] {
  if (!isElement(node) || node.tagName !== "p" || !/^Tácticas?$/.test(boldStart(node))) return [];
  return /^Tácticas?: (.+)\.$/.exec(textOf(node).trim())?.[1].split(" | ") ?? [];
}

export function isAnswer(node: Tree["children"][number] | undefined): node is Element {
  if (!isElement(node) || node.tagName !== "blockquote") return false;
  return /^(Respuesta\b|R:)/.test(boldStart(node.children.find(isElement)));
}

function isCapture(node: Tree["children"][number]): boolean {
  if (!isElement(node)) return false;
  if (node.tagName === "img") return true;
  const inside = node.children.filter((child) => !isBlank(child));
  return node.tagName === "p" && inside.length === 1 && isCapture(inside[0]);
}

const element = (
  tagName: string,
  properties: Element["properties"],
  children: Node[],
): Element => ({
  type: "element",
  tagName,
  properties,
  children,
});

/** Wraps what comes after "R:", which is the part that starts under a bar. */
function markAnswer(answer: Element, number: number) {
  const paragraph = answer.children.find(isElement)!;
  let start = paragraph.children.findIndex((child) => !isBlank(child)) + 1;
  // The space after "R:" stays outside, for those who copy or listen to the text.
  while (start < paragraph.children.length && isBlank(paragraph.children[start])) start++;
  const value = paragraph.children.splice(start);
  const { length } = value.map(textOf).join("");
  paragraph.children.push(element("span", { className: ["redacted"] }, value));
  answer.properties = {
    ...answer.properties,
    dataAnswer: number,
    dataLength: length > VERY_LONG ? "very-long" : length > LONG ? "long" : "short",
  };
}

/**
 * Groups each question of the lab in a `<section>`: its heading, the question with the
 * explanation at its side, the captures and the answer. The order of the text never changes.
 */
export function rehypeQuestions() {
  return (tree: Tree) => {
    const nodes = tree.children;
    const grouped: Tree["children"] = [];
    for (let i = 0; i < nodes.length;) {
      const heading = nodes[i++];
      grouped.push(heading);
      let start = i;
      while (start < nodes.length && isBlank(nodes[start])) start++;
      const number = questionNumber(nodes[start]);
      if (!isElement(heading) || heading.tagName !== "h3" || !number) continue;

      let end = start;
      while (end < nodes.length) {
        const node = nodes[end];
        if (isElement(node) && HEADINGS.includes(node.tagName)) break;
        end++;
      }
      const [question, ...rest] = nodes.slice(start, end).filter((n) => !isBlank(n)) as Node[];
      const answer = rest.find(isAnswer);
      if (answer) markAnswer(answer, number);
      const cut = rest.findIndex((node) => isCapture(node) || isAnswer(node));
      const text = cut < 0 ? rest : rest.slice(0, cut);
      grouped.pop();
      grouped.push(
        element("section", { className: ["question"] }, [
          heading,
          element("div", { className: ["question-lead"] }, [question, element("div", {}, text)]),
          ...rest.slice(text.length),
        ]),
      );
      i = end;
    }
    tree.children = grouped;
  };
}
