/**
 * Build-time prerender of the static SPA routes for GitHub Pages.
 *
 * GitHub Pages serves a real file per URL, so each route gets its own copy of the
 * built `index.html`, with its head metadata and its content already in place. The
 * page can be read before the JavaScript arrives, or without it, and React takes it
 * over in `src/main.tsx`. This also rewrites the sitemap.
 *
 * Relative imports only: this file is loaded by `vite.config.ts`, where the
 * `@/` alias is not available.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Plugin, ResolvedConfig, Rollup } from "vite";
import { EXAM_REVIEWS, examReviewMeta } from "../src/data/examReviews";
import { INVESTIGATIONS } from "../src/data/investigations";
import { SITE } from "../src/data/site";
import { TI_POT_META } from "../src/data/projectMeta";
import { WRITEUPS_INDEX_META, writeupMeta, type PageMeta } from "../src/data/writeupMeta";

export type RouteMeta = {
  title: string;
  description: string;
  canonical: string;
  ogUrl: string;
  image: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceTagAttribute(
  html: string,
  tagPattern: RegExp,
  attribute: "content" | "href",
  value: string,
  label: string,
): string {
  if (!tagPattern.test(html)) throw new Error(`prerender: missing ${label} in base HTML`);
  const attributePattern = new RegExp(`${attribute}="[^"]*"`);
  return html.replace(tagPattern, (tag) =>
    tag.replace(attributePattern, () => `${attribute}="${escapeHtml(value)}"`),
  );
}

function metaTag(key: "name" | "property", value: string): RegExp {
  return new RegExp(`<meta\\b[^>]*\\b${key}="${escapeRegExp(value)}"[^>]*>`);
}

/** Returns `baseHtml` with the title, description, picture and canonical metadata of the route. */
export function renderRouteHtml(baseHtml: string, meta: RouteMeta): string {
  if (!/<title>[\s\S]*?<\/title>/.test(baseHtml)) throw new Error("prerender: missing <title>");
  let html = baseHtml.replace(
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escapeHtml(meta.title)}</title>`,
  );
  html = replaceTagAttribute(
    html,
    metaTag("name", "description"),
    "content",
    meta.description,
    "meta description",
  );
  html = replaceTagAttribute(
    html,
    metaTag("property", "og:title"),
    "content",
    meta.title,
    "og:title",
  );
  html = replaceTagAttribute(
    html,
    metaTag("property", "og:description"),
    "content",
    meta.description,
    "og:description",
  );
  html = replaceTagAttribute(html, metaTag("property", "og:url"), "content", meta.ogUrl, "og:url");
  html = replaceTagAttribute(
    html,
    metaTag("property", "og:image"),
    "content",
    meta.image,
    "og:image",
  );
  html = replaceTagAttribute(
    html,
    metaTag("name", "twitter:title"),
    "content",
    meta.title,
    "twitter:title",
  );
  html = replaceTagAttribute(
    html,
    metaTag("name", "twitter:description"),
    "content",
    meta.description,
    "twitter:description",
  );
  html = replaceTagAttribute(
    html,
    metaTag("name", "twitter:image"),
    "content",
    meta.image,
    "twitter:image",
  );
  html = replaceTagAttribute(
    html,
    /<link\b[^>]*\brel="canonical"[^>]*>/,
    "href",
    meta.canonical,
    "canonical link",
  );
  return html;
}

const EMPTY_ROOT = '<div id="root"></div>';

/** Returns `html` with the content of the page, as `renderPage` in `src/entry-server.tsx` gives it. */
export function fillRoot(html: string, content: string): string {
  if (!html.includes(EMPTY_ROOT)) throw new Error("prerender: missing empty #root in base HTML");
  // React writes the tags of the head first. `renderRouteHtml` has already put them in their place.
  const body = content.replace(/^(?:<title>[^<]*<\/title>|<(?:meta|link)\b[^>]*>)+/, "");
  if (!body.includes("<h1")) throw new Error("prerender: the page has no heading");
  // The mark of a part that failed and was left for the browser.
  if (body.includes("<!--$!-->")) throw new Error("prerender: the page is not complete");
  // The Content-Security-Policy of the site does not let them run.
  if (body.includes("<script")) throw new Error("prerender: the page has inline scripts");
  return html.replace(EMPTY_ROOT, () => `<div id="root">${body}</div>`);
}

/**
 * Returns `html` with a preload of the scripts that have `sources` and of the ones they import.
 * Without it, the browser finds them one after the other, when the entry is already running.
 */
export function preloadScripts(
  html: string,
  bundle: Rollup.OutputBundle,
  sources: string[],
): string {
  const chunks = Object.values(bundle).filter((output) => output.type === "chunk");
  const files = new Set<string>();
  const add = (chunk: Rollup.OutputChunk | undefined) => {
    if (!chunk || chunk.isEntry || files.has(chunk.fileName)) return;
    files.add(chunk.fileName);
    for (const imported of chunk.imports) add(chunks.find((c) => c.fileName === imported));
  };
  for (const source of sources) {
    const has = (id: string) => id.split("?")[0].endsWith(`/${source}`);
    const chunk = chunks.find(({ isEntry, moduleIds }) => !isEntry && moduleIds.some(has));
    if (!chunk) throw new Error(`prerender: no script has ${source}`);
    add(chunk);
  }
  const tags = [...files].map(
    (file) => `  <link rel="modulepreload" fetchpriority="low" crossorigin href="/${file}">\n`,
  );
  return html.replace("</head>", () => `${tags.join("  ")}  </head>`);
}

/** Builds a sitemap.xml document listing `urls` in order. */
export function buildSitemap(
  urls: string[],
  lastmod: string = new Date().toISOString().slice(0, 10),
): string {
  const entries = urls
    .map(
      (url) =>
        `  <url>\n    <loc>${escapeHtml(url)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function toRouteMeta(meta: PageMeta): RouteMeta {
  return { ...meta, ogUrl: meta.canonical };
}

type PrerenderPage = {
  /** Output path, relative to dist. */
  file: string;
  meta: RouteMeta;
  /** Files that only some pages load: the ones of its route and its text. */
  sources: string[];
};

/** Every prerendered page except the home, which keeps the metadata of `index.html`. */
export function listPrerenderPages(): PrerenderPage[] {
  return [
    {
      file: "writeups/index.html",
      meta: toRouteMeta(WRITEUPS_INDEX_META),
      sources: ["src/routes/writeups/route.tsx", "src/routes/writeups/index.tsx"],
    },
    ...INVESTIGATIONS.map((investigation) => ({
      file: `writeups/${investigation.slug}/index.html`,
      meta: toRouteMeta(writeupMeta(investigation)),
      sources: [
        "src/routes/writeups/route.tsx",
        "src/routes/writeups/$slug.tsx",
        `src/data/writeups/${investigation.slug}.md`,
      ],
    })),
    {
      file: "proyectos/ti-pot/index.html",
      meta: toRouteMeta(TI_POT_META),
      sources: ["src/routes/proyectos/route.tsx", "src/routes/proyectos/ti-pot.tsx"],
    },
    ...EXAM_REVIEWS.flatMap(({ slug }) => {
      const meta = examReviewMeta(slug);
      if (!meta) return [];
      return {
        file: `certificaciones/${slug}/index.html`,
        meta: toRouteMeta(meta),
        sources: ["src/routes/certificaciones/route.tsx", "src/routes/certificaciones/$slug.tsx"],
      };
    }),
  ];
}

/** Builds the app for Node, in a folder of the cache, and hands `task` its `renderPage`. */
async function withRenderer(
  { root, configFile, mode, cacheDir }: ResolvedConfig,
  task: (renderPage: (route: string) => Promise<string>) => Promise<void>,
): Promise<void> {
  // Not at the top: the tests load this file in jsdom, where the tools of Vite do not run.
  const { build } = await import("vite");
  const outDir = path.join(cacheDir, "prerender");
  await build({
    root,
    configFile,
    mode,
    logLevel: "warn",
    build: { ssr: "src/entry-server.tsx", outDir, emptyOutDir: true, copyPublicDir: false },
  });
  try {
    const entry = pathToFileURL(path.join(outDir, "entry-server.js"));
    const { renderPage } = (await import(entry.href)) as typeof import("../src/entry-server");
    await task(renderPage);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
}

/** Vite plugin: writes per-route HTML files and the sitemap into the build output. */
export function prerenderRoutesPlugin(): Plugin {
  let config: ResolvedConfig;
  let scripts: Rollup.OutputBundle | undefined;
  return {
    name: "prerender-routes",
    // Not in the build for Node that it runs itself.
    apply: (userConfig, { command }) => command === "build" && !userConfig.build?.ssr,
    configResolved(resolved) {
      config = resolved;
    },
    writeBundle(_options, bundle) {
      scripts = bundle;
    },
    async closeBundle() {
      // Rollup also calls this after an error, when there is nothing to complete.
      if (!scripts) return;
      const bundle = scripts;
      const outDir = path.resolve(config.root, config.build.outDir);
      const baseHtml = readFileSync(path.join(outDir, "index.html"), "utf8");
      const pages = listPrerenderPages();
      await withRenderer(config, async (renderPage) => {
        const write = async (file: string, html: string, sources: string[]) => {
          const route = path.posix.join("/", path.posix.dirname(file));
          const page = fillRoot(html, await renderPage(route));
          const target = path.join(outDir, file);
          mkdirSync(path.dirname(target), { recursive: true });
          writeFileSync(target, preloadScripts(page, bundle, sources), "utf8");
        };
        await write("index.html", baseHtml, ["src/routes/index.tsx"]);
        for (const { file, meta, sources } of pages) {
          await write(file, renderRouteHtml(baseHtml, meta), sources);
        }
      });
      const urls = [SITE.url, ...pages.map((page) => page.meta.canonical)];
      writeFileSync(path.join(outDir, "sitemap.xml"), buildSitemap(urls), "utf8");
    },
  };
}
