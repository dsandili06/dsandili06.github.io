import { SITE } from "./site";
import { TI_POT } from "./tiPot";
import type { PageMeta } from "./writeupMeta";

/**
 * Document metadata for the /proyectos case study pages. Shared by the route
 * `head()` functions and the build-time prerender so both stay identical.
 * Relative imports only: `vite.config.ts` loads this through the prerender plugin.
 */
export const TI_POT_META: PageMeta = {
  title: `${TI_POT.title} · Caso de estudio | ${SITE.author}`,
  description: TI_POT.summary,
  canonical: `${SITE.url}proyectos/${TI_POT.slug}/`,
  image: `${SITE.url}og/${TI_POT.slug}.png`,
};
