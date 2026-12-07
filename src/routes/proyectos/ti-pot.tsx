import { createFileRoute } from "@tanstack/react-router";
import { CaseStudyPage } from "@/components/features/case-study/CaseStudyPage";
import { TI_POT } from "@/data/tiPot";
import { TI_POT_META } from "@/data/projectMeta";

export const Route = createFileRoute("/proyectos/ti-pot")({
  head: () => ({
    meta: [
      { title: TI_POT_META.title },
      { name: "description", content: TI_POT_META.description },
      { property: "og:title", content: TI_POT_META.title },
      { property: "og:description", content: TI_POT_META.description },
      { property: "og:url", content: TI_POT_META.canonical },
    ],
    links: [{ rel: "canonical", href: TI_POT_META.canonical }],
  }),
  component: TiPotPage,
});

function TiPotPage() {
  return <CaseStudyPage study={TI_POT} />;
}
