import { ClientOnly } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PowerShellDetector } from "@/components/features/detector/PowerShellDetector";
import { ScriptQuestions } from "@/components/features/scripts/ScriptQuestions";
import { Section } from "@/components/primitives/Section";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { BLUETEAM_SCRIPTS } from "@/data/projects";

/**
 * Keeps the place of the detector in the HTML of the build. Its commands stay out of there: they
 * are samples of attacks, and an antivirus could take the page for one.
 */
function DetectorSpace() {
  return (
    <div className="min-h-[43rem] md:min-h-[50rem] lg:min-h-[57rem] noscript:min-h-0">
      <noscript>
        <p className="text-lg text-[var(--muted-foreground)]">
          Para probarlo hace falta JavaScript.
        </p>
      </noscript>
    </div>
  );
}

export function Proyectos() {
  const { title, description, href, scripts } = BLUETEAM_SCRIPTS;
  return (
    <Section
      id="proyectos"
      title={title}
      intro={`${description} Este detecta comandos sospechosos de PowerShell, y acá también los traduce. Lo que escribas no sale de tu navegador.`}
    >
      <ClientOnly fallback={<DetectorSpace />}>
        <PowerShellDetector />
      </ClientOnly>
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
