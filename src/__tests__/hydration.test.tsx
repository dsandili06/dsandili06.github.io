import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { fillRoot } from "../../scripts/prerenderRoutes";

/** One page of each kind. */
const PAGES = [
  "/",
  "/writeups",
  "/writeups/fakegpt",
  "/proyectos/ti-pot",
  "/certificaciones/security-plus",
];

/** The content of a page as the build writes it: without a browser. */
async function buildPage(path: string): Promise<string> {
  vi.stubGlobal("window", undefined);
  vi.stubGlobal("document", undefined);
  try {
    const { renderPage } = await import("@/entry-server");
    return fillRoot('<div id="root"></div>', await renderPage(path));
  } finally {
    vi.unstubAllGlobals();
  }
}

function belongsToReact(element: Element): boolean {
  return Object.keys(element).some((key) => key.startsWith("__reactFiber"));
}

describe("the pages of the build", () => {
  const built = new Map<string, string>();
  const problems: string[] = [];

  // All of them first: the pages of the browser need their window until the end.
  beforeAll(async () => {
    for (const path of PAGES) built.set(path, await buildPage(path));
  }, 60_000);
  beforeEach(() => {
    problems.length = 0;
    vi.spyOn(console, "error").mockImplementation((...args) => {
      const message = args.map(String).join(" ");
      if (/hydrat|did(n't| not) match/i.test(message)) problems.push(message);
    });
  });
  afterEach(() => {
    // The router of each page puts its own versions here, and they would answer to the next one.
    Reflect.deleteProperty(window.history, "pushState");
    Reflect.deleteProperty(window.history, "replaceState");
  });

  it.each(PAGES)("lets React take over %s as it is", { timeout: 20_000 }, async (path) => {
    document.body.innerHTML = built.get(path)!;
    // The text of a writeup is taken over later than the rest.
    const parts = [...document.querySelectorAll("h1, .writeup-prose")];
    const link = document.querySelector("a")!;
    link.focus();
    window.history.replaceState(null, "", path);

    vi.resetModules();
    await import("@/main");
    await waitFor(() => expect(parts.every(belongsToReact)).toBe(true), { timeout: 10_000 });

    expect(problems).toEqual([]);
    expect([...document.querySelectorAll("h1, .writeup-prose")]).toEqual(parts);
    expect(parts.every((part) => part.isConnected)).toBe(true);
    expect(document.activeElement).toBe(link);
  });
});
