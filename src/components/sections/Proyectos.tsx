import { ArrowUpRight } from "lucide-react";
import { PowerShellDetector } from "@/components/features/detector/PowerShellDetector";
import { Section } from "@/components/primitives/Section";
import { ACTION_TEXT_CLASS, STRETCHED_LINK_CLASS } from "@/components/ui/actionLinkStyles";
import { POWERSHELL_RULES, SCRIPT_RULE_COUNT } from "@/data/powershellRules";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

const EXTERNAL = { target: "_blank", rel: "noreferrer" } as const;

export function Proyectos() {
  const { title, description, href, detector, scripts } = BLUETEAM_SCRIPTS;
  return (
    <Section
      id="proyectos"
      title={title}
      intro={`${description} Este detecta comandos sospechosos de PowerShell y corre acá mismo: lo que escribas no sale de tu navegador.`}
    >
      <PowerShellDetector />
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2">
        <a
          href={detector.href}
          {...EXTERNAL}
          aria-label={`Ver el código de ${detector.name} (abre en pestaña nueva)`}
          className={`${ACTION_TEXT_CLASS} text-base`}
        >
          Ver el código
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
        <p className="max-w-[70ch] text-sm leading-relaxed text-[var(--muted-foreground)]">
          Son {POWERSHELL_RULES.length} de las {SCRIPT_RULE_COUNT} reglas del script. Las otras{" "}
          {SCRIPT_RULE_COUNT - POWERSHELL_RULES.length} buscan nombres de herramientas ofensivas y
          quedaron afuera para que tu antivirus no marque esta página.
        </p>
      </div>

      <ul className="mt-14 grid gap-x-10 md:mt-20 md:grid-cols-3">
        {scripts.map((script) => (
          <li
            key={script.name}
            className="group relative border-t border-foreground/20 py-5 transition-colors hover:border-[var(--accent)]"
          >
            <a
              href={script.href}
              {...EXTERNAL}
              aria-label={`${script.name} en GitHub (abre en pestaña nueva)`}
              className={`flex min-h-[44px] items-center justify-between gap-3 font-mono text-base text-foreground transition-colors group-hover:text-[var(--accent)] ${STRETCHED_LINK_CLASS}`}
            >
              {script.name}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </a>
            <p className="mt-1 text-base leading-relaxed text-pretty text-foreground/75">
              {script.desc}
            </p>
          </li>
        ))}
      </ul>
      <a
        href={href}
        {...EXTERNAL}
        aria-label={`Ver el repositorio de ${title} (abre en pestaña nueva)`}
        className={`${ACTION_TEXT_CLASS} mt-4 text-base`}
      >
        Ver el repositorio
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </Section>
  );
}
