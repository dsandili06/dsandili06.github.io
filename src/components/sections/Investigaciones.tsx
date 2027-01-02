import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/primitives/Section";
import { WriteupLead, WriteupRow } from "@/components/features/writeups/WriteupList";
import { ACTION_SECONDARY_CLASS, ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { FEATURED_INVESTIGATIONS, INVESTIGATIONS } from "@/data/investigations";
import { ARTIFAKT_LABS_URL } from "@/data/projects";
import { playWhenSeen } from "@/hooks/playWhenSeen";

const [LEAD, ...REST] = FEATURED_INVESTIGATIONS;

export function Investigaciones() {
  const casesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cases = casesRef.current;
    if (!cases) return;
    const all = (selector: string) => [...cases.querySelectorAll<HTMLElement>(selector)];
    const stops = [
      playWhenSeen(all(".evidence"), { name: "zoom", stagger: 0, threshold: 0.6 }),
      playWhenSeen(all(".redacted"), { name: "redacted", stagger: 140, threshold: 0.5 }),
    ];
    return () => stops.forEach((stop) => stop());
  }, []);

  return (
    <Section
      id="investigaciones"
      title="Investigaciones"
      intro={`${INVESTIGATIONS.length} laboratorios de CyberDefenders y Blue Team Labs Online resueltos y escritos paso a paso: qué evidencia miré, qué encontré y con qué herramientas.`}
    >
      <div ref={casesRef}>
        <WriteupLead investigation={LEAD} headingLevel="h3" />
        <ul>
          {REST.map((investigation) => (
            <WriteupRow key={investigation.id} investigation={investigation} headingLevel="h3" />
          ))}
        </ul>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
        <Link to="/writeups" className={ACTION_SECONDARY_CLASS}>
          Ver los {INVESTIGATIONS.length} writeups
        </Link>
        <a
          href={ARTIFAKT_LABS_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Repositorio Artifakt Labs en GitHub (abre en pestaña nueva)"
          className={`${ACTION_TEXT_CLASS} text-base`}
        >
          Repositorio Artifakt Labs
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </Section>
  );
}
