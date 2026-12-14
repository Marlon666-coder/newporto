"use client";

import { useState } from "react";
import { contactLinks } from "@/data/site-links";
import SplitText from "@/components/animations/SplitText";
import Glass from "@/components/ui/Glass";
import { ArrowUpRight, CopyIcon, GithubIcon, InstagramIcon, LinkedinIcon, MailIcon } from "@/components/ui/Icons";

const ICONS = { Email: MailIcon, GitHub: GithubIcon, Instagram: InstagramIcon, LinkedIn: LinkedinIcon };

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const email = contactLinks.find((c) => c.label === "Email");
  const anyPlaceholder = contactLinks.some((c) => c.placeholder);

  return (
    <section id="contact" data-scene="5" aria-labelledby="contact-title" className="relative pt-28 md:pt-40 pb-16 outline-none">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 mb-12 md:mb-16" data-reveal>
          <span className="eyebrow">05 — Contact</span>
          <span className="h-px flex-1 bg-ink/10" />
        </div>
        <div className="text-center">
          <SplitText
            as="h2"
            id="contact-title"
            text="LET'S CREATE SOMETHING EXTRAORDINARY."
            by="words"
            className="mx-auto max-w-[14ch] text-[48px] sm:text-[80px] xl:text-[128px] font-semibold tracking-[-0.06em] leading-[0.86]"
          />
          <p className="mx-auto mt-8 max-w-[40ch] text-[18px] md:text-[22px] leading-[1.45] text-ink-soft" data-reveal>
            Have an idea, a project, or an interesting collaboration? Let&apos;s bring it to life.
          </p>
        </div>

        <div className="mt-16 md:mt-24 mx-auto max-w-[880px] float-slow" data-reveal="scale">
          <Glass strong refract className="p-3 md:p-4" radius={40}>
            <ul>
              {contactLinks.map((c) => {
                const Icon = ICONS[c.label];
                const external = !c.href.startsWith("mailto:");
                return (
                  <li key={c.label} className="border-b border-ink/[.06] last:border-0">
                    <a
                      href={c.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4 md:gap-6 px-4 md:px-6 py-5 md:py-6 rounded-[28px] transition-colors hover:bg-white/60"
                    >
                      <span className="grid place-items-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-white shadow-[inset_0_0_0_1px_rgba(23,23,23,.06),0_10px_24px_-14px_rgba(23,23,23,.35)] shrink-0">
                        <Icon />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="eyebrow !text-[10px] block">{c.label}</span>
                        <span className="block mt-1 text-[18px] md:text-[26px] font-semibold tracking-[-0.03em] truncate">{c.handle}</span>
                      </span>
                      {c.placeholder && <span className="tag tag-gold hidden sm:inline-flex">Placeholder</span>}
                      <span className="grid place-items-center w-11 h-11 rounded-full bg-ink text-white transition-transform duration-700 group-hover:rotate-45 shrink-0">
                        <ArrowUpRight />
                      </span>
                      {external && <span className="sr-only">(opens in a new tab)</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
            {email && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 pt-4 pb-3">
                <span className="text-[13px] text-mute-strong">
                  {anyPlaceholder ? "Contact details are placeholders — update data/site-links.ts." : "Prefer email? Copy the address with one click."}
                </span>
                <button
                  type="button"
                  className="glass chip"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(email.handle);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2200);
                    } catch { /* clipboard unavailable */ }
                  }}
                >
                  <CopyIcon /> {copied ? "Copied!" : "Copy email"}
                </button>
                <span className="sr-only" aria-live="polite">{copied ? "Email address copied to clipboard" : ""}</span>
              </div>
            )}
          </Glass>
        </div>
      </div>
    </section>
  );
}
