import { useEffect, useRef, type RefObject } from "react";
import { createSeeds, HERO_SHAPES, type Point } from "@/components/fx/signalShapes";
import {
  arrivalHops,
  curveBetween,
  hopSeconds,
  isFlowLit,
  PLAN_FLOWS,
  pointOnCurve,
  SENSORS,
  sharedStart,
  type Box,
  type Curve,
  type FlowTone,
} from "@/components/features/case-study/planLayout";

type PlanTrafficProps = {
  /** Element with the `data-plan-node` pieces and the `data-plan-wall` area. */
  planRef: RefObject<HTMLElement | null>;
  /** Pieces of the current path. A new array starts a new trip. */
  path: readonly string[];
};

/** Long flows carry more points, so all of them look equally dense. */
const MAX_POINTS = 150;
const MIN_POINTS = 30;
const POINTS_PER_PIXEL = 0.5;
const GLOBE_POINTS = 620;
/** The shape keeps the land and the rim of the planet in the first points, then its comets. */
const GLOBE_PART = 0.8;
const BOUNCING_POINTS = 140;
const WALL_STEP = 8;
/** Pixels per second. */
const SPEED = 62;
/** Seconds a path takes to empty when another one is chosen. */
const DRAIN = 0.45;
/** Seconds the wall takes to light up, from the containment piece to the other side. */
const WALL_SPREAD = 0.8;
/** Bright points that open the way, and how much of a flow they cover. */
const LEADING_POINTS = 26;
const LEADING_LENGTH = 0.32;
/** How fast a point takes its light, per second. */
const LIGHT_RATE = 16;
const WIDE = "(min-width: 1024px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const frac = (v: number) => v - Math.floor(v);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mix = (from: number, to: number, k: number) => from + (to - from) * k;

/**
 * Decorative canvas under the plan: points that travel from piece to piece. When the path
 * changes, the old one empties and the new one fills in the order of the attack. With the
 * containment piece selected the traffic bounces inside the wall.
 * It only runs while visible, and with reduced motion it draws one still image per selection.
 */
