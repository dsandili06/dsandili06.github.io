import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play, Square } from "lucide-react";
import { ACTION_SECONDARY_CLASS } from "@/components/ui/actionLinkStyles";
import type { TimelineProject } from "@/types";

/**
 * The timeline, still until the visitor asks to see the attack in order. It does not start on its
 * own because it moves for more than five seconds. With reduced motion there is nothing to play.
 */
export function TimelineReplay({
  project,
  children,
}: {
  project: TimelineProject;
  /** Links next to the button. */
  children?: ReactNode;
}) {
  const { images, alt, seconds } = project;
  const [playing, setPlaying] = useState(false);
  const plays = useRef(0);
  const end = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(end.current), []);

  const stop = () => {
    window.clearTimeout(end.current);
    setPlaying(false);
  };
  const play = () => {
    plays.current += 1;
    setPlaying(true);
  };

  // A new address each time: browsers do not restart a moving SVG that they already have.
  const file = (src: string) => (playing ? `${src}.svg?${plays.current}` : `${src}.webp`);

  return (
    <figure>
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={file(images.landscape.src)}
          width={images.landscape.width}
          height={images.landscape.height}
        />
        <img
          src={file(images.portrait.src)}
          width={images.portrait.width}
          height={images.portrait.height}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-xs"
          onLoad={() => {
            if (!playing) return;
            window.clearTimeout(end.current);
            end.current = window.setTimeout(stop, seconds * 1000);
          }}
          onError={stop}
        />
      </picture>
      <figcaption className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3">
        <button
          type="button"
          onClick={playing ? stop : play}
          className={`${ACTION_SECONDARY_CLASS} motion-reduce:hidden`}
        >
          {playing ? (
            <Square className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="size-4 shrink-0" aria-hidden="true" />
          )}
          {playing ? "Detener" : "Ver el ataque en orden"}
        </button>
        {children}
      </figcaption>
    </figure>
  );
}
