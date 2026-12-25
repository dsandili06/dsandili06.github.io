import { useEffect, useRef, type RefObject } from "react";
import {
  createSeeds,
  placeNoise,
  storyProgress,
  type Frame,
  type Point,
  type Shape,
} from "@/components/fx/signalShapes";

type SignalFieldProps = {
  /** Element that contains the steps. */
  storyRef: RefObject<HTMLElement | null>;
  /** One drawing per step, in the same order. */
  shapes: Shape[];
  /** Points on wide and narrow screens. */
  count?: { wide: number; narrow: number };
  /**
   * `page`: the steps are the `data-signal-step` elements and follow the page scroll.
   * `swipe`: they are the `data-signal-slide` elements and follow the sideways scroll of the story.
   * `pick`: there are no steps to follow, and the drawing is the one of `step`.
   */
  drive?: "page" | "swipe" | "pick";
  /** Index of the drawing, only for `pick`. */
  step?: number;
  /** Called with the index of the step being drawn. Must be stable. */
  onStep?: (step: number) => void;
};

const DEFAULT_COUNT = { wide: 3400, narrow: 1800 };
/** Seconds the points take to go from noise to the first drawing. */
const INTRO = 2.2;
/** Seconds the points take to go from one picked drawing to another. */
const CHANGE = 1.2;
/** Pixels around the pointer that push the points away. */
const PUSH_RADIUS = 90;
/** Point size grows with the drawing, so it stays solid on large screens. */
const REFERENCE_SCALE = 210;
const MAX_DOT = 1.8;
/** Height of the site header, in pixels. */
const HEADER = 64;
const WIDE = "(min-width: 1024px)";
const HOVER = "(hover: hover) and (pointer: fine)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mix = (from: number, to: number, k: number) => from + (to - from) * k;
const emptyPoint = (): Point => ({ x: 0, y: 0, size: 1, alpha: 0, tone: 0 });

function frameOf(shape: Shape, width: number, height: number): Frame {
  if (shape.frame) return shape.frame(width, height);
  return { scale: Math.min(width, height) * 0.44, cx: width / 2, cy: height / 2 };
}

/**
 * Decorative canvas: the same points rearrange into the drawing of each step as the visitor
 * scrolls, swipes or picks one. The steps carry all the content, so the canvas is hidden from
 * assistive tech.
 * It only runs while visible, and with reduced motion it draws one still image per step.
 * The step being drawn gets `data-active`, and the story `data-live` while the canvas works.
 */
