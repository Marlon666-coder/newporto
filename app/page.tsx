import Preloader from "@/components/layout/Preloader";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import ProjectsSection from "@/components/sections/projects/ProjectsSection";
import Skills from "@/components/sections/Skills";
import Journey from "@/components/sections/Journey";
import Contact from "@/components/sections/Contact";
import { SITE, SITE_URL } from "@/lib/site";
import { contactLinks } from "@/data/site-links";

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    jobTitle: "Creative Developer",
    url: `${SITE_URL}/`,
    affiliation: { "@type": "CollegeOrUniversity", name: "BINUS University" },
    sameAs: contactLinks.filter((c) => !c.placeholder && !c.href.startsWith("mailto:")).map((c) => c.href),
  };
  return (
    <>
      <Preloader />
      <main id="main" className="site-main">
        <Hero />
        <About />
        <ProjectsSection />
        <Skills />
        <Journey />
        <Contact />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
