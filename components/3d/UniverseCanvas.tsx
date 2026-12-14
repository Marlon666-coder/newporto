"use client";

import { useEffect, useRef, useState } from "react";
import { detectTier, hasWebGL, prefersReducedMotion } from "@/lib/motion";
import type { UniverseHandle } from "./engine";
import StaticUniverse from "./StaticUniverse";

/**
 * The single, fixed WebGL layer that every section lives inside.
 * The heavy engine (three.js + shaders) is loaded with a dynamic import after hydration,
 * and a lightweight CSS universe is shown underneath until (or instead of) it is ready.
 */
export default function UniverseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    if (!hasWebGL()) {
      setState("fallback");
      return;
    }
    let handle: UniverseHandle | null = null;
    let cancelled = false;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => handle?.setReducedMotion(mq.matches);

    const start = () =>
      import("./engine")
        .then(({ createUniverse }) => {
          if (cancelled || !canvasRef.current) return;
          try {
            handle = createUniverse(canvasRef.current, {
              tier: detectTier(),
              reducedMotion: prefersReducedMotion(),
              onReady: () => {
                if (!cancelled) {
                  setState("ready");
                  window.dispatchEvent(new CustomEvent("universe:ready"));
                }
              },
              onContextLost: () => setState("fallback"),
            });
            mq.addEventListener("change", onMq);
          } catch (err) {
            console.warn("[universe] WebGL unavailable, using fallback", err);
            setState("fallback");
          }
        })
        .catch(() => setState("fallback"));

    // let the first paint & hero typography win, then boot the 3D layer
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (idle) idle(start, { timeout: 600 });
    else setTimeout(start, 120);

    return () => {
      cancelled = true;
      mq.removeEventListener("change", onMq);
      handle?.dispose();
    };
  }, []);

  return (
    <div aria-hidden="true" className="universe-layer">
      <StaticUniverse dim={state === "ready"} />
      {state !== "fallback" && (
        <canvas ref={canvasRef} className="universe-canvas" data-state={state} />
      )}
    </div>
  );
}
