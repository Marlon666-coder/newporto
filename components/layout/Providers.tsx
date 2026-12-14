"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis, setLenis, scrollToId } from "@/lib/scroll";
import { markAnchorsDirty, universe } from "@/lib/universe-store";
import { isFinePointer, prefersReducedMotion } from "@/lib/motion";

/**
 * Global interaction runtime:
 *  • Lenis smooth scrolling wired into GSAP ScrollTrigger
 *  • shared pointer state for the 3D layer, cursor and glass highlights
 *  • scroll-reveal observer
 *  • glass light manager (specular highlights that follow the cursor)
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // ── boot (once)
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    universe.reducedMotion = prefersReducedMotion();
    universe.pointer.fine = isFinePointer();
    const ua = navigator.userAgent;
    if (/Chrome|Chromium|Edg\//.test(ua) && !/Firefox|FxiOS/.test(ua) && !/Mobile/.test(ua)) root.dataset.refract = "1";

    // Smooth scroll (disabled for reduced motion — native scrolling stays untouched)
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;
    if (!universe.reducedMotion) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }
    ScrollTrigger.addEventListener("refresh", markAnchorsDirty);

    // Pointer
    let lightQueued = false;
    const cursorLight = document.querySelector<HTMLElement>(".cursor-light");
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const p = universe.pointer;
      p.x = e.clientX;
      p.y = e.clientY;
      p.nx = (e.clientX / window.innerWidth) * 2 - 1;
      p.ny = -(e.clientY / window.innerHeight) * 2 + 1;
      p.active = true;
      if (!lightQueued) {
        lightQueued = true;
        requestAnimationFrame(() => {
          lightQueued = false;
          updateGlassLights();
          if (cursorLight) {
            cursorLight.style.setProperty("--cx", `${p.x}px`);
            cursorLight.style.setProperty("--cy", `${p.y}px`);
          }
        });
      }
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) universe.pointer.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onLeave);
    const onScroll = () => {
      if (universe.pointer.active && !lightQueued) {
        lightQueued = true;
        requestAnimationFrame(() => {
          lightQueued = false;
          updateGlassLights();
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Deep link (e.g. /#projects) once layout has settled
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          if (lenis) lenis.scrollTo(el, { immediate: true });
          else el.scrollIntoView();
        }
      }, 400);
    }

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onLeave);
      window.removeEventListener("scroll", onScroll);
      ScrollTrigger.removeEventListener("refresh", markAnchorsDirty);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  // ── per-route: reveal observer, anchors, ScrollTrigger refresh
  useEffect(() => {
    markAnchorsDirty();
    if (!window.location.hash) getLenis()?.scrollTo(0, { immediate: true });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(() => {
      scan();
      refreshGlassList();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    refreshGlassList();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    // in-page anchor links anywhere on the site get cinematic scrolling
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      if (scrollToId(url.hash.slice(1))) e.preventDefault();
    };
    document.addEventListener("click", onClick);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(id);
      document.removeEventListener("click", onClick);
    };
  }, [pathname]);

  return <>{children}</>;
}


// ── glass light manager ──────────────────────────────────────────
let glassEls: HTMLElement[] = [];
let refreshQueued = false;
function refreshGlassList() {
  if (refreshQueued) return;
  refreshQueued = true;
  requestAnimationFrame(() => {
    refreshQueued = false;
    glassEls = Array.from(document.querySelectorAll<HTMLElement>(".glass, .media"));
  });
}
function updateGlassLights() {
  const { x, y } = universe.pointer;
  const vh = window.innerHeight;
  for (const el of glassEls) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100 || r.width === 0) continue;
    const lx = x - r.left;
    const ly = y - r.top;
    // distance from the element edge → highlight strength
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const dist = Math.hypot(dx, dy);
    const a = Math.max(0.18, 0.62 - dist / 900);
    el.style.setProperty("--lx", `${lx}px`);
    el.style.setProperty("--ly", `${ly}px`);
    el.style.setProperty("--la", a.toFixed(3));
    el.style.setProperty("--mx", `${lx}px`);
    el.style.setProperty("--my", `${ly}px`);
  }
}
