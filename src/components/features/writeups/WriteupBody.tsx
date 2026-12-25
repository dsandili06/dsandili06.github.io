import { memo, Suspense, type ComponentProps } from "react";
import { LazyMarkdown } from "@/components/features/writeups/lazyMarkdown";
import type { WriteupMarkdown } from "@/components/features/writeups/WriteupMarkdown";

/**
 * The text of a writeup. When it came in the HTML it stays as it is until its code arrives, and
 * the rest of the page does not wait for it. An update from above would make React write it
 * again: `memo` stops the ones that do not change the text.
 */
export const WriteupBody = memo(function WriteupBody(
  props: ComponentProps<typeof WriteupMarkdown>,
) {
  return (
    <Suspense>
      <LazyMarkdown {...props} />
    </Suspense>
  );
});
