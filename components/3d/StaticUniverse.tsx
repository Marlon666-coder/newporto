/**
 * CSS-only universe used while WebGL boots, and as the permanent fallback on devices
 * without WebGL. Same palette and composition: glass sphere, light shafts, gold dust.
 */
const DUST = Array.from({ length: 46 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return { left: r(1) * 100, top: r(2) * 100, size: 1.5 + r(3) * 3.5, delay: r(4) * -12, dur: 10 + r(5) * 14, o: 0.35 + r(6) * 0.5 };
});

export default function StaticUniverse({ dim = false }: { dim?: boolean }) {
  return (
    <div className="static-universe" data-dim={dim}>
      <div className="su-glow" />
      <div className="su-rays">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} style={{ ["--i" as string]: i }} />
        ))}
      </div>
      <div className="su-sphere" />
      <div className="su-dust">
        {DUST.map((d, i) => (
          <span
            key={i}
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              opacity: d.o,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.dur}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
