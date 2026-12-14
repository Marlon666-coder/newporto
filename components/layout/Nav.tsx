"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navItems } from "@/data/site-links";
import { BEZIER } from "@/lib/motion";
import { lockScroll, scrollToId } from "@/lib/scroll";
import SoundToggle from "@/components/ui/SoundToggle";

export default function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // active section indicator
  useEffect(() => {
    if (!isHome) return;
    const els = navItems.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  // hide on fast downward scroll, show on upward
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 400);
        last = y;
      }
    };
    // reveal when the pointer approaches the top edge
    const onMove = (e: PointerEvent) => {
      if (e.clientY < 90) setHidden(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const NavLink = ({ id, label, className, onClick }: { id: string; label: string; className: string; onClick?: () => void }) =>
    isHome ? (
      <a href={href(id)} className={className} onClick={onClick} aria-current={active === id ? "true" : undefined}>
        {label}
      </a>
    ) : (
      <Link href={href(id)} className={className} onClick={onClick}>
        {label}
      </Link>
    );

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className="fixed top-4 inset-x-0 z-50 flex justify-center px-4 transition-transform duration-700 pointer-events-none [&>*]:pointer-events-auto"
        style={{ transform: hidden && !open ? "translateY(-140%)" : "none", transitionTimingFunction: "cubic-bezier(.16,1,.3,1)" }}
      >
        <nav aria-label="Primary" className="glass glass-pill glass-refract flex items-center gap-1 p-1.5 pl-2">
          <Link
            href={isHome ? "#home" : "/"}
            className="flex items-center gap-2 h-10 pl-2 pr-3 rounded-full"
            aria-label={isHome ? "Marlo — back to top" : "Marlo — home"}
            data-cursor="hover"
            onClick={(e) => {
              if (isHome) e.preventDefault();
            }}
            onClickCapture={() => {
              if (isHome) scrollToId("home");
            }}
          >
            <span className="relative grid place-items-center w-7 h-7 rounded-full bg-ink text-white text-[11px] font-semibold tracking-tight">
              M
              <span className="absolute -right-0.5 -top-0.5 w-2 h-2 rounded-full bg-[#d9b968] ring-2 ring-white" />
            </span>
            <span className="text-[13px] font-semibold tracking-tight hidden sm:block">MARLO</span>
          </Link>
          <ul className="hidden md:flex items-center">
            {navItems.map((n) => (
              <li key={n.id} className="relative">
                {isHome && active === n.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-white shadow-[0_6px_18px_-8px_rgba(23,23,23,.35),inset_0_0_0_1px_rgba(23,23,23,.05)]"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                )}
                <NavLink
                  id={n.id}
                  label={n.label}
                  className={`relative z-[1] flex items-center h-10 px-4 rounded-full text-[13px] font-medium transition-colors ${
                    isHome && active === n.id ? "text-ink" : "text-mute-strong hover:text-ink"
                  }`}
                />
              </li>
            ))}
          </ul>
          <span className="hidden md:block w-px h-5 bg-ink/10 mx-1" aria-hidden="true" />
          <SoundToggle className="hidden md:flex" />
          <button
            ref={menuBtn}
            type="button"
            className="md:hidden flex items-center gap-2 h-10 px-4 rounded-full bg-ink text-white text-[13px] font-medium"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
            <span className="relative w-3.5 h-2.5" aria-hidden="true">
              <span className={`absolute left-0 right-0 h-px bg-white transition-all duration-500 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 right-0 h-px bg-white transition-all duration-500 ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
            </span>
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { delay: 0.25, duration: 0.4 } }}
          >
            <div className="absolute inset-0 bg-white/55 backdrop-blur-2xl" onClick={() => setOpen(false)} />
            <motion.nav
              aria-label="Mobile"
              className="glass glass-strong absolute inset-x-3 top-[84px] p-6 pb-7"
              initial={{ y: -20, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: 0.7, ease: BEZIER.out } }}
              exit={{ y: -12, opacity: 0, transition: { duration: 0.35 } }}
            >
              <ul className="flex flex-col">
                {navItems.map((n, i) => (
                  <motion.li
                    key={n.id}
                    initial={{ y: 28, opacity: 0 }}
                    animate={{ y: 0, opacity: 1, transition: { delay: 0.08 + i * 0.05, duration: 0.8, ease: BEZIER.out } }}
                    exit={{ y: 10, opacity: 0, transition: { duration: 0.2 } }}
                    className="border-b border-ink/[.06] last:border-0"
                  >
                    <NavLink
                      id={n.id}
                      label={n.label}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-3.5 text-[34px] font-semibold tracking-[-0.04em]"
                    />
                  </motion.li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between">
                <span className="eyebrow">Marlo — The Digital Universe</span>
                <SoundToggle />
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
