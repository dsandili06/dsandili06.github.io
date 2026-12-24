import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { MarkedCapture } from "@/data/writeupMarks";
import { isLong, markView, wholeView, type Size } from "@/components/features/writeups/cameraView";

type EvidenceCameraProps = {
  src: string;
  alt: string;
  capture: MarkedCapture;
  /** Opens the whole capture in the lightbox. */
  onOpen: () => void;
};

/** Time to see the whole capture before going to the mark, and at each mark. */
const LOOK = 700;
const STAY = 2800;
/** Time at the start of a long mark, before the view goes along it. */
const READ = 2000;

const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const BUTTON_CLASS =
  "inline-flex min-h-[44px] items-center border-b-2 border-transparent px-3 text-sm text-[var(--muted-foreground)] transition-colors first:pl-0 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] aria-pressed:text-foreground aria-pressed:underline aria-pressed:decoration-[var(--accent)] aria-pressed:decoration-2 aria-pressed:underline-offset-8";

/**
 * A capture with red marks. It is seen whole and then the view goes to each mark, where the
 * text can be read. If a mark is larger than the frame, the view goes along it. With reduced
 * motion it starts at the first mark and stays there. The buttons choose the view.
 */
export function EvidenceCamera({ src, alt, capture, onOpen }: EvidenceCameraProps) {
  const { width, height, marks } = capture;
  const frameRef = useRef<HTMLButtonElement>(null);
  /** Stops the first trip, if the reader chooses a view before it starts. */
  const cancelStartRef = useRef(() => {});
  /** The reader chose a view, maybe before the capture arrived: nothing starts on its own. */
  const chosenRef = useRef(false);
  const [frame, setFrame] = useState<Size | null>(null);
  const [loaded, setLoaded] = useState(false);
  /** Mark in view, or null for the whole capture. */
  const [mark, setMark] = useState<number | null>(null);
  /** The view is at the end of a long mark. */
  const [atEnd, setAtEnd] = useState(false);
  /** Goes through all the marks, until the reader chooses one. */
  const [playing, setPlaying] = useState(false);
  // Only a change of mark travels: a change of size does not.
  const [travels, setTravels] = useState(false);

  useLayoutEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    const measure = () => {
      setTravels(false);
      setFrame({ width: element.clientWidth, height: element.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = frameRef.current;
    if (!element || !loaded || chosenRef.current) return;
    if (typeof IntersectionObserver === "undefined" || isStill()) {
      setMark(0);
      return;
    }
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          setTravels(true);
          setPlaying(true);
          setMark(0);
        }, LOOK);
      },
      // When its top edge passes the middle of the window, however tall it is.
      { rootMargin: "0px 0px -45% 0px" },
    );
    observer.observe(element);
    cancelStartRef.current = () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
    return cancelStartRef.current;
  }, [loaded]);

  const target = mark === null ? null : marks[mark];
  const long = !!frame && !!target && isLong(frame, capture, target);

  useEffect(() => {
    if (mark === null || isStill()) return;
    const next = () => {
      setTravels(true);
      if (long && !atEnd) {
        setAtEnd(true);
      } else {
        setAtEnd(false);
        setMark(mark + 1);
      }
    };
    if (!(long && !atEnd) && !(playing && mark + 1 < marks.length)) return;
    const timer = window.setTimeout(next, long && !atEnd ? READ : STAY);
    return () => window.clearTimeout(timer);
  }, [mark, atEnd, long, playing, marks.length]);

  const go = (next: number | null) => {
    chosenRef.current = true;
    cancelStartRef.current();
    setPlaying(false);
    setTravels(true);
    setAtEnd(false);
    setMark(next);
  };

  const view =
    frame && (target ? markView(frame, capture, target, atEnd) : wholeView(frame, capture));
  const [left, top, right, bottom] = target ?? marks[0];

  return (
    <figure className="camera">
      <button
        ref={frameRef}
        type="button"
        aria-label={alt ? `Ampliar imagen: ${alt}` : "Ampliar imagen"}
        onClick={onOpen}
        className="camera-frame"
        style={{ "--w": width, "--h": height } as CSSProperties}
      >
        <span
          className="camera-capture"
          data-travels={travels ? (atEnd ? "along" : "to") : undefined}
          data-mark={target ? "" : undefined}
          style={{
            width,
            height,
            transform: view
              ? `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) scale(${view.scale.toFixed(4)})`
              : undefined,
            visibility: view ? undefined : "hidden",
          }}
        >
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
          />
          <span
            aria-hidden="true"
            className="camera-light"
            style={{ left, top, width: right - left, height: bottom - top }}
          />
        </span>
      </button>
      <div role="group" aria-label="Qué mostrar de la captura" className="camera-views">
        {marks.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={mark === index}
            onClick={() => go(index)}
            className={BUTTON_CLASS}
          >
            {marks.length > 1 ? `Marca ${index + 1}` : "Marca"}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={mark === null}
          onClick={() => go(null)}
          className={BUTTON_CLASS}
        >
          Entera
        </button>
      </div>
    </figure>
  );
}
