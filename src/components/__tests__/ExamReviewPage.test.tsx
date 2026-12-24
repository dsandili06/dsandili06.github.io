import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ExamReviewPage } from "@/components/features/certificates/ExamReviewPage";
import { EXAM_REVIEWS, examReviewBySlug, examReviewMeta } from "@/data/examReviews";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const { createRouterMock } = await import("@/test/routerMock");
  return createRouterMock(() => importOriginal<typeof import("@tanstack/react-router")>());
});

describe("exam reviews", () => {
  it("ignores unknown slugs", () => {
    expect(examReviewBySlug("google")).toBeUndefined();
    expect(examReviewMeta("google")).toBeUndefined();
  });

  it("agrees with the score shown in the list of certifications", () => {
    for (const { slug, score, passScore, maxScore } of EXAM_REVIEWS) {
      const { certification } = examReviewBySlug(slug)!;
      expect(certification.score).toBe(`${score} / ${maxScore}`);
      expect(score).toBeGreaterThanOrEqual(passScore);
    }
  });
});

describe.each(EXAM_REVIEWS.map(({ slug }) => slug))("ExamReviewPage of %s", (slug) => {
  const entry = examReviewBySlug(slug)!;
  const { review, certification } = entry;

  it("shows the title, the date and the whole review in order", () => {
    render(<ExamReviewPage {...entry} />);
    const title = screen.getByRole("heading", { level: 1, name: certification.title });
    expect(title).toHaveFocus();
    expect(screen.getByText(new RegExp(`aprobado el ${certification.year}`))).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(
      review.sections.map(({ heading }) => heading),
    );
    for (const paragraph of review.sections.flatMap(({ paragraphs }) => paragraphs)) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }
  });

  it("says the score, the scale and the passing mark in words", () => {
    render(<ExamReviewPage {...entry} />);
    expect(
      screen.getByText(
        `puntos en una escala de ${review.minScore} a ${review.maxScore}. El mínimo para aprobar es ${review.passScore}.`,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`${review.score - review.passScore} puntos sobre el mínimo`)),
    ).toBeInTheDocument();
  });

  it("goes back to the training section", () => {
    render(<ExamReviewPage {...entry} />);
    for (const link of screen.getAllByRole("link", { name: "Volver a Formación" })) {
      expect(link).toHaveAttribute("href", "/#formacion");
    }
  });

  it("enlarges the certificate and gives the focus back", async () => {
    render(<ExamReviewPage {...entry} />);
    const button = screen.getByRole("button", {
      name: `Ampliar imagen: ${review.certificate.alt}`,
    });
    fireEvent.click(button);
    await waitFor(() => expect(document.querySelector(".yarl__portal")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(button).toHaveFocus());
  });
});
