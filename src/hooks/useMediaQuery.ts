import { useCallback, useSyncExternalStore } from "react";

/** Same width as `lg:` in Tailwind. */
export const WIDE = "(min-width: 64rem)";

/** Whether the media query matches, kept up to date. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
