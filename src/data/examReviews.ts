import { CERTIFICATIONS } from "./certifications";
import { SAL1_REVIEW } from "./sal1Review";
import { SECURITY_PLUS_REVIEW } from "./securityPlusReview";
import { SITE } from "./site";
import type { PageMeta } from "./writeupMeta";
import type { Certification, ExamReview } from "../types";

/**
 * Exam reviews and the metadata of their pages. Shared by the route `head()` function and
 * the build-time prerender so both stay identical.
 * Relative imports only: `vite.config.ts` loads this through the prerender plugin.
 */
export const EXAM_REVIEWS: readonly ExamReview[] = [SECURITY_PLUS_REVIEW, SAL1_REVIEW];

/** The review with that slug and the certification it belongs to. */
export function examReviewBySlug(
  slug: string,
): { review: ExamReview; certification: Certification } | undefined {
  const review = EXAM_REVIEWS.find((entry) => entry.slug === slug);
  const certification = CERTIFICATIONS.find((entry) => entry.review === slug);
  return review && certification ? { review, certification } : undefined;
}

export function examReviewMeta(slug: string): PageMeta | undefined {
  const entry = examReviewBySlug(slug);
  if (!entry) return undefined;
  const { review, certification } = entry;
  return {
    title: `${certification.title} · Reseña del examen | ${SITE.author}`,
    description: `Cómo fue mi examen de ${certification.title}: aprobado en el primer intento con ${review.score} de ${review.maxScore} puntos.`,
    canonical: `${SITE.url}certificaciones/${slug}/`,
    image: `${SITE.url}og/${slug}.png`,
  };
}
