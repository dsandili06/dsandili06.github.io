import { describe, expect, it } from "vitest";
import { SECTIONS } from "@/data/sections";

describe("SECTIONS data integrity", () => {
  it("keeps the editorial order and the navigation labels stable", () => {
    expect(SECTIONS.map(({ id, navLabel }) => [id, navLabel])).toEqual([
      ["ti-pot", "ti-pot"],
      ["investigaciones", "Investigaciones"],
      ["proyectos", "Scripts"],
      ["formacion", "Formación"],
      ["about", "Sobre mí"],
      ["contacto", "Contacto"],
    ]);
  });
});
