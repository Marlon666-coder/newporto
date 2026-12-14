// Generates elegant, clearly-labelled screenshot placeholders in /public/projects.
// Run: node scripts/generate-placeholders.mjs   (only needed if you delete them)
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const out = join(process.cwd(), "public", "projects");
mkdirSync(out, { recursive: true });

const items = [
  { file: "klinik-mantap-jiwa", title: "Klinik Mantap Jiwa", sub: "Smart Healthcare Management System", tint: ["#E8F1F1", "#DDE6EE"], accent: "#2F6F73", layout: "dash" },
  { file: "project-02", title: "Project 02", sub: "Web App", tint: ["#F4F1EA", "#E9EBEF"], accent: "#A88A4E", layout: "app" },
  { file: "project-03", title: "Project 03", sub: "Website", tint: ["#EEF0F4", "#F7F7F5"], accent: "#5B6478", layout: "site" },
  { file: "project-04", title: "Project 04", sub: "Creative Lab", tint: ["#F2EFE8", "#E6E9EE"], accent: "#9C7A3C", layout: "orb" },
  { file: "project-05", title: "Project 05", sub: "UI/UX", tint: ["#EDEFF2", "#F6F3EC"], accent: "#6E7480", layout: "ui" },
  { file: "project-06", title: "Project 06", sub: "Website", tint: ["#F5F3EF", "#E8ECF0"], accent: "#8C7A56", layout: "site" },
];

const blocks = {
  dash: (a) => `
    <rect x="180" y="250" width="260" height="610" rx="22" fill="#fff" opacity=".75"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="210" y="${290+i*62}" width="${150-(i%3)*25}" height="14" rx="7" fill="${a}" opacity="${i===1?.55:.16}"/>`).join("")}
    ${[0,1,2].map(i=>`<rect x="${470+i*320}" y="250" width="290" height="150" rx="22" fill="#fff" opacity=".8"/><rect x="${500+i*320}" y="290" width="90" height="12" rx="6" fill="#171717" opacity=".18"/><rect x="${500+i*320}" y="325" width="${140+i*20}" height="34" rx="10" fill="${a}" opacity=".22"/>`).join("")}
    <rect x="470" y="430" width="930" height="430" rx="22" fill="#fff" opacity=".8"/>
    <polyline points="520,790 640,700 760,740 880,610 1000,660 1120,540 1240,590 1350,500" fill="none" stroke="${a}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`,
  app: (a) => `
    <rect x="180" y="250" width="1240" height="90" rx="22" fill="#fff" opacity=".8"/>
    ${[0,1,2,3].map(i=>`<rect x="${180+i*318}" y="370" width="288" height="490" rx="26" fill="#fff" opacity=".78"/><circle cx="${240+i*318}" cy="430" r="26" fill="${a}" opacity=".22"/><rect x="${210+i*318}" y="490" width="200" height="14" rx="7" fill="#171717" opacity=".15"/><rect x="${210+i*318}" y="520" width="150" height="12" rx="6" fill="#171717" opacity=".08"/>`).join("")}`,
  site: (a) => `
    <rect x="180" y="270" width="760" height="40" rx="12" fill="#171717" opacity=".14"/>
    <rect x="180" y="330" width="620" height="40" rx="12" fill="#171717" opacity=".14"/>
    <rect x="180" y="410" width="420" height="16" rx="8" fill="#171717" opacity=".08"/>
    <rect x="180" y="440" width="380" height="16" rx="8" fill="#171717" opacity=".08"/>
    <rect x="180" y="500" width="180" height="56" rx="28" fill="${a}" opacity=".35"/>
    <rect x="1000" y="250" width="420" height="610" rx="30" fill="#fff" opacity=".7"/>
    <circle cx="1210" cy="520" r="120" fill="${a}" opacity=".14"/>
    ${[0,1,2].map(i=>`<rect x="${180+i*260}" y="640" width="230" height="220" rx="22" fill="#fff" opacity=".75"/>`).join("")}`,
  orb: (a) => `
    <circle cx="800" cy="560" r="230" fill="url(#orb)"/>
    <circle cx="800" cy="560" r="230" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>
    <ellipse cx="800" cy="560" rx="380" ry="110" fill="none" stroke="${a}" stroke-width="2" opacity=".35"/>
    <ellipse cx="800" cy="560" rx="460" ry="170" fill="none" stroke="${a}" stroke-width="1.5" opacity=".2"/>`,
  ui: (a) => `
    ${[0,1,2].map(i=>`<rect x="${300+i*360}" y="${270+ (i%2)*40}" width="300" height="560" rx="44" fill="#fff" opacity=".82"/><rect x="${330+i*360}" y="${320+(i%2)*40}" width="240" height="160" rx="24" fill="${a}" opacity=".14"/>${[0,1,2,3].map(j=>`<rect x="${330+i*360}" y="${510+(i%2)*40+j*48}" width="${220-j*30}" height="14" rx="7" fill="#171717" opacity=".1"/>`).join("")}`).join("")}`,
};

for (const it of items) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${it.tint[0]}"/><stop offset="1" stop-color="${it.tint[1]}"/></linearGradient>
    <radialGradient id="orb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="${it.tint[0]}"/><stop offset="1" stop-color="${it.accent}" stop-opacity=".35"/></radialGradient>
    <radialGradient id="glow" cx=".8" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1600" height="1000" fill="url(#bg)"/>
  <rect width="1600" height="1000" fill="url(#glow)"/>
  <rect x="120" y="120" width="1360" height="800" rx="36" fill="#fff" opacity=".45" stroke="#fff" stroke-width="2"/>
  <circle cx="170" cy="168" r="9" fill="#171717" opacity=".12"/><circle cx="200" cy="168" r="9" fill="#171717" opacity=".12"/><circle cx="230" cy="168" r="9" fill="#171717" opacity=".12"/>
  <rect x="600" y="152" width="400" height="32" rx="16" fill="#fff" opacity=".8"/>
  ${blocks[it.layout](it.accent)}
  <g font-family="Helvetica, Arial, sans-serif">
    <rect x="120" y="936" width="1360" height="44" rx="22" fill="#171717" opacity=".86"/>
    <text x="150" y="964" fill="#fff" font-size="17" letter-spacing="3">SCREENSHOT PLACEHOLDER · ${it.title.toUpperCase()} — ${it.sub.toUpperCase()}</text>
    <text x="1450" y="964" fill="#fff" opacity=".6" font-size="15" text-anchor="end">replace public/projects/${it.file}.svg</text>
  </g>
</svg>`;
  writeFileSync(join(out, `${it.file}.svg`), svg);
}
console.log(`Generated ${items.length} placeholders in ${out}`);
