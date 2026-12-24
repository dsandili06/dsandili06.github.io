import type { Mark } from "@/data/writeupMarks";

export type Size = { width: number; height: number };
/** Where the top left corner of the capture goes, and its size against the original pixels. */
export type View = { x: number; y: number; scale: number };

/** Part of the frame that a mark can take, so that it keeps something around. */
const ROOM = { width: 0.78, height: 0.8 };
/** Beyond this, the pixels of the capture show. */
const MAX_SCALE = 1.3;
/** Below this, the text of a capture is hard to read. */
const MIN_SCALE = 0.7;
/** Space at the ends of a mark that is larger than the frame. */
const MARGIN = 20;

const fit = (frame: Size, capture: Size) =>
  Math.min(frame.width / capture.width, frame.height / capture.height);

/** Centers what is smaller than the frame, and never shows the outside of what is larger. */
function place(offset: number, frame: number, capture: number): number {
  if (capture <= frame) return (frame - capture) / 2;
  return Math.min(0, Math.max(frame - capture, offset));
}

export function wholeView(frame: Size, capture: Size): View {
  const scale = fit(frame, capture);
  return {
    x: place(0, frame.width, capture.width * scale),
    y: place(0, frame.height, capture.height * scale),
    scale,
  };
}

/** As close as the mark allows, and never farther than the whole capture. */
function markScale(frame: Size, capture: Size, [left, top, right, bottom]: Mark): number {
  const room = Math.min(
    (frame.width * ROOM.width) / (right - left),
    (frame.height * ROOM.height) / (bottom - top),
  );
  return Math.max(fit(frame, capture), Math.min(MAX_SCALE, Math.max(MIN_SCALE, room)));
}

const overflows = (length: number, frame: number) => length > frame - 2 * MARGIN;

/** The text of the mark does not fit in the frame in a size that can be read. */
export function isLong(frame: Size, capture: Size, mark: Mark): boolean {
  const [left, top, right, bottom] = mark;
  const scale = markScale(frame, capture, mark);
  return (
    overflows((right - left) * scale, frame.width) ||
    overflows((bottom - top) * scale, frame.height)
  );
}

/** The mark in the center. A long one shows its start, or its end. */
export function markView(frame: Size, capture: Size, mark: Mark, atEnd = false): View {
  const [left, top, right, bottom] = mark;
  const scale = markScale(frame, capture, mark);
  const offset = (start: number, end: number, room: number, size: number) => {
    let at = room / 2 - ((start + end) / 2) * scale;
    if (overflows((end - start) * scale, room)) {
      at = atEnd ? room - MARGIN - end * scale : MARGIN - start * scale;
    }
    return place(at, room, size * scale);
  };
  return {
    x: offset(left, right, frame.width, capture.width),
    y: offset(top, bottom, frame.height, capture.height),
    scale,
  };
}
