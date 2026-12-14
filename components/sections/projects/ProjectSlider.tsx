"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";
import { triggerPulse } from "@/lib/universe-store";
import ProjectMedia from "./ProjectMedia";

/**
 * Display mode 3 — horizontal cinematic slider.
 * Native horizontal scrolling with snap (touch friendly), drag-to-scroll for mouse,
 * arrow buttons and keyboard support. Images drift with depth parallax as slides move.
 */
export default function ProjectSlider({ projects, onOpen }: { projects: Project[]; onOpen: (slug: string, source: string) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  useEffect(() => {
    const el = track.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      const mid = el.getBoundingClientRect().left + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      el.querySelectorAll<HTMLElement>("[data-slide]").forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const c = r.left + r.width / 2;
        const d = (c - mid) / el.clientWidth;
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        const media = s.querySelector<HTMLElement>(".media");
        if (media) {
          media.style.setProperty("--px", `${(-d * 90).toFixed(1)}px`);
          media.style.setProperty("--zs", `${(1.08 - Math.min(Math.abs(d), 1) * 0.04).toFixed(3)}`);
        }
        s.style.opacity = String(1 - Math.min(Math.abs(d) * 0.55, 0.55));
      });
      setCurrent(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [projects]);

  const go = (d: number) => {
    const el = track.current!;
    const slides = el.querySelectorAll<HTMLElement>("[data-slide]");
    const target = slides[Math.max(0, Math.min(slides.length - 1, current + d))];
    if (!target) return;
    triggerPulse(0.6);
    el.scrollTo({ left: target.offsetLeft - (el.clientWidth - target.clientWidth) / 2, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={track}
        className="slider-track flex gap-6 md:gap-10 overflow-x-auto px-[6vw] md:px-[12vw] pb-4 -mx-5 sm:-mx-8 lg:-mx-12"
        tabIndex={0}
        role="region"
        aria-label="Project slider — use left and right arrow keys"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { down: true, x: e.clientX, left: track.current!.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 6) { d.moved = true; track.current!.classList.add("is-dragging"); }
          track.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          drag.current.down = false;
          track.current!.classList.remove("is-dragging");
          if (drag.current.moved) go(0);
        }}
        onPointerLeave={() => {
          if (drag.current.down) { drag.current.down = false; track.current!.classList.remove("is-dragging"); go(0); }
        }}
        onClickCapture={(e) => {
          if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
        }}
      >
        {projects.map((p, i) => (
          <article key={p.slug} data-slide className="shrink-0 w-[84vw] md:w-[68vw] max-w-[1040px] transition-opacity duration-500">
            <button
              type="button"
              onClick={() => onOpen(p.slug, "slider")}
              className="block w-full text-left rounded-[28px]"
              data-cursor="view"
              aria-label={`View details of ${p.title}`}
            >
              <ProjectMedia project={p} source="slider" className="aspect-[16/9] rounded-[28px]" parallax={0} />
            </button>
            <div className="mt-5 flex items-end justify-between gap-6">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[13px] text-mute-strong tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-[24px] md:text-[36px] font-semibold tracking-[-0.04em] leading-none">{p.title}</h3>
              </div>
              <p className="eyebrow !text-[10px] shrink-0">{p.category} · {p.year}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-5">
        <button type="button" className="glass icon-btn" onClick={() => go(-1)} aria-label="Previous slide" disabled={current === 0} data-magnetic="0.4">
          <ArrowLeft />
        </button>
        <button type="button" className="glass icon-btn" onClick={() => go(1)} aria-label="Next slide" disabled={current === projects.length - 1} data-magnetic="0.4">
          <ArrowRight />
        </button>
        <div className="flex-1 h-px bg-ink/10 relative overflow-hidden" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-full bg-ink origin-left" style={{ transform: `scaleX(${Math.max(progress, 0.02)})` }} />
        </div>
        <span className="font-mono text-[13px] tabular-nums text-mute-strong" aria-live="polite">
          {String(current + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
