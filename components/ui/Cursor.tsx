"use client";

import { useEffect, useRef } from "react";
import { universe } from "@/lib/universe-store";

/**
 * Custom cursor: precise dot, interpolated glass ring, golden trail and contextual labels.
 *   data-cursor="hover"            → ring expands
 *   data-cursor="view"             → dark ring with "VIEW PROJECT"
 *   data-cursor="view" data-cursor-label="OPEN" → custom label
 *   data-magnetic                  → element is attracted to the pointer
 * Only active for fine pointers; touch devices keep native behaviour.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const trail = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-cursor");

    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    const trailPos = Array.from({ length: trail.current.length }, () => ({ x: -100, y: -100 }));
    let visible = false;
    let magnet: HTMLElement | null = null;
    let raf = 0;

    const setMode = (mode: string, text?: string) => {
      ring.current!.dataset.mode = mode;
      if (label.current) label.current.textContent = text ?? "VIEW\nPROJECT";
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x; ringPos.y = pos.y;
        trailPos.forEach((p) => { p.x = pos.x; p.y = pos.y; });
        root.current!.dataset.visible = "true";
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const strength = Number(magnet.dataset.magnetic) || 0.32;
        const mx = (e.clientX - (r.left + r.width / 2)) * strength;
        const my = (e.clientY - (r.top + r.height / 2)) * strength;
        magnet.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const target = t.closest<HTMLElement>("[data-cursor], a, button, [role='button'], input, textarea, select, label");
      if (!target) return setMode("default");
      const mode = target.dataset.cursor || "hover";
      setMode(mode, target.dataset.cursorLabel);
      const m = t.closest<HTMLElement>("[data-magnetic]");
      if (m !== magnet) {
        releaseMagnet();
        if (m && !reduced) {
          magnet = m;
          m.style.transition = "transform .35s cubic-bezier(.16,1,.3,1)";
        }
      }
    };
    const releaseMagnet = () => {
      if (!magnet) return;
      const m = magnet;
      m.style.transition = "transform .9s cubic-bezier(.16,1,.3,1)";
      m.style.transform = "translate3d(0,0,0)";
      magnet = null;
    };
    const onOut = (e: PointerEvent) => {
      const to = e.relatedTarget as HTMLElement | null;
      if (!to) {
        visible = false;
        root.current!.dataset.visible = "false";
        releaseMagnet();
        return;
      }
      if (magnet && !magnet.contains(to)) releaseMagnet();
    };
    const onDown = () => ring.current!.animate([{ scale: "1" }, { scale: ".82" }, { scale: "1" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });

    const loop = () => {
      const k = reduced ? 1 : 0.16;
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      dot.current!.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      ring.current!.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      let px = pos.x, py = pos.y;
      trailPos.forEach((p, i) => {
        p.x += (px - p.x) * 0.38;
        p.y += (py - p.y) * 0.38;
        const el = trail.current[i];
        const speed = Math.min(Math.hypot(pos.x - ringPos.x, pos.y - ringPos.y) / 60, 1);
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${1 - i * 0.12})`;
        el.style.opacity = String((0.55 - i * 0.08) * speed);
        px = p.x; py = p.y;
      });
      universe.focusProject = ring.current!.dataset.mode === "view";
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden="true" data-visible="false">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} ref={(el) => { if (el) trail.current[i] = el; }} className="cursor-trail" />
      ))}
      <div ref={ring} className="cursor-ring" data-mode="default">
        <span ref={label} className="cursor-label whitespace-pre">{"VIEW\nPROJECT"}</span>
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
