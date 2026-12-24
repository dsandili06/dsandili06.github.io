/**
 * Point formations for the ti-pot scroll story. Each one draws what its step says:
 * the traffic, the four findings and the ATT&CK coverage. Pure math, no DOM.
 * Coordinates go from -1 to 1 inside a square; `t` is seconds and only drives ambient motion.
 */
import { createLandPoints, toVector, type Vec3 } from "@/components/fx/landPoints";

export type Tone = 0 | 1 | 2 | 3; // muted, accent, amber, green

export type Point = { x: number; y: number; size: number; alpha: number; tone: Tone };

/** Stable random values of one particle, so every formation is deterministic. */
export type Seed = { a: number; b: number; c: number };

export type ShapeLabel = { text: string; x: number; y: number };

export type Frame = { scale: number; cx: number; cy: number };

export type Shape = {
  id: string;
  labels: ShapeLabel[];
  /** Where the drawing sits in a canvas of that size. Centered when omitted. */
  frame?: (width: number, height: number) => Frame;
  /** Writes the position of particle `i` of `n` into `out`. */
  place: (i: number, n: number, seed: Seed, t: number, out: Point) => void;
};

export const AWS_REGIONS = 16;
export const ATTACK_TECHNIQUES = 44;

const TAU = Math.PI * 2;

const frac = (v: number) => v - Math.floor(v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (from: number, to: number, k: number) => from + (to - from) * k;

function set(out: Point, x: number, y: number, size: number, alpha: number, tone: Tone) {
  out.x = x;
  out.y = y;
  out.size = size;
  out.alpha = alpha;
  out.tone = tone;
}

function disc(out: Point, cx: number, cy: number, r: number, s: Seed, alpha: number, tone: Tone) {
  const d = Math.sqrt(s.a) * r;
  set(out, cx + Math.cos(s.b * TAU) * d, cy + Math.sin(s.b * TAU) * d, 1.5, alpha, tone);
}

/** Point `k` (0 to 1) along the outline of a square centered on (cx, cy). */
function squareEdge(out: Point, cx: number, cy: number, half: number, k: number) {
  const side = Math.floor(k * 4) % 4;
  const along = lerp(-half, half, frac(k * 4));
  out.x = cx + (side === 0 ? along : side === 1 ? half : side === 2 ? -along : -half);
  out.y = cy + (side === 0 ? -half : side === 1 ? along : side === 2 ? half : -along);
}

/** Scattered static. Every drawing starts from here the first time it is seen. */
export function placeNoise(s: Seed, t: number, out: Point) {
  set(
    out,
    (s.a * 2 - 1) * 1.05 + Math.sin(t * 0.4 + s.c * TAU) * 0.05,
    (s.b * 2 - 1) * 1.05 + Math.cos(t * 0.3 + s.a * TAU) * 0.05,
    1.2 + s.c * 0.6,
    0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.b * TAU * 3)),
    0,
  );
}

const RADIUS = 0.84;
const RAD = Math.PI / 180;

/** Turns a place on the sphere into canvas coordinates; `height` lifts it off the surface. */
function project(p: Vec3, turn: number, tilt: number, height: number, out: Point): number {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const depth = p.z * cos - p.x * sin;
  out.x = (p.x * cos + p.z * sin) * RADIUS * height;
  out.y = (p.y * Math.cos(tilt) + depth * Math.sin(tilt)) * RADIUS * height;
  return depth * Math.cos(tilt) - p.y * Math.sin(tilt);
}

type GlobeOptions = {
  id: string;
  target: Vec3;
  /** Color of what arrives at the target. */
  arrivals: Tone;
  tilt: number;
  turn: number;
  sway: number;
  /** Points spread over the whole sphere before keeping only the land. */
  samples: number;
  /** Height of the trajectories over the surface. */
  arc: number;
  frame?: Shape["frame"];
};

const TRAJECTORIES = 18;
const path: Vec3 = { x: 0, y: 0, z: 0 };

/**
 * A planet made of land points with trajectories that end in one place. The origins are
 * arbitrary land points: they illustrate, they are not captured data.
 */
