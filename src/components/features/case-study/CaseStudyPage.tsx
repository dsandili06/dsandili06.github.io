import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import type { CaseStudy, CaseStudyImage, CaseStudySection } from "@/types";
import { ProjectPlan } from "@/components/features/case-study/ProjectPlan";

type CaseStudyPageProps = {
  study: CaseStudy;
};

const PLAN_ID = "plano";
const GALLERY_ID = "galeria";

const BODY_CLASS = "max-w-[62ch] text-[17px] leading-[1.7] text-foreground/85 md:text-lg";

const CAPTION_CLASS = "mt-3 text-sm text-[var(--muted-foreground)]";

const BACK_LINK_CLASS =
  "inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

function Figure({ image, loading }: { image: CaseStudyImage; loading: "eager" | "lazy" }) {
  return (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={loading}
      decoding="async"
      className="w-full h-auto rounded border border-border-dim"
    />
  );
}

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="mt-14 border-t border-border-dim pt-10 md:mt-20 md:pt-12"
    >
      <h2
        id={id}
        className="mb-6 scroll-mt-24 font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-balance text-foreground md:mb-8 md:text-4xl"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function SectionBlock({ section }: { section: CaseStudySection }) {
  return (
    <Block id={section.id} title={section.title}>
      <div className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
        {section.paragraphs?.map((text) => (
          <p key={text} className={BODY_CLASS}>
            {text}
          </p>
        ))}
        {section.bullets && (
          <div className="mt-3 lg:mt-0">
            {section.bulletsTitle && (
              <h3 className="mb-3 font-display text-xl font-semibold tracking-tight text-foreground">
                {section.bulletsTitle}
              </h3>
            )}
            <ul className="list-disc space-y-2 pl-5 marker:text-[var(--accent)]">
              {section.bullets.map((text) => (
                <li key={text} className="text-[17px] leading-relaxed text-foreground/85">
                  {text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Block>
  );
}

/** Editorial case study page for a project whose source code is not public. */
export function CaseStudyPage({ study }: CaseStudyPageProps) {
  // The first section says why the project exists, so it goes before the plan.
  const [opening, ...rest] = study.sections;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement | null>(null);

  // Move focus to the title on mount, without scrolling.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [study.slug]);

  const slides = useMemo(
    () =>
      study.gallery.map((image) => ({
        src: image.src,
        alt: image.alt,
        width: image.width,
        height: image.height,
      })),
    [study.gallery],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <a href="/#ti-pot" className={`mb-8 ${BACK_LINK_CLASS}`}>
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver al inicio
      </a>

      <header className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="max-w-[18ch] font-display text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-foreground outline-none md:text-6xl lg:text-7xl"
          >
            {study.title}
          </h1>
          <p className="mt-5 max-w-[58ch] text-lg leading-relaxed text-pretty text-foreground/80 md:text-xl">
            {study.summary}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-t border-border-dim pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          {study.facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-sm text-[var(--muted-foreground)]">{fact.label}</dt>
              <dd className="mt-1.5 text-[15px] font-medium leading-snug text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <SectionBlock section={opening} />

      <Block id={PLAN_ID} title={study.plan.title}>
        <ProjectPlan plan={study.plan} />
      </Block>

      {rest.map((section) => (
        <SectionBlock key={section.id} section={section} />
      ))}

      <Block id={GALLERY_ID} title="Galería">
        <figure>
          <Figure image={study.hero} loading="lazy" />
          <figcaption className={CAPTION_CLASS}>{study.hero.caption}</figcaption>
        </figure>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {study.gallery.map((image, index) => (
            <figure key={image.src}>
              <button
                type="button"
                aria-label={`Ampliar imagen: ${image.alt}`}
                onClick={(event) => {
                  lightboxTriggerRef.current = event.currentTarget;
                  setLightboxIndex(index);
                }}
                className="block w-full cursor-zoom-in rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <Figure image={image} loading="lazy" />
              </button>
              <figcaption className={CAPTION_CLASS}>{image.caption}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-sm text-[var(--muted-foreground)]">{study.galleryNote}</p>
      </Block>

      <footer className="mt-20 border-t border-border-dim pt-8">
        <a href="/#ti-pot" className={BACK_LINK_CLASS}>
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver al inicio
        </a>
      </footer>

      <Lightbox
        open={lightboxIndex !== null}
        close={() => setLightboxIndex(null)}
        index={lightboxIndex ?? 0}
        slides={slides}
        styles={{ container: { zIndex: 10000 } }}
        // Return focus to the thumbnail that opened the lightbox.
        on={{ exited: () => lightboxTriggerRef.current?.focus({ preventScroll: true }) }}
      />
    </div>
  );
}
