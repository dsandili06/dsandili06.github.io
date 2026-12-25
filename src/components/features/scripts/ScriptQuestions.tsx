import { useEffect, useRef, useState } from "react";
import { QuestionFolds } from "@/components/features/scripts/QuestionFolds";
import { QuestionTabs } from "@/components/features/scripts/QuestionTabs";
import { playWhenSeen } from "@/hooks/playWhenSeen";
import { useMediaQuery, WIDE } from "@/hooks/useMediaQuery";
import type { ScriptAnswer } from "@/types";

export type QuestionsProps = {
  scripts: ScriptAnswer[];
  /** Position of the question with its answer on screen. Null when all are closed. */
  active: number | null;
  onChoose: (index: number | null) => void;
};

/**
 * The scripts as the questions of an investigation, one after the other like a paragraph.
 * Choosing one shows the script that answers it. See `.ask` in styles.css.
 */
export function ScriptQuestions({ scripts }: { scripts: ScriptAnswer[] }) {
  const wide = useMediaQuery(WIDE);
  const [active, setActive] = useState<number | null>(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const questions = rootRef.current?.querySelectorAll<HTMLElement>(".ask");
    return playWhenSeen([...(questions ?? [])], { name: "ask", stagger: 90, threshold: 0.3 });
  }, [wide]);

  const Questions = wide ? QuestionTabs : QuestionFolds;
  return (
    <div ref={rootRef}>
      <Questions scripts={scripts} active={active} onChoose={setActive} />
    </div>
  );
}
