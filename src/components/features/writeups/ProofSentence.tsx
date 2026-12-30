import type { Proof } from "@/types";

/** Strokes of the pen, so that two sentences in a row are not struck out in the same way. */
const STROKES = [
  "M0 12C18 5 34 15 52 9S84 13 100 6",
  "M0 8C15 13 38 6 57 11S86 6 100 11",
  "M0 13C24 10 41 4 63 9S88 14 100 8",
];
const CARET = "M1 15 10 2l9 13";

/** What a case seemed, corrected by hand. `index` gives the stroke. See `.proof` in styles.css. */
export function ProofSentence({ proof, index }: { proof: Proof; index: number }) {
  const { before, wrong, right, after } = proof;
  return (
    <>
      <p className="sr-only">
        Parecía: {before}
        {wrong}
        {after} Era: {before}
        {right}
        {after}
      </p>
      <p aria-hidden="true" className="proof-text">
        {before}
        <span className="proof-mark">
          {/* The zero-width space gives the caret the height of the line. */}
          {wrong ?? "\u200b"}
          <svg
            className={wrong ? "proof-strike" : "proof-caret"}
            viewBox={wrong ? "0 0 100 20" : "0 0 20 16"}
            preserveAspectRatio="none"
          >
            <path d={wrong ? STROKES[index % STROKES.length] : CARET} />
          </svg>
          <span className="proof-right">{right.trim()}</span>
        </span>
        {after}
      </p>
    </>
  );
}
