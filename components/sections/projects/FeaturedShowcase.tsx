"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Project } from "@/data/projects";
import Glass from "@/components/ui/Glass";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "@/components/ui/Icons";
import { BEZIER } from "@/lib/motion";
import { triggerPulse } from "@/lib/universe-store";
import ProjectMedia from "./ProjectMedia";
import ProjectLinks from "./ProjectLinks";
import { SampleBadge } from "./ProjectFacts";

/** Display mode 1 — large featured project with cinematic wipe transitions and prev / next navigation. */
export default function FeaturedShowcase({ list, onOpen }: { list: Project[]; onOpen: (slug: string, source: string) => void }) {
  const [[index, dir], setIndex] = useState<[number, number]>([0, 1]);
  const p = list[index];
  const touch = useRef<number | null>(null);

  const go = (d: number) => {
    triggerPulse(0.8);
    setIndex(([i]) => [(i + d + list.length) % list.length, d]);
  };

  return (
    <div
      className="relative grid lg:grid-cols-12 gap-6 lg:gap-0 items-center"
      onPointerDown={(e) => (touch.current = e.pointerType === "touch" ? e.clientX : null)}
      onPointerUp={(e) => {
        if (touch.current === null) return;
        const dx = e.clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
      aria-roledescription="carousel"
      aria-label="Featured projects"
    >
      {/* media */}
      <div className="lg:col-span-8 relative">
        <button
          type="button"
          className="block w-full text-left rounded-[26px]"
          onClick={() => onOpen(p.slug, "featured")}
          data-cursor="view"
          aria-label={`View details of ${p.title}`}
        >
          <Glass className="p-2.5 md:p-3" radius={30}>
            <div className="relative aspect-[16/10] rounded-[22px] overflow-hidden bg-fog">
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={p.slug}
                  custom={dir}
                  className="absolute inset-0"
                  initial={{ clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)", scale: 1.12 }}
                  animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1, transition: { duration: 1.2, ease: BEZIER.inOut } }}
                  exit={{ opacity: 0.6, scale: 0.97, transition: { duration: 1.2, ease: BEZIER.inOut } }}
                >
                  <ProjectMedia project={p} source="featured" className="!absolute inset-0 !rounded-none h-full" eager={index === 0} />
                </motion.div>
              </AnimatePresence>
            </div>
          </Glass>
        </button>
      </div>

      {/* glass information panel */}
      <div className="lg:col-span-5 lg:col-start-8 lg:-ml-10 relative z-10">
        <Glass strong refract className="p-6 sm:p-8 md:p-10" radius={30} aria-live="polite">
          <div className="flex items-center justify-between">
            <span className="eyebrow tabular-nums">
              {String(index + 1).padStart(2, "0")} <span className="text-ink/25">/ {String(list.length).padStart(2, "0")}</span>
            </span>
            <div className="flex gap-2">
              <button type="button" className="glass icon-btn !w-11 !h-11" onClick={() => go(-1)} aria-label="Previous project" data-magnetic="0.4">
                <ArrowLeft />
              </button>
              <button type="button" className="glass icon-btn !w-11 !h-11" onClick={() => go(1)} aria-label="Next project" data-magnetic="0.4">
                <ArrowRight />
              </button>
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.slug}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: BEZIER.out, delay: 0.2 } }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.3 } }}
            >
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="tag">{p.category}</span>
                <span className="tag tabular-nums">{p.year}</span>
                <SampleBadge project={p} />
              </div>
              <h3 className="mt-4 text-[34px] md:text-[44px] font-semibold tracking-[-0.045em] leading-[0.98] text-balance">{p.title}</h3>
              <p className="mt-4 text-[16px] leading-[1.6] text-ink-soft">{p.description}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
                {p.technologies.map((t) => (
                  <li key={t} className="tag">{t}</li>
                ))}
              </ul>
              <div className="mt-7">
                <ProjectLinks project={p} compact />
              </div>
              <button
                type="button"
                className="mt-6 inline-flex items-center gap-2 text-[14px] font-medium border-b border-ink/20 pb-1 hover:border-ink transition-colors"
                onClick={() => onOpen(p.slug, "featured")}
              >
                Explore the full project <ArrowUpRight />
              </button>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex gap-1.5" aria-hidden="true">
            {list.map((x, i) => (
              <span key={x.slug} className={`h-[3px] rounded-full transition-all duration-700 ${i === index ? "w-8 bg-ink" : "w-3 bg-ink/15"}`} />
            ))}
          </div>
        </Glass>
      </div>
    </div>
  );
}
