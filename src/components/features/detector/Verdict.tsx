import type { CSSProperties } from "react";
import { detectSoFar, type Detection } from "@/components/features/detector/detectPowerShell";
import { NEXT_GLOSS, SEVERITY_TEXT } from "@/components/features/detector/glossStyle";
import { RuleActions, RulePattern } from "@/components/features/detector/RuleActions";
import type { Translation } from "@/components/features/detector/translatePowerShell";
import { POWERSHELL_RULES } from "@/data/powershellRules";

const COLUMNS = "grid gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]";
const EMPTY_COMMAND = "Escribí un comando y acá aparece qué hace.";
const UNKNOWN_COMMAND = "No tengo traducción para este comando.";

type VerdictProps = {
  command: string;
  detection: Detection;
  translation: Translation;
  /** Letters on screen while an example types itself. Null when it is complete. */
  typed: number | null;
  editing: boolean;
  /** The visitor already used the detector, so the changes are read aloud. */
  touched: boolean;
};

type Result = Pick<Detection, "hits" | "max"> & { empty: boolean };

function severityWord({ max, empty }: Result): string {
  return max ?? (empty ? "—" : "Limpio");
}

function severityColor({ max, empty }: Result): string {
  if (max) return SEVERITY_TEXT[max];
  return empty ? "text-[var(--muted-foreground)]" : "text-[var(--accent-green)]";
}

function describeHits({ hits, empty }: Result): string {
  if (empty) return "Sin comando";
  if (hits.length === 0) return `Ninguna de las ${POWERSHELL_RULES.length} reglas saltó`;
  const subject = hits.length === 1 ? "Saltó 1 regla" : `Saltaron ${hits.length} reglas`;
  return `${subject} de ${POWERSHELL_RULES.length}`;
}

function quietRules(hits: Detection["hits"]) {
  return POWERSHELL_RULES.filter((rule) => !hits.includes(rule));
}

/** The decoded command. On screen it is under its part, which screen readers skip. */
function hiddenText({ parts }: Translation): string {
  const text = parts.find(({ gloss }) => gloss?.encoded)?.gloss?.encoded?.text;
  return text ? ` Lo escondido dice: ${text}` : "";
}

/** Wide screens, below the command: the severity, the whole sentence and the rules. */
export function Verdict(props: VerdictProps) {
  const { command, detection, translation, typed, editing, touched } = props;
  const { parts, sentence, notes } = translation;
  const result = { ...detection, empty: !command.trim() };
  const glosses = parts.filter(({ gloss }) => gloss).length;
  const hidden = hiddenText(translation);
  return (
    <div
      data-typing={typed !== null || undefined}
      style={{ "--wait": `${editing ? 0 : glosses * NEXT_GLOSS}ms` } as CSSProperties}
      className="verdict mt-12"
    >
      <div aria-live={touched ? "polite" : "off"} className={COLUMNS}>
        <div>
          <p
            className={`font-display text-7xl font-bold leading-none tracking-[-0.035em] ${severityColor(result)}`}
          >
            {severityWord(result)}
          </p>
          <p className="mt-3 text-base text-[var(--muted-foreground)]">{describeHits(result)}</p>
        </div>
        <div>
          <p
            className={`max-w-[24ch] font-display text-5xl font-bold leading-[1.16] tracking-[-0.03em] [overflow-wrap:anywhere] text-balance ${
              sentence ? "text-foreground" : "text-[var(--muted-foreground)]"
            }`}
          >
            {sentence || (result.empty ? EMPTY_COMMAND : UNKNOWN_COMMAND)}
            {hidden && <span className="sr-only">{hidden}</span>}
          </p>
          {notes.length > 0 && (
            <ol aria-label="Reglas que saltaron" className="mt-7 grid gap-3">
              {notes.map((rule, index) => (
                <li key={rule.name} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
                  <span className={`text-base font-medium ${SEVERITY_TEXT[rule.severity]}`}>
                    {index + 1} {rule.name}
                  </span>
                  <code className="min-w-0 font-mono text-sm text-foreground/80 [font-variant-ligatures:none] [overflow-wrap:anywhere]">
                    <RulePattern pattern={rule.pattern} />
                  </code>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <div className={`${COLUMNS} mt-5`}>
        <div className="lg:col-start-2">
          <RuleActions label="reglas que no saltaron" rules={quietRules(detection.hits)} />
        </div>
      </div>
    </div>
  );
}

/**
 * Small screens, above the command: the severity rises while the command is written. The
 * screen readers get the final result from `RulesFound`, once.
 */
export function LiveVerdict({ command, detection, typed }: VerdictProps) {
  const length = typed ?? command.length;
  const empty = !command.slice(0, length).trim();
  const result: Result = { ...detectSoFar(detection, length), empty };
  return (
    <div
      aria-hidden="true"
      className="flex items-baseline-last justify-between gap-4 pt-6 pb-5 md:pt-8"
    >
      <p
        className={`font-display text-[clamp(2.6rem,13vw,3.4rem)] font-bold leading-none tracking-[-0.035em] md:text-7xl ${severityColor(result)}`}
      >
        {severityWord(result)}
      </p>
      <p className="max-w-[8em] text-right text-base leading-snug text-balance text-[var(--muted-foreground)]">
        {describeHits(result)}
      </p>
    </div>
  );
}

/** Small screens, below the command: the rules, each one as soon as it fires. */
export function RulesFound(props: VerdictProps) {
  const { command, detection, translation, typed, editing, touched } = props;
  const { sentence, notes } = translation;
  const { hits } = detectSoFar(detection, typed ?? command.length);
  const result = { ...detection, empty: !command.trim() };
  const unknown = !sentence && !result.empty;
  return (
    <div className="mt-4">
      <p aria-live={touched ? "polite" : "off"} className="sr-only">
        {severityWord(result)}. {describeHits(result)}.{" "}
        {sentence || (result.empty ? EMPTY_COMMAND : UNKNOWN_COMMAND)}
        {hiddenText(translation)}
      </p>
      {unknown && !editing && (
        <p aria-hidden="true" className="text-base text-[var(--muted-foreground)]">
          {UNKNOWN_COMMAND}
        </p>
      )}
      {notes.length > 0 && (
        <ol aria-label="Reglas que saltaron" className="flex flex-wrap gap-x-5 gap-y-1">
          {notes.map((rule, index) => (
            <li
              key={rule.name}
              className={`text-base font-medium transition-opacity duration-300 motion-reduce:transition-none ${SEVERITY_TEXT[rule.severity]} ${
                hits.includes(rule) ? "" : "invisible opacity-0"
              }`}
            >
              {index + 1} {rule.name}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3">
        <RuleActions
          label={`${POWERSHELL_RULES.length} reglas`}
          rules={[...notes, ...quietRules(detection.hits)]}
          fired={notes}
        />
      </div>
    </div>
  );
}
