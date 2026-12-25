import type { PageMeta } from "@/data/writeupMeta";

/** The `head()` of the pages that have their own metadata. */
export function pageHead(meta: PageMeta) {
  return {
    meta: [
      { title: meta.title },
      { name: "description", content: meta.description },
      { property: "og:title", content: meta.title },
      { property: "og:description", content: meta.description },
      { property: "og:url", content: meta.canonical },
      { property: "og:image", content: meta.image },
      { name: "twitter:image", content: meta.image },
    ],
    links: [{ rel: "canonical", href: meta.canonical }],
  };
}
