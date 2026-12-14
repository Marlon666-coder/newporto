/**
 * Site-wide configuration.
 * NEXT_PUBLIC_SITE_URL should be the public origin + base path, e.g.
 *   https://username.github.io               (user site)
 *   https://username.github.io/repo-name     (project site)
 * The GitHub Actions workflow sets it automatically.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://username.github.io").replace(/\/$/, "");

export const SITE = {
  name: "Marlo Rizky Valentino",
  brand: "MARLO — THE DIGITAL UNIVERSE",
  title: "Marlo Rizky Valentino — Creative Developer",
  description:
    "The digital universe of Marlo Rizky Valentino — Computer Science student at BINUS University, creative developer and web developer building immersive digital experiences.",
  keywords: [
    "Marlo Rizky Valentino",
    "creative developer",
    "web developer",
    "portfolio",
    "BINUS University",
    "Next.js",
    "Three.js",
    "GSAP",
  ],
};

/** Prefix a path inside /public with the configured base path. Always use this for <img>, <a href> to static files, etc. */
export function asset(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//.test(path) || path.startsWith("data:") || path.startsWith("mailto:")) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${clean}`;
}

/** Absolute URL for metadata (Open Graph, sitemap). SITE_URL already contains the base path. */
export function absoluteUrl(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}
