import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { AnnotatedCommand, CommandText } from "@/components/features/detector/AnnotatedCommand";
import { detectPowerShell } from "@/components/features/detector/detectPowerShell";
import { NEXT_GLOSS, SEVERITY_TEXT } from "@/components/features/detector/glossStyle";
import {
  cutSegments,
  translatePowerShell,
} from "@/components/features/detector/translatePowerShell";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { POWERSHELL_EXAMPLES, POWERSHELL_RULES, SCRIPT_RULE_COUNT } from "@/data/powershellRules";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

const REDUCED = "(prefers-reduced-motion: reduce)";
const MAX_LENGTH = 400;
const TYPE_INTERVAL = 24;
/** Milliseconds that an example takes to type itself, more or less. */
const TYPE_DURATION = 1100;

/** The layer with the plain command and the field must wrap in the same places. */
const COMMAND_TEXT =
  "whitespace-pre-wrap py-8 font-mono text-lg [font-variant-ligatures:none] leading-[1.45] [overflow-wrap:anywhere] md:py-12 md:text-3xl md:leading-[1.45]";
const COLUMNS = "grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]";
const TAB =
  "min-h-14 cursor-pointer border-b-2 text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

function tabClass(current: boolean): string {
  return `${TAB} ${
    current
      ? "border-[var(--accent)] text-foreground"
      : "border-transparent text-[var(--muted-foreground)] hover:text-foreground"
  }`;
}

function describeHits(count: number): string {
  if (count === 0) return `Ninguna de las ${POWERSHELL_RULES.length} reglas saltó`;
  const subject = count === 1 ? "Saltó 1 regla" : `Saltaron ${count} reglas`;
  return `${subject} de ${POWERSHELL_RULES.length}`;
}

