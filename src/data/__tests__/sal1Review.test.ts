import { describe, it, expect } from "vitest";
import { SAL1_REVIEW } from "@/data/sal1Review";

describe("SAL1_REVIEW data integrity", () => {
  it("reflects the official result", () => {
    expect(SAL1_REVIEW.score).toBe(948);
    expect(SAL1_REVIEW.maxScore).toBe(1000);
    expect(SAL1_REVIEW.passScore).toBe(750);
    expect(SAL1_REVIEW.duration).toBe("4h 7m 55s");
    expect(SAL1_REVIEW.timeLimit).toBe("24 horas");
  });

  it("contains valid evidence and certificate image paths", () => {
    expect(SAL1_REVIEW.evidence?.src).toBe("/Puntaje.png");
    expect(SAL1_REVIEW.certificate.src).toBe("/certs/THM-SAL1-Certificate.webp");
  });

  it("keeps the sections of the review", () => {
    expect(SAL1_REVIEW.sections.map(({ heading }) => heading)).toEqual([
      "Formato",
      "Resultado",
      "Cómo trabajé los escenarios",
      "Qué me llevo",
    ]);
    expect(SAL1_REVIEW.sections.map(({ paragraphs }) => paragraphs.length)).toEqual([1, 1, 2, 1]);
    const narrative = SAL1_REVIEW.sections.flatMap((s) => s.paragraphs).join(" ");
    expect(narrative).toMatch(/948\/1000/);
    expect(narrative).toMatch(/Fowl Play B1 v2, con 371\/400/);
    expect(narrative).toMatch(/un ticket claro, con evidencia y una recomendación/);
  });
});
