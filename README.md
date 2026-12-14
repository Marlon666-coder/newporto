# MARLO — THE DIGITAL UNIVERSE

The immersive portfolio of **Marlo Rizky Valentino**: Creative Developer, Web Developer & Digital Experience Builder, and Computer Science student at BINUS University.

The whole site lives inside one continuous WebGL scene, built from white light, liquid glass and champagne-gold dust. As you scroll, the glass sphere travels, turns into a frame, tilts into a platform for the tools section, and at the end gathers with everything else into a final golden composition.

**Stack:** Next.js 16 (static export) · React 19 · TypeScript · Tailwind CSS 4 · Three.js · GSAP (ScrollTrigger + Flip) · Lenis · Framer Motion

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # static site → ./out
npm start            # serve ./out locally (npx serve)
```

Requires Node.js 20.9+ (22 recommended, see `.nvmrc`).

---

## Editing content (no layout changes needed)

Everything personal lives in `/data`. Text in `[square brackets]` is a placeholder for you to replace.

| What | File |
| --- | --- |
| Projects | `data/projects.ts` |
| Name, intro, philosophy, education, interests, profile photo | `data/profile.ts` |
| Timeline / achievements | `data/journey.ts` |
| Email, GitHub, Instagram, LinkedIn + navigation | `data/site-links.ts` |
| Technologies & logos | `data/skills.ts` |
| Site title, description, keywords | `lib/site.ts` |

### Add a new project

1. Export a screenshot of the project (around **1600 × 1000**, PNG/JPG/WebP) and save it in `public/projects/`, for example `public/projects/my-app.png`.
2. Open `data/projects.ts` and add an entry to the `projects` array:

```ts
{
  title: "My App",
  slug: "my-app",                         // unique → page at /projects/my-app/
  description: "One or two sentences about what it does and why it matters.",
  details: ["Optional bullet for the detail page", "Another one"],
  category: "Web App",                    // "Web App" | "Website" | "Creative Lab" | "UI/UX"
  year: "2026",
  technologies: ["Next.js", "TypeScript"],
  image: "/projects/my-app.png",          // always starts with /projects/
  imageAlt: "Dashboard of My App showing …",
  liveUrl: "https://my-app.example.com",  // or null → shows “Live preview unavailable”
  githubUrl: "https://github.com/you/my-app", // or null → shows “Repository unavailable”
  featured: true,                         // featured projects come first in the showcase
  sample: false,
},
```

3. Push. The featured showcase, gallery, cinematic slider, filters, detail page and sitemap all update automatically.

To add a new category, extend the `ProjectCategory` type in the same file. The filter buttons are created from whatever categories your projects use.

The six screenshots in `public/projects/*.svg` are **labelled placeholders**. Replace them with real screenshots and update `image`. The first entry, *Klinik Mantap Jiwa*, already has real project information. Its live URL, repository URL and screenshot are still empty.

### Profile photo

The photo is `public/profile.jpg` (portrait, about 4:5). Replace that file to change it; `photo` in `data/profile.ts` points to it.

### Contact links

In `data/site-links.ts`, replace each `handle`/`href` and set `placeholder: false`. The “Placeholder” badges then disappear.

---

## Deploy to GitHub Pages (automated)

The repo comes with `.github/workflows/deploy.yml`. On every push to `main`, it installs the dependencies (`npm ci`), builds the static export and publishes `./out` with the official GitHub Pages actions. You never upload build files by hand.

### One-time setup

1. Push this project to a GitHub repository. The default branch must be `main`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push a commit, or open **Actions → Deploy to GitHub Pages → Run workflow**.
5. When the run finishes, the URL appears in the run summary and under Settings → Pages.

### Repository types and base paths

You don't need to configure anything here. The workflow asks GitHub (`actions/configure-pages`) for the right base path and passes it to Next.js as `NEXT_PUBLIC_BASE_PATH`:

| Repository name | Live URL | Base path used |
| --- | --- | --- |
| `username.github.io` *(user / organization site)* | `https://username.github.io/` | *(empty)* |
| `portfolio` *(project site)* | `https://username.github.io/portfolio/` | `/portfolio` |

Every CSS, JavaScript, font, image and project screenshot URL and internal link is resolved against this base path. Public files go through the `asset()` helper in `lib/site.ts`, so don't hard-code paths that start with `/`.

**Custom domain:** add the domain in Settings → Pages. The workflow then gets an empty base path automatically.

### Test a sub-path build locally

```bash
NEXT_PUBLIC_BASE_PATH=/portfolio NEXT_PUBLIC_SITE_URL=https://username.github.io/portfolio npm run build
mkdir -p /tmp/site && rm -rf /tmp/site/portfolio && cp -r out /tmp/site/portfolio
npx serve /tmp/site        # open http://localhost:3000/portfolio/
```

---

## Project structure

```
app/                     routes: home, /projects/[slug], 404, sitemap.xml, robots.txt
components/
  3d/                    WebGL universe: engine, keyframes, glass materials, rays, gold dust, CSS fallback
  animations/            SplitText masked reveals
  layout/                Providers (Lenis, pointer, reveal, glass light), Nav, Preloader, Footer, SVG filters
  sections/              Hero, About, Skills, Journey, Contact
  sections/projects/     Featured showcase, gallery (Flip), cinematic slider, modal, detail body
  ui/                    Glass, buttons, cursor, icons, sound toggle
data/                    all editable content
lib/                     site config + asset helper, GSAP setup, scroll, motion utils, ambient sound, shared store
public/                  favicon, OG image, /projects screenshots, /images
styles/globals.css       design system: liquid glass, cursor, reveals, motion tokens
.github/workflows/       GitHub Pages deployment
```

## How the experience works

- **One continuous universe.** `components/3d/engine.ts` renders a single fixed WebGL scene. Every section has a `data-scene` index. The engine turns scroll position into a continuous scene value and interpolates between the compositions in `components/3d/keyframes.ts` (separate sets for wide and narrow screens). That way objects travel and change shape between sections instead of popping in and out.
- **Liquid glass.** Physically based transmission glass, with GPU noise displacement on the sphere, a procedural studio environment and stylized optical edges. In the HTML, `.glass` stacks translucency, backdrop blur, specular rims, inner shadows, a silver border and a highlight that follows the cursor. On Chromium it also adds SVG refraction.
- **Tyndall lighting.** Soft volumetric light shafts with drifting scattering structure. The direction, spread, intensity and warmth of the light change for every section.
- **Golden particles.** One `THREE.Points` draw call with a custom `ShaderMaterial`. Drift, wind, depth blur, mouse repulsion, orbiting the glass, the skills ring, the convergence at the contact section and brightening inside light shafts all run on the GPU.
- **Motion.** Lenis smooth scrolling is synced to GSAP ScrollTrigger. A pinned intro opens the projects section. GSAP Flip animates the filter changes and the shared screenshot transition into the project panel. Framer Motion handles the navigation indicator and the menu and view transitions.

## Performance & accessibility

- The 3D engine is loaded with a dynamic import after first paint. Device tiers lower particle counts, geometry detail, pixel ratio and transmission resolution, and an adaptive pixel ratio drops quality if the frame rate falls. Rendering pauses in background tabs, and every GPU resource is disposed on unmount.
- Without WebGL (or if the context is lost), a lightweight CSS version of the universe is shown instead.
- `prefers-reduced-motion` turns off smooth scrolling, pinning, parallax, the custom cursor trail and decorative loops. All content stays visible.
- Semantic landmarks, a skip link, a focus-visible style, keyboard-operable carousels, filters and dialog (with focus trap and Esc), alt text and screen-reader text for animated headings. All project links work without animation.
- The custom cursor only runs on fine pointers. Touch devices keep native behavior.
- The ambient sound is generated with the Web Audio API. It is **off by default** and only starts when you press the sound toggle.

## SEO

Titles, meta descriptions, Open Graph and Twitter cards (`public/og.png`), canonical URLs, JSON-LD `Person`, `sitemap.xml`, `robots.txt`, favicon, Apple touch icon and a custom `404.html`. The workflow sets `NEXT_PUBLIC_SITE_URL` so that absolute URLs point to your live site.
