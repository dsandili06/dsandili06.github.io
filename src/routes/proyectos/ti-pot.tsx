import { createFileRoute } from "@tanstack/react-router";
import { CaseStudyPage } from "@/components/features/case-study/CaseStudyPage";
import { TI_POT } from "@/data/tiPot";
import { TI_POT_META } from "@/data/projectMeta";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/proyectos/ti-pot")({
  head: () => pageHead(TI_POT_META),
  component: TiPotPage,
});

function TiPotPage() {
  return <CaseStudyPage study={TI_POT} />;
}
