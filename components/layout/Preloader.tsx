"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll";

/**
 * Cinematic intro: a quiet white room, a counter and a gold hairline,
 * then the curtain lifts into the universe. Dispatches `intro:done`.
 * Content behind it is fully rendered and accessible the whole time.
 */
export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    const w = window as Window & { __introDone?: boolean };
    const finish = () => {
      w.__introDone = true;
      window.dispatchEvent(new Event("intro:done"));
      lockScroll(false);
      setGone(true);
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem("mrv-intro") === "1";
      sessionStorage.setItem("mrv-intro", "1");
    } catch { /* private mode */ }

    if (reduce) {
      gsap.to(el, { opacity: 0, duration: 0.4, delay: 0.1, onComplete: finish });
      return;
    }
    lockScroll(true);
    const total = seen ? 0.7 : 1.7;
    const state = { v: 0 };
    let universeReady = false;
    const onReady = () => (universeReady = true);
    window.addEventListener("universe:ready", onReady, { once: true });

    const tl = gsap.timeline();
    tl.to(state, {
      v: 100,
      duration: total,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(state.v)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${state.v / 100})`;
      },
    });
    // wait briefly for fonts + the 3D layer, but never longer than ~1.2s extra
    tl.add(() => {
      tl.pause();
      const start = performance.now();
      const wait = () => {
        if ((universeReady && document.fonts.status === "loaded") || performance.now() - start > 1200) tl.resume();
        else requestAnimationFrame(wait);
      };
      wait();
    });
    tl.to(el.querySelector(".pl-inner"), { yPercent: -30, opacity: 0, duration: 0.7, ease: "expo.in" });
    tl.to(el, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.25");
    tl.add(finish, "-=0.55");
    return () => {
      tl.kill();
      window.removeEventListener("universe:ready", onReady);
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={ref} className="preloader" aria-hidden="true">
      <div className="pl-inner flex flex-col items-center gap-6">
        <span className="eyebrow">Entering the digital universe</span>
        <span className="text-[64px] sm:text-[88px] font-semibold tracking-[-0.06em] leading-none tabular-nums">
          <span ref={count}>000</span>
        </span>
        <span className="preloader-bar">
          <span ref={bar} style={{ transform: "scaleX(0)" }} />
        </span>
        <span className="serif-accent text-[22px] text-mute-strong">Marlo Rizky Valentino</span>
      </div>
    </div>
  );
}
