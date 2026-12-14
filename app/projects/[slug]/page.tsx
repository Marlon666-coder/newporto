import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNeighbours, getProject, projects } from "@/data/projects";
import Footer from "@/components/layout/Footer";
import Glass from "@/components/ui/Glass";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";
import ProjectMedia from "@/components/sections/projects/ProjectMedia";
import ProjectDetailBody from "@/components/sections/projects/ProjectDetailBody";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `${SITE_URL}/projects/${p.slug}/` },
    openGraph: { title: p.title, description: p.description, url: `${SITE_URL}/projects/${p.slug}/` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const { prev, next, index } = getNeighbours(slug);

  return (
    <>
      <main id="main" className="site-main" data-scene="2">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-32 md:pt-36 pb-24">
          <div className="flex items-center justify-between gap-4 mb-10" data-reveal>
            <Link href="/#projects" className="glass chip !h-10">
              <ArrowLeft /> All projects
            </Link>
            <span className="eyebrow tabular-nums">
              Project {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
          </div>
          <Glass className="p-2.5 md:p-3" radius={32} data-reveal="scale">
            <ProjectMedia project={project} source="page" className="aspect-[16/9] rounded-[24px]" eager />
          </Glass>
          <div className="mt-14 md:mt-20" data-reveal>
            <ProjectDetailBody project={project} as="h1" />
          </div>
          <nav aria-label="More projects" className="mt-20 grid sm:grid-cols-2 gap-4">
            <Link href={`/projects/${prev.slug}/`} className="glass p-6 md:p-8 block group" data-cursor="hover">
              <span className="eyebrow flex items-center gap-2"><ArrowLeft /> Previous</span>
              <span className="block mt-3 text-[22px] md:text-[28px] font-semibold tracking-[-0.03em]">{prev.title}</span>
            </Link>
            <Link href={`/projects/${next.slug}/`} className="glass p-6 md:p-8 block text-right group" data-cursor="hover">
              <span className="eyebrow flex items-center justify-end gap-2">Next <ArrowRight /></span>
              <span className="block mt-3 text-[22px] md:text-[28px] font-semibold tracking-[-0.03em]">{next.title}</span>
            </Link>
          </nav>
        </div>
      </main>
      <Footer home={false} />
    </>
  );
}
