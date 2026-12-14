"use client";

import { useEffect, useRef } from "react";
import { journey } from "@/data/journey";
import SplitText from "@/components/animations/SplitText";
import Glass from "@/components/ui/Glass";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function Journey() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const line = el.querySelector<HTMLElement>("[data-line]")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.fromTo(
      line,
      { scaleY: reduce ? 1 : 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 65%", end: "bottom 65%", scrub: reduce ? false : 0.6 } }
    );
    const dots = Array.from(el.querySelectorAll<HTMLElement>(".timeline-dot"));
    const triggers = dots.map((d) =>
      ScrollTrigger.create({
        trigger: d,
        start: "top 65%",
        onEnter: () => (d.dataset.active = "true"),
        onLeaveBack: () => (d.dataset.active = "false"),
      })
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <section id="journey" data-scene="4" aria-labelledby="journey-title" className="relative py-28 md:py-40 outline-none">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 mb-12 md:mb-16" data-reveal>
          <span className="eyebrow">04 — Journey &amp; Achievements</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>
        <div className="grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-14 lg:gap-24">
          <div className="lg:sticky lg:top-32 self-start">
            <SplitText
              as="h2"
              id="journey-title"
              text="Every step, a new dimension."
              className="text-[46px] sm:text-[64px] xl:text-[84px] font-semibold tracking-[-0.055em] leading-[0.9] text-balance"
            />
            <p className="mt-8 text-[17px] md:text-[19px] leading-[1.55] text-ink-soft max-w-[38ch]" data-reveal>
              Education, projects and milestones that shaped how I build. This timeline grows with every chapter.
            </p>
          </div>

          <ol ref={ref} className="relative pl-10 md:pl-14">
            <span className="absolute left-[11px] md:left-[15px] top-2 bottom-2 w-px bg-ink/10" aria-hidden="true" />
            <span
              data-line
              className="timeline-line absolute left-[11px] md:left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-[#c8a24a] via-[#e6d09c] to-ink/40"
              aria-hidden="true"
            />
            {journey.map((j, i) => (
              <li key={i} className="relative pb-8 md:pb-10 last:pb-0" data-reveal style={{ ["--d" as string]: `${i * 0.04}s` }}>
                <span
                  className="timeline-dot absolute -left-10 md:-left-14 top-7 ml-[5px] md:ml-[9px] w-[13px] h-[13px] rounded-full bg-white ring-1 ring-ink/15 transition-all duration-700"
                  data-active="false"
                  aria-hidden="true"
                />
                <Glass className="p-6 md:p-8" radius={26}>
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="glass chip !h-8 font-mono tabular-nums">{j.date}</span>
                    <span className="tag">{j.kind}</span>
                    {j.placeholder && <span className="tag tag-gold">Placeholder — edit data/journey.ts</span>}
                  </div>
                  <h3 className="text-[22px] md:text-[26px] font-semibold tracking-[-0.03em] leading-tight">{j.title}</h3>
                  {j.org && <p className="text-[14px] text-mute-strong mt-1">{j.org}</p>}
                  <p className="mt-3 text-[15.5px] leading-[1.6] text-ink-soft">{j.description}</p>
                </Glass>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
