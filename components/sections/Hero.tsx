"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/data/profile";
import SplitText from "@/components/animations/SplitText";
import Glass from "@/components/ui/Glass";
import { GlassButton } from "@/components/ui/Button";
import { ArrowDown, ArrowRight } from "@/components/ui/Icons";
import { gsap } from "@/lib/gsap";
import { universe } from "@/lib/universe-store";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fades = el.querySelectorAll<HTMLElement>("[data-hero-fade]");
    if (reduce) {
      gsap.set(fades, { opacity: 1, y: 0 });
      return;
    }
    gsap.set(fades, { opacity: 0, y: 24 });
    const play = () =>
      gsap.to(fades, { opacity: 1, y: 0, duration: 1.4, ease: "expo.out", stagger: 0.08, delay: 0.55 });
    const w = window as Window & { __introDone?: boolean };
    if (w.__introDone || !document.querySelector(".preloader")) play();
    else window.addEventListener("intro:done", play, { once: true });

    // floating UI parallax (depth-based, follows the pointer)
    const floaters = el.querySelectorAll<HTMLElement>("[data-depth]");
    const setters = Array.from(floaters).map((f) => ({
      x: gsap.quickTo(f, "x", { duration: 1.6, ease: "power3.out" }),
      y: gsap.quickTo(f, "y", { duration: 1.6, ease: "power3.out" }),
      d: Number(f.dataset.depth),
    }));
    let raf = 0;
    const loop = () => {
      const { nx, ny, active } = universe.pointer;
      if (active) setters.forEach((s) => { s.x(nx * s.d * 26); s.y(-ny * s.d * 18); });
      raf = requestAnimationFrame(loop);
    };
    if (window.matchMedia("(pointer: fine)").matches) raf = requestAnimationFrame(loop);

    // scroll-out: typography drifts up and softens as the scene changes
    const tween = gsap.to(el.querySelector("[data-hero-content]"), {
      yPercent: -14,
      opacity: 0.15,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("intro:done", play);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section
      id="home"
      ref={ref}
      data-scene="0"
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] flex flex-col outline-none"
    >
      <div data-hero-content className="relative flex-1 flex flex-col mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-12 pt-28 pb-24 md:pt-32">
        {/* top meta row */}
        <div className="flex items-start justify-between gap-6" data-hero-fade>
          <p className="eyebrow">Marlo — The Digital Universe</p>
          <p className="eyebrow text-right hidden sm:block">
            Portfolio
            <br />© {new Date().getFullYear()}
          </p>
        </div>

        <div className="flex-1 flex flex-col justify-end md:justify-center mt-[38vh] md:mt-0">
          <h1 id="hero-title" className="relative">
            <SplitText
              text={profile.firstName}
              by="chars"
              trigger="load"
              delay={0.05}
              className="display block text-[25vw] md:text-[19vw] xl:text-[17.5rem] -ml-[0.06em]"
            />
            <span className="mt-3 md:mt-5 flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <SplitText
                text={profile.lastName}
                by="words"
                trigger="load"
                delay={0.35}
                className="text-[9.4vw] md:text-[4.4vw] xl:text-[4.2rem] font-semibold tracking-[-0.045em] leading-[0.95]"
              />
              <span className="hidden md:inline-block h-px w-16 bg-ink/30 translate-y-[-0.6em]" aria-hidden="true" data-hero-fade />
              <span className="flex flex-col" data-hero-fade>
                <span className="serif-accent text-[26px] md:text-[34px] leading-none">{profile.role}</span>
                <span className="text-[14px] md:text-[15px] text-mute-strong mt-1.5">{profile.tagline}</span>
              </span>
            </span>
          </h1>

          <div className="mt-8 md:mt-12 grid md:grid-cols-[minmax(0,1fr)_auto] gap-8 items-end">
            <p className="max-w-[30ch] text-[22px] md:text-[28px] leading-[1.15] tracking-[-0.02em] text-ink-soft text-balance" data-hero-fade>
              “{profile.headline}”
            </p>
            <div className="flex flex-wrap gap-3" data-hero-fade>
              <GlassButton href="#about" variant="dark" icon={<ArrowDown />}>
                Explore My Universe
              </GlassButton>
              <GlassButton href="#projects" icon={<ArrowRight />}>
                Discover My Projects
              </GlassButton>
            </div>
          </div>
        </div>

        {/* floating spatial UI */}
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          <div className="absolute right-[9%] top-[22%]" data-depth="1.2">
            <Glass className="float-slow chip !h-11 !px-4 gap-2.5" radius={999}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#c8a24a] shadow-[0_0_10px_2px_rgba(230,208,156,.9)]" />
              Computer Science · BINUS University
            </Glass>
          </div>
          <div className="absolute right-[30%] top-[17%]" data-depth="0.6">
            <Glass className="float-slower chip !h-10" radius={999}>
              Web · Creative Development
            </Glass>
          </div>
          <div className="absolute right-[5%] bottom-[30%]" data-depth="1.6">
            <Glass className="float-slower p-4 w-[220px]" radius={22}>
              <p className="eyebrow !text-[9.5px]">Currently exploring</p>
              <p className="mt-2 text-[14px] font-medium leading-snug">Spatial interfaces, WebGL &amp; motion on the web</p>
              <div className="mt-3 flex gap-1.5">
                <span className="tag">Three.js</span>
                <span className="tag">GSAP</span>
              </div>
            </Glass>
          </div>
        </div>
      </div>

      {/* scroll indicator */}
      <a
        href="#about"
        className="absolute left-1/2 -translate-x-1/2 bottom-6 flex flex-col items-center gap-3"
        data-hero-fade
        aria-label="Scroll to the About section"
      >
        <span className="scroll-indicator relative w-[26px] h-[42px] rounded-full glass overflow-hidden" style={{ ["--glass-r" as string]: "999px" }}>
          <span className="absolute left-1/2 top-2 -ml-[2px] w-[4px] h-[9px] rounded-full bg-ink" />
        </span>
        <span className="eyebrow !text-[9.5px]">Scroll</span>
      </a>
    </section>
  );
}
