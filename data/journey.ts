/**
 * Timeline entries — newest first or oldest first, your choice (rendered in array order).
 * Replace every entry marked `placeholder: true` with real experience or achievements.
 */
export type JourneyKind = "Education" | "Project" | "Achievement" | "Experience" | "Milestone";

export interface JourneyItem {
  date: string;
  title: string;
  org?: string;
  description: string;
  kind: JourneyKind;
  placeholder?: boolean;
}

export const journey: JourneyItem[] = [
  {
    date: "[Year]",
    title: "Started Computer Science",
    org: "BINUS University",
    description: "Began a Computer Science degree. [Add a line about your focus, favourite courses or organisations.]",
    kind: "Education",
    placeholder: true,
  },
  {
    date: "[Year]",
    title: "[Your first web project]",
    description: "[Describe the first website or app you built and what it taught you.]",
    kind: "Project",
    placeholder: true,
  },
  {
    date: "2026",
    title: "Klinik Mantap Jiwa",
    org: "University course project",
    description: "Built a clinic management web app with seven role-based workspaces, running fully offline with localStorage.",
    kind: "Project",
  },
  {
    date: "[Year]",
    title: "[Achievement, competition or certification]",
    org: "[Organiser]",
    description: "[Add an achievement — a hackathon, award, certification or recognition.]",
    kind: "Achievement",
    placeholder: true,
  },
  {
    date: "[Year]",
    title: "[Experience — internship, freelance or organisation role]",
    org: "[Company / organisation]",
    description: "[What you did and the impact you had.]",
    kind: "Experience",
    placeholder: true,
  },
  {
    date: "Now",
    title: "Building the Digital Universe",
    description: "Designing and developing this immersive portfolio with Next.js, Three.js and GSAP.",
    kind: "Milestone",
  },
];
