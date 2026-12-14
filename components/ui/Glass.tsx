import { createElement, type ElementType, type HTMLAttributes, type ReactNode } from "react";

type GlassProps<T extends ElementType> = {
  as?: T;
  children?: ReactNode;
  className?: string;
  strong?: boolean;
  refract?: boolean;
  radius?: number | string;
} & Omit<HTMLAttributes<HTMLElement>, "className" | "children">;

/**
 * Liquid glass surface: layered translucency, multi-layer backdrop blur, specular rim,
 * inner shadows, silver reflective border and a cursor-driven highlight.
 * (The highlight position is written by the glass light manager in Providers.)
 */
export default function Glass<T extends ElementType = "div">({
  as,
  children,
  className = "",
  strong,
  refract,
  radius,
  style,
  ...rest
}: GlassProps<T>) {
  return createElement(
    as || "div",
    {
      className: `glass ${strong ? "glass-strong" : ""} ${refract ? "glass-refract" : ""} ${className}`,
      style: radius !== undefined ? { ...style, ["--glass-r" as string]: typeof radius === "number" ? `${radius}px` : radius } : style,
      ...rest,
    },
    children
  );
}