function createGlobe(options: GlobeOptions): Shape {
  const { id, target, arrivals, tilt, sway, samples, arc, frame } = options;
  let landPoints: Vec3[] | null = null;
  return {
    id,
    labels: [],
    frame,
    place(i, n, s, t, out) {
      const land = (landPoints ??= createLandPoints(samples));
      const turn = options.turn + Math.sin(t * 0.13) * sway;
      const u = i / n;
      if (u < 0.7) {
        const z = project(land[Math.floor((u / 0.7) * land.length)], turn, tilt, 1, out);
        return set(out, out.x, out.y, 1.5 + z * 0.5, z > 0 ? 0.35 + z * 0.6 : 0.05, 1);
      }
      if (u < 0.8) {
        // Rim of the planet.
        const angle = s.a * TAU;
        return set(out, Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS, 1.2, 0.35, 0);
      }
      if (u < 0.83) {
        // Ripples around the target.
        const z = project(target, turn, tilt, 1, out);
        const wave = frac(t * 0.5 + (i % 2) * 0.5);
        const angle = s.a * TAU;
        return set(
          out,
          out.x + Math.cos(angle) * wave * 0.13,
          out.y + Math.sin(angle) * wave * 0.1,
          1.6,
          z > 0 ? 1 - wave : 0,
          arrivals,
        );
      }
      // Comets that travel from a land point to the target.
      const trip = i % TRAJECTORIES;
      const origin = land[Math.floor(((trip * 0.618 + 0.11) % 1) * land.length)];
      const head = frac(t * 0.16 + trip * 0.37) * 1.35;
      const k = head - s.a * s.a * 0.35;
      if (k <= 0 || k >= 1) {
        project(target, turn, tilt, 1, out);
        return set(out, out.x, out.y, 1.5, 0, arrivals);
      }
      path.x = lerp(origin.x, target.x, k);
      path.y = lerp(origin.y, target.y, k);
      path.z = lerp(origin.z, target.z, k);
      const length = Math.hypot(path.x, path.y, path.z) || 1;
      path.x /= length;
      path.y /= length;
      path.z /= length;
      const z = project(path, turn, tilt, 1 + Math.sin(k * Math.PI) * arc, out);
      set(out, out.x, out.y, 2.2, (z > -0.2 ? 0.95 : 0.12) * (1 - s.a * 0.75), arrivals);
    },
  };
}

/** Attacks on the honeypot, in the same country the public captures of the dashboard show. */
const attacks = createGlobe({
  id: "ataques",
  target: toVector(-3.7, 40.4),
  arrivals: 2,
  tilt: 24 * RAD,
  turn: 14 * RAD,
  sway: 0.5,
  samples: 7600,
  arc: 0.16,
});

/**
 * The same planet seen from the south, cropped as a horizon: what arrives now are messages,
 * and they land in Tucumán.
 */
export const MESSAGES_GLOBE = createGlobe({
  id: "mensajes",
  target: toVector(-65.2, -26.8),
  arrivals: 3,
  tilt: -76 * RAD,
  turn: 65 * RAD,
  sway: 0.16,
  samples: 15000,
  arc: 0.1,
  frame(width, height) {
    const scale = Math.max(width * 0.5, 400);
    return { scale, cx: width / 2, cy: height * 0.24 + scale * RADIUS };
  },
});

export const POT_SERVICES = ["SSH", "Telnet", "Redis", "Docker", "HTTP"];

/** Half profile of the jar, from the lip to the base: [radius, height]. */
const JAR = [
  [0.3, -0.3],
  [0.25, -0.24],
  [0.25, -0.16],
  [0.44, -0.02],
  [0.5, 0.16],
  [0.48, 0.36],
  [0.36, 0.56],
];

