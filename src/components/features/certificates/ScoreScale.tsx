import type { CSSProperties } from "react";
import type { ExamReview } from "@/types";

/** The score on the scale of the exam, with the part above the passing mark in amber. */
export function ScoreScale({ review }: { review: ExamReview }) {
  const { score, minScore, passScore, maxScore, duration, timeLimit } = review;
  const at = (value: number) => `${((value - minScore) * 100) / (maxScore - minScore)}%`;

  return (
    <div
      className="score-scale grid items-center gap-x-12 gap-y-6 md:grid-cols-[auto_minmax(0,1fr)]"
      style={{ "--score": at(score), "--pass": at(passScore) } as CSSProperties}
    >
      <p className="font-display text-7xl font-bold leading-none tracking-[-0.04em] tabular-nums text-foreground md:text-8xl">
        {score}
        <span className="sr-only">
          {" "}
          puntos en una escala de {minScore} a {maxScore}. El mínimo para aprobar es {passScore}.
        </span>
      </p>
      <div aria-hidden="true">
        <div className="score-track">
          <span className="score-fill" />
          <span className="score-mark">
            <span />
          </span>
          <span className="score-pass" />
        </div>
        <div className="relative mt-3 flex justify-between text-sm tabular-nums text-[var(--muted-foreground)]">
          <span>{minScore}</span>
          <span className="absolute right-[calc(100%-var(--pass))] top-0 pr-2 text-foreground">
            mínimo {passScore}
          </span>
          <span>{maxScore}</span>
        </div>
      </div>
      <p className="text-base text-[var(--muted-foreground)] md:col-start-2 md:text-lg">
        Primer intento, {score - passScore} puntos sobre el mínimo. Tiempo: {duration}
        {timeLimit && ` de ${timeLimit}`}.
      </p>
    </div>
  );
}
