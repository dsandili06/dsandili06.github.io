import { createRouter, type AnyRoute, type RouterOptions } from "@tanstack/react-router";
import { loadWriteupMarkdown } from "@/components/features/writeups/writeupContent";
import { routeTree } from "./routeTree.gen";

type SideOptions = Pick<RouterOptions<AnyRoute, "never">, "history" | "scrollRestoration">;

/** The options are the ones that change between the browser and the build. */
export const getRouter = (options: SideOptions) => {
  const router = createRouter({ routeTree, defaultPreloadStaleTime: 0, ...options });

  return router;
};

/**
 * Loads the page and the text that it shows, so that its first render is already complete. The
 * build and the browser do the same: that is how React recognises the HTML that came with it.
 */
export async function loadPage(router: ReturnType<typeof getRouter>): Promise<void> {
  const writeup = /^\/writeups\/([^/]+)/.exec(router.latestLocation.pathname)?.[1];
  await Promise.all([router.load(), writeup && loadWriteupMarkdown(writeup)]);
}
