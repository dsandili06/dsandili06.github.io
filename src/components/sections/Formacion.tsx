import { useId, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Section } from "@/components/primitives/Section";
import { CourseDeck } from "@/components/features/courses/CourseDeck";
import { openCertificateBySrc } from "@/components/features/modals/modalRequests";
import {
  ACTION_SECONDARY_CLASS,
  ACTION_TEXT_CLASS,
  STRETCHED_LINK_CLASS,
} from "@/components/ui/actionLinkStyles";
import { CERTIFICATIONS } from "@/data/certifications";
import { COURSE_GROUPS, COURSES } from "@/data/courses";
import { STACK_GROUPS } from "@/data/stack";
import { useBadgeRoll } from "@/hooks/useBadgeRoll";
import type { Certification } from "@/types";

const CREDLY_URL = "https://www.credly.com/users/sdsandili";

/** The badge rolls across the row and uncovers it (see `useBadgeRoll` and styles.css). */
function CertificationRow({ certification: c }: { certification: Certification }) {
  const { href } = c;
  return (
    <li
      data-pending={!href || undefined}
      style={c.tint ? ({ "--tint": c.tint } as CSSProperties) : undefined}
      className="cert-row group relative border-b border-border-dim py-9 md:py-12"
    >
      <div className="cert-stage grid grid-cols-[minmax(0,1fr)_var(--badge)] items-center gap-x-4 md:gap-x-10">
        <div className="min-w-0">
          <h3 className="cert-name font-display text-[clamp(1.6rem,7.4vw,4.75rem)] font-bold leading-[1.04] tracking-[-0.035em] text-balance text-foreground">
            {c.title}
          </h3>
          <div className="cert-meta mt-3 flex flex-wrap items-center gap-x-5 text-base text-[var(--muted-foreground)] md:mt-5">
            <p>
              {c.org}, {href ? c.year : "en curso"}
            </p>
            {c.score && (
              <p className="font-medium tabular-nums text-foreground">
                <span className="sr-only">Puntaje: </span>
                {c.score}
              </p>
            )}
            {c.review ? (
              <Link
                to="/certificaciones/$slug"
                params={{ slug: c.review }}
                aria-label={`Ver certificado y reseña de ${c.title}`}
                className={`${ACTION_TEXT_CLASS} ${STRETCHED_LINK_CLASS}`}
              >
                Ver certificado y reseña
              </Link>
            ) : (
              href && (
                <button
                  type="button"
                  onClick={() => openCertificateBySrc(href)}
                  aria-label={`Ver certificado de ${c.title}`}
                  className={`${ACTION_TEXT_CLASS} cursor-pointer ${STRETCHED_LINK_CLASS}`}
                >
                  Ver certificado
                </button>
              )
            )}
          </div>
        </div>
        {c.logo && (
          <div className="cert-badge pointer-events-none relative z-10 aspect-square w-full">
            <img
              src={c.logo}
              alt=""
              width={208}
              height={208}
              decoding="async"
              className={`cert-image size-full object-contain ${href ? "" : "brightness-[0.6] grayscale"}`}
            />
            {href && (
              <>
                <span
                  aria-hidden="true"
                  className="cert-shine"
                  style={{ maskImage: `url("${c.logo}")` }}
                />
                <span aria-hidden="true" className="cert-burst" />
              </>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function Courses() {
  const [open, setOpen] = useState(false);
  const listId = useId();

  return (
    <div id="cursos" className="mt-20 md:mt-28">
      <h3 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-foreground">
        Cursos
      </h3>
      <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]">
        {COURSES.length} cursos terminados en {COURSE_GROUPS.length} instituciones. Cada rama es una
        certificación, con los cursos que llevaron a ella. Tocá un punto o un certificado para
        verlo.
      </p>
      <CourseDeck />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className={`${ACTION_SECONDARY_CLASS} mt-8 cursor-pointer`}
      >
        {open ? "Ocultar la lista" : `Ver los ${COURSES.length} cursos en lista`}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div id={listId} hidden={!open} className="mt-8 gap-x-16 md:columns-2">
        {COURSE_GROUPS.map((group) => (
          <section
            key={group.org}
            className="break-inside-avoid border-t border-border-dim pb-6 pt-5"
          >
            <h4 className="font-display text-lg font-bold leading-snug text-foreground">
              {group.meta?.shortName ?? group.org}
            </h4>
            <ul className="mt-1">
              {group.courses.map((course) => (
                <li key={course.n}>
                  {course.cert ? (
                    <button
                      type="button"
                      onClick={() => course.cert && openCertificateBySrc(course.cert)}
                      aria-label={`Ver certificado de ${course.title}`}
                      className="min-h-[44px] w-full cursor-pointer rounded-xs py-1.5 text-left text-base leading-snug text-foreground/80 transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      {course.title}
                    </button>
                  ) : (
                    <span className="block py-2 text-base text-foreground/80">{course.title}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Tools() {
  return (
    <div id="stack" className="mt-20 md:mt-28">
      <h3 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-foreground">
        Herramientas
      </h3>
      <dl className="mt-6 grid border-b border-border-dim md:grid-cols-2 md:gap-x-16">
        {STACK_GROUPS.map((group) => (
          <div key={group.title} className="border-t border-border-dim py-5">
            <dt className="font-display text-base font-bold text-foreground">{group.title}</dt>
            <dd className="mt-1.5 text-base leading-relaxed text-foreground/85">
              {group.tools.join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Formacion() {
  const listRef = useRef<HTMLUListElement>(null);
  useBadgeRoll(listRef);
  return (
    <Section id="formacion" title="Formación">
      <ul ref={listRef} className="border-t border-border-dim">
        {CERTIFICATIONS.map((certification) => (
          <CertificationRow key={certification.code} certification={certification} />
        ))}
      </ul>
      <a
        href={CREDLY_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Verificar las insignias en Credly (abre en pestaña nueva)"
        className={`${ACTION_TEXT_CLASS} mt-4 text-base`}
      >
        Verificar las insignias en Credly
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
      <Courses />
      <Tools />
    </Section>
  );
}
