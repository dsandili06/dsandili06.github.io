import { useRef } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { SignalField } from "@/components/fx/SignalField";
import { MESSAGES_GLOBE } from "@/components/fx/signalShapes";
import { Section } from "@/components/primitives/Section";
import { CONTACT_CHANNELS } from "@/data/contact";
import { CONTACT } from "@/data/site";

const SHAPES = [MESSAGES_GLOBE];
const COUNT = { wide: 5600, narrow: 3000 };

const LINK_CLASS =
  "group flex min-h-[44px] items-center justify-between gap-6 border-t border-border-dim py-5 transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
const VALUE_CLASS =
  "font-display text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-[var(--accent)]";
const ICON_CLASS =
  "size-5 shrink-0 text-[var(--muted-foreground)] transition-colors group-hover:text-[var(--accent)]";

/**
 * Closes the story of the hero: the same planet, but what arrives now are messages. The
 * horizon spans the window, so the section must sit in a horizontally clipped page.
 */
export function Contacto() {
  const storyRef = useRef<HTMLDivElement>(null);
  const email = CONTACT_CHANNELS.find((channel) => !channel.external)!;
  const profiles = CONTACT_CHANNELS.filter((channel) => channel.external);

  return (
    <Section
      id="contacto"
      title="Contacto"
      intro="Estoy disponible para un puesto en un SOC. Vivo en Tucumán, Argentina, y puedo trabajar remoto o híbrido. Respondo en menos de 24 horas."
    >
      <a
        href={email.href}
        aria-label={email.ariaLabel}
        className="inline-block rounded-xs font-display text-[clamp(1.4rem,7.3vw,5.6rem)] font-bold leading-[1.15] tracking-[-0.045em] text-foreground transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
      >
        {email.value}
      </a>

      <ul className="mt-10 grid gap-x-10 md:mt-14 md:grid-cols-3">
        {profiles.map((channel) => (
          <li key={channel.label}>
            <a
              href={channel.href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={channel.ariaLabel}
              className={LINK_CLASS}
            >
              <span>
                <span className="block text-sm text-[var(--muted-foreground)]">
                  {channel.label}
                </span>{" "}
                <span className={VALUE_CLASS}>{channel.value}</span>
              </span>
              <ArrowUpRight className={ICON_CLASS} aria-hidden="true" />
            </a>
          </li>
        ))}
        <li>
          <a href={CONTACT.cv} download className={LINK_CLASS}>
            <span>
              <span className="block text-sm text-[var(--muted-foreground)]">CV</span>{" "}
              <span className={VALUE_CLASS}>Descargar en PDF</span>
            </span>
            <Download className={ICON_CLASS} aria-hidden="true" />
          </a>
        </li>
      </ul>

      <div
        ref={storyRef}
        className="relative left-1/2 -mb-16 mt-6 h-[46svh] w-screen -translate-x-1/2 [mask-image:linear-gradient(#000_60%,transparent)] md:-mb-24 md:h-[58svh]"
      >
        <div data-signal-step className="size-full">
          <SignalField storyRef={storyRef} shapes={SHAPES} count={COUNT} />
        </div>
      </div>
    </Section>
  );
}
