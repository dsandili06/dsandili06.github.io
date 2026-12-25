import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import { ACTION_TEXT_CLASS } from "@/components/ui/actionLinkStyles";
import type { ScriptAnswer } from "@/types";

/** The script that answers a question: what it does, how to run it and what it returns. */
export function Answer({ script }: { script: ScriptAnswer }) {
  const { name, answer, command, output, href } = script;
  return (
    <div className="grid gap-x-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]">
      <div>
        <p className="font-mono text-base text-[var(--accent)]">{name}</p>
        <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-pretty text-foreground/80">
          {answer}
        </p>
      </div>
      <div className="mt-5 self-start font-mono text-sm leading-[1.75] [font-variant-ligatures:none] md:text-base md:leading-[1.75] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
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
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={`Ver el código de ${name} (abre en pestaña nueva)`}
        className={`${ACTION_TEXT_CLASS} mt-2 justify-self-start self-start text-base`}
      >
        Ver el código
        <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}