export function PlanTraffic({ planRef, path }: PlanTrafficProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathRef = useRef(path);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    pathRef.current = path;
    redrawRef.current();
  }, [path]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const plan = planRef.current;
    if (!canvas || !plan || typeof IntersectionObserver === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nodes = [...plan.querySelectorAll<HTMLElement>("[data-plan-node]")];
    const wallElement = plan.querySelector<HTMLElement>("[data-plan-wall]");
    const wide = window.matchMedia(WIDE);
    const reduced = window.matchMedia(REDUCED);
    const styles = getComputedStyle(document.documentElement);
    const color = (name: string) => styles.getPropertyValue(name).trim();
    const tones: Record<FlowTone, string> = {
      attack: color("--accent-amber"),
      event: color("--accent"),
      output: color("--accent-green"),
    };
    const muted = color("--muted-foreground");
    const blocked = color("--accent-error");
    const seeds = createSeeds(PLAN_FLOWS.length * MAX_POINTS);
    const point: Point = { x: 0, y: 0, size: 1, alpha: 0, tone: 0 };
    /** The lit part of each flow goes from `tail` to `head`, both from 0 to 1. */
    const head = PLAN_FLOWS.map(() => 0);
    const tail = PLAN_FLOWS.map(() => 0);
    /** Where the front of the traffic is in each flow. Past 1 once it has arrived. */
    const front = PLAN_FLOWS.map(() => Infinity);
    const pointLight = new Float32Array(PLAN_FLOWS.length * MAX_POINTS);
    let wallLight = 0;
    let shownPath: readonly string[] = [];
    let kept: string[] = [];
    let hops: Record<string, number> = {};
    let hop = 0;
    let trip = 0;

    let width = 0;
    let height = 0;
    let boxes: Record<string, Box> = {};
    let wall: Box | null = null;
    let curves: { curve: Curve; length: number }[] = [];
    let frame = 0;
    let visible = false;
    let last = 0;

    const measure = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const origin = canvas.getBoundingClientRect();
      width = origin.width;
      height = origin.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const boxOf = (element: HTMLElement): Box => {
        const box = element.getBoundingClientRect();
        return {
          left: box.left - origin.left,
          top: box.top - origin.top,
          width: box.width,
          height: box.height,
        };
      };
      boxes = {};
      for (const node of nodes) boxes[node.dataset.planNode ?? ""] = boxOf(node);
      wall = wallElement && boxOf(wallElement);
      curves = PLAN_FLOWS.map((flow) => {
        const axis = wide.matches ? flow.wide : flow.narrow;
        const curve = curveBetween(boxes[flow.from], boxes[flow.to], axis);
        return { curve, length: Math.hypot(curve[6] - curve[0], curve[7] - curve[1]) || 1 };
      });
    };

    const dot = (x: number, y: number, size: number, alpha: number, fill: string) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    };

    const drawGlobe = (time: number) => {
      const box = boxes.internet;
      if (!box) return;
      const scale = box.height / 2 / 0.84;
      const total = Math.round(GLOBE_POINTS / GLOBE_PART);
      for (let i = 0; i < GLOBE_POINTS; i++) {
        HERO_SHAPES[0].place(i, total, seeds[i], time, point);
        dot(
          box.left + box.width / 2 + point.x * scale,
          box.top + box.height / 2 + point.y * scale,
          1.3,
          point.alpha * 0.9,
          point.tone === 0 ? muted : tones.event,
        );
      }
    };

    const drawFlow = (index: number, time: number, ease: number) => {
      const { curve, length } = curves[index];
      const tone = tones[PLAN_FLOWS[index].tone];
      const count = Math.min(MAX_POINTS, Math.max(MIN_POINTS, length * POINTS_PER_PIXEL));
      for (let i = 0; i < count; i++) {
        const slot = index * MAX_POINTS + i;
        const seed = seeds[slot];
        const k = frac(seed.a + (time * SPEED * (0.8 + seed.c * 0.4)) / length);
        const target = Number(k >= tail[index] && k < head[index]);
        const lit = (pointLight[slot] += (target - pointLight[slot]) * ease);
        // A dimmed flow keeps a few of its points.
        const presence = i % 3 === 0 ? mix(0.55, 1, lit) : lit;
        if (presence < 0.02) continue;
        const spread = mix(5, 9, lit);
        const { x, y } = pointOnCurve(curve, k);
        dot(
          x + (seed.b - 0.5) * spread,
          y + (seed.c - 0.5) * spread,
          mix(1.5, 2.2, lit),
          presence * (0.45 + 0.55 * seed.b) * Math.min(1, k * 20, (1 - k) * 20),
          tone,
        );
      }
      if (front[index] <= 0 || front[index] >= 1 + LEADING_LENGTH) return;
      for (let i = 0; i < LEADING_POINTS; i++) {
        const seed = seeds[i];
        const k = front[index] - seed.a * LEADING_LENGTH;
        if (k < 0 || k > 1) continue;
        const { x, y } = pointOnCurve(curve, k);
        const spread = mix(3, 13, seed.a);
        dot(
          x + (seed.b - 0.5) * spread,
          y + (seed.c - 0.5) * spread,
          mix(3.2, 1.8, seed.a),
          1 - seed.a * 0.7,
          tone,
        );
      }
    };

    const drawWall = (time: number) => {
      if (!wall) return;
      const { left, top, width: w, height: h } = wall;
      const gate = boxes.contencion;
      const gateX = gate.left + gate.width / 2 - left;
      const gateY = gate.top + gate.height / 2 - top;
      const reach = Math.hypot(w, h);
      const total = Math.round((2 * (w + h)) / WALL_STEP);
      for (let i = 0; i < total; i++) {
        const along = (i / total) * 2 * (w + h);
        const x = along < w ? along : along < w + h ? w : along < 2 * w + h ? 2 * w + h - along : 0;
        const y =
          along < w ? 0 : along < w + h ? along - w : along < 2 * w + h ? h : 2 * (w + h) - along;
        const away = Math.hypot(x - gateX, y - gateY) / reach;
        const lit = clamp01((wallLight * 1.25 - away) / 0.25);
        dot(left + x, top + y, mix(1.6, 2.6, lit), mix(0.5, 1, lit), blocked);
      }
      const lit = clamp01(wallLight * 2 - 1);
      if (lit < 0.02) return;
      // Whatever tries to leave a sensor reaches the wall and comes back.
      const sensors = SENSORS.map((id) => boxes[id]);
      for (let i = 0; i < BOUNCING_POINTS; i++) {
        const seed = seeds[i];
        const box = sensors[i % sensors.length];
        const k = frac(seed.a + time * 0.4);
        const reach = k < 0.6 ? k / 0.6 : 1 - ((k - 0.6) / 0.4) * 0.6;
        const fade = lit * (k < 0.6 ? Math.min(1, k * 8) : 1 - (k - 0.6) / 0.4);
        const drift = (seed.b - 0.5) * mix(0.5, 1.6, k);
        if (wide.matches) {
          const y = box.top + box.height / 2 + drift * box.height * 0.8;
          dot(mix(box.left, left + 3, reach), y, 2.2, fade, blocked);
        } else {
          const x = box.left + box.width / 2 + drift * box.width * 0.5;
          dot(x, mix(box.top, top + 3, reach), 2.2, fade, blocked);
        }
      }
    };

    /** `ease` is how much of the way to its new light each point covers in this frame. */
    const draw = (time: number, ease: number) => {
      ctx.clearRect(0, 0, width, height);
      drawGlobe(time);
      drawWall(time);
      for (let index = 0; index < PLAN_FLOWS.length; index++) drawFlow(index, time, ease);
    };

    /** Lights the current path at once, without a trip. */
    const settle = () => {
      shownPath = pathRef.current;
      hops = arrivalHops(shownPath);
      hop = hopSeconds(hops);
      trip = Infinity;
      kept = [...shownPath];
      PLAN_FLOWS.forEach((flow, index) => {
        head[index] = Number(isFlowLit(flow, shownPath));
        tail[index] = 0;
        front[index] = Infinity;
      });
      wallLight = Number(shownPath.includes("contencion"));
    };

    const advance = (delta: number) => {
      const path = pathRef.current;
      if (path !== shownPath) {
        const lit = shownPath.filter((id) => kept.includes(id) || hops[id] * hop <= trip);
        shownPath = path;
        kept = sharedStart(path, lit);
        hops = arrivalHops(path);
        hop = hopSeconds(hops);
        trip = 0;
      }
      trip += delta;
      PLAN_FLOWS.forEach((flow, index) => {
        const lit = isFlowLit(flow, path);
        const stays = lit && kept.includes(flow.to);
        const start = lit ? hops[flow.from] * hop : Infinity;
        if (!stays && trip < start) {
          front[index] = Infinity;
          tail[index] = Math.min(1, tail[index] + delta / DRAIN);
          return;
        }
        front[index] = (trip - start) / (hops[flow.to] * hop - start);
        // What stays is already lit, and only the front goes through it.
        head[index] = stays ? 1 : clamp01(front[index]);
        tail[index] = 0;
      });
      const spread = path.includes("contencion") ? delta / WALL_SPREAD : -delta / DRAIN;
      wallLight = clamp01(wallLight + spread);
    };

    const drawStill = () => {
      settle();
      draw(2, 1);
    };

    const loop = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      advance(delta);
      draw(now / 1000, 1 - Math.exp(-delta * LIGHT_RATE));
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      if (reduced.matches) {
        drawStill();
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };

    redrawRef.current = () => {
      // Also off screen: changing the size of the canvas erases it.
      if (reduced.matches) drawStill();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    // The pieces change size on their own when the fonts load.
    const sizeObserver = new ResizeObserver(() => {
      measure();
      redrawRef.current();
    });

    measure();
    settle();
    observer.observe(canvas);
    sizeObserver.observe(canvas);
    nodes.forEach((node) => sizeObserver.observe(node));
    reduced.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      redrawRef.current = () => {};
      observer.disconnect();
      sizeObserver.disconnect();
      reduced.removeEventListener("change", start);
    };
  }, [planRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />;
}
