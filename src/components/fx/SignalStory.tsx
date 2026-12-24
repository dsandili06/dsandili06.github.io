import { useRef, type ReactNode } from "react";
import { SignalField } from "@/components/fx/SignalField";
import { STORY_SHAPES } from "@/components/fx/signalShapes";

/**
 * Hero and ti-pot share one canvas that stays on screen: beside the text on wide screens,
 * and narrow ones have their own drawings inside each section. Each `data-signal-step` inside has its drawing in STORY_SHAPES.
 */
export function SignalStory({ children }: { children: ReactNode }) {
  const storyRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={storyRef} className="signal-story relative mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
      <div className="absolute inset-y-0 left-[42%] right-4 hidden lg:block">
        <div className="sticky top-16 h-[calc(100svh-4rem)]">
          <SignalField storyRef={storyRef} shapes={STORY_SHAPES} />
        </div>
      </div>
      {children}
    </div>
  );
}
