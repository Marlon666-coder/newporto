import type { Project } from "@/data/projects";
import ProjectFacts, { SampleBadge } from "./ProjectFacts";
import ProjectLinks from "./ProjectLinks";

/** Display mode 4 — individual project presentation (shared by the modal and the static /projects/<slug>/ page). */
export default function ProjectDetailBody({ project, headingId, as: H = "h2" }: { project: Project; headingId?: string; as?: "h1" | "h2" }) {
  return (
    <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-10 lg:gap-16">
      <div>
        <div className="flex flex-wrap gap-2 mb-5">
          <SampleBadge project={project} />
        </div>
        <H id={headingId} className="text-[40px] md:text-[64px] font-semibold tracking-[-0.05em] leading-[0.95] text-balance">
          {project.title}
        </H>
        <p className="mt-6 text-[18px] md:text-[20px] leading-[1.55] text-ink-soft text-pretty">{project.description}</p>
        {project.details && (
          <ul className="mt-8 space-y-3">
            {project.details.map((d) => (
              <li key={d} className="flex gap-3 text-[16px] leading-[1.6] text-ink-soft">
                <span className="mt-[0.6em] w-1.5 h-1.5 rounded-full bg-[#c8a24a] shrink-0" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="space-y-8">
        <ProjectFacts project={project} />
        <div>
          <p className="eyebrow !text-[10px] mb-3">Links</p>
          <ProjectLinks project={project} />
        </div>
      </div>
    </div>
  );
}
