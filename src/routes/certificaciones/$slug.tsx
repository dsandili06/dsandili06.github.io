import { createFileRoute, notFound } from "@tanstack/react-router";
import { ExamReviewPage } from "@/components/features/certificates/ExamReviewPage";
import { examReviewBySlug, examReviewMeta } from "@/data/examReviews";

export const Route = createFileRoute("/certificaciones/$slug")({
  beforeLoad: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router control-flow helper
    if (!examReviewBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const meta = examReviewMeta(params.slug);
    if (!meta) return {};
    return {
      meta: [
        { title: meta.title },
        { name: "description", content: meta.description },
        { property: "og:title", content: meta.title },
        { property: "og:description", content: meta.description },
        { property: "og:url", content: meta.canonical },
      ],
      links: [{ rel: "canonical", href: meta.canonical }],
    };
  },
  component: ExamReview,
});

function ExamReview() {
  const { slug } = Route.useParams();
  const entry = examReviewBySlug(slug);
  if (!entry) return null;
  return <ExamReviewPage {...entry} />;
}
