"use client";

import { useId, useRef } from "react";
import type { Project } from "@/data/projects";
import { asset } from "@/lib/site";
import { gsap } from "@/lib/gsap";

type Props = {
  project: Project;
  source: string;
  className?: string;
  eager?: boolean;
  parallax?: number;
  sizes?: string;
};

/**
 * Project screenshot with pointer parallax, zoom, a moving sheen and a short
 * liquid "ripple" distortion on hover. `data-flip-id` enables shared-element transitions.
 */
export default function ProjectMedia({ project, source, className = "", eager, parallax = 14 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const uid = useId().replace(/:/g, "");
  const filterId = `ripple-${uid}`;

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--px", `${(-x * parallax).toFixed(1)}px`);
    el.style.setProperty("--py", `${(-y * parallax).toFixed(1)}px`);
  };
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = ref.current!.querySelector("img")!;
    img.style.filter = `url(#${filterId})`;
    const o = { s: 0 };
    gsap.killTweensOf(o);
    gsap.timeline({ onComplete: () => { img.style.filter = ""; } })
      .to(o, { s: 22, duration: 0.35, ease: "power2.out", onUpdate: () => disp.current?.setAttribute("scale", String(o.s)) })
      .to(o, { s: 0, duration: 0.9, ease: "expo.out", onUpdate: () => disp.current?.setAttribute("scale", String(o.s)) });
  };
  const onLeave = () => {
    const el = ref.current!;
    el.style.setProperty("--px", "0px");
    el.style.setProperty("--py", "0px");
  };

  return (
    <div
      ref={ref}
      className={`media ${className}`}
      data-flip-id={`${source}-${project.slug}`}
      onPointerMove={onMove}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" />
          <feDisplacementMap ref={disp} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset(project.image)}
        alt={project.imageAlt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
      <span className="media-sheen" aria-hidden="true" />
    </div>
  );
}
