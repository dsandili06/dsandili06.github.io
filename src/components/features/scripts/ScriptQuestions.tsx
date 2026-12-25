import { useState } from "react";
import { QuestionFolds } from "@/components/features/scripts/QuestionFolds";
import { QuestionTabs } from "@/components/features/scripts/QuestionTabs";
import { ByWidth } from "@/components/primitives/ByWidth";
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
  const [active, setActive] = useState<number | null>(0);
  const questions = { scripts, active, onChoose: setActive };
  return (
    <ByWidth wide={<QuestionTabs {...questions} />} narrow={<QuestionFolds {...questions} />} />
  );
}
