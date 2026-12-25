import { Fragment, useId, useRef, type KeyboardEvent } from "react";
import { Answer } from "@/components/features/scripts/Answer";
import type { QuestionsProps } from "@/components/features/scripts/ScriptQuestions";
import { usePlayQuestions } from "@/components/features/scripts/usePlayQuestions";
import { revealBelow } from "@/lib/revealBelow";
import { keepFirstWord } from "@/components/features/scripts/keepFirstWord";

/**
 * Wide screens: the answer of the chosen question goes below the paragraph. It is a tab list,
 * so the arrow keys walk through the questions.
 */
export function QuestionTabs({ scripts, active, onChoose }: QuestionsProps) {
  const chosen = active ?? 0;
  const questionsRef = usePlayQuestions();
  const answersRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const tabId = (index: number) => `${baseId}-${index}`;
  const panelId = (index: number) => `${baseId}-${index}-panel`;

  const select = (index: number) => {
    onChoose(index);
    revealBelow(answersRef.current);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = scripts.length - 1;
    const next = chosen === last ? 0 : chosen + 1;
    const previous = chosen === 0 ? last : chosen - 1;
    const target = {
      ArrowRight: next,
      ArrowDown: next,
      ArrowLeft: previous,
      ArrowUp: previous,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
    document.getElementById(tabId(target))?.focus({ preventScroll: true });
  };

  return (
    <>
      <div
        ref={questionsRef}
        role="tablist"
        aria-label="Preguntas de una investigación"
        className="asks"
        onKeyDown={onKeyDown}
      >
        {scripts.map(({ name, question }, index) => (
          <Fragment key={name}>
            {index > 0 && " "}
            <span
              role="tab"
              id={tabId(index)}
              aria-selected={index === chosen}
              aria-controls={panelId(index)}
              tabIndex={index === chosen ? 0 : -1}
              onClick={() => select(index)}
              className="ask"
            >
              {keepFirstWord(question)}
            </span>
          </Fragment>
        ))}
      </div>
      {/* All in the same place, so the page keeps its height when the answer changes. */}
      <div ref={answersRef} className="mt-10 grid border-t border-border-dim pt-7">
        {scripts.map((script, index) => (
          <div
            key={script.name}
            role="tabpanel"
            id={panelId(index)}
            aria-labelledby={tabId(index)}
            inert={index !== chosen}
            className="ask-answer"
          >
            <Answer script={script} />
          </div>
        ))}
      </div>
    </>
  );
}
