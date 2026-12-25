import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { loadMarkdownView } from "@/components/features/writeups/lazyMarkdown";
import { getRouter, loadPage } from "./router";

/** The HTML of one page. `scripts/prerenderRoutes.ts` calls it at the end of the build. */
export async function renderPage(path: string): Promise<string> {
  const router = getRouter({ history: createMemoryHistory({ initialEntries: [path] }) });
  await Promise.all([loadPage(router), loadMarkdownView()]);
  return renderToString(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}