export function SignalField({
  storyRef,
  shapes,
  count = DEFAULT_COUNT,
  drive = "page",
  step = 0,
  onStep,
}: SignalFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(step);
  const redrawRef = useRef<(() => void) | null>(null);
  const { wide: wideCount, narrow: narrowCount } = count;

  useEffect(() => {
    stepRef.current = step;
    redrawRef.current?.();
  }, [step]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const story = storyRef.current;
    if (!canvas || !story || typeof IntersectionObserver === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const steps =
      drive === "pick"
        ? []
        : [
            ...story.querySelectorAll<HTMLElement>(
              drive === "swipe" ? "[data-signal-slide]" : "[data-signal-step]",
            ),
          ];
    const wide = window.matchMedia(WIDE);
    const reduced = window.matchMedia(REDUCED);
    const styles = getComputedStyle(document.documentElement);
    const colors = ["--muted-foreground", "--accent", "--accent-amber", "--accent-green"].map(
      (name) => styles.getPropertyValue(name).trim(),
    );
    const seeds = createSeeds(Math.max(wideCount, narrowCount));
    const from = emptyPoint();
    const to = emptyPoint();

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let shown = -1;
    let intro = 0;
    let activeStep = -1;
    const pointer = { x: 0, y: 0, force: 0, over: false };

    // Only for `pick`: the points as they were last drawn, and the change under way.
    const kept = drive === "pick" ? seeds.map(emptyPoint) : [];
    let keptFrame: Frame = { scale: 1, cx: 0, cy: 0 };
    let base = shapes[stepRef.current];
    let goal = base;
    let change = 1;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const readProgress = () => {
      if (drive === "swipe") {
        const first = steps[0]?.offsetLeft ?? 0;
        return storyProgress(
          steps.map((step) => step.offsetLeft - first),
          story.scrollLeft,
        );
      }
      const centers = steps.map((step) => {
        const box = step.getBoundingClientRect();
        return box.top + box.height / 2;
      });
      // The eye rests in the middle of the space under the header.
      return storyProgress(centers, (HEADER + window.innerHeight) / 2);
    };

    const drawAt = (progress: number, time: number) => {
      const index = Math.min(Math.floor(progress), shapes.length - 1);
      const next = shapes[Math.min(index + 1, shapes.length - 1)];
      // Each drawing holds still around its step; the change takes most of the way.
      draw(shapes[index], next, clamp01((progress - index - 0.12) / 0.76), time);
    };

    /** The points leave from wherever they are, so the choice can change midway. */
    const pick = () => {
      const chosen = shapes[stepRef.current];
      if (chosen === goal) return;
      const points = kept.map((point) => ({ ...point }));
      const frame = keptFrame;
      base = {
        id: "kept",
        labels: change < 1 ? [] : goal.labels,
        frame: () => frame,
        place: (i, _n, _seed, _t, out) => Object.assign(out, points[i]),
      };
      goal = chosen;
      change = 0;
    };

    const draw = (current: Shape, next: Shape, morph: number, time: number) => {
      const points = wide.matches ? wideCount : narrowCount;
      const start = frameOf(current, width, height);
      const end = frameOf(next, width, height);
      const eased = smooth(morph);
      const scale = mix(start.scale, end.scale, eased);
      const cx = mix(start.cx, end.cx, eased);
      const cy = mix(start.cy, end.cy, eased);
      const dot = Math.min(MAX_DOT, Math.max(0.9, scale / REFERENCE_SCALE));

      keptFrame = { scale, cx, cy };

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < points; i++) {
        const seed = seeds[i];
        current.place(i, points, seed, time, from);
        let { x, y, size, alpha, tone } = from;
        if (morph > 0) {
          next.place(i, points, seed, time, to);
          const k = smooth(clamp01(morph * 1.5 - seed.c * 0.5));
          // Points leave their place on a curve, so the change reads as a swarm.
          const swirl = Math.sin(k * Math.PI) * (seed.a - 0.5) * 0.9;
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          x = from.x + dx * k - dy * swirl;
          y = from.y + dy * k + dx * swirl;
          size = mix(from.size, to.size, k);
          alpha = mix(from.alpha, to.alpha, k);
          tone = k < 0.5 ? from.tone : to.tone;
        }
        if (drive === "pick") {
          const point = kept[i];
          point.x = x;
          point.y = y;
          point.size = size;
          point.alpha = alpha;
          point.tone = tone;
        }
        if (intro < 1) {
          placeNoise(seed, time, to);
          const k = smooth(clamp01(intro * 1.7 - seed.c * 0.7));
          x = mix(to.x, x, k);
          y = mix(to.y, y, k);
          size = mix(to.size, size, k);
          alpha = mix(to.alpha, alpha, k);
          if (k < 0.5) tone = to.tone;
        }
        size *= dot;
        let px = cx + x * scale;
        let py = cy + y * scale;
        if (px < -size || py < -size || px > width + size || py > height + size) continue;
        if (pointer.force > 0.01) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < PUSH_RADIUS) {
            const push = (1 - distance / PUSH_RADIUS) ** 2 * 46 * pointer.force;
            px += (dx / distance) * push;
            py += (dy / distance) * push;
          }
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colors[tone];
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }

      ctx.font = `${width < 480 ? 11 : 13}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = colors[0];
      for (const [shape, weight] of [
        [current, 1 - clamp01(morph * 3)],
        [next, clamp01(morph * 3 - 2)],
      ] as const) {
        // The labels wait for the points of the first drawing.
        const strength = weight * clamp01(intro * 3 - 2);
        if (strength === 0) continue;
        ctx.globalAlpha = strength;
        for (const label of shape.labels) {
          ctx.fillText(label.text, cx + label.x * scale, cy + label.y * scale);
        }
      }
    };

    const report = (progress: number) => {
      const nearest = Math.round(progress);
      if (nearest === activeStep) return;
      steps[activeStep]?.removeAttribute("data-active");
      steps[nearest]?.setAttribute("data-active", "");
      activeStep = nearest;
      onStep?.(nearest);
    };

    const drawStill = () => {
      intro = 1;
      if (drive === "pick") {
        goal = shapes[stepRef.current];
        change = 1;
        draw(goal, goal, 0, 2);
        return;
      }
      const nearest = Math.round(readProgress());
      report(nearest);
      drawAt(nearest, 2);
    };

    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      intro = Math.min(1, intro + delta / INTRO);
      const force = pointer.over ? 1 : 0;
      pointer.force += (force - pointer.force) * (1 - Math.exp(-delta * 7));
      if (drive === "pick") {
        pick();
        change = Math.min(1, change + delta / CHANGE);
        if (change < 1) draw(base, goal, change, now / 1000);
        else draw(goal, goal, 0, now / 1000);
      } else {
        const target = readProgress();
        shown = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-delta * 5.5));
        report(target);
        drawAt(shown, now / 1000);
      }
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      stop();
      if (!visible) return;
      if (reduced.matches) {
        drawStill();
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      if (visible && reduced.matches) drawStill();
    };

    const onPointerMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.over = true;
    };
    const onPointerLeave = () => {
      pointer.over = false;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    const sizeObserver = new ResizeObserver(() => {
      resize();
      onScroll();
    });

    resize();
    redrawRef.current = onScroll;
    story.setAttribute("data-live", "");
    if (window.matchMedia(HOVER).matches) {
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
    }
    observer.observe(canvas);
    sizeObserver.observe(canvas);
    reduced.addEventListener("change", start);
    // Capture, to also hear the sideways scroll of the story.
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      stop();
      redrawRef.current = null;
      story.removeAttribute("data-live");
      steps[activeStep]?.removeAttribute("data-active");
      observer.disconnect();
      sizeObserver.disconnect();
      reduced.removeEventListener("change", start);
      window.removeEventListener("scroll", onScroll, { capture: true });
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [storyRef, shapes, wideCount, narrowCount, drive, onStep]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />;
}
