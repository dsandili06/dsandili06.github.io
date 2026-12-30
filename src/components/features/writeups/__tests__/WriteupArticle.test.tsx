import { describe, it, expect, vi, afterEach, beforeAll, beforeEach } from "vitest";
import { render, screen, cleanup, act, fireEvent } from "@testing-library/react";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { INVESTIGATIONS } from "@/data/investigations";
import { WriteupArticle } from "@/components/features/writeups/WriteupArticle";
import { loadMarkdownView } from "@/components/features/writeups/lazyMarkdown";

const useWriteupMock = vi.fn<(...args: unknown[]) => unknown>();
vi.mock("@/components/features/writeups/useWriteup", () => ({
  useWriteup: (...args: unknown[]) => useWriteupMock(...args),
}));

const MD = "## Resumen\n\nContenido de prueba del writeup.";

async function renderArticle(index: number) {
  const investigation = INVESTIGATIONS[index];
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const detail = createRoute({
    getParentRoute: () => rootRoute,
    path: "/writeups/$slug",
    component: () => <WriteupArticle investigation={investigation} />,
  });
  const list = createRoute({
    getParentRoute: () => rootRoute,
    path: "/writeups",
    component: () => null,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([detail, list]),
    history: createMemoryHistory({ initialEntries: [`/writeups/${investigation.slug}`] }),
  });
  await act(async () => {
    render(<RouterProvider router={router} />);
    await router.load();
  });
  return investigation;
}

