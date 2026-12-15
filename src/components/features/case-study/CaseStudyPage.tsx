import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import type { CaseStudy, CaseStudyImage } from "@/types";
import type { TocEntry } from "@/components/features/writeups/writeupToc";
import { WriteupTocPanel } from "@/components/features/writeups/WriteupTocPanel";
import { useActiveHeading } from "@/hooks/useActiveHeading";
import { getLenis } from "@/lib/lenis";

type CaseStudyPageProps = {
  study: CaseStudy;
};

const GALLERY_ID = "galeria";

const H2_CLASS =
  "mt-20 pt-8 mb-5 border-t border-border-dim font-display text-3xl md:text-4xl font-bold leading-tight tracking-[-0.03em] text-balance text-foreground scroll-mt-24";

const BODY_CLASS = "mb-6 text-[17px] leading-[1.75] text-foreground/85 md:text-[18px]";

const CAPTION_CLASS =
  "mt-3 font-mono text-label uppercase tracking-[0.12em] text-[var(--muted-foreground)]";

const BACK_LINK_CLASS =
  "inline-flex min-h-[44px] items-center gap-2 font-mono text-label uppercase tracking-[0.14em] text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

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

/** Editorial case study page for a project whose source code is not public. */
export function CaseStudyPage({ study }: CaseStudyPageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxTriggerRef = useRef<HTMLButtonElement | null>(null);

  const toc = useMemo<TocEntry[]>(
    () => [
      ...study.sections.map((section) => ({ id: section.id, text: section.title, depth: 2 })),
      { id: GALLERY_ID, text: "Galería", depth: 2 },
    ],
    [study],
  );
  const activeId = useActiveHeading(useMemo(() => toc.map((e) => e.id), [toc]));

  // Move focus to the title on mount, without scrolling.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [study.slug]);

  const scrollToHeading = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduced = prefersReducedMotion();
    const lenis = getLenis();
    if (lenis && !reduced) {
      lenis.scrollTo(target, { offset: -16 });
      return;
    }
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 16);
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, []);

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
      <a href="/#proyectos" className={`mb-8 ${BACK_LINK_CLASS}`}>
        <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver a proyectos
      </a>

      <header className="max-w-5xl">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="max-w-[18ch] font-display text-4xl font-bold leading-[0.95] tracking-[-0.04em] text-foreground outline-none sm:text-5xl md:text-6xl lg:text-7xl"
        >
          {study.title}
        </h1>
        <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-pretty text-foreground/80 md:text-xl">
          {study.summary}
        </p>
        <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-border-dim py-6 sm:grid-cols-2 lg:grid-cols-4">
          {study.facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="font-mono text-label uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                {fact.label}
              </dt>
              <dd className="mt-1.5 text-[15px] font-medium leading-snug text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <figure className="mt-12">
        <Figure image={study.hero} loading="eager" />
        <figcaption className={CAPTION_CLASS}>{study.hero.caption}</figcaption>
      </figure>

      <div className="mt-4 lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-16">
        <div className="min-w-0 max-w-[68ch]">
          {study.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} className={H2_CLASS}>
                {section.title}
              </h2>
              {section.intro && (
                <p className="mb-8 max-w-[52ch] text-lg leading-relaxed text-pretty text-foreground md:text-xl">
                  {section.intro}
                </p>
              )}
              {section.paragraphs?.map((text) => (
                <p key={text} className={BODY_CLASS}>
                  {text}
                </p>
              ))}
              {section.items && (
                <dl className="divide-y divide-border-dim border-y border-border-dim">
                  {section.items.map((item) => (
                    <div
                      key={item.term}
                      className="grid gap-1.5 py-5 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-8"
                    >
                      <dt className="font-display text-[17px] font-semibold leading-snug text-foreground">
                        {item.term}
                      </dt>
                      <dd className="text-[16px] leading-relaxed text-pretty text-foreground/75">
                        {item.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {section.outro && <p className={`${BODY_CLASS} mt-6`}>{section.outro}</p>}
              {section.bulletsTitle && (
                <h3 className="mb-4 mt-10 font-display text-xl font-semibold tracking-tight text-foreground">
                  {section.bulletsTitle}
                </h3>
              )}
              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2 marker:text-[var(--accent)] mb-6">
                  {section.bullets.map((text) => (
                    <li key={text} className="text-[17px] leading-[1.7] text-foreground/85">
                      {text}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section aria-labelledby={GALLERY_ID}>
            <h2 id={GALLERY_ID} className={H2_CLASS}>
              Galería
            </h2>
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
          </section>
        </div>

        <WriteupTocPanel entries={toc} onSelect={scrollToHeading} activeId={activeId} />
      </div>

      <footer className="mt-20 border-t border-border-dim pt-8">
        <a href="/#proyectos" className={BACK_LINK_CLASS}>
          <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver a proyectos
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
