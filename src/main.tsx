import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { rememberBuilt } from "./hooks/playWhenSeen";
import { getRouter, loadPage } from "./router";
import "./styles.css";

/** Whether the page is already where it has to be when React takes over. */
let placed = false;

const router = getRouter({ scrollRestoration: () => !placed });

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

// Log unhandled errors to the console for debugging (no telemetry).
// This catches runtime exceptions that escape React's error boundaries.
window.addEventListener("error", (e) => {
  console.error("[Global Error]", (e.error as Error | undefined)?.message || e.message);
});
window.addEventListener("unhandledrejection", (e) => {
  console.error(
    "[Global Unhandled Rejection]",
    (e.reason as Error | undefined)?.message || e.reason,
  );
});

const rootEl = document.getElementById("root")!;
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

/** Takes over the page that the build left in the HTML. In development there is none. */
async function start(): Promise<void> {
  const { pathname } = window.location;
  const complete = rootEl.hasChildNodes();
  if (complete) await loadPage(router);
  // Some old links lead to another page than the one in the HTML.
  if (!complete || router.state.location.pathname !== pathname) {
    createRoot(rootEl).render(app);
    return;
  }
  // Tells the router that this HTML is its own, so it renders the same tree as in the build.
  router.ssr = { manifest: undefined };
  // The visitor may have scrolled by now, or the browser went back to where the page was. The
  // router would go to the top after its first render.
  placed = window.scrollY > 0;
  const stop = router.subscribe("onRendered", () => {
    placed = false;
    stop();
  });
  rememberBuilt(rootEl);
  hydrateRoot(rootEl, app);
}
void start();