const pot: Shape = {
  id: "honeypot",
  labels: [
    ...POT_SERVICES.map((text, i) => ({ text, x: (i - 2) * 0.42, y: -0.95 })),
    { text: "indicadores", x: 0, y: 1.02 },
  ],
  place(i, n, s, t, out) {
    const u = i / n;
    if (u < 0.52) {
      // Surface of revolution: the jar turns slowly.
      const along = s.a * (JAR.length - 1);
      const from = Math.min(Math.floor(along), JAR.length - 2);
      const radius = lerp(JAR[from][0], JAR[from + 1][0], along - from);
      const y = lerp(JAR[from][1], JAR[from + 1][1], along - from);
      const angle = Math.round(s.b * 44) * (TAU / 44) + t * 0.25;
      const depth = Math.sin(angle);
      return set(
        out,
        Math.cos(angle) * radius,
        y + depth * radius * 0.16,
        1.5 + depth * 0.4,
        depth > 0 ? 0.4 + depth * 0.5 : 0.16,
        1,
      );
    }
    if (u < 0.86) {
      // One stream per exposed service, all into the mouth of the jar.
      const x = ((i % POT_SERVICES.length) - 2) * 0.42;
      const k = frac(s.a + t * 0.14);
      const settle = smooth(k);
      return set(
        out,
        lerp(x, x * 0.22, settle) + (s.b - 0.5) * 0.05,
        lerp(-0.86, -0.12, k),
        1.6,
        0.9 * (1 - k * k * 0.6),
        2,
      );
    }
    // What comes out is ordered: rows of indicators.
    const column = i % 12;
    const k = frac((Math.floor(i / 12) % 5) / 5 + t * 0.08);
    set(out, (column - 5.5) * 0.045, lerp(0.66, 0.93, k), 2, 0.95 * Math.sin(k * Math.PI), 1);
  },
};

const PROXY_EXITS = 7;
const proxy: Shape = {
  id: "proxy",
  labels: [
    { text: "atacante", x: -0.76, y: 0.28 },
    { text: "víctima", x: 0, y: 0.34 },
    { text: "otros destinos", x: 0.7, y: 0.92 },
  ],
  place(i, n, s, t, out) {
    const u = i / n;
    if (u < 0.2) return disc(out, -0.76, 0, 0.15, s, 0.9, 2);
    if (u < 0.36) {
      const r = s.c < 0.6 ? 0.22 : 0.13;
      return set(out, Math.cos(s.b * TAU) * r, Math.sin(s.b * TAU) * r, 1.6, 0.95, 1);
    }
    if (u < 0.5) {
      const k = frac(s.a + t * 0.16);
      return set(out, lerp(-0.6, -0.23, k), (s.b - 0.5) * 0.05, 1.6, 0.9, 2);
    }
    const exit = i % PROXY_EXITS;
    const y = lerp(-0.74, 0.74, exit / (PROXY_EXITS - 1));
    if (u < 0.68) return disc(out, 0.8, y, 0.06, s, 0.7, 0);
    const k = frac(s.a + t * 0.12);
    set(out, lerp(0.23, 0.73, k), y * smooth(k) + (s.b - 0.5) * 0.02, 1.4, 0.3 + 0.6 * k, 2);
  },
};

const escape: Shape = {
  id: "escape",
  labels: [
    { text: "contenedor", x: -0.3, y: 0.74 },
    { text: "host", x: 0, y: 0.97 },
    { text: "disco del host", x: 0.46, y: -0.75 },
  ],
  place(i, n, s, t, out) {
    const u = i / n;
    if (u < 0.26) {
      squareEdge(out, 0, 0, 0.88, s.a);
      return set(out, out.x, out.y, 1.4, 0.55, 0);
    }
    if (u < 0.46) {
      squareEdge(out, -0.3, 0.28, 0.36, s.a);
      return set(out, out.x, out.y, 1.7, 0.95, 1);
    }
    if (u < 0.58) {
      return set(out, -0.3 + (s.a - 0.5) * 0.6, 0.28 + (s.b - 0.5) * 0.6, 1.3, 0.35, 1);
    }
    if (u < 0.78) {
      const k = frac(s.a + t * 0.11);
      const bend = Math.sin(k * Math.PI) * 0.16;
      return set(
        out,
        lerp(-0.3, 0.46, k) + bend * 0.5,
        lerp(0.28, -0.5, k) - bend + (s.b - 0.5) * 0.04,
        1.8,
        0.9,
        2,
      );
    }
    disc(out, 0.46, -0.5, 0.2, s, 0.85, 2);
  },
};

