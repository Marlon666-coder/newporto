import type { NextConfig } from "next";

/**
 * GitHub Pages deployment
 * -----------------------
 * NEXT_PUBLIC_BASE_PATH controls the sub-path the site is served from.
 *   - User/organization site (username.github.io)          -> ""            (empty)
 *   - Project site (username.github.io/repository-name/)   -> "/repository-name"
 * The GitHub Actions workflow sets this automatically. Locally it defaults to "".
 */
const rawBase = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const basePath = rawBase === "/" ? "" : rawBase.replace(/\/$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
