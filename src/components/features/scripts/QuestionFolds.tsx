import { Fragment, useId, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { Answer } from "@/components/features/scripts/Answer";
import { keepFirstWord } from "@/components/features/scripts/keepFirstWord";
import type { QuestionsProps } from "@/components/features/scripts/ScriptQuestions";
import { usePlayQuestions } from "@/components/features/scripts/usePlayQuestions";
import { revealWith } from "@/lib/revealBelow";
import { scrollPage } from "@/lib/scrollPage";

const REDUCED = "(prefers-reduced-motion: reduce)";
const UNFOLD: KeyframeAnimationOptions = {
  duration: 420,
  easing: "cubic-bezier(0.35, 0.15, 0.2, 1)",
};

/** Opens the height of the panel, which pushes the rest of the paragraph down. */
function unfold(panel: HTMLElement) {
  if (window.matchMedia(REDUCED).matches) return;
  panel.animate([{ height: "0px" }, { height: `${panel.offsetHeight}px` }], UNFOLD);
}

/**
 * Small screens: the paragraph opens, and the answer goes right under its question. Below the
 * paragraph, the question that was tapped would be off the screen.
 */
export function QuestionFolds({ scripts, active, onChoose }: QuestionsProps) {
  const questionsRef = usePlayQuestions();
  const baseId = useId();
  const questionId = (index: number) => `${baseId}-${index}`;
  const panelId = (index: number) => `${baseId}-${index}-panel`;

  const toggle = (index: number, question: HTMLElement) => {
    const opens = index !== active;
    const { top } = question.getBoundingClientRect();
    flushSync(() => onChoose(opens ? index : null));
    // The answer that closes can be above: the question stays under the finger. Some browsers
    // already do it, and then this only tells Lenis where the page is.
    const moved = question.getBoundingClientRect().top - top;
    scrollPage(window.scrollY + moved, { instant: true });

    const panel = document.getElementById(panelId(index));
    if (!opens || !panel) return;
    revealWith(question, panel);
    unfold(panel);
  };

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle(index, event.currentTarget);
  };

  return (
    <div
      ref={questionsRef}
      role="group"
      aria-label="Preguntas de una investigación"
      className="asks"
    >
      {/* Not buttons: a button is one block, and the questions have to wrap like words. */}
      {scripts.map((script, index) => (
        <Fragment key={script.name}>
          {index > 0 && " "}
          <span
            role="button"
            id={questionId(index)}
            aria-expanded={index === active}
            aria-controls={index === active ? panelId(index) : undefined}
            tabIndex={0}
            onClick={(event) => toggle(index, event.currentTarget)}
            onKeyDown={onKeyDown(index)}
            className="ask"
          >
            {keepFirstWord(script.question)}
          </span>
          {index === active && (
            <div
              role="region"
              id={panelId(index)}
              aria-labelledby={questionId(index)}
              className="ask-fold"
            >
              <div>
                <Answer script={script} />
              </div>
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