describe("WriteupArticle", () => {
  // `useWriteup` does it, and here it is a mock.
  beforeAll(loadMarkdownView, 60_000);
  beforeEach(() => {
    useWriteupMock.mockReturnValue({ markdown: MD, loading: false, error: false, retry: vi.fn() });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders title, platform, categories and summary", async () => {
    const inv = await renderArticle(0);
    expect(screen.getByRole("heading", { level: 1, name: inv.title })).toBeInTheDocument();
    expect(screen.getByText(inv.platform)).toBeInTheDocument();
    expect(screen.getByText(inv.categories[0])).toBeInTheDocument();
    expect(screen.getByText(inv.summary)).toBeInTheDocument();
  });

  it("focuses the h1 on mount", async () => {
    const inv = await renderArticle(0);
    expect(screen.getByRole("heading", { level: 1, name: inv.title })).toHaveFocus();
  });

  it("renders the fetched markdown", async () => {
    await renderArticle(0);
    expect(screen.getByText("Contenido de prueba del writeup.")).toBeInTheDocument();
  });

  it("lists the answers and uncovers the ones above the reader", async () => {
    const questions = [1, 2, 3].map(
      (n) => `### ${n}. Pregunta ${n}\n\n**Q${n}.** What?\n\n> **R:** \`dato-${n}\`\n`,
    );
    useWriteupMock.mockReturnValue({
      markdown: `## Preguntas\n\n${questions.join("\n")}`,
      loading: false,
      error: false,
      retry: vi.fn(),
    });
    const observers: { margin?: string; see: (elements: Element[]) => void }[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(
          callback: (entries: { isIntersecting: boolean; target: Element }[]) => void,
          options: IntersectionObserverInit,
        ) {
          const see = (elements: Element[]) =>
            act(() => callback(elements.map((target) => ({ isIntersecting: true, target }))));
          observers.push({ margin: options.rootMargin, see });
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    await renderArticle(0);
    const covered = () => document.querySelectorAll("nav.sticky .finding[data-covered]").length;
    expect(covered()).toBe(3);
    // A jump to the second answer also leaves the first one known.
    const answers = document.querySelectorAll("[data-answer]");
    const above = observers.filter(({ margin }) => margin?.startsWith("1000000px")).at(-1)!;
    above.see([answers[0], answers[1]]);
    expect(covered()).toBe(1);
    vi.unstubAllGlobals();
  });

  it("shows every answer from the start without IntersectionObserver", async () => {
    useWriteupMock.mockReturnValue({
      markdown: "### 1. IP\n\n**Q1.** Which?\n\n> **R:** `10.0.2.4`\n",
      loading: false,
      error: false,
      retry: vi.fn(),
    });
    await renderArticle(0);
    expect(document.querySelector(".finding")).toHaveTextContent("10.0.2.4");
    expect(document.querySelector("[data-covered]")).toBeNull();
    expect(document.querySelector("[data-redacted]")).toBeNull();
  });

  it("moves the focus to the section chosen in the list", async () => {
    useWriteupMock.mockReturnValue({
      markdown: "### 1. IP\n\n**Q1.** Which?\n\n> **R:** `10.0.2.4`\n",
      loading: false,
      error: false,
      retry: vi.fn(),
    });
    vi.stubGlobal("scrollTo", vi.fn());
    await renderArticle(0);
    fireEvent.click(document.querySelector("#respuestas-halladas a")!);
    expect(screen.getByRole("heading", { level: 3, name: "1. IP" })).toHaveFocus();
    vi.unstubAllGlobals();
  });

  it("shows author, source and reading time once the markdown is loaded", async () => {
    const inv = await renderArticle(0);
    expect(screen.getByText(/^Por /)).toBeInTheDocument();
    expect(screen.getByText(inv.platform)).toBeInTheDocument();
    expect(screen.getByText(/^\d+ min de lectura$/)).toBeInTheDocument();
  });

  it("hides reading time while loading", async () => {
    useWriteupMock.mockReturnValue({ markdown: null, loading: true, error: false, retry: vi.fn() });
    await renderArticle(0);
    expect(screen.getByText(/min de lectura/)).not.toBeVisible();
  });

  it("announces loading state", async () => {
    useWriteupMock.mockReturnValue({ markdown: null, loading: true, error: false, retry: vi.fn() });
    await renderArticle(0);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando el writeup…");
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "true");
  });

  it("shows error with GitHub link and retry", async () => {
    const retry = vi.fn();
    useWriteupMock.mockReturnValue({ markdown: null, loading: false, error: true, retry });
    const inv = await renderArticle(0);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el writeup");
    expect(screen.getByRole("link", { name: /Ver en GitHub$/ })).toHaveAttribute("href", inv.href);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("links to the previous and next writeups and back to the index", async () => {
    await renderArticle(1);
    expect(screen.getByRole("link", { name: /Anterior/ })).toHaveAttribute(
      "href",
      `/writeups/${INVESTIGATIONS[0].slug}`,
    );
    expect(screen.getByRole("link", { name: /Siguiente/ })).toHaveAttribute(
      "href",
      `/writeups/${INVESTIGATIONS[2].slug}`,
    );
    expect(screen.getByRole("link", { name: /Volver a writeups/ })).toHaveAttribute(
      "href",
      "/writeups",
    );
  });

  it("goes from the last writeup to the first, and back", async () => {
    const last = INVESTIGATIONS.length - 1;
    await renderArticle(last);
    expect(screen.getByRole("link", { name: /Siguiente/ })).toHaveAttribute(
      "href",
      `/writeups/${INVESTIGATIONS[0].slug}`,
    );
    cleanup();
    await renderArticle(0);
    expect(screen.getByRole("link", { name: /Anterior/ })).toHaveAttribute(
      "href",
      `/writeups/${INVESTIGATIONS[last].slug}`,
    );
  });

  it("shows the corrected sentence of the two cases, the list and the original", async () => {
    const inv = await renderArticle(1);
    const cases = screen.getByRole("navigation", { name: "Otros writeups" });
    for (const { proof } of [INVESTIGATIONS[0], INVESTIGATIONS[2]]) {
      expect(cases).toHaveTextContent(proof.right.trim());
    }
    expect(cases.querySelectorAll(".proof[data-seen]")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Todos los writeups" })).toHaveAttribute(
      "href",
      "/writeups",
    );
    expect(screen.getByRole("link", { name: "Original en GitHub" })).toHaveAttribute(
      "href",
      inv.href,
    );
  });
});
