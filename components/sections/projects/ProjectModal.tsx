"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/data/projects";
import { Flip, gsap } from "@/lib/gsap";
import { ArrowLeft, ArrowRight, ArrowUpRight, Close } from "@/components/ui/Icons";
import ProjectMedia from "./ProjectMedia";
import ProjectDetailBody from "./ProjectDetailBody";

type Props = {
  project: Project;
  index: number;
  total: number;
  source: string;
  flipFrom: Flip.FlipState | null;
  onClose: (state: Flip.FlipState | null) => void;
  onNavigate: (dir: number) => void;
};

/**
 * Glass detail panel. The screenshot flies in from the card that opened it (GSAP Flip shared element),
 * and flies back on close. Focus is trapped while open and restored afterwards.
 */
export default function ProjectModal({ project, index, total, source, flipFrom, onClose, onNavigate }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const mediaWrap = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = root.current!;
    const media = mediaWrap.current!.querySelector<HTMLElement>(".media")!;
    if (first.current) {
      first.current = false;
      gsap.fromTo(r.querySelector("[data-overlay]"), { opacity: 0 }, { opacity: 1, duration: reduce ? 0.2 : 0.6, ease: "power2.out" });
      gsap.fromTo(panel.current, { opacity: 0 }, { opacity: 1, duration: reduce ? 0.2 : 0.5 });
      if (flipFrom && !reduce) {
        Flip.from(flipFrom, { targets: media, duration: 1.05, ease: "expo.inOut", scale: true, zIndex: 80 });
      } else {
        gsap.fromTo(media, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.8 });
      }
      gsap.fromTo(r.querySelectorAll("[data-stagger]"), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, stagger: 0.07, delay: reduce ? 0 : 0.45, ease: "expo.out" });
    } else {
      gsap.fromTo(media, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.8, ease: "expo.out" });
      gsap.fromTo(r.querySelectorAll("[data-stagger]"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" });
      panel.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 });
    }
  }, [project.slug, flipFrom]);

  // focus trap + keyboard
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const p = panel.current!;
    p.querySelector<HTMLElement>("[data-close]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
      if (e.key === "Tab") {
        const f = Array.from(p.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])"));
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    const media = mediaWrap.current?.querySelector<HTMLElement>(".media");
    onClose(media ? Flip.getState(media) : null);
  };

  return createPortal(
    <div ref={root} className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
      <div data-overlay className="absolute inset-0 bg-[rgba(243,244,246,.62)] backdrop-blur-xl" onClick={close} />
      <div
        ref={panel}
        className="glass glass-strong absolute inset-2 sm:inset-5 lg:inset-y-6 lg:inset-x-[max(24px,calc((100vw-1280px)/2))] overflow-hidden flex flex-col"
        style={{ ["--glass-r" as string]: "32px" }}
      >
        <div className="flex items-center justify-between gap-4 px-5 sm:px-8 h-[68px] shrink-0 border-b border-ink/[.06]">
          <span className="eyebrow tabular-nums">
            Project {String(index + 1).padStart(2, "0")} <span className="text-ink/25">/ {String(total).padStart(2, "0")}</span>
          </span>
          <div className="flex items-center gap-2">
            <button type="button" className="glass icon-btn !w-10 !h-10" onClick={() => onNavigate(-1)} aria-label="Previous project">
              <ArrowLeft />
            </button>
            <button type="button" className="glass icon-btn !w-10 !h-10" onClick={() => onNavigate(1)} aria-label="Next project">
              <ArrowRight />
            </button>
            <button type="button" data-close className="ml-2 flex items-center gap-2 h-10 pl-4 pr-3 rounded-full bg-ink text-white text-[13px] font-medium" onClick={close}>
              Close <Close />
            </button>
          </div>
        </div>
        <div data-scroll data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8 pb-10">
          <div ref={mediaWrap} className="pt-5 sm:pt-8">
            <ProjectMedia key={project.slug} project={project} source={source} className="aspect-[16/9] rounded-[24px]" eager parallax={10} />
          </div>
          <div className="mt-10 md:mt-14" data-stagger>
            <ProjectDetailBody project={project} headingId="project-modal-title" />
          </div>
          <div className="mt-12 pt-6 border-t border-ink/[.06] flex flex-wrap items-center justify-between gap-4" data-stagger>
            <Link href={`/projects/${project.slug}/`} className="inline-flex items-center gap-2 text-[14px] font-medium border-b border-ink/20 pb-1 hover:border-ink">
              Open the project page <ArrowUpRight />
            </Link>
            <span className="text-[12px] text-mute-strong">Esc to close · ← → to browse</span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
