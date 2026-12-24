import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { detectPowerShell } from "@/components/features/detector/detectPowerShell";
import { ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";
import { POWERSHELL_EXAMPLES, POWERSHELL_RULES, type Severity } from "@/data/powershellRules";

const MAX_LENGTH = 400;
const TYPE_INTERVAL = 24;

const TEXT_COLOR: Record<Severity, string> = {
  HIGH: "text-[var(--accent-error)]",
  MEDIUM: "text-[var(--accent-amber)]",
  LOW: "text-[var(--accent)]",
};

/** Both layers of the editor must wrap in the same places. */
const EDITOR_TEXT =
  "whitespace-pre-wrap py-6 font-mono text-lg [font-variant-ligatures:none] leading-[1.6] [overflow-wrap:anywhere] md:py-8 md:text-3xl md:leading-[1.5]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

function describe(count: number): string {
  if (count === 0) return `Ninguna de las ${POWERSHELL_RULES.length} reglas saltó`;
  const subject = count === 1 ? "Saltó 1 regla" : `Saltaron ${count} reglas`;
  return `${subject} de ${POWERSHELL_RULES.length}`;
}

/**
 * The rules of suspicious_powershell_detector.py running on what the visitor types. Nothing
 * leaves the browser. The first example types itself when the detector comes into view.
 */
export function PowerShellDetector() {
  const [command, setCommand] = useState(POWERSHELL_EXAMPLES[0].command);
  const [typing, setTyping] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  /** Narrow screens list only the rules that fired until the visitor asks for the rest. */
  const [allRules, setAllRules] = useState(false);
  const touchedRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldId = useId();
  const rulesId = useId();

  const { hits, max, segments } = useMemo(() => detectPowerShell(command), [command]);
  const matched = new Set(hits.map((hit) => hit.name));

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!touchedRef.current) setTyping(POWERSHELL_EXAMPLES[0].command);
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typing === null) return;
    let length = 0;
    const timer = window.setInterval(() => {
      length += 1;
      setCommand(typing.slice(0, length));
      if (length >= typing.length) setTyping(null);
    }, TYPE_INTERVAL);
    return () => window.clearInterval(timer);
  }, [typing]);

  const edit = (value: string) => {
    touchedRef.current = true;
    setTouched(true);
    setTyping(null);
    // One command per analysis: the script also works line by line.
    setCommand(value.replace(/\s*\n\s*/g, " "));
  };

  return (
    <div ref={rootRef}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <label htmlFor={fieldId} className="text-base text-[var(--muted-foreground)]">
          Escribí un comando de PowerShell o probá uno:
        </label>
        <div className="flex flex-wrap gap-2">
          {POWERSHELL_EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => edit(example.command)}
              className={`min-h-[44px] cursor-pointer rounded-xs border px-3 text-sm sm:px-4 font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] ${FOCUS} ${
                command === example.command
                  ? "border-foreground/60 text-foreground"
                  : "border-foreground/20 text-[var(--muted-foreground)]"
              }`}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid border-y border-foreground/20 transition-colors focus-within:border-[var(--accent)] [&>*]:[grid-area:1/1]">
        {typing !== null && (
          <p aria-hidden="true" className={`invisible ${EDITOR_TEXT}`}>
            {typing}
          </p>
        )}
        <p
          aria-hidden="true"
          className={`min-h-[7rem] text-foreground md:min-h-[9.5rem] ${EDITOR_TEXT}`}
        >
          {segments.map((segment, index) => (
            <span
              key={index}
              className={
                segment.severity
                  ? `underline decoration-2 underline-offset-[0.28em] ${TEXT_COLOR[segment.severity]}`
                  : undefined
              }
            >
              {segment.text}
            </span>
          ))}
        </p>
        <textarea
          id={fieldId}
          value={command}
          onChange={(event) => edit(event.target.value)}
          onFocus={() => {
            if (typing !== null) edit(typing);
          }}
          maxLength={MAX_LENGTH}
          rows={1}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          className={`block w-full resize-none overflow-hidden bg-transparent text-transparent caret-[var(--accent)] outline-none selection:bg-[var(--accent)]/30 ${EDITOR_TEXT}`}
        />
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div aria-live={touched ? "polite" : "off"}>
          <p
            className={`font-display text-6xl font-bold leading-none tracking-[-0.035em] transition-colors duration-300 md:text-7xl ${
              max ? TEXT_COLOR[max] : "text-[var(--accent-green)]"
            }`}
          >
            {max ?? "Limpio"}
          </p>
          <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-foreground/80 sm:min-h-[5em]">
            {describe(hits.length)}
            {hits.length > 0 && (
              // On narrow screens the names are the list right below.
              <span className="max-sm:sr-only">: {hits.map((hit) => hit.name).join(", ")}</span>
            )}
            .
          </p>
        </div>
        <div className="max-sm:-mt-3">
          <ul
            id={rulesId}
            aria-label="Reglas del detector"
            className="grid gap-x-10 sm:grid-cols-2"
          >
            {POWERSHELL_RULES.map((rule) => {
              const lit = matched.has(rule.name);
              return (
                <li
                  key={rule.name}
                  data-lit={lit || undefined}
                  className={`min-w-0 border-t border-border-dim py-3 transition-[opacity,translate] duration-300 motion-reduce:transition-none max-sm:starting:translate-x-3 max-sm:starting:opacity-0 ${
                    lit || allRules ? "" : "max-sm:hidden"
                  }`}
                >
                  <p
                    className={`text-base font-medium transition-colors duration-300 ${
                      lit ? TEXT_COLOR[rule.severity] : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {rule.name}
                  </p>
                  <code
                    className={`mt-0.5 block truncate font-mono text-xs [font-variant-ligatures:none] transition-colors duration-300 ${
                      lit ? "text-foreground" : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {rule.pattern}
                  </code>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            aria-expanded={allRules}
            aria-controls={rulesId}
            onClick={() => setAllRules((shown) => !shown)}
            className={`${ACTION_SECONDARY_CLASS} mt-3 w-full cursor-pointer sm:hidden`}
          >
            {allRules ? "Ver solo las que saltaron" : `Ver las ${POWERSHELL_RULES.length} reglas`}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 shrink-0 transition-transform duration-200 ${allRules ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