function describeUnknown(empty: boolean): string {
  return empty
    ? "Escribí un comando y acá aparece qué hace."
    : "No tengo traducción para este comando.";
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
  const [showQuiet, setShowQuiet] = useState(false);
  const touchedRef = useRef(false);
  const timerRef = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const fieldId = useId();
  const quietId = useId();

  const { hits, max, segments, matches } = useMemo(() => detectPowerShell(command), [command]);
  const { parts, sentence, notes } = useMemo(
    () => translatePowerShell(command, { segments, matches }),
    [command, segments, matches],
  );
  const reading = !editing && typed === null;
  const empty = !command.trim();
  const isExample = POWERSHELL_EXAMPLES.some((example) => example.command === command);
  const glosses = parts.filter(({ gloss }) => gloss).length;
  const hidden = parts.find(({ gloss }) => gloss?.encoded)?.gloss?.encoded?.text;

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
        className="flex flex-wrap gap-x-5 border-b border-foreground/20 sm:gap-x-8"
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

      <label htmlFor={fieldId} className="sr-only">
        Comando de PowerShell
      </label>
      <div className="grid min-h-[11rem] border-b border-foreground/20 transition-[border-color,box-shadow] focus-within:border-[var(--accent)] focus-within:shadow-[0_1px_0_var(--accent)] md:min-h-[17rem] [&>*]:[grid-area:1/1]">
        <p
          key={command}
          aria-hidden="true"
          data-play={reading || undefined}
          className={`glossed print:visible ${COMMAND_TEXT} ${reading ? "" : "invisible"}`}
        >
          <AnnotatedCommand parts={parts} play={reading} />
        </p>
        <p
          aria-hidden="true"
          className={`text-foreground print:hidden ${COMMAND_TEXT} ${reading ? "invisible" : ""}`}
        >
          <CommandText segments={cutSegments(segments, 0, typed ?? command.length)} />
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
          className={`block w-full resize-none overflow-hidden bg-transparent text-transparent outline-none selection:bg-[var(--accent)]/30 placeholder:text-[var(--muted-foreground)] ${COMMAND_TEXT} ${
            reading ? "caret-transparent" : "caret-[var(--accent)]"
          }`}
        />
        {editing && (
          <p className="pointer-events-none self-end justify-self-end pb-3 text-sm text-[var(--muted-foreground)]">
            Enter para traducir
          </p>
        )}
      </div>

      <div
        data-typing={typed !== null || undefined}
        style={{ "--wait": `${editing ? 0 : glosses * NEXT_GLOSS}ms` } as CSSProperties}
        className="verdict mt-10 md:mt-12"
      >
        <div aria-live={touched ? "polite" : "off"} className={COLUMNS}>
          <div>
            <p
              className={`font-display text-6xl font-bold leading-none tracking-[-0.035em] md:text-7xl ${
                max
                  ? SEVERITY_TEXT[max]
                  : empty
                    ? "text-[var(--muted-foreground)]"
                    : "text-[var(--accent-green)]"
              }`}
            >
              {max ?? (empty ? "—" : "Limpio")}
            </p>
            <p className="mt-3 text-base text-[var(--muted-foreground)]">
              {empty ? "Sin comando" : describeHits(hits.length)}
            </p>
          </div>
          <div>
            <p
              className={`max-w-[24ch] font-display text-3xl font-bold leading-[1.16] tracking-[-0.03em] [overflow-wrap:anywhere] text-balance md:text-5xl md:leading-[1.16] ${
                sentence ? "text-foreground" : "text-[var(--muted-foreground)]"
              }`}
            >
              {sentence || describeUnknown(empty)}
              {hidden && <span className="sr-only"> Lo escondido dice: {hidden}</span>}
            </p>
            {notes.length > 0 && (
              <ol aria-label="Reglas que saltaron" className="mt-7 grid gap-3">
                {notes.map((rule, index) => (
                  <li key={rule.name} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
                    <span className={`text-base font-medium ${SEVERITY_TEXT[rule.severity]}`}>
                      {index + 1} {rule.name}
                    </span>
                    <code className="min-w-0 font-mono text-sm text-foreground/80 [font-variant-ligatures:none] [overflow-wrap:anywhere]">
                      {rule.pattern}
                    </code>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className={`${COLUMNS} mt-5`}>
          <div className="lg:col-start-2">
            <div className="flex flex-wrap items-center gap-x-8">
              <button
                type="button"
                aria-expanded={showQuiet}
                aria-controls={quietId}
                onClick={() => setShowQuiet((shown) => !shown)}
                className={`${ACTION_TEXT_CLASS} cursor-pointer text-base`}
              >
                {showQuiet
                  ? "Ocultar las reglas que no saltaron"
                  : "Ver las reglas que no saltaron"}
                <ChevronDown
                  aria-hidden="true"
                  className={`size-4 shrink-0 transition-transform duration-200 ${showQuiet ? "rotate-180" : ""}`}
                />
              </button>
              <a
                href={BLUETEAM_SCRIPTS.detector.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Ver el código de ${BLUETEAM_SCRIPTS.detector.name} (abre en pestaña nueva)`}
                className={`${ACTION_TEXT_CLASS} text-base`}
              >
                Ver el código
                <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <ul
              id={quietId}
              hidden={!showQuiet}
              aria-label="Reglas que no saltaron"
              className="mt-3 mb-5 grid gap-x-10 gap-y-4 [&[hidden]]:hidden sm:grid-cols-2"
            >
              {POWERSHELL_RULES.filter((rule) => !hits.includes(rule)).map((rule) => (
                <li key={rule.name} className="min-w-0 text-[var(--muted-foreground)]">
                  <p className="text-base font-medium">{rule.name}</p>
                  <code className="block font-mono text-xs [font-variant-ligatures:none] [overflow-wrap:anywhere]">
                    {rule.pattern}
                  </code>
                </li>
              ))}
            </ul>
            <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[var(--muted-foreground)]">
              Son {POWERSHELL_RULES.length} de las {SCRIPT_RULE_COUNT} reglas del script. Las otras{" "}
              {SCRIPT_RULE_COUNT - POWERSHELL_RULES.length} buscan nombres de herramientas ofensivas
              y quedaron afuera para que tu antivirus no marque esta página.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
