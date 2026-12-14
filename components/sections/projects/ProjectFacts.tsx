import type { Project } from "@/data/projects";

export function SampleBadge({ project }: { project: Project }) {
  if (!project.sample) return null;
  return <span className="tag tag-gold">Sample entry — edit data/projects.ts</span>;
}

export default function ProjectFacts({ project }: { project: Project }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[14px]">
      <div>
        <dt className="eyebrow !text-[10px]">Category</dt>
        <dd className="mt-1.5 font-medium">{project.category}</dd>
      </div>
      <div>
        <dt className="eyebrow !text-[10px]">Year</dt>
        <dd className="mt-1.5 font-medium tabular-nums">{project.year}</dd>
      </div>
      <div className="col-span-2">
        <dt className="eyebrow !text-[10px]">Technologies</dt>
        <dd className="mt-2 flex flex-wrap gap-1.5">
          {project.technologies.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </dd>
      </div>
    </dl>
  );
}
