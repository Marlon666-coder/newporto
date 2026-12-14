import Link from "next/link";
import { navItems } from "@/data/site-links";
import { profile } from "@/data/profile";

export default function Footer({ home = true }: { home?: boolean }) {
  return (
    <footer className="relative z-[2] mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12 pb-10">
      <div className="glass p-6 md:p-10" style={{ ["--glass-r" as string]: "32px" }}>
        <div className="grid md:grid-cols-[1.4fr_1fr_1fr] gap-10">
          <div>
            <p className="text-[clamp(44px,8vw,112px)] font-semibold tracking-[-0.07em] leading-[0.8]">MARLO</p>
            <p className="mt-4 serif-accent text-[22px] text-mute-strong">The Digital Universe</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow mb-4">Navigate</p>
            <ul className="grid grid-cols-2 gap-y-2 text-[15px]">
              {navItems.map((n) => (
                <li key={n.id}>
                  {home ? (
                    <a href={`#${n.id}`} className="hover:text-mute-strong transition-colors">{n.label}</a>
                  ) : (
                    <Link href={`/#${n.id}`} className="hover:text-mute-strong transition-colors">{n.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow mb-4">Built with</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">Next.js · TypeScript · Tailwind CSS · Three.js · GSAP · Lenis · Framer Motion</p>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-ink/[.07] flex flex-wrap items-center justify-between gap-4 text-[13px] text-mute-strong">
          <p>© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</p>
          {home ? (
            <a href="#home" className="inline-flex items-center gap-2 hover:text-ink transition-colors">Back to top ↑</a>
          ) : (
            <Link href="/" className="inline-flex items-center gap-2 hover:text-ink transition-colors">Back to the universe ↑</Link>
          )}
        </div>
      </div>
    </footer>
  );
}
