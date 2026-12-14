/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECT DATA — the only file you need to edit to add work.
 * ─────────────────────────────────────────────────────────────
 *  1. Put a screenshot in /public/projects/ (e.g. my-app.png, 1600×1000 recommended).
 *  2. Add an object to the array below. `slug` must be unique (used in /projects/<slug>/).
 *  3. Use `null` for liveUrl / githubUrl when a link does not exist —
 *     the UI then shows a clearly labelled "unavailable" state.
 *  4. Set `sample: false` once an entry contains your real information.
 *  Layout code never needs to change.
 */

export type ProjectCategory = "Web App" | "Website" | "Creative Lab" | "UI/UX";

export interface Project {
  title: string;
  slug: string;
  description: string;
  /** Optional longer write-up shown on the detail page. */
  details?: string[];
  category: ProjectCategory;
  year: string;
  technologies: string[];
  /** Path inside /public, e.g. "/projects/my-app.png". */
  image: string;
  imageAlt: string;
  liveUrl: string | null;
  githubUrl: string | null;
  featured: boolean;
  /** true = placeholder content that still needs to be replaced. Shows a "Sample entry" badge. */
  sample: boolean;
}

export const projects: Project[] = [
  {
    title: "Klinik Mantap Jiwa",
    slug: "klinik-mantap-jiwa",
    description:
      "Smart Healthcare Management System — a clinic management web application built for a university course, with role-based workspaces for seven clinic roles.",
    details: [
      "Built as a single, self-contained HTML file using HTML5, CSS3 and vanilla JavaScript (ES6+) — no framework, CDN or backend.",
      "Runs fully offline and persists data in the browser with localStorage.",
      "Seven roles: Administrator, Patient, Receptionist, Nurse, Doctor, Pharmacist and Cashier.",
    ],
    category: "Web App",
    year: "2026",
    technologies: ["HTML5", "CSS3", "JavaScript", "localStorage"],
    image: "/projects/klinik-mantap-jiwa.svg",
    imageAlt: "Screenshot placeholder for the Klinik Mantap Jiwa clinic management application",
    liveUrl: null,
    githubUrl: null,
    featured: true,
    sample: false,
  },
  {
    title: "Project 02 — Your Web App",
    slug: "project-02",
    description:
      "Sample entry. Replace with a short description: what the project does, who it is for, and the part you are proudest of.",
    category: "Web App",
    year: "20XX",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    image: "/projects/project-02.svg",
    imageAlt: "Screenshot placeholder for project 02",
    liveUrl: null,
    githubUrl: null,
    featured: true,
    sample: true,
  },
  {
    title: "Project 03 — Your Website",
    slug: "project-03",
    description:
      "Sample entry. Describe the website, the problem it solves and the result — keep it to two sentences.",
    category: "Website",
    year: "20XX",
    technologies: ["HTML", "CSS", "JavaScript"],
    image: "/projects/project-03.svg",
    imageAlt: "Screenshot placeholder for project 03",
    liveUrl: null,
    githubUrl: null,
    featured: true,
    sample: true,
  },
  {
    title: "Project 04 — Creative Experiment",
    slug: "project-04",
    description:
      "Sample entry. A place for a WebGL, motion or interaction experiment — explain the idea you were exploring.",
    category: "Creative Lab",
    year: "20XX",
    technologies: ["Three.js", "GSAP"],
    image: "/projects/project-04.svg",
    imageAlt: "Screenshot placeholder for project 04",
    liveUrl: null,
    githubUrl: null,
    featured: false,
    sample: true,
  },
  {
    title: "Project 05 — Interface Design",
    slug: "project-05",
    description:
      "Sample entry. Use this for UI/UX work — the design challenge, your process and the final interface.",
    category: "UI/UX",
    year: "20XX",
    technologies: ["UI/UX Design", "React"],
    image: "/projects/project-05.svg",
    imageAlt: "Screenshot placeholder for project 05",
    liveUrl: null,
    githubUrl: null,
    featured: false,
    sample: true,
  },
  {
    title: "Project 06 — Your Next Build",
    slug: "project-06",
    description:
      "Sample entry. Duplicate this object in data/projects.ts for every new project you want to show.",
    category: "Website",
    year: "20XX",
    technologies: ["React", "GSAP"],
    image: "/projects/project-06.svg",
    imageAlt: "Screenshot placeholder for project 06",
    liveUrl: null,
    githubUrl: null,
    featured: false,
    sample: true,
  },
];

export const categories: ("All" | ProjectCategory)[] = [
  "All",
  ...Array.from(new Set(projects.map((p) => p.category))),
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getNeighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n], index: i };
}
