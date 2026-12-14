"use client";

import { useEffect, useRef } from "react";
import { skills } from "@/data/skills";
import SplitText from "@/components/animations/SplitText";
import Glass from "@/components/ui/Glass";

const GROUPS = ["Languages", "Frameworks", "Motion & 3D", "Workflow", "Design"] as const;

export default function Skills() {
  const grid = useRef<HTMLUListElement>(null);

  // per-tile 3D tilt toward the pointer
  useEffect(() => {
    const el = grid.current!;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>(".tile");
      if (!tile) return;
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const inner = tile.querySelector<HTMLElement>(".tile-inner")!;
      inner.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
      inner.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
    };
    const onOut = (e: PointerEvent) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>(".tile");
      if (tile && !tile.contains(e.relatedTarget as Node)) {
        const inner = tile.querySelector<HTMLElement>(".tile-inner")!;
        inner.style.setProperty("--rx", "0deg");
        inner.style.setProperty("--ry", "0deg");
      }
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerout", onOut);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerout", onOut);
    };
  }, []);

  return (
    <section id="skills" data-scene="3" aria-labelledby="skills-title" className="relative py-28 md:py-40 outline-none">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 mb-12 md:mb-16" data-reveal>
          <span className="eyebrow">03 — Technology &amp; Skills</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] gap-8 items-end mb-14 md:mb-20">
          <SplitText
            as="h2"
            id="skills-title"
            text="TOOLS BEHIND THE UNIVERSE."
            className="text-[46px] sm:text-[72px] xl:text-[104px] font-semibold tracking-[-0.055em] leading-[0.88]"
          />
          <p className="text-[17px] md:text-[19px] leading-[1.55] text-ink-soft max-w-[42ch] lg:justify-self-end" data-reveal>
            The languages, frameworks and tools I use to design, build and animate on the web — grouped by what they do, not ranked by a made-up percentage.
          </p>
        </div>

        {/* spatial technology interface */}
        <Glass className="p-3 sm:p-5 md:p-8" radius={40} data-reveal="scale">
          <div className="flex items-center justify-between px-2 pb-5 md:pb-7">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-ink/15" />
              <span className="w-2.5 h-2.5 rounded-full bg-ink/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-ink/[.06]" />
            </div>
            <span className="eyebrow !text-[10px]">{skills.length} tools · {GROUPS.length} disciplines</span>
          </div>
          <ul ref={grid} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 [perspective:1100px]">
            {skills.map((s, i) => (
              <li
                key={s.name}
                className="tile tile-float"
                style={{ ["--delay" as string]: `${-(i * 0.73) % 7}s`, ["--dur" as string]: `${6.5 + (i % 4)}s`, ["--brand" as string]: s.hex }}
              >
                <div className="tile-inner">
                  <Glass className="relative flex flex-col justify-between aspect-[5/4] sm:aspect-[4/3] p-4 md:p-6 overflow-hidden" radius={26}>
                    <span className="eyebrow !text-[9.5px] !tracking-[.18em]">{s.group}</span>
                    <svg viewBox="0 0 24 24" className="tile-logo w-10 h-10 md:w-12 md:h-12 text-ink self-center" fill="currentColor" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                    <span className="text-[15px] md:text-[17px] font-semibold tracking-[-0.02em]">{s.name}</span>
                    <span
                      className="pointer-events-none absolute -right-10 -bottom-10 w-32 h-32 rounded-full opacity-0 transition-opacity duration-700 [.tile:hover_&]:opacity-100"
                      style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--brand) 22%, transparent), transparent)" }}
                      aria-hidden="true"
                    />
                  </Glass>
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-6 md:mt-8 flex flex-wrap gap-2 px-1" aria-label="Disciplines">
            {GROUPS.map((g) => (
              <li key={g} className="tag">{g}</li>
            ))}
          </ul>
        </Glass>
      </div>
    </section>
  );
}
