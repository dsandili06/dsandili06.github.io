import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { ScoreScale } from "@/components/features/certificates/ScoreScale";
import type { CaseStudyImage, Certification, ExamReview } from "@/types";

type ExamReviewPageProps = {
  review: ExamReview;
  certification: Certification;
};

const BACK_LINK_CLASS =
  "inline-flex min-h-[44px] items-center gap-2 text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

function BackLink() {
  return (
    <Link to="/" hash="formacion" className={BACK_LINK_CLASS}>
      <ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver a Formación
    </Link>
  );
}

/** Page of a passed exam: the score, the review and the certificate. */
export function ExamReviewPage({ review, certification }: ExamReviewPageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [openImage, setOpenImage] = useState<CaseStudyImage | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Move focus to the title on mount, without scrolling.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [review.slug]);

  const images = [review.certificate, ...(review.evidence ? [review.evidence] : [])];

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:px-10 md:py-12">
      <div className="mb-8">
        <BackLink />
      </div>

      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 md:gap-x-12">
        <div>
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-[clamp(2.25rem,9vw,5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-balance text-foreground outline-none"
          >
            {certification.title}
          </h1>
          <p className="mt-4 text-lg text-[var(--muted-foreground)] md:mt-6">
            {certification.org}, aprobado el {certification.year}
          </p>
        </div>
        {certification.logo && (
          <img
            src={certification.logo}
            alt=""
            width={208}
            height={208}
            decoding="async"
            className="size-[clamp(5rem,20vw,12rem)] object-contain"
          />
        )}
      </header>

      <div className="mt-12 md:mt-16">
        <ScoreScale review={review} />
      </div>

      <div className="mt-14 md:mt-20">
        {review.sections.map(({ heading, paragraphs }) => (
          <section
            key={heading}
            className="grid gap-x-12 gap-y-4 border-t border-border-dim py-9 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-12"
          >
            <h2 className="font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-balance text-foreground md:text-3xl">
              {heading}
            </h2>
            <div className="max-w-[68ch] space-y-5 text-[17px] leading-[1.7] text-pretty text-foreground/85 md:text-lg">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="border-t border-border-dim pt-9 md:pt-12">
        {/* A certificate on its own stays under the text, instead of filling a whole screen. */}
        <div
          className={`flex flex-col gap-8 md:flex-row md:items-start ${review.evidence ? "" : "md:ml-auto md:w-[calc((100%-3rem)*2/3)]"}`}
        >
          {images.map((image) => (
            <figure
              key={image.src}
              // Widths in proportion to each image, so that both end at the same height.
              className="min-w-0 md:flex-[var(--ratio)_1_0%]"
              style={{ "--ratio": image.width / image.height } as CSSProperties}
            >
              <button
                type="button"
                aria-label={`Ampliar imagen: ${image.alt}`}
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setOpenImage(image);
                }}
                className="block w-full cursor-zoom-in rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded border border-border-dim"
                />
              </button>
              <figcaption className="mt-3 text-sm text-[var(--muted-foreground)]">
                {image.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <footer className="mt-16 border-t border-border-dim pt-8">
        <BackLink />
      </footer>

      <Lightbox
        open={openImage !== null}
        close={() => setOpenImage(null)}
        slides={openImage ? [{ src: openImage.src, alt: openImage.alt }] : []}
        carousel={{ finite: true }}
        render={{ buttonPrev: () => null, buttonNext: () => null }}
        styles={{ container: { zIndex: 10000 } }}
        // Return focus to the image that opened the lightbox.
        on={{ exited: () => triggerRef.current?.focus({ preventScroll: true }) }}
      />
    </article>
  );
}
