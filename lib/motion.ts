export const EASE = {
  out: "expo.out",
  inOut: "expo.inOut",
  soft: "power3.out",
} as const;

/** Cubic-bezier equivalents for CSS / Framer Motion. */
export const BEZIER = {
  out: [0.16, 1, 0.3, 1] as [number, number, number, number],
  inOut: [0.87, 0, 0.13, 1] as [number, number, number, number],
};

export const DURATION = { fast: 0.45, base: 0.9, slow: 1.4 };

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isFinePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export type DeviceTier = "high" | "mid" | "low";

export function detectTier(): DeviceTier {
  if (typeof window === "undefined") return "mid";
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (w < 768 || (coarse && w < 1100) || cores <= 2 || mem <= 2) return "low";
  if (w < 1280 || cores <= 4) return "mid";
  return "high";
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
