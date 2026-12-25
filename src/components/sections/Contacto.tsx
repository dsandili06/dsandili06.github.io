import { useRef } from "react";
import { ArrowUpRight, Check, Copy, Download } from "lucide-react";
import { Section } from "@/components/primitives/Section";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { CONTACT } from "@/data/site";
import { useCopy } from "@/hooks/useCopy";

const FOCUS =
  "rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
const LINK_CLASS = `group inline-flex min-h-[44px] items-center gap-2 font-display text-lg font-bold tracking-tight text-foreground transition-colors hover:text-[var(--accent)] md:text-xl ${FOCUS}`;
const ICON_CLASS =
  "size-[1em] shrink-0 text-[var(--muted-foreground)] transition-colors group-hover:text-[var(--accent)]";
const [user, domain] = CONTACT.email.split("@");
const EXTERNAL = { target: "_blank", rel: "noreferrer noopener" } as const;

/** The end of the page: the address, as large as it fits, and the other places to go. */
export function Contacto() {
  const emailRef = useRef<HTMLAnchorElement>(null);
  const { copied, copy } = useCopy(CONTACT.email);

  const onCopy = async () => {
    const done = await copy();
    // The browsers inside other apps can refuse. The address is left selected, ready to copy.
    if (!done && emailRef.current) window.getSelection()?.selectAllChildren(emailRef.current);
  };

  return (
    <Section
      id="contacto"
      title="Contacto"
      intro={
        <>
          Tucumán, Argentina. <span className="inline-block">Remoto o híbrido.</span>
        </>
      }
    >
      <div className="flex items-center justify-between gap-x-2 md:justify-start md:gap-x-8">
        <a
          ref={emailRef}
          href={`mailto:${CONTACT.email}`}
          aria-label={`Correo ${CONTACT.email}`}
          className={`min-w-0 font-display text-[clamp(1.4rem,6.9vw,5.6rem)] font-bold leading-[1.15] tracking-[-0.045em] text-foreground transition-colors [overflow-wrap:anywhere] hover:text-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)] ${FOCUS}`}
        >
          {/* With very large text the address does not fit: it breaks after the «@». */}
          {user}@<wbr />
          {domain}
        </a>
        <button
          type="button"
          aria-label="Copiar el correo"
          onClick={() => void onCopy()}
          className={`${ACTION_TEXT_CLASS} min-w-[44px] shrink-0 cursor-pointer justify-end md:justify-start`}
        >
          <span
            className={`inline-flex items-center gap-2 text-base ${copied ? "text-[var(--accent-green)]" : ""}`}
          >
            {copied ? (
              <Check className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="size-5 shrink-0" aria-hidden="true" />
            )}
            <span className="max-md:hidden">{copied ? "Copiado" : "Copiar"}</span>
          </span>
        </button>
        <span aria-live="polite" className="sr-only">
          {copied && "Correo copiado"}
        </span>
      </div>

      <ul className="mt-1 flex flex-wrap gap-x-7 md:mt-6 md:gap-x-10">
        <li>
          <a
            href={CONTACT.linkedin}
            {...EXTERNAL}
            aria-label="LinkedIn (abre en pestaña nueva)"
            className={LINK_CLASS}
          >
            LinkedIn
            <ArrowUpRight className={ICON_CLASS} aria-hidden="true" />
          </a>
        </li>
        <li>
          <a
            href={CONTACT.github}
            {...EXTERNAL}
            aria-label="GitHub (abre en pestaña nueva)"
            className={LINK_CLASS}
          >
            GitHub
            <ArrowUpRight className={ICON_CLASS} aria-hidden="true" />
          </a>
        </li>
        <li>
          <a href={CONTACT.cv} download aria-label="Descargar CV (PDF)" className={LINK_CLASS}>
            CV
            <Download className={ICON_CLASS} aria-hidden="true" />
          </a>
        </li>
      </ul>
    </Section>
  );
}
