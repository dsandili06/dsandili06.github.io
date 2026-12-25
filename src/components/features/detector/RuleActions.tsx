import { Fragment, useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { SEVERITY_TEXT } from "@/components/features/detector/glossStyle";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { POWERSHELL_RULES, SCRIPT_RULE_COUNT, type PowerShellRule } from "@/data/powershellRules";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

/** The expression of a rule, cut only between its options: `a|b` and not `Start-` `Bits`. */
export function RulePattern({ pattern }: { pattern: string }) {
  return pattern.split("|").map((option, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          |<wbr />
        </>
      )}
      <span className="inline-block max-w-full">{option}</span>
    </Fragment>
  ));
}

type RuleActionsProps = {
  /** Name of the list, after "las": "12 reglas". */
  label: string;
  rules: PowerShellRule[];
  /** Rules that fired. They keep the color of their severity. */
  fired?: PowerShellRule[];
};

/** Opens a list of rules with their expressions, and says which ones are not in the page. */
export function RuleActions({ label, rules, fired = [] }: RuleActionsProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-8">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((shown) => !shown)}
          className={`${ACTION_TEXT_CLASS} cursor-pointer text-base`}
        >
          {open ? "Ocultar" : "Ver"} las {label}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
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
        id={listId}
        hidden={!open}
        aria-label={`${label[0].toUpperCase()}${label.slice(1)}`}
        className="mt-3 mb-5 grid gap-x-10 gap-y-4 [&[hidden]]:hidden sm:grid-cols-2"
      >
        {rules.map((rule) => (
          <li key={rule.name} className="min-w-0 text-[var(--muted-foreground)]">
            <p
              className={`text-base font-medium ${fired.includes(rule) ? SEVERITY_TEXT[rule.severity] : ""}`}
            >
              {rule.name}
            </p>
            <code className="block font-mono text-xs [font-variant-ligatures:none] [overflow-wrap:anywhere]">
              <RulePattern pattern={rule.pattern} />
            </code>
          </li>
        ))}
      </ul>
      <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[var(--muted-foreground)]">
        Son {POWERSHELL_RULES.length} de las {SCRIPT_RULE_COUNT} reglas del script. Las otras{" "}
        {SCRIPT_RULE_COUNT - POWERSHELL_RULES.length} buscan nombres de herramientas ofensivas y
        quedaron afuera para que tu antivirus no marque esta página.
      </p>
    </>
  );
}
