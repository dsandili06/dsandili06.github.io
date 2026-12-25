import { describe, it, expect } from "vitest";
import {
  buildSitemap,
  fillRoot,
  listPrerenderPages,
  preloadScripts,
  renderRouteHtml,
} from "../../../scripts/prerenderRoutes";
import { EXAM_REVIEWS } from "@/data/examReviews";
import { INVESTIGATIONS } from "@/data/investigations";

const BASE = `<!doctype html>
<html lang="es"><head>
<title>Home</title>
<meta
  name="description"
  content="Home desc"
/>
<link rel="canonical" href="https://example.com/" />
<meta property="og:title" content="Home" />
<meta property="og:description" content="Home og" />
<meta property="og:url" content="https://example.com/" />
<meta property="og:image" content="https://example.com/og/home.png" />
<meta property="og:image:width" content="1200" />
<meta name="twitter:title" content="Home" />
<meta name="twitter:description" content="Home og" />
<meta name="twitter:image" content="https://example.com/og/home.png" />
</head><body></body></html>`;

const META = {
  title: 'Fake "GPT" & <co> · Writeup',
  description: 'Desc con $& y <b>html</b> "comillas"',
  canonical: "https://example.com/writeups/fakegpt/",
  ogUrl: "https://example.com/writeups/fakegpt/",
  image: "https://example.com/og/fakegpt.png",
};

describe("renderRouteHtml", () => {
  const html = renderRouteHtml(BASE, META);

  it("replaces title and escapes it", () => {
    expect(html).toContain("<title>Fake &quot;GPT&quot; &amp; &lt;co&gt; · Writeup</title>");
    expect(html).not.toContain("<title>Home</title>");
  });

  it("replaces description, og and twitter metadata with escaped attribute values", () => {
    const escaped = "Desc con $&amp; y &lt;b&gt;html&lt;/b&gt; &quot;comillas&quot;";
    expect(html).toContain(`content="${escaped}"`);
    expect(html).toContain('property="og:url" content="https://example.com/writeups/fakegpt/"');
    expect(html).toMatch(/name="twitter:title" content="Fake &quot;GPT&quot;/);
    expect(html).not.toContain("Home og");
    expect(html).not.toContain("Home desc");
  });

  it("replaces the picture and keeps its size", () => {
    expect(html).toContain('property="og:image" content="https://example.com/og/fakegpt.png"');
    expect(html).toContain('name="twitter:image" content="https://example.com/og/fakegpt.png"');
    expect(html).toContain('property="og:image:width" content="1200"');
  });

  it("replaces the canonical href", () => {
    expect(html).toContain('<link rel="canonical" href="https://example.com/writeups/fakegpt/" />');
  });

  it("throws when a required tag is missing", () => {
    expect(() => renderRouteHtml("<title>x</title>", META)).toThrow(/meta description/);
  });
});

describe("fillRoot", () => {
  const PAGE = '<html><head></head><body><div id="root"></div></body></html>';

  it("puts the content of the page in its place, without the tags of the head", () => {
    const html = fillRoot(
      PAGE,
      '<title>T</title><meta name="a"/><link rel="b"/><h1>Cuesta $&</h1>',
    );
    expect(html).toBe(
      '<html><head></head><body><div id="root"><h1>Cuesta $&</h1></div></body></html>',
    );
  });

  it("stops the build when a page is not complete", () => {
    expect(() => fillRoot(PAGE, "")).toThrow(/no heading/);
    expect(() => fillRoot(PAGE, "<h1>a</h1><!--$!-->")).toThrow(/not complete/);
    expect(() => fillRoot(PAGE, "<h1>a</h1><script>b</script>")).toThrow(/inline scripts/);
    expect(() => fillRoot("<html></html>", "<h1>a</h1>")).toThrow(/empty #root/);
  });
});

describe("preloadScripts", () => {
  const chunk = (
    fileName: string,
    moduleIds: string[],
    imports: string[] = [],
    isEntry = false,
  ) => ({
    type: "chunk",
    fileName,
    moduleIds,
    imports,
    isEntry,
  });
  const bundle = {
    entry: chunk("entry.js", ["C:/site/src/main.tsx"], [], true),
    page: chunk(
      "page.js",
      ["C:/site/src/routes/$slug.tsx?tsr-split=component"],
      ["entry.js", "shared.js"],
    ),
    shared: chunk("shared.js", ["C:/site/src/hooks/a.ts"], ["entry.js"]),
    text: chunk("text.js", ["C:/site/src/data/writeups/a.md?raw"], ["shared.js"]),
    other: chunk("other.js", ["C:/site/src/data/writeups/b.md?raw"]),
    styles: { type: "asset", fileName: "styles.css" },
  } as unknown as Parameters<typeof preloadScripts>[1];

  it("asks once for the scripts of the page and for the ones they import", () => {
    const html = preloadScripts("<head></head>", bundle, [
      "src/routes/$slug.tsx",
      "src/data/writeups/a.md",
    ]);
    const files = [...html.matchAll(/rel="modulepreload"[^>]* href="([^"]+)"/g)].map((m) => m[1]);
    expect(files).toEqual(["/page.js", "/shared.js", "/text.js"]);
  });

  it("stops the build when a file is in no script", () => {
    expect(() => preloadScripts("<head></head>", bundle, ["src/routes/x.tsx"])).toThrow(/x\.tsx/);
  });
});

describe("buildSitemap", () => {
  it("lists every url with lastmod and escapes special characters", () => {
    const xml = buildSitemap(["https://a.test/", "https://a.test/x?a=1&b=2"], "2026-01-02");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain("<loc>https://a.test/</loc>");
    expect(xml).toContain("<loc>https://a.test/x?a=1&amp;b=2</loc>");
    expect(xml.match(/<lastmod>2026-01-02<\/lastmod>/g)).toHaveLength(2);
  });
});

describe("listPrerenderPages", () => {
  it("covers the index and every investigation", () => {
    const files = listPrerenderPages().map((p) => p.file);
    expect(files).toContain("writeups/index.html");
    for (const i of INVESTIGATIONS) expect(files).toContain(`writeups/${i.slug}/index.html`);
    expect(files).toHaveLength(INVESTIGATIONS.length + 2 + EXAM_REVIEWS.length);
  });

  it("includes a page per exam review, with its score in the description", () => {
    const pages = listPrerenderPages();
    for (const { slug, score } of EXAM_REVIEWS) {
      const page = pages.find((p) => p.file === `certificaciones/${slug}/index.html`);
      expect(page?.meta.canonical).toMatch(new RegExp(`/certificaciones/${slug}/$`));
      expect(page?.meta.description).toContain(`${score} de `);
    }
  });

  it("includes the ti-pot case study page", () => {
    const pages = listPrerenderPages();
    const tiPot = pages.find((p) => p.file === "proyectos/ti-pot/index.html");
    expect(tiPot).toBeDefined();
    expect(tiPot?.meta.canonical).toMatch(/proyectos\/ti-pot\/$/);
  });
});
