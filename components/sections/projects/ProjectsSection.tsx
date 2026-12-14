"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, projects } from "@/data/projects";
import { Flip, gsap } from "@/lib/gsap";
import { BEZIER } from "@/lib/motion";
import { lockScroll } from "@/lib/scroll";
import { triggerPulse } from "@/lib/universe-store";
import { GridIcon, SlidesIcon } from "@/components/ui/Icons";
import FeaturedShowcase from "./FeaturedShowcase";
import ProjectGrid from "./ProjectGrid";
import ProjectSlider from "./ProjectSlider";
import ProjectModal from "./ProjectModal";

type Open = { slug: string; source: string } | null;

export default function ProjectsSection() {
  const [filter, setFilter] = useState<string>("All");
  const [view, setView] = useState<"gallery" | "cinematic">("gallery");
  const [open, setOpen] = useState<Open>(null);
  const flipFrom = useRef<Flip.FlipState | null>(null);
  const gridFlip = useRef<Flip.FlipState | null>(null);
  const closeFlip = useRef<{ state: Flip.FlipState; id: string } | null>(null);
  const intro = useRef<HTMLDivElement>(null);
  const [curtain, setCurtain] = useState(false);

  const featured = useMemo(() => [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)), []);
  const filtered = useMemo(() => projects.filter((p) => filter === "All" || p.category === filter), [filter]);
  const openIndex = open ? projects.findIndex((p) => p.slug === open.slug) : -1;

  // ── pinned cinematic intro (desktop) / simple reveal (mobile, reduced motion)
  useEffect(() => {
    const el = intro.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 1,
          onEnter: () => triggerPulse(1),
        },
      });
      tl.fromTo(el.querySelector("[data-intro-title]"), { scale: 1.45, filter: "blur(10px)", opacity: 0.35 }, { scale: 1, filter: "blur(0px)", opacity: 1, ease: "power2.out" })
        .fromTo(el.querySelector("[data-intro-mask]"), { backgroundPosition: "100% 0%" }, { backgroundPosition: "0% 0%", ease: "none" }, 0)
        .fromTo(el.querySelectorAll("[data-intro-fade]"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.1, ease: "power2.out" }, 0.35);
    });
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      gsap.set(el.querySelector("[data-intro-mask]"), { backgroundPosition: "0% 0%" });
    });
    return () => mm.revert();
  }, []);

  // ── filter with Flip
  const changeFilter = (f: string) => {
    if (f === filter) return;
    const grid = document.querySelectorAll("#project-index [data-card]");
    if (grid.length) gridFlip.current = Flip.getState(grid);
    triggerPulse(0.5);
    setFilter(f);
  };

  // ── modal open / close with shared-element transitions
  const openProject = (slug: string, source: string) => {
    const el = document.querySelector<HTMLElement>(`[data-flip-id="${source}-${slug}"]`);
    flipFrom.current = el ? Flip.getState(el) : null;
    triggerPulse(1);
    lockScroll(true);
    setOpen({ slug, source });
  };
  const navigate = (dir: number) => {
    if (!open) return;
    const i = (openIndex + dir + projects.length) % projects.length;
    triggerPulse(0.7);
    flipFrom.current = null;
    setOpen({ slug: projects[i].slug, source: open.source });
  };
  const closeProject = (state: Flip.FlipState | null) => {
    if (open && state) closeFlip.current = { state, id: `${open.source}-${open.slug}` };
    setOpen(null);
    setCurtain(true);
    lockScroll(false);
  };
  useLayoutEffect(() => {
    if (open || !closeFlip.current) return;
    const { state, id } = closeFlip.current;
    closeFlip.current = null;
    const target = document.querySelector<HTMLElement>(`[data-flip-id="${id}"]`);
    if (!target) return;
    const r = target.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    Flip.from(state, { targets: target, duration: 0.95, ease: "expo.inOut", scale: true, zIndex: 90 });
  }, [open]);

  return (
    <section id="projects" data-scene="2" aria-labelledby="projects-title" className="relative outline-none">
      {/* intro scene */}
      <div ref={intro} className="relative min-h-[100svh] flex flex-col items-center justify-center text-center px-5 py-28">
        <p className="eyebrow mb-8" data-intro-fade data-reveal>02 — Project Universe</p>
        <h2 id="projects-title" data-intro-title className="will-change-transform">
          <span
            data-intro-mask
            className="block text-[15vw] lg:text-[11.5vw] font-semibold tracking-[-0.06em] leading-[0.84] bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(90deg, #171717 0%, #171717 48%, #b9bdc5 52%, #d9dce2 100%)",
              backgroundSize: "220% 100%",
              backgroundPosition: "100% 0%",
              WebkitBackgroundClip: "text",
            }}
          >
            MY <span className="serif-accent font-normal tracking-[-0.03em]">Digital</span>
            <br />
            UNIVERSE
          </span>
        </h2>
        <p className="mt-10 max-w-[38ch] text-[18px] md:text-[22px] leading-[1.4] text-ink-soft" data-intro-fade data-reveal>
          A collection of ideas transformed into functional digital experiences.
        </p>
        <div className="mt-8 flex gap-2" data-intro-fade data-reveal>
          <span className="glass chip">{String(projects.length).padStart(2, "0")} Projects</span>
          <span className="glass chip">{String(categories.length - 1).padStart(2, "0")} Categories</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12 pb-28 md:pb-40">
        {/* featured */}
        <div className="flex items-center gap-4 mb-10" data-reveal>
          <span className="eyebrow">Featured</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>
        <div data-reveal>
          <FeaturedShowcase list={featured} onOpen={openProject} />
        </div>

        {/* index toolbar */}
        <div id="project-index" className="mt-28 md:mt-40 scroll-mt-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12" data-reveal>
            <div>
              <p className="eyebrow">Index</p>
              <h3 className="mt-3 text-[40px] md:text-[56px] font-semibold tracking-[-0.05em] leading-none">All projects</h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
              <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button key={c} type="button" className="glass chip" aria-pressed={filter === c} onClick={() => changeFilter(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <div role="tablist" aria-label="Display mode" className="glass glass-pill flex p-1 self-start">
                {([
                  ["gallery", "Gallery", <GridIcon key="g" />],
                  ["cinematic", "Cinematic", <SlidesIcon key="s" />],
                ] as const).map(([v, label, icon]) => (
                  <button
                    key={v}
                    role="tab"
                    type="button"
                    aria-selected={view === v}
                    aria-controls="project-view"
                    onClick={() => { setView(v); triggerPulse(0.6); }}
                    className={`relative flex items-center gap-2 h-9 px-4 rounded-full text-[13px] font-medium transition-colors ${view === v ? "text-white" : "text-mute-strong hover:text-ink"}`}
                  >
                    {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                    <span className="relative flex items-center gap-2">{icon}{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div id="project-view" role="tabpanel" aria-label={view === "gallery" ? "Gallery view" : "Cinematic view"}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: BEZIER.out } }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", transition: { duration: 0.35 } }}
              >
                {view === "gallery" ? (
                  <ProjectGrid projects={projects} filter={filter} flipState={gridFlip} onOpen={openProject} />
                ) : (
                  <ProjectSlider key={filter} projects={filtered} onOpen={openProject} />
                )}
              </motion.div>
            </AnimatePresence>
            <p className="sr-only" aria-live="polite">{filtered.length} projects shown</p>
          </div>
        </div>
      </div>

      {open && openIndex >= 0 && (
        <ProjectModal
          project={projects[openIndex]}
          index={openIndex}
          total={projects.length}
          source={open.source}
          flipFrom={flipFrom.current}
          onClose={closeProject}
          onNavigate={navigate}
        />
      )}
      {curtain && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[65] pointer-events-none bg-[rgba(243,244,246,.62)] backdrop-blur-xl"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0, transition: { duration: 0.7, ease: BEZIER.out } }}
          onAnimationComplete={() => setCurtain(false)}
        />
      )}
    </section>
  );
}
