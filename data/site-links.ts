/**
 * Contact links. Replace the placeholder values and set `placeholder: false`.
 */
export interface ContactLink {
  label: "Email" | "GitHub" | "Instagram" | "LinkedIn";
  handle: string;
  href: string;
  placeholder: boolean;
}

export const contactLinks: ContactLink[] = [
  { label: "Email", handle: "your.email@example.com", href: "mailto:your.email@example.com", placeholder: true },
  { label: "GitHub", handle: "github.com/your-username", href: "https://github.com/your-username", placeholder: true },
  { label: "Instagram", handle: "@your-handle", href: "https://instagram.com/your-handle", placeholder: true },
  { label: "LinkedIn", handle: "linkedin.com/in/your-profile", href: "https://www.linkedin.com/in/your-profile", placeholder: true },
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;
