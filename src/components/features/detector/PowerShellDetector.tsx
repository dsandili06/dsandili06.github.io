import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnnotatedCommand, CommandText } from "@/components/features/detector/AnnotatedCommand";
import { detectPowerShell } from "@/components/features/detector/detectPowerShell";
import {
  cutSegments,
  translatePowerShell,
} from "@/components/features/detector/translatePowerShell";
import { LiveVerdict, RulesFound, Verdict } from "@/components/features/detector/Verdict";
import { POWERSHELL_EXAMPLES } from "@/data/powershellRules";
import { useMediaQuery, WIDE } from "@/hooks/useMediaQuery";

const REDUCED = "(prefers-reduced-motion: reduce)";
const MAX_LENGTH = 400;
const TYPE_INTERVAL = 24;
/** Milliseconds that an example takes to type itself, more or less. */
const TYPE_DURATION = 1100;

const COMMAND_TEXT =
  "whitespace-pre-wrap pt-1 font-mono text-lg [font-variant-ligatures:none] leading-[1.45] [overflow-wrap:anywhere] md:text-3xl md:leading-[1.45] lg:py-12";
/** The layer with the plain command and the field must wrap in the same places. */
const PLAIN_TEXT = `${COMMAND_TEXT} pb-9`;
const TAB =
  "min-h-14 cursor-pointer border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

function tabClass(current: boolean): string {
  return `${TAB} ${
    current
      ? "border-[var(--accent)] text-foreground"
      : "border-transparent text-[var(--muted-foreground)] hover:text-foreground"
  }`;
}

/**
 * The rules of suspicious_powershell_detector.py running on what the visitor types, and what
 * each part of the command does in plain words. Nothing leaves the browser. The first example
 * types itself when the detector comes into view.
 */
export function PowerShellDetector() {
  const [command, setCommand] = useState(POWERSHELL_EXAMPLES[0].command);
  /** While the visitor writes, the command is plain: the glosses would move it. */
  const [editing, setEditing] = useState(false);
  /** Letters on screen while an example types itself. */
  const [typed, setTyped] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const touchedRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const fieldId = useId();
  const wide = useMediaQuery(WIDE);

  const detection = useMemo(() => detectPowerShell(command), [command]);
  const translation = useMemo(() => translatePowerShell(command, detection), [command, detection]);
  const reading = !editing && typed === null;
  const isExample = POWERSHELL_EXAMPLES.some((example) => example.command === command);
  const result = { command, detection, translation, typed, editing, touched };

  const stopTyping = useCallback(() => {
    window.clearInterval(timerRef.current);
    setTyped(null);
  }, []);

  const type = useCallback(
    (length: number) => {
      window.clearInterval(timerRef.current);
      const step = Math.ceil((length * TYPE_INTERVAL) / TYPE_DURATION);
      let shown = 0;
      timerRef.current = window.setInterval(() => {
        shown += step;
        if (shown < length) setTyped(shown);
        else stopTyping();
      }, TYPE_INTERVAL);
    },
    [stopTyping],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia(REDUCED).matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const below = !entry.isIntersecting && entry.boundingClientRect.top > 0;
        if (below && !touchedRef.current) {
          // The command waits empty, to type itself when the visitor gets here.
          setTyped(0);
          return;
        }
        observer.disconnect();
        if (entry.isIntersecting && !touchedRef.current) {
          type(POWERSHELL_EXAMPLES[0].command.length);
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearInterval(timerRef.current);
    };
  }, [type]);

  const change = (value: string) => {
    touchedRef.current = true;
    setTouched(true);
    stopTyping();
    // One command per analysis: the script also works line by line.
    setCommand(value.replace(/\s*\n\s*/g, " "));
  };

  const showExample = (example: string) => {
    change(example);
    setEditing(false);
    if (window.matchMedia(REDUCED).matches) return;
    setTyped(0);
    type(example.length);
  };

  const write = () => {
    touchedRef.current = true;
    stopTyping();
    setEditing(true);
  };

  return (
    <div ref={rootRef}>
      <div
        role="group"
        aria-label="Comando para traducir"
        className="flex flex-wrap justify-between gap-x-3 border-b border-foreground/20 max-[21.5rem]:text-sm sm:justify-start sm:gap-x-8"
      >
        {POWERSHELL_EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            aria-pressed={command === example.command}
            onClick={() => showExample(example.command)}
            className={tabClass(command === example.command)}
          >
            {example.label}
          </button>
        ))}
        <button
          type="button"
          aria-label="Escribí el tuyo"
          aria-pressed={!isExample}
          onClick={() => {
            if (isExample) change("");
            fieldRef.current?.focus();
          }}
          className={tabClass(!isExample)}
        >
          <span className="max-sm:hidden">Escribí el tuyo</span>
          <span className="sm:hidden">El tuyo</span>
        </button>
      </div>

      {!wide && <LiveVerdict {...result} />}

      <label htmlFor={fieldId} className="sr-only">
        Comando de PowerShell
      </label>
      <div className="command-field grid min-h-[7.5rem] border-b border-foreground/20 lg:min-h-[17rem] [&>*]:[grid-area:1/1]">
        <p
          key={command}
          aria-hidden="true"
          data-play={reading || undefined}
          className={`glossed print:visible ${COMMAND_TEXT} ${reading ? "" : "invisible"}`}
        >
          <AnnotatedCommand parts={translation.parts} play={reading} />
        </p>
        <p
          aria-hidden="true"
          className={`text-foreground print:hidden ${PLAIN_TEXT} ${reading ? "invisible" : ""}`}
        >
          <CommandText segments={cutSegments(detection.segments, 0, typed ?? command.length)} />
          {typed !== null && <span className="invisible">{command.slice(typed)}</span>}
        </p>
        <textarea
          ref={fieldRef}
          id={fieldId}
          value={command}
          onChange={(event) => {
            change(event.target.value);
            setEditing(true);
          }}
          onFocus={write}
          onPointerDown={write}
          onBlur={() => setEditing(false)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") {
              if (event.key !== "Tab" && event.key !== "Shift") setEditing(true);
              return;
            }
            if (event.nativeEvent.isComposing) return;
            event.preventDefault();
            setEditing(false);
            // Closes the keyboard of the phone, which covers the translation.
            if (window.matchMedia("(pointer: coarse)").matches) event.currentTarget.blur();
          }}
          maxLength={MAX_LENGTH}
          rows={1}
          placeholder="Escribí o pegá un comando"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          enterKeyHint="done"
          className={`block w-full resize-none overflow-hidden bg-transparent text-transparent outline-none selection:bg-[var(--accent)]/30 placeholder:text-[var(--muted-foreground)] ${PLAIN_TEXT} ${
            reading ? "caret-transparent" : "caret-[var(--accent)]"
          }`}
        />
        {editing && (
          <p className="pointer-events-none self-end justify-self-end pb-3 text-sm text-[var(--muted-foreground)]">
            Enter para traducir
          </p>
        )}
      </div>

      {wide ? <Verdict {...result} /> : <RulesFound {...result} />}
    </div>
  );
}
