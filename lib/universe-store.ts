/**
 * A tiny, framework-free shared state for the immersive layer.
 * Written by pointer / scroll / UI events and read every frame by the WebGL engine,
 * the cursor and the glass light manager — without triggering React re-renders.
 */
export const universe = {
  pointer: { x: -9999, y: -9999, nx: 0, ny: 0, active: false, fine: false },
  /** 0..1 — briefly raised on cinematic transitions (navigation, project change). Decays in the engine. */
  pulse: 0,
  /** Signed scroll velocity in px/frame, smoothed. */
  velocity: 0,
  /** Continuous scene index (0 = hero … 5 = contact). Written by the engine. */
  scene: 0,
  anchorsDirty: true,
  reducedMotion: false,
  /** Set when the pointer hovers a project, used to attract particles. */
  focusProject: false,
};

export function markAnchorsDirty() {
  universe.anchorsDirty = true;
}

export function triggerPulse(strength = 1) {
  universe.pulse = Math.max(universe.pulse, strength);
}

export const SCENES = ["home", "about", "projects", "skills", "journey", "contact"] as const;
export type SceneId = (typeof SCENES)[number];
