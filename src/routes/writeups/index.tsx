import { createFileRoute } from "@tanstack/react-router";
import { WriteupsIndex } from "@/components/features/writeups/WriteupsIndex";
import { WRITEUPS_INDEX_META } from "@/data/writeupMeta";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/writeups/")({
  head: () => pageHead(WRITEUPS_INDEX_META),
  component: WriteupsIndex,
});
