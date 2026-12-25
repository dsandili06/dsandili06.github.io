import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { ByWidth } from "@/components/primitives/ByWidth";

const CONTENT = <ByWidth wide={<p>Ancha</p>} narrow={<p>Angosta</p>} />;

function screenIs(wide: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({ matches: wide, media: query, addEventListener() {}, removeEventListener() {} }) as never,
  );
}

describe("ByWidth", () => {
  afterEach(() => vi.restoreAllMocks());

  it("has both versions in the HTML of the build, and CSS chooses", () => {
    expect(renderToString(CONTENT)).toBe(
      '<div class="contents lg:hidden"><p>Angosta</p></div><div class="hidden lg:contents"><p>Ancha</p></div>',
    );
  });

  it("keeps only the version of the screen in the browser", () => {
    screenIs(true);
    const { unmount } = render(CONTENT);
    expect(screen.getByText("Ancha")).toBeInTheDocument();
    expect(screen.queryByText("Angosta")).not.toBeInTheDocument();
    unmount();

    screenIs(false);
    render(CONTENT);
    expect(screen.getByText("Angosta")).toBeInTheDocument();
    expect(screen.queryByText("Ancha")).not.toBeInTheDocument();
  });
});
