/**
 * Scene compositions. Every section of the site maps to one keyframe
 * (0 hero · 1 about · 2 projects · 3 skills · 4 journey · 5 contact).
 * The engine interpolates continuously between them while scrolling,
 * so objects never pop in or out — they travel, morph and re-light.
 *
 * fx / fy are fractions of the visible half-width / half-height at z = 0.
 */
export interface SceneKF {
  camZ: number;
  blob: { fx: number; fy: number; z: number; s: number };
  frame: { fx: number; fy: number; z: number; s: number; rx: number; ry: number };
  ring: number;
  rays: { ox: number; oy: number; angle: number; spread: number; intensity: number; len: number; width: number; warm: number };
  particles: { fx: number; fy: number; r: number; clear: number; ring: number; converge: number; alpha: number; orbit: number };
  bg: { warm: number; gx: number; gy: number; glow: number };
}

export const KEYFRAMES_WIDE: SceneKF[] = [
  // 0 — HERO: the liquid glass object floats at the centre of a sunlit cloud of gold.
  {
    camZ: 10,
    blob: { fx: 0.3, fy: 0.02, z: 0, s: 1.55 },
    frame: { fx: 0, fy: 0, z: -3, s: 0, rx: 0.6, ry: -0.8 },
    ring: 1,
    rays: { ox: 0.62, oy: 1.25, angle: -0.42, spread: 0.085, intensity: 0.9, len: 17, width: 2.3, warm: 0.25 },
    particles: { fx: 0.3, fy: 0.02, r: 2.6, clear: 0, ring: 0, converge: 0, alpha: 0.95, orbit: 1 },
    bg: { warm: 0.18, gx: 0.45, gy: 0.55, glow: 0.8 },
  },
  // 1 — ABOUT: the sphere drifts aside and becomes a decorative satellite.
  {
    camZ: 10.4,
    blob: { fx: 0.82, fy: 0.58, z: -1, s: 0.5 },
    frame: { fx: -0.2, fy: 0, z: -3, s: 0.2, rx: 0.4, ry: -0.6 },
    ring: 0,
    rays: { ox: -0.95, oy: 1.25, angle: 0.5, spread: 0.075, intensity: 0.75, len: 17, width: 2.1, warm: 0.2 },
    particles: { fx: -0.45, fy: 0, r: 3.2, clear: 0, ring: 0, converge: 0, alpha: 0.78, orbit: 0.4 },
    bg: { warm: 0.12, gx: -0.5, gy: 0.4, glow: 0.6 },
  },
  // 2 — PROJECTS: the sphere dissolves into a glass frame that introduces the showcase.
  {
    camZ: 11,
    blob: { fx: 0, fy: 0.05, z: -2, s: 0 },
    frame: { fx: 0, fy: 0.02, z: -1.6, s: 1.55, rx: 0, ry: 0 },
    ring: 0,
    rays: { ox: 0, oy: 1.35, angle: 0, spread: 0.13, intensity: 0.5, len: 18, width: 2.4, warm: 0.15 },
    particles: { fx: 0, fy: 0, r: 4, clear: 0.85, ring: 0, converge: 0, alpha: 0.62, orbit: 0 },
    bg: { warm: 0.1, gx: 0, gy: 0.7, glow: 0.7 },
  },
  // 3 — SKILLS: the frame tilts into a spatial platform; satellites orbit the tools.
  {
    camZ: 10,
    blob: { fx: 0, fy: -0.2, z: -3, s: 0 },
    frame: { fx: 0, fy: -0.62, z: -1, s: 1.9, rx: -1.22, ry: 0 },
    ring: 0,
    rays: { ox: 0, oy: 1.3, angle: 0, spread: 0.19, intensity: 0.5, len: 18, width: 2.2, warm: 0.2 },
    particles: { fx: 0, fy: -0.1, r: 4, clear: 0.35, ring: 1, converge: 0, alpha: 0.78, orbit: 0 },
    bg: { warm: 0.15, gx: 0, gy: 0.2, glow: 0.65 },
  },
  // 4 — JOURNEY: a calm, side-lit scene; the sphere returns as a quiet companion.
  {
    camZ: 10.5,
    blob: { fx: -0.8, fy: -0.38, z: -1, s: 0.48 },
    frame: { fx: 0.3, fy: -0.8, z: -4, s: 0, rx: -1.2, ry: 0.4 },
    ring: 0,
    rays: { ox: 0.95, oy: 1.25, angle: -0.5, spread: 0.08, intensity: 0.62, len: 17, width: 2.1, warm: 0.3 },
    particles: { fx: -0.6, fy: -0.2, r: 3, clear: 0.45, ring: 0, converge: 0, alpha: 0.6, orbit: 0.3 },
    bg: { warm: 0.22, gx: 0.6, gy: 0.4, glow: 0.55 },
  },
  // 5 — CONTACT: every element converges into a warm, golden final composition.
  {
    camZ: 9.4,
    blob: { fx: 0, fy: 0.04, z: -1.4, s: 1.1 },
    frame: { fx: 0, fy: 0, z: -4, s: 0, rx: 0, ry: 0 },
    ring: 1.25,
    rays: { ox: 0, oy: 1.35, angle: 0, spread: 0.065, intensity: 1, len: 17, width: 2.6, warm: 0.65 },
    particles: { fx: 0, fy: 0.04, r: 3.8, clear: 0, ring: 0, converge: 1, alpha: 1, orbit: 0.6 },
    bg: { warm: 0.6, gx: 0, gy: 0.2, glow: 1 },
  },
];

