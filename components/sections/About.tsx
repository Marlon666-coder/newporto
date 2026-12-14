"use client";

import { useEffect, useRef } from "react";
import { profile } from "@/data/profile";
import { asset } from "@/lib/site";
import SplitText from "@/components/animations/SplitText";
import Glass from "@/components/ui/Glass";
import { gsap } from "@/lib/gsap";

function ProfileFrame() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const inner = el.querySelector<HTMLElement>("[data-tilt]")!;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rx = gsap.quickTo(inner, "rotationX", { duration: 1.2, ease: "power3.out" });
    const ry = gsap.quickTo(inner, "rotationY", { duration: 1.2, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * 16);
      ry(x * 20);
      el.style.setProperty("--fx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--fy", `${(y + 0.5) * 100}%`);
    };
    const onLeave = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[460px] [perspective:1200px]" data-reveal="scale">
      <div data-tilt className="relative aspect-[4/5] [transform-style:preserve-3d]">
        {/* back plate */}
        <Glass className="absolute inset-0 [transform:translateZ(-40px)_scale(1.04)]" radius={36} />
        {/* photo */}
        <div className="absolute inset-[14px] rounded-[26px] overflow-hidden [transform:translateZ(0px)] bg-[linear-gradient(160deg,#f6f2ea,#e4e7ec)]">
          {profile.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(profile.photo)} alt={`Portrait of ${profile.fullName}`} className="w-full h-full object-cover" />
          ) : (
            <div className="relative w-full h-full grid place-items-center">
              <div className="absolute inset-0 bg-[radial-gradient(420px_circle_at_30%_20%,#fff,transparent_60%)]" />
              <div className="relative text-center">
                <span className="block text-[92px] font-semibold tracking-[-0.07em] leading-none text-ink/85">MRV</span>
                <span className="eyebrow mt-4 block">Profile photo placeholder</span>
                <span className="block text-[12px] text-mute-strong mt-1">public/images/profile.jpg</span>
              </div>
            </div>
          )}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-soft-light"
            style={{ background: "radial-gradient(500px circle at var(--fx,30%) var(--fy,20%), rgba(255,255,255,.7), transparent 55%)" }}
          />
        </div>
        {/* front glass sheet */}
        <div className="absolute inset-[14px] rounded-[26px] pointer-events-none [transform:translateZ(36px)] shadow-[inset_0_1px_0_rgba(255,255,255,.9),inset_0_0_0_1px_rgba(255,255,255,.45)] bg-[linear-gradient(125deg,rgba(255,255,255,.38)_0%,rgba(255,255,255,0)_32%,rgba(255,255,255,0)_70%,rgba(255,255,255,.22)_100%)]" />
        {/* floating labels */}
        <Glass className="absolute left-2 sm:-left-6 bottom-16 px-4 py-3 [transform:translateZ(80px)]" radius={18}>
          <p className="eyebrow !text-[9.5px]">Studying</p>
          <p className="text-[14px] font-semibold mt-1">Computer Science</p>
        </Glass>
        <Glass className="absolute right-2 sm:-right-5 top-12 chip !h-10 [transform:translateZ(110px)]" radius={999}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#c8a24a]" /> BINUS University
        </Glass>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" data-scene="1" aria-labelledby="about-title" className="relative py-28 md:py-40 outline-none">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 mb-12 md:mb-20" data-reveal>
          <span className="eyebrow">01 — The Creator</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>

        <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-14 lg:gap-24 items-start">
          <div className="lg:sticky lg:top-28">
            <ProfileFrame />
          </div>

          <div>
            <SplitText
              as="h2"
              id="about-title"
              text="Behind Every Digital Experience, There's an Idea."
              className="text-[44px] sm:text-[60px] xl:text-[78px] font-semibold tracking-[-0.05em] leading-[0.95] text-balance"
            />
            <p className="mt-8 md:mt-10 max-w-[56ch] text-[18px] md:text-[20px] leading-[1.55] text-ink-soft text-pretty" data-reveal>
              {profile.intro}
            </p>

            <div className="mt-12 grid sm:grid-cols-2 gap-4">
              <Glass className="p-6 md:p-7" data-reveal style={{ ["--d" as string]: ".05s" }}>
                <p className="eyebrow">Education</p>
                <p className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">{profile.education.school}</p>
                <p className="text-mute-strong mt-1">{profile.education.program}</p>
                <p className="mt-4 text-[13px] text-mute-strong font-mono">{profile.education.period}</p>
              </Glass>
              <Glass className="p-6 md:p-7" data-reveal style={{ ["--d" as string]: ".12s" }}>
                <p className="eyebrow">Development interests</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {profile.interests.map((i) => (
                    <li key={i} className="tag">{i}</li>
                  ))}
                </ul>
              </Glass>
              <Glass className="p-6 md:p-8 sm:col-span-2" data-reveal style={{ ["--d" as string]: ".18s" }}>
                <p className="eyebrow">Creative philosophy</p>
                <p className="mt-4 serif-accent text-[26px] md:text-[32px] leading-[1.15] text-ink text-balance">“{profile.philosophy}”</p>
              </Glass>
              <Glass className="p-6 md:p-7 sm:col-span-2" data-reveal style={{ ["--d" as string]: ".24s" }}>
                <p className="eyebrow">Personal journey</p>
                <p className="mt-4 text-[16px] leading-[1.6] text-ink-soft">{profile.journey}</p>
              </Glass>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
