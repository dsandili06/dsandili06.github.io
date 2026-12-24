import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useCursorCard, type Point } from "@/hooks/useCursorCard";
import type { Investigation } from "@/types";

type Hovered = { index: number; text: HTMLElement };

/**
 * List whose rows show a screenshot next to the mouse. The rows are the `li` children, in
 * the order of `investigations`. It is a visual extra: each row already says it in text.
 */
export function HoverCaptures({
  investigations,
  children,
}: {
  investigations: Investigation[];
  children: ReactNode;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<Point>({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<Hovered | null>(null);
  /** Last capture shown: it stays while the card fades out. Null until the first hover. */
  const [current, setCurrent] = useState<number | null>(null);
  useCursorCard(cardRef, pointer, hovered?.text ?? null);

  const hide = () => {
    setHovered(null);
    if (cardRef.current) delete cardRef.current.dataset.at;
  };

  useEffect(() => {
    if (!hovered) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hovered]);

  // Fetches the captures when the list is near, so the first hover does not show an empty card.
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        for (const { preview } of investigations) if (preview) new Image().src = preview;
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [investigations]);

  const follow = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType === "touch") return;
    pointer.current = { x: event.clientX, y: event.clientY };
    const row = (event.target as Element).closest("li");
    if (!row) return;
    const index = Array.from(event.currentTarget.children).indexOf(row);
    if (index === hovered?.index || !investigations[index]?.preview) return;
    setHovered({ index, text: row.querySelector<HTMLElement>(".redacted") ?? row });
    setCurrent(index);
  };

  return (
    <>
      <ul ref={listRef} onPointerOver={follow} onPointerMove={follow} onPointerLeave={hide}>
        {children}
      </ul>
      {current !== null &&
        createPortal(
          <div
            ref={cardRef}
            aria-hidden="true"
            data-visible={hovered ? true : undefined}
            className="cursor-card"
          >
            <div>
              {investigations.map(
                ({ id, preview }, index) =>
                  preview && (
                    <img
                      key={id}
                      src={preview}
                      alt=""
                      width={960}
                      height={532}
                      decoding="async"
                      data-current={index === current || undefined}
                      className="size-full object-cover"
                    />
                  ),
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
