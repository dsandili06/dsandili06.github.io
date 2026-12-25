import { useCallback, useEffect, useRef, useState } from "react";
import type { Investigation } from "@/types";
import { loadMarkdownView } from "@/components/features/writeups/lazyMarkdown";
import {
  loadedWriteupMarkdown,
  loadWriteupMarkdown,
} from "@/components/features/writeups/writeupContent";

export type UseWriteupResult = {
  markdown: string | null;
  loading: boolean;
  error: boolean;
  /** Re-runs the load of the current writeup. */
  retry: () => void;
};

function readyMarkdown(slug: string | undefined): string | null {
  return (slug && loadedWriteupMarkdown(slug)) || null;
}

/**
 * Loads the markdown of a writeup from the bundled content (lazy chunk per slug). One that is
 * already loaded is there from the first render, as the HTML of the build needs.
 * Results arriving after unmount or after a newer request are ignored.
 */
export function useWriteup(
  investigation: Investigation | undefined,
  investigationId: string,
): UseWriteupResult {
  const slug = investigation?.slug;
  const [markdown, setMarkdown] = useState(() => readyMarkdown(slug));
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(markdown === null);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    const ready = readyMarkdown(slug);
    setMarkdown(ready);
    setError(false);
    setLoading(ready === null);
    if (ready !== null) return;
    if (!slug) {
      setLoading(false);
      setError(true);
      return;
    }
    try {
      const [text] = await Promise.all([loadWriteupMarkdown(slug), loadMarkdownView()]);
      if (request !== requestRef.current) return;
      setMarkdown(text);
      setLoading(false);
    } catch (err: unknown) {
      if (request !== requestRef.current) return;
      console.error(`[Writeup] Failed to load ${investigationId}:`, err);
      setMarkdown(null);
      setError(true);
      setLoading(false);
    }
  }, [slug, investigationId]);

  useEffect(() => {
    void load();
    const counter = requestRef;
    return () => {
      // Invalidate any in-flight request on unmount or slug change.
      counter.current++;
    };
  }, [load]);

  const retry = useCallback(() => {
    void load();
  }, [load]);

  return { markdown, loading, error, retry };
}
