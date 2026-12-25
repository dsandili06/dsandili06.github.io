import { lazyRouteComponent } from "@tanstack/react-router";

/** `WriteupMarkdown` in a file of its own, because it is most of the weight of a writeup. */
export const LazyMarkdown = lazyRouteComponent(
  () => import("@/components/features/writeups/WriteupMarkdown"),
  "WriteupMarkdown",
);

/** With this, the text of a writeup is there from the first render. */
export async function loadMarkdownView(): Promise<void> {
  await LazyMarkdown.preload?.();
}
