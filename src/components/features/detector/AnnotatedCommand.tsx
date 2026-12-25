import { useEffect, useState, type CSSProperties } from "react";
import { NEXT_GLOSS, SEVERITY_TEXT } from "@/components/features/detector/glossStyle";
import type { Segment } from "@/components/features/detector/detectPowerShell";
import type { Part, PartGloss } from "@/components/features/detector/translatePowerShell";

const DECODE_INTERVAL = 36;
const DECODED_TEXT = "font-mono text-[0.92em] font-normal text-foreground [overflow-wrap:anywhere]";

export function CommandText({ segments }: { segments: Segment[] }) {
  return segments.map(({ text, severity }, index) => (
    <span key={index} className={severity ? SEVERITY_TEXT[severity] : undefined}>
      {text}
    </span>
  ));
}

/** The decoded command. With `play`, it takes the place of the Base64 letter by letter. */
function Decoded({ encoded, wait }: { encoded: { source: string; text: string }; wait: number }) {
  const { source, text } = encoded;
  const [length, setLength] = useState(text.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let done = 0;
    let timer = window.setTimeout(function step() {
      setLength(done);
      done += 1;
      if (done <= text.length) timer = window.setTimeout(step, DECODE_INTERVAL);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      setLength(text.length);
    };
  }, [text, wait]);

  return (
    <code className={DECODED_TEXT}>
      {text.slice(0, length)}
      {source.slice(length, text.length)}
    </code>
  );
}

function GlossText({ gloss, wait, play }: { gloss: PartGloss; wait: number; play: boolean }) {
  const { text, encoded, notes } = gloss;
  return (
    <span className="gloss-text">
      {text}
      {encoded && (
        <>
          :{" "}
          {play ? (
            <Decoded encoded={encoded} wait={wait} />
          ) : (
            <code className={DECODED_TEXT}>{encoded.text}</code>
          )}
        </>
      )}
      {notes.length > 0 && <sup className="gloss-note">{notes.join(" ")}</sup>}
    </span>
  );
}

/**
 * The command with what each known part does written under it. With `play`, the glosses are
 * written one after the other. See `.gloss` in styles.css.
 */
export function AnnotatedCommand({ parts, play }: { parts: Part[]; play: boolean }) {
  let order = 0;
  return parts.map(({ segments, gloss }, index) => {
    if (!gloss) return <CommandText key={index} segments={segments} />;
    const wait = order++ * NEXT_GLOSS;
    return (
      <span
        key={index}
        className={`gloss ${gloss.severity ? SEVERITY_TEXT[gloss.severity] : "text-[var(--muted-foreground)]"}`}
        style={{ "--wait": `${wait}ms` } as CSSProperties}
      >
        <span className="gloss-code text-foreground">
          <CommandText segments={segments} />
        </span>
        <GlossText gloss={gloss} wait={wait} play={play} />
      </span>
    );
  });
}
