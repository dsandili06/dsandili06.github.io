import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { playWhenSeen } from "@/hooks/playWhenSeen";
import { revealBelow } from "@/lib/revealBelow";
import type { ScriptAnswer } from "@/types";

function Answer({ script }: { script: ScriptAnswer }) {
  const { name, answer, command, output, href } = script;
  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div>
        <p className="font-mono text-base text-[var(--accent)]">{name}</p>
        <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-pretty text-foreground/80">
          {answer}
        </p>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={`Ver el código de ${name} (abre en pestaña nueva)`}
          className={`${ACTION_TEXT_CLASS} mt-2 text-base`}
        >
          Ver el código
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
      <div className="self-start font-mono text-sm leading-[1.75] [font-variant-ligatures:none] md:text-base md:leading-[1.75]">
        <code className="block text-balance text-foreground [overflow-wrap:anywhere]">
          {/* The browser would cut `--file` after its hyphens. */}
          {command.split(" ").map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className="whitespace-nowrap">{word}</span>
            </Fragment>
          ))}
        </code>
        <ul
          aria-label="Lo que devuelve"
          className="mt-3 whitespace-pre-wrap text-[var(--muted-foreground)]"
        >
          {output.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * The scripts as the questions of an investigation, one after the other like a paragraph.
 * Choosing one shows below the script that answers it. It is a tab list, so the arrow keys
 * walk through the questions. See `.ask` in styles.css.
 */
export function ScriptQuestions({ scripts }: { scripts: ScriptAnswer[] }) {
  const [active, setActive] = useState(0);
  const questionsRef = useRef<HTMLDivElement>(null);
  const answersRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const tabId = (index: number) => `${baseId}-${index}`;
  const panelId = (index: number) => `${baseId}-${index}-panel`;

  useEffect(() => {
    const questions = questionsRef.current?.querySelectorAll<HTMLElement>(".ask");
    return playWhenSeen([...(questions ?? [])], { name: "ask", stagger: 90, threshold: 0.3 });
  }, []);

  const select = (index: number) => {
    setActive(index);
    revealBelow(answersRef.current);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = scripts.length - 1;
    const next = active === last ? 0 : active + 1;
    const previous = active === 0 ? last : active - 1;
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
    <div>
      <div
        ref={questionsRef}
        role="tablist"
        aria-label="Preguntas de una investigación"
        className="asks"
        onKeyDown={onKeyDown}
      >
        {/* Not buttons: a button is one block, and the questions have to wrap like words. */}
        {scripts.map(({ name, question }, index) => (
          <Fragment key={name}>
            {index > 0 && " "}
            <span
              role="tab"
              id={tabId(index)}
              aria-selected={index === active}
              aria-controls={panelId(index)}
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index)}
              className="ask"
            >
              {/* So no line ends in a lonely «¿Y». */}
              {question.replace(" ", "\u00a0")}
            </span>
          </Fragment>
        ))}
      </div>
      {/* All in the same place, so the page keeps its height when the answer changes. */}
      <div ref={answersRef} className="mt-8 grid border-t border-border-dim pt-7 md:mt-10">
        {scripts.map((script, index) => (
          <div
            key={script.name}
            role="tabpanel"
            id={panelId(index)}
            aria-labelledby={tabId(index)}
            inert={index !== active}
            className="ask-answer"
          >
            <Answer script={script} />
          </div>
        ))}
      </div>
    </div>
  );
}