const mirai: Shape = {
  id: "mirai",
  labels: [
    { text: "arg 1", x: -0.69, y: -0.76 },
    { text: "arg 2", x: -0.23, y: -0.76 },
    { text: "arg 3", x: 0.23, y: -0.76 },
    { text: "arg 4", x: 0.69, y: -0.76 },
    { text: "IP reconstruida", x: 0, y: 0.8 },
  ],
  place(i, n, s, t, out) {
    const u = i / n;
    const part = i % 4;
    const cx = lerp(-0.69, 0.69, part / 3);
    if (u < 0.42) {
      return set(out, cx + (s.a - 0.5) * 0.34, -0.52 + (s.b - 0.5) * 0.26, 1.6, 0.85, 2);
    }
    const joined = lerp(-0.375, 0.375, part / 3);
    if (u < 0.62) {
      const k = frac(s.a + t * 0.13);
      const x = lerp(cx, joined, smooth(k)) + (s.b - 0.5) * 0.05;
      return set(out, x, lerp(-0.36, 0.42, k), 1.5, 0.75, k < 0.5 ? 2 : 1);
    }
    set(out, joined + (s.a - 0.5) * 0.25, 0.54 + (s.b - 0.5) * 0.24, 1.6, 0.95, 1);
  },
};

const awsKey: Shape = {
  id: "aws",
  labels: [{ text: "16 regiones, todo denegado", x: 0, y: 1 }],
  place(i, n, s, t, out) {
    const u = i / n;
    const angle = ((i % AWS_REGIONS) / AWS_REGIONS) * TAU - Math.PI / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    if (u < 0.12) return disc(out, 0, 0, 0.11, s, 0.95, 2);
    if (u < 0.42) return disc(out, cos * 0.8, sin * 0.8, 0.062, s, 0.75, 0);
    if (u < 0.66) {
      return set(out, Math.cos(s.a * TAU) * 0.6, Math.sin(s.a * TAU) * 0.6, 1.7, 0.95, 1);
    }
    // Requests leave the key, hit the ring and fade: none gets through.
    const k = frac(s.a + t * 0.18);
    const r = lerp(0.13, 0.57, k);
    const drift = (s.b - 0.5) * 0.03;
    set(out, cos * r - sin * drift, sin * r + cos * drift, 1.5, 0.9 * (1 - k * k), 2);
  },
};

const COLUMNS = 11;
const ROWS = ATTACK_TECHNIQUES / COLUMNS;
const matrix: Shape = {
  id: "attack",
  labels: [{ text: "44 técnicas", x: 0, y: 0.56 }],
  place(i, n, _seed, t, out) {
    const cell = i % ATTACK_TECHNIQUES;
    const col = cell % COLUMNS;
    const row = Math.floor(cell / COLUMNS);
    const perCell = Math.max(1, Math.floor(n / ATTACK_TECHNIQUES));
    const side = Math.max(1, Math.floor(Math.sqrt(perCell)));
    const k = Math.floor(i / ATTACK_TECHNIQUES) % (side * side);
    const step = 0.13 / side;
    const wave = 0.5 + 0.5 * Math.sin(t * 1.1 - col * 0.55 - row * 0.4);
    set(
      out,
      lerp(-0.88, 0.88, col / (COLUMNS - 1)) + ((k % side) - (side - 1) / 2) * step,
      lerp(-0.32, 0.32, row / (ROWS - 1)) + (Math.floor(k / side) - (side - 1) / 2) * step,
      1.5,
      0.45 + 0.5 * wave,
      1,
    );
  },
};

/** One formation per step of the home story: hero, ti-pot, its four findings and the coverage. */
export const STORY_SHAPES: Shape[] = [attacks, pot, proxy, escape, mirai, awsKey, matrix];

/** On narrow screens the hero has its own planet, and the rest is swiped sideways. */
export const HERO_SHAPES: Shape[] = STORY_SHAPES.slice(0, 1);
export const SWIPE_SHAPES: Shape[] = STORY_SHAPES.slice(1);

/** Deterministic seeds, so the drawing is identical on every visit. */
export function createSeeds(count: number): Seed[] {
  let state = 0x2f6e2b1;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let v = Math.imul(state ^ (state >>> 15), 1 | state);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => ({ a: next(), b: next(), c: next() }));
}

/**
 * Position in the story as a decimal: 2 means formation 2 is centered on the probe line,
 * 2.5 means halfway to step 3.
 */
export function storyProgress(centers: number[], probe: number): number {
  if (centers.length === 0 || probe <= centers[0]) return 0;
  for (let i = 1; i < centers.length; i++) {
    if (probe <= centers[i])
      return i - 1 + (probe - centers[i - 1]) / (centers[i] - centers[i - 1]);
  }
  return centers.length - 1;
}