export const KEYFRAMES_NARROW: SceneKF[] = KEYFRAMES_WIDE.map((k, i) => {
  const narrow: Partial<SceneKF>[] = [
    { blob: { fx: 0.12, fy: 0.42, z: 0, s: 0.92 }, particles: { ...k.particles, fx: 0.12, fy: 0.42, r: 1.8 } },
    { blob: { fx: 0.75, fy: 0.78, z: -1, s: 0.32 }, particles: { ...k.particles, fx: 0, fy: 0.2, r: 2.2 } },
    { frame: { ...k.frame, s: 0.62, fy: 0.25 } },
    { frame: { ...k.frame, s: 0.85, fy: -0.7 } },
    { blob: { fx: -0.75, fy: -0.7, z: -1, s: 0.3 }, particles: { ...k.particles, fx: 0, r: 2 } },
    { blob: { fx: 0, fy: 0.42, z: -1.4, s: 0.72 }, particles: { ...k.particles, fy: 0.42, r: 2.4 } },
  ];
  return {
    ...k,
    ...narrow[i],
    rays: { ...k.rays, width: k.rays.width * 0.55, ox: k.rays.ox * 0.8 },
  } as SceneKF;
});

type Num = number | { [k: string]: Num };

/** Deep numeric interpolation between two keyframes of identical shape. */
export function lerpKF<T>(a: T, b: T, t: number, out?: T): T {
  const o = (out ?? {}) as Record<string, Num>;
  for (const key in a as Record<string, Num>) {
    const va = (a as Record<string, Num>)[key];
    const vb = (b as Record<string, Num>)[key];
    if (typeof va === "number" && typeof vb === "number") o[key] = va + (vb - va) * t;
    else o[key] = lerpKF(va, vb, t, (o[key] as Num) ?? undefined) as Num;
  }
  return o as T;
}

export function sampleKF(frames: SceneKF[], s: number, out?: SceneKF): SceneKF {
  const max = frames.length - 1;
  const c = Math.min(Math.max(s, 0), max);
  const i = Math.min(Math.floor(c), max - 1);
  const f = c - i;
  return lerpKF(frames[i], frames[i + 1], f, out);
}
