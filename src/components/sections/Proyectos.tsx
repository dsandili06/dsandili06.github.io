import { ClientOnly, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PowerShellDetector } from "@/components/features/detector/PowerShellDetector";
import { ScriptQuestions } from "@/components/features/scripts/ScriptQuestions";
import { TimelineReplay } from "@/components/features/timeline/TimelineReplay";
import { Section } from "@/components/primitives/Section";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { BLUETEAM_SCRIPTS, TIMELINE_DRAWER } from "@/data/projects";

const SUBTITLE_CLASS =
  "mt-20 max-w-[30ch] font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-balance text-foreground md:mt-28 md:text-4xl";

const TEXT_CLASS =
  "max-w-[60ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]";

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
  const { editor } = TIMELINE_DRAWER;
  return (
    <Section
      id="proyectos"
      title={title}
      intro={`${description} Este detecta comandos sospechosos de PowerShell, y acá también los traduce. Lo que escribas no sale de tu navegador.`}
    >
      <ClientOnly fallback={<DetectorSpace />}>
        <PowerShellDetector />
      </ClientOnly>
      <h3 className={`${SUBTITLE_CLASS} mb-8 md:mb-10`}>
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
      <h3 className={SUBTITLE_CLASS}>{TIMELINE_DRAWER.heading}</h3>
      <p className={`${TEXT_CLASS} mt-5 mb-8 md:mb-10`}>{TIMELINE_DRAWER.description}</p>
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={`${editor.landscape.src}.webp`}
          width={editor.landscape.width}
          height={editor.landscape.height}
        />
        <img
          src={`${editor.portrait.src}.webp`}
          width={editor.portrait.width}
          height={editor.portrait.height}
          alt={editor.alt}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-xs"
        />
      </picture>
      <p className={`${TEXT_CLASS} mt-10 mb-8 md:mt-14`}>{TIMELINE_DRAWER.timeline}</p>
      <TimelineReplay project={TIMELINE_DRAWER}>
        <Link
          to="/writeups/$slug"
          params={{ slug: TIMELINE_DRAWER.writeup }}
          className={`${ACTION_TEXT_CLASS} text-base`}
        >
          Leer el writeup
        </Link>
        <a
          href={TIMELINE_DRAWER.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Ver el repositorio de ${TIMELINE_DRAWER.title} (abre en pestaña nueva)`}
          className={`${ACTION_TEXT_CLASS} text-base`}
        >
          Ver el repositorio
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
      </TimelineReplay>
    </Section>
  );
}
