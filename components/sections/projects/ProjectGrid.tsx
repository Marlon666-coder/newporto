"use client";

import { useLayoutEffect, useRef } from "react";
import type { Project } from "@/data/projects";
import { Flip, gsap } from "@/lib/gsap";
import { ArrowUpRight } from "@/components/ui/Icons";
import ProjectMedia from "./ProjectMedia";
import { SampleBadge } from "./ProjectFacts";

/**
 * Display mode 2 — editorial two-column gallery.
 * Category changes are animated with GSAP Flip (cards glide to their new positions,
 * leaving cards scale away, entering cards bloom in).
 */
export default function ProjectGrid({
  projects,
  filter,
  flipState,
  onOpen,
}: {
  projects: Project[];
  filter: string;
  flipState: React.RefObject<Flip.FlipState | null>;
  onOpen: (slug: string, source: string) => void;
}) {
  const ref = useRef<HTMLUListElement>(null);
  let visibleIndex = -1;

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !ref.current) return;
    flipState.current = null;
    Flip.from(state, {
      targets: ref.current.querySelectorAll("[data-card]"),
      duration: 0.95,
      ease: "expo.inOut",
      absolute: true,
      stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.9, delay: 0.25, ease: "expo.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.5, ease: "power2.in" }),
    });
  }, [filter, flipState]);

  return (
    <ul ref={ref} className="grid md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-14 md:gap-y-16">
      {projects.map((p) => {
        const show = filter === "All" || p.category === filter;
        if (show) visibleIndex++;
        const offset = show && visibleIndex % 2 === 1;
        return (
          <li
            key={p.slug}
            data-card
            data-flip-id={`card-${p.slug}`}
            hidden={!show}
            className={offset ? "md:mt-24" : ""}
          >
            <article className="group">
              <button
                type="button"
                onClick={() => onOpen(p.slug, "grid")}
                className="block w-full text-left rounded-[24px]"
                data-cursor="view"
                aria-label={`View details of ${p.title}`}
              >
                <div className="relative">
                  <ProjectMedia project={p} source="grid" className="aspect-[16/11] rounded-[24px]" />
                  {/* glass overlay */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-700 [transition-timing-function:cubic-bezier(.16,1,.3,1)]">
                    <div className="glass glass-strong flex items-center justify-between gap-3 px-4 py-3" style={{ ["--glass-r" as string]: "18px" }}>
                      <span className="flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 3).map((t) => (
                          <span key={t} className="tag !bg-white/70">{t}</span>
                        ))}
                      </span>
                      <span className="grid place-items-center w-9 h-9 rounded-full bg-ink text-white shrink-0">
                        <ArrowUpRight />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
              <div className="mt-5 flex items-start justify-between gap-6">
                <div>
                  <h3 className="text-[24px] md:text-[28px] font-semibold tracking-[-0.035em] leading-tight">{p.title}</h3>
                  <p className="mt-2 text-[15px] text-mute-strong max-w-[46ch] line-clamp-2">{p.description}</p>
                  <div className="mt-3"><SampleBadge project={p} /></div>
                </div>
                <div className="text-right shrink-0">
                  <p className="eyebrow !text-[10px]">{p.category}</p>
                  <p className="text-[13px] text-mute-strong font-mono mt-1">{p.year}</p>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
