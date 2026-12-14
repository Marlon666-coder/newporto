import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "./Icons";

type Common = { children: ReactNode; variant?: "glass" | "dark"; icon?: ReactNode; className?: string; magnetic?: boolean };

/** Magnetic liquid-glass button rendered as <a> (when href is given) or <button>. */
export function GlassButton(props: Common & ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement> | { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)) {
  const { children, variant = "glass", icon, className = "", magnetic = true, ...rest } = props;
  const cls = `glass btn ${variant === "dark" ? "btn-dark" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span className="btn-icon">{icon ?? <ArrowUpRight />}</span>
    </>
  );
  const mag = magnetic ? { "data-magnetic": "0.28" } : {};
  if ("href" in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...mag} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...mag} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {inner}
    </button>
  );
}
