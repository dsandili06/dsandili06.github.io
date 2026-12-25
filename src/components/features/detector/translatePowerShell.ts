import type { Detection, Segment } from "@/components/features/detector/detectPowerShell";
import { POWERSHELL_GLOSSES, type Gloss } from "@/data/powershellGlosses";
import type { PowerShellRule, Severity } from "@/data/powershellRules";

export type PartGloss = {
  text: string;
  severity: Severity | null;
  /** The encoded command of the part, before and after decoding it. */
  encoded: { source: string; text: string } | null;
  /** Numbers of the rules that fired here: positions in `notes`, from 1. */
  notes: number[];
};

export type Part = { segments: Segment[]; gloss: PartGloss | null };

export type Translation = {
  /** The command split into the parts that have a gloss and the ones that do not. */
  parts: Part[];
  /** The glosses as one sentence. Empty when no part is known. */
  sentence: string;
  /** The rules that fired, in the order of the command. */
  notes: PowerShellRule[];
};

type Span = {
  start: number;
  end: number;
  role: Gloss["role"];
  text: string;
  encoded: PartGloss["encoded"];
};

const HIDDEN_LENGTH = 120;
const LEVELS: (Severity | null)[] = [null, "LOW", "MEDIUM", "HIGH"];
/**
 * What closes or joins a part, like the `|` of a pipeline. It stays next to the part: a gloss
 * can be wider than its code, and would leave it alone in the middle of the line.
 */
const TAIL = /^\s*[|;&,)}\]]+/;

const GLOSSES = POWERSHELL_GLOSSES.map((gloss) => ({
  ...gloss,
  regex: new RegExp(gloss.pattern, "gi"),
}));

/** `-EncodedCommand` takes UTF-16 text in Base64. Null when it does not hold readable text. */
export function decodeCommand(source: string): string | null {
  try {
    const bytes = Uint8Array.from(atob(source), (char) => char.charCodeAt(0));
    const text = new TextDecoder("utf-16le", { fatal: true }).decode(bytes);
    const line = text.replace(/\s+/g, " ").trim();
    if (!/^[\x20-\x7e\u00a1-\u024f]+$/.test(line)) return null;
    return line.length > HIDDEN_LENGTH ? `${line.slice(0, HIDDEN_LENGTH)}…` : line;
  } catch {
    return null;
  }
}

/** Splits `segments` so that they start at `start` and stop at `end`. */
export function cutSegments(segments: Segment[], start: number, end: number): Segment[] {
  const cut: Segment[] = [];
  let offset = 0;
  for (const { text, severity } of segments) {
    const piece = text.slice(Math.max(0, start - offset), Math.max(0, end - offset));
    if (piece) cut.push({ text: piece, severity });
    offset += text.length;
  }
  return cut;
}

function findSpans(command: string): Span[] {
  const spans: Span[] = [];
  for (const { regex, role, text, lead, encoded } of GLOSSES) {
    for (const match of command.matchAll(regex)) {
      const start = match.index + (lead ? match[1].length : 0);
      const end = match.index + match[0].length;
      if (spans.some((span) => start < span.end && end > span.start)) continue;
      const hidden = encoded ? decodeCommand(match[1]) : null;
      spans.push({
        start,
        end,
        role,
        text: typeof text === "string" ? text : text(match),
        encoded: hidden === null ? null : { source: match[1], text: hidden },
      });
    }
  }
  return spans.sort((a, b) => a.start - b.start);
}

/** Joins the actions: "abre A sin B, y corre C". Marks the last one with its "y". */
function writeSentence(spans: Span[]): string {
  const actions: { first: Span | null; how: string[] }[] = [];
  for (const span of spans) {
    if (span.role === "do") {
      if (!actions.some(({ first }) => first?.text === span.text)) {
        actions.push({ first: span, how: [] });
      }
    } else {
      if (actions.length === 0) actions.push({ first: null, how: [] });
      const { how } = actions[actions.length - 1];
      if (!how.includes(span.text)) how.push(span.text);
    }
  }
  const last = actions[actions.length - 1];
  if (!last) return "";
  if (actions.length > 1 && last.first) {
    last.first.text = `${/^h?i/i.test(last.first.text) ? "e" : "y"} ${last.first.text}`;
  }
  const phrases = actions.map(({ first, how }) =>
    [first?.text, how.join(", ")].filter(Boolean).join(" "),
  );
  const start = phrases.slice(0, -1).join(", ");
  const comma = actions.length > 2 || actions.slice(0, -1).some(({ how }) => how.length > 0);
  const sentence = start
    ? `${start}${comma ? "," : ""} ${phrases[phrases.length - 1]}`
    : phrases[0];
  return `${sentence[0].toUpperCase()}${sentence.slice(1)}.`;
}

/** Says in plain words what each known part of the command does. */
export function translatePowerShell(
  command: string,
  { segments, matches }: Pick<Detection, "segments" | "matches">,
): Translation {
  const notes: PowerShellRule[] = [];
  for (const { rule } of [...matches].sort((a, b) => a.start - b.start)) {
    if (!notes.includes(rule)) notes.push(rule);
  }

  const spans = findSpans(command);
  const sentence = writeSentence(spans);

  const parts: Part[] = [];
  let offset = 0;
  for (const [index, { start, end, text, encoded }] of spans.entries()) {
    if (start > offset) parts.push({ segments: cutSegments(segments, offset, start), gloss: null });
    const own = cutSegments(segments, start, end);
    const tail = TAIL.exec(command.slice(end, spans[index + 1]?.start))?.[0].length ?? 0;
    const fired = matches.filter((match) => match.start < end && match.end > start);
    parts.push({
      segments: cutSegments(segments, start, end + tail),
      gloss: {
        text,
        encoded,
        severity: LEVELS[Math.max(...own.map(({ severity }) => LEVELS.indexOf(severity)))],
        notes: notes.flatMap((rule, position) =>
          fired.some((match) => match.rule === rule) ? [position + 1] : [],
        ),
      },
    });
    offset = end + tail;
  }
  if (offset < command.length) {
    parts.push({ segments: cutSegments(segments, offset, command.length), gloss: null });
  }
  return { parts, sentence, notes };
}
