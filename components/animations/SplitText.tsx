"use client";

import { createElement, useEffect, useRef, type ElementType } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** chars: per-letter mask reveal · words: per-word mask reveal */
  by?: "chars" | "words";
  /** load: plays after the intro preloader · scroll: plays when entering the viewport */
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
  duration?: number;
  id?: string;
};

/**
 * Accessible masked text reveal. Screen readers get the plain string (sr-only);
 * the animated spans are aria-hidden. Without JS or with reduced motion the text is static.
 */
export default function SplitText({
  text,
  as = "span",
  className = "",
  by = "words",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration = 1.25,
  id,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = el.querySelectorAll(by === "chars" ? ".split-char" : ".split-inner");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.classList.remove("split-pending");
      return;
    }
    const play = () => {
      el.classList.remove("split-pending");
      gsap.fromTo(
        targets,
        { yPercent: 110, rotate: by === "chars" ? 4 : 2 },
        { yPercent: 0, rotate: 0, duration, ease: "expo.out", stagger: stagger ?? (by === "chars" ? 0.035 : 0.06), delay }
      );
    };
    if (trigger === "load") {
      const w = window as Window & { __introDone?: boolean };
      if (w.__introDone || !document.querySelector(".preloader")) {
        play();
        return;
      }
      window.addEventListener("intro:done", play, { once: true });
      return () => window.removeEventListener("intro:done", play);
    }
    const st = ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
    return () => st.kill();
  }, [by, trigger, delay, stagger, duration]);

  const words = text.split(" ");
  return createElement(
    as,
    { ref, className: `split-pending ${className}`, id },
    <span className="sr-only">{text}</span>,
    words.map((w, wi) => (
      <span key={wi} aria-hidden="true">
        <span className="split-word">
          {by === "chars" ? (
            w.split("").map((c, ci) => (
              <span key={ci} className="split-char">
                {c}
              </span>
            ))
          ) : (
            <span className="split-inner">{w}</span>
          )}
        </span>
        {wi < words.length - 1 ? " " : null}
      </span>
    ))
  );
}
