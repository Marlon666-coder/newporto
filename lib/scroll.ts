"use client";
import type Lenis from "lenis";
import { triggerPulse } from "./universe-store";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;

/** Cinematic in-page navigation. Falls back to native scrolling (and respects reduced motion). */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  triggerPulse(1);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis && !reduce) {
    lenis.scrollTo(id === "home" ? 0 : el, {
      duration: 1.9,
      force: true,
      easing: (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2),
    });
  } else {
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  history.replaceState(null, "", id === "home" ? window.location.pathname : `#${id}`);
  // move focus for keyboard & screen-reader users without jumping
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

export function lockScroll(lock: boolean) {
  if (lenis) (lock ? lenis.stop() : lenis.start());
  document.documentElement.style.overflow = lock ? "hidden" : "";
}
