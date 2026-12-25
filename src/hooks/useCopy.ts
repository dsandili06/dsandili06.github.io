import { useCallback, useEffect, useRef, useState } from "react";

/** Milliseconds the confirmation stays. */
const CONFIRMATION = 2200;

/** Copies a text and confirms it for a moment. `copy` answers false when the browser refuses. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copy = useCallback(async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), CONFIRMATION);
    return true;
  }, [text]);

  return { copied, copy };
}
