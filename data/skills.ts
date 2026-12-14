import {
  siHtml5, siCss, siJavascript, siC, siReact, siNextdotjs, siTailwindcss, siGsap, siThreedotjs, siGit, siGithub,
} from "simple-icons";

export interface Skill {
  name: string;
  group: "Languages" | "Frameworks" | "Motion & 3D" | "Workflow" | "Design";
  /** SVG path (24×24 viewBox). */
  path: string;
  /** Brand colour, revealed on hover. */
  hex: string;
}

/** Custom glyph for UI/UX Design (not a brand). */
const designPath =
  "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z";

export const skills: Skill[] = [
  { name: "HTML", group: "Languages", path: siHtml5.path, hex: `#${siHtml5.hex}` },
  { name: "CSS", group: "Languages", path: siCss.path, hex: `#${siCss.hex}` },
  { name: "JavaScript", group: "Languages", path: siJavascript.path, hex: "#D4B400" },
  { name: "C Programming", group: "Languages", path: siC.path, hex: `#${siC.hex}` },
  { name: "React", group: "Frameworks", path: siReact.path, hex: "#1FA9C9" },
  { name: "Next.js", group: "Frameworks", path: siNextdotjs.path, hex: `#${siNextdotjs.hex}` },
  { name: "Tailwind CSS", group: "Frameworks", path: siTailwindcss.path, hex: `#${siTailwindcss.hex}` },
  { name: "GSAP", group: "Motion & 3D", path: siGsap.path, hex: "#5FA800" },
  { name: "Three.js", group: "Motion & 3D", path: siThreedotjs.path, hex: `#${siThreedotjs.hex}` },
  { name: "Git", group: "Workflow", path: siGit.path, hex: `#${siGit.hex}` },
  { name: "GitHub", group: "Workflow", path: siGithub.path, hex: `#${siGithub.hex}` },
  { name: "UI/UX Design", group: "Design", path: designPath, hex: "#A37A2C" },
];
