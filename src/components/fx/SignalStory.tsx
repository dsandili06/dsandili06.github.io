import { useRef, type CSSProperties, type ReactNode } from "react";
import { SignalField } from "@/components/fx/SignalField";
import type { Shape } from "@/components/fx/signalShapes";

type SignalStoryProps = {
  /** One drawing per `data-signal-step` inside, in the same order. */
  shapes: Shape[];
  /** Height of the last step, when it is lower than the canvas. See styles.css. */
  lastStep?: string;
  children: ReactNode;
};

/**
 * On wide screens, a canvas that stays beside the text while its steps scroll. Narrow ones
 * have their own drawings inside each section.
 */
export function SignalStory({ shapes, lastStep, children }: SignalStoryProps) {
  const storyRef = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={storyRef}
      style={lastStep ? ({ "--last-step": lastStep } as CSSProperties) : undefined}
      className="signal-story relative mx-auto max-w-7xl px-4 sm:px-6 md:px-10"
    >
      <div className="signal-stage absolute left-[42%] right-4 top-0 hidden lg:block">
        <div className="sticky top-16 h-[calc(100svh-4rem)]">
          <SignalField storyRef={storyRef} shapes={shapes} />
        </div>
      </div>
      {children}
    </div>
  );
}
