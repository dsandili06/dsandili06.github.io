import { createFileRoute, notFound } from "@tanstack/react-router";
import { WriteupArticle } from "@/components/features/writeups/WriteupArticle";
import { investigationBySlug } from "@/components/features/writeups/writeupSource";
import { writeupMeta } from "@/data/writeupMeta";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/writeups/$slug")({
  beforeLoad: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error -- TanStack Router control-flow helper
    if (!investigationBySlug(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const investigation = investigationBySlug(params.slug);
    if (!investigation) return {};
    return pageHead(writeupMeta(investigation));
  },
  component: WriteupDetail,
});

function WriteupDetail() {
  const { slug } = Route.useParams();
  const investigation = investigationBySlug(slug);
  if (!investigation) return null;
  return <WriteupArticle investigation={investigation} />;
}
