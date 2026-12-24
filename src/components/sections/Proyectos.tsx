import { ArrowUpRight } from "lucide-react";
import { PowerShellDetector } from "@/components/features/detector/PowerShellDetector";
import { ScriptQuestions } from "@/components/features/scripts/ScriptQuestions";
import { Section } from "@/components/primitives/Section";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

export function Proyectos() {
  const { title, description, href, scripts } = BLUETEAM_SCRIPTS;
  return (
    <Section
      id="proyectos"
      title={title}
      intro={`${description} Este detecta comandos sospechosos de PowerShell, y acá también los traduce. Lo que escribas no sale de tu navegador.`}
    >
      <PowerShellDetector />
      <h3 className="mt-20 mb-8 max-w-[30ch] font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-balance text-foreground md:mt-28 md:mb-10 md:text-4xl">
        Los otros once contestan las preguntas de una investigación
      </h3>
      <ScriptQuestions scripts={scripts} />
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Ver el repositorio de ${title} (abre en pestaña nueva)`}
        className={`${ACTION_TEXT_CLASS} mt-6 text-base`}
      >
        Ver el repositorio
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </Section>
  );
}
