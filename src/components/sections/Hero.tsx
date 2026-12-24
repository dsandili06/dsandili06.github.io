import { useRef } from "react";
import { SignalField } from "@/components/fx/SignalField";
import { HERO_SHAPES } from "@/components/fx/signalShapes";
import { ACTION_PRIMARY_CLASS } from "@/components/ui/actionLinkStyles";
import { CvDownloadButton } from "@/components/ui/CvDownloadButton";
import { SITE } from "@/data/site";

/** Only step of its `SignalStory`: the planet under attack is drawn beside it, or above it. */
export function Hero() {
  const planetRef = useRef<HTMLDivElement>(null);
  return (
    <section
      aria-label="Presentación"
      data-signal-step
      className="relative pb-10 pt-3 lg:flex lg:min-h-[calc(100svh-4rem)] lg:w-5/12 lg:flex-col lg:justify-center lg:py-12"
    >
      <div ref={planetRef} className="mb-5 h-[38svh] max-h-[26rem] min-h-52 lg:hidden">
        <SignalField storyRef={planetRef} shapes={HERO_SHAPES} />
      </div>
      <h1 className="font-display text-[clamp(3.25rem,16vw,5.5rem)] font-bold leading-[0.9] tracking-[-0.04em] text-foreground lg:text-[clamp(4rem,7.2vw,6.5rem)]">
        <span className="text-[var(--accent)]">Santiago</span> <br />
        Sandili
      </h1>
      <p className="mt-6 font-display text-xl font-bold leading-snug tracking-tight text-foreground md:text-2xl lg:mt-8">
        Analista de seguridad L1, Blue Team
      </p>
      <p className="mt-3 max-w-[44ch] text-lg leading-relaxed text-pretty text-[var(--muted-foreground)]">
        {SITE.description}
      </p>
      <div className="mt-7 flex flex-wrap gap-3 lg:mt-9">
        <a href="#investigaciones" className={ACTION_PRIMARY_CLASS}>
          Ver investigaciones
        </a>
        <CvDownloadButton />
      </div>
      <p className="mt-6 text-sm leading-relaxed text-[var(--muted-foreground)]">
        Certificado en{" "}
        <a
          href="#formacion"
          className="rounded-xs text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-[var(--accent)]"
        >
          CompTIA Security+ y SAL1
        </a>
      </p>
    </section>
  );
}
