import { createFileRoute, notFound } from "@tanstack/react-router";
import { ExamReviewPage } from "@/components/features/certificates/ExamReviewPage";
import { examReviewBySlug, examReviewMeta } from "@/data/examReviews";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/certificaciones/$slug")({
  beforeLoad: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router control-flow helper
    if (!examReviewBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const meta = examReviewMeta(params.slug);
    return meta ? pageHead(meta) : {};
  },
  component: ExamReview,
});

function ExamReview() {
  const { slug } = Route.useParams();
  const entry = examReviewBySlug(slug);
  if (!entry) return null;
  return <ExamReviewPage {...entry} />;
}
