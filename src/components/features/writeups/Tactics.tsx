import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { TACTIC_ICONS } from "@/data/tacticIcons";
import { playWhenSeen } from "@/hooks/playWhenSeen";

/** Seconds between the start of one drawing and the next. */
const NEXT_ICON = 0.14;

/** The ATT&CK tactics of a lab, with a small drawing before each one that traces itself. */
export function Tactics({ names }: { names: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return playWhenSeen([ref.current], { name: "trace", stagger: 0, threshold: 0.6 });
  }, []);

  return (
    <p
      ref={ref}
      className="mb-6 text-[17px] leading-[1.75] text-foreground/85 md:text-[18px]"
      style={{ "--for": "0.6s" } as CSSProperties}
    >
      <strong>{names.length === 1 ? "Táctica" : "Tácticas"}</strong>:{" "}
      {names.map((name, index) => (
        <Fragment key={name}>
          {index > 0 && " | "}
          <span className="whitespace-nowrap">
            {TACTIC_ICONS[name] && (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="tactic-icon">
                <path
                  d={TACTIC_ICONS[name]}
                  pathLength={1}
                  className="trace-line"
                  style={{ "--at": `${(index * NEXT_ICON).toFixed(2)}s` } as CSSProperties}
                />
              </svg>
            )}
            {name}
          </span>
        </Fragment>
      ))}
      .
    </p>
  );
}
