import { parseToc, type TocEntry } from "@/components/features/writeups/writeupToc";

/** What one question of the lab leaves known. */
export type Finding = { number: number; title: string; id: string; answer: string };

/** The questions of a writeup, in order, and the sections that come after the last one. */
export function parseFindings(markdown: string): { findings: Finding[]; rest: TocEntry[] } {
  const toc = parseToc(markdown);
  const findings: Finding[] = [];
  let rest = toc.length;
  let entry = -1;
  let number = 0;
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    if (/^#{2,3}\s+\S/.test(line)) {
      entry++;
      number = 0;
      continue;
    }
    number = Number(/^\*\*Q(\d+)\.\*\*/.exec(line)?.[1] ?? number);
    const answer = /^>\s*\*\*(?:R|Respuesta):\*\*\s*(.+?)\s*$/.exec(line)?.[1];
    if (!answer || !number || toc[entry]?.depth !== 3) continue;
    const { text, id } = toc[entry];
    const title = text.replace(/^\d+\.\s*/, "");
    findings.push({ number, title, id, answer: answer.replace(/`/g, "") });
    number = 0;
    rest = entry + 1;
  }
  return { findings, rest: toc.slice(rest).filter(({ depth }) => depth === 2) };
}
