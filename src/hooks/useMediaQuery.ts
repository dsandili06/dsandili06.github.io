import { useCallback, useSyncExternalStore } from "react";

/** Same width as `lg:` in Tailwind. */
export const WIDE = "(min-width: 64rem)";

/** Whether the media query matches, kept up to date. Undefined in the build, without a screen. */
export function useMediaQuery(query: string): boolean | undefined {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore<boolean | undefined>(
    subscribe,
    () => window.matchMedia(query).matches,
    () => undefined,
  );
}
