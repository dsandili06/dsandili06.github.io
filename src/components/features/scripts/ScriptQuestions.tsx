import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import { playWhenSeen } from "@/hooks/playWhenSeen";
import type { ScriptAnswer } from "@/types";

type RowProps = { script: ScriptAnswer; open: boolean; onToggle: () => void };

function QuestionRow({ script, open, onToggle }: RowProps) {
  const { question, name, answer, command, output, href } = script;
  const panelId = useId();
  return (
    <li className="ask border-t border-border-dim last:border-b" data-open={open || undefined}>
      <h4>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="ask-row group w-full cursor-pointer rounded-xs text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <span className="ask-question">
            <span aria-hidden="true">—</span>
            {question}
          </span>
          <span className="ask-name">{name}</span>
          <Plus aria-hidden="true" className="ask-sign" />
        </button>
      </h4>
      <div id={panelId} className="ask-panel" inert={!open}>
        <div className="overflow-hidden">
          <div className="grid gap-x-12 gap-y-6 pt-1 pb-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <p className="max-w-[46ch] text-lg leading-relaxed text-pretty text-foreground/80">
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
            <div className="self-start border-l-2 border-[var(--accent-amber)] pl-5 font-mono text-sm leading-[1.75] [font-variant-ligatures:none] md:text-base md:leading-[1.75]">
              <code className="block text-balance text-foreground [overflow-wrap:anywhere]">
                {/* The browser would cut `--file` after its hyphens. */}
                {command.split(" ").map((word, index) => (
                  <span key={index}>
                    {index > 0 && " "}
                    <span className="whitespace-nowrap">{word}</span>
                  </span>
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
        </div>
      </div>
    </li>
  );
}

/**
 * The scripts as an interview to a computer: each question opens the script that answers it.
 * See `.ask` in styles.css.
 */
export function ScriptQuestions({ scripts }: { scripts: ScriptAnswer[] }) {
  // Opening one does not close the others: closing one above would move the chosen question away.
  const [open, setOpen] = useState(() => scripts.slice(0, 1).map(({ name }) => name));
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    return playWhenSeen([...list.querySelectorAll<HTMLElement>(".ask")], {
      name: "ask",
      stagger: 110,
      threshold: 0.3,
    });
  }, []);

  return (
    <ul ref={listRef}>
      {scripts.map((script) => (
        <QuestionRow
          key={script.name}
          script={script}
          open={open.includes(script.name)}
          onToggle={() =>
            setOpen((current) =>
              current.includes(script.name)
                ? current.filter((name) => name !== script.name)
                : [...current, script.name],
            )
          }
        />
      ))}
    </ul>
  );
}
