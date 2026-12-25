import type { ReactNode } from "react";
import { useMediaQuery, WIDE } from "@/hooks/useMediaQuery";

type ByWidthProps = {
  /** From `lg:` up. */
  wide: ReactNode;
  narrow: ReactNode;
};

/**
 * Content with one version for wide screens and another for narrow ones. The HTML of the build
 * has both and CSS shows the right one, so the page does not move when React takes over. From
 * then on, only that one exists.
 */
export function ByWidth({ wide, narrow }: ByWidthProps) {
  const isWide = useMediaQuery(WIDE);
  return (
    <>
      {isWide !== true && <div className="contents lg:hidden">{narrow}</div>}
      {isWide !== false && <div className="hidden lg:contents">{wide}</div>}
    </>
  );
}
