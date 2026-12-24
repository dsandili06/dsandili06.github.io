/**
 * Where each piece of the ti-pot plan sits and how the traffic moves between them.
 * Coordinates are percentages of the plan: `[x, y]`, first on narrow screens, then on wide ones.
 */
import type { CSSProperties } from "react";

type Place = { narrow: [number, number]; wide: [number, number] };

export const PLAN_PLACES: Record<string, Place> = {
  internet: { narrow: [50, 8.5], wide: [6, 50] },
  "anti-deteccion": { narrow: [50, 24], wide: [21, 50] },
  redis: { narrow: [12.5, 39.5], wide: [40.5, 17] },
  docker: { narrow: [37.5, 39.5], wide: [40.5, 36.5] },
  "ssh-telnet": { narrow: [62.5, 39.5], wide: [40.5, 56] },
  http: { narrow: [87.5, 39.5], wide: [40.5, 75.5] },
  cebos: { narrow: [75, 55], wide: [54.5, 66] },
  contencion: { narrow: [24, 66], wide: [47, 95] },
  deteccion: { narrow: [68, 79.5], wide: [73, 50] },
  enriquecimiento: { narrow: [21, 79.5], wide: [73, 13] },
  intercambio: { narrow: [16, 95], wide: [92.5, 24] },
  bloqueo: { narrow: [50, 95], wide: [92.5, 50] },
  reporte: { narrow: [84, 95], wide: [92.5, 76] },
};

export type FlowTone = "attack" | "event" | "output";

/** `h` leaves by the side of the piece and `v` by its bottom edge. */
type Axis = "h" | "v";

export type PlanFlow = { from: string; to: string; tone: FlowTone; narrow: Axis; wide: Axis };

export const SENSORS = ["redis", "docker", "ssh-telnet", "http"];

const flow = (from: string, to: string, tone: FlowTone): PlanFlow => ({
  from,
  to,
  tone,
  narrow: "v",
  wide: "h",
});

/** In the order of the traffic: a piece only sends after everything that reaches it. */
export const PLAN_FLOWS: PlanFlow[] = [
  flow("internet", "anti-deteccion", "attack"),
  ...SENSORS.map((sensor) => flow("anti-deteccion", sensor, "attack")),
  // Baits only live in the SSH shell and in the HTTP pages.
  flow("ssh-telnet", "cebos", "attack"),
  flow("http", "cebos", "attack"),
  ...[...SENSORS, "cebos"].map((source) => flow(source, "deteccion", "event")),
  { from: "enriquecimiento", to: "deteccion", tone: "event", narrow: "h", wide: "v" },
  ...["intercambio", "bloqueo", "reporte"].map((target) => flow("deteccion", target, "output")),
];

export function isFlowLit({ from, to }: PlanFlow, path: readonly string[]): boolean {
  return path.includes(from) && path.includes(to);
}

/**
 * Hops the traffic makes before it reaches each piece of a path. A piece fed by several
 * flows waits for the longest one, so all of them arrive at the same time.
 */
export function arrivalHops(path: readonly string[]): Record<string, number> {
  const hops = Object.fromEntries(path.map((id) => [id, 0]));
  for (const flow of PLAN_FLOWS) {
    if (isFlowLit(flow, path)) hops[flow.to] = Math.max(hops[flow.to], hops[flow.from] + 1);
  }
  return hops;
}

/**
 * Pieces that stay lit when the path changes: the start both paths share. A piece further on
 * goes dark even if it was lit, so the new traffic can light it when it arrives.
 */
export function sharedStart(path: readonly string[], lit: readonly string[]): string[] {
  const shared = new Set(path.filter((id) => lit.includes(id)));
  for (const flow of PLAN_FLOWS) {
    if (isFlowLit(flow, path) && !shared.has(flow.from)) shared.delete(flow.to);
  }
  return [...shared];
}

/** Seconds a hop takes: the whole trip lasts about a second, and short trips do not drag. */
export function hopSeconds(hops: Record<string, number>): number {
  const longest = Math.max(1, ...Object.values(hops));
  return Math.min(0.4, 1.1 / longest);
}

/** Position of a piece as custom properties, read by the `PLACED_CLASS` utilities. */
export function placeStyle(id: string): CSSProperties {
  const { narrow, wide } = PLAN_PLACES[id];
  return {
    "--x": `${narrow[0]}%`,
    "--y": `${narrow[1]}%`,
    "--wide-x": `${wide[0]}%`,
    "--wide-y": `${wide[1]}%`,
  } as CSSProperties;
}

export const PLACED_CLASS =
  "absolute left-[var(--x)] top-[var(--y)] -translate-x-1/2 -translate-y-1/2 lg:left-[var(--wide-x)] lg:top-[var(--wide-y)]";

export type Box = { left: number; top: number; width: number; height: number };

/** Control points of the curve that joins two pieces: x0, y0, x1, y1, x2, y2, x3, y3. */
export type Curve = [number, number, number, number, number, number, number, number];

export function curveBetween(from: Box, to: Box, axis: Axis): Curve {
  if (axis === "h") {
    const y0 = from.top + from.height / 2;
    const y1 = to.top + to.height / 2;
    const x0 = from.left + from.width;
    const bend = (to.left - x0) / 2;
    return [x0, y0, x0 + bend, y0, to.left - bend, y1, to.left, y1];
  }
  const x0 = from.left + from.width / 2;
  const x1 = to.left + to.width / 2;
  const y0 = from.top + from.height;
  const bend = (to.top - y0) / 2;
  return [x0, y0, x0, y0 + bend, x1, to.top - bend, x1, to.top];
}

export function pointOnCurve(curve: Curve, k: number): { x: number; y: number } {
  const u = 1 - k;
  const a = u * u * u;
  const b = 3 * u * u * k;
  const c = 3 * u * k * k;
  const d = k * k * k;
  return {
    x: a * curve[0] + b * curve[2] + c * curve[4] + d * curve[6],
    y: a * curve[1] + b * curve[3] + c * curve[5] + d * curve[7],
  };
}
