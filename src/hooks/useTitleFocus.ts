import { useEffect, useRef, type RefObject } from "react";
import { useHydrated } from "@tanstack/react-router";

/**
 * Moves the focus to the title when a page opens inside the site, without scrolling. A page that
 * came in the HTML does not need it: the browser starts at the top, and by the time React takes
 * over the visitor can be somewhere else.
 */
export function useTitleFocus(slug: string): RefObject<HTMLHeadingElement | null> {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cameInHtml = useRef(useHydrated() ? undefined : slug);

  useEffect(() => {
    if (cameInHtml.current === slug) return;
    cameInHtml.current = undefined;
    titleRef.current?.focus({ preventScroll: true });
  }, [slug]);

  return titleRef;
}
