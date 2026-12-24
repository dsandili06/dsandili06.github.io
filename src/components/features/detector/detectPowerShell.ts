import { POWERSHELL_RULES, type PowerShellRule, type Severity } from "@/data/powershellRules";

export type Segment = { text: string; severity: Severity | null };

export type Detection = {
  hits: PowerShellRule[];
  max: Severity | null;
  /** The command split where the severity of the match changes. Joined, it is the input. */
  segments: Segment[];
};

const LEVELS: (Severity | null)[] = [null, "LOW", "MEDIUM", "HIGH"];

/** Same check as `analyze_line` in the script: every rule, case-insensitive, highest wins. */
export function detectPowerShell(command: string): Detection {
  const levels = new Array<number>(command.length).fill(0);
  let max = 0;
  const hits = POWERSHELL_RULES.filter(({ pattern, severity }) => {
    const level = LEVELS.indexOf(severity);
    const matches = [...command.matchAll(new RegExp(pattern, "gi"))];
    for (const match of matches) {
      max = Math.max(max, level);
      let end = match.index + match[0].length;
      // Some rules match only the start of a word: mark the whole word.
      while (/\w\w/.test(command.slice(end - 1, end + 1))) end++;
      for (let i = match.index; i < end; i++) {
        levels[i] = Math.max(levels[i], level);
      }
    }
    return matches.length > 0;
  });

  const segments: Segment[] = [];
  for (let start = 0; start < command.length;) {
    let end = start + 1;
    while (end < command.length && levels[end] === levels[start]) end++;
    segments.push({ text: command.slice(start, end), severity: LEVELS[levels[start]] });
    start = end;
  }
  return { hits, max: LEVELS[max], segments };
}
