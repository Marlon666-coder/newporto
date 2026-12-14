import type { Project } from "@/data/projects";
import { GlassButton } from "@/components/ui/Button";
import { GithubIcon } from "@/components/ui/Icons";

function Unavailable({ label }: { label: string }) {
  return (
    <span className="glass btn !cursor-not-allowed text-mute-strong" aria-disabled="true" title={`${label} is not available yet`}>
      <span>{label} unavailable</span>
      <span className="btn-icon" aria-hidden="true">—</span>
    </span>
  );
}

/** Live preview + repository links. Missing URLs render a clearly labelled unavailable state — never a fake link. */
export default function ProjectLinks({ project, compact }: { project: Project; compact?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-2.5 ${compact ? "" : "sm:gap-3"}`}>
      {project.liveUrl ? (
        <GlassButton href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="dark" data-cursor-label={"OPEN\nSITE"}>
          Live Preview<span className="sr-only"> of {project.title} (opens in a new tab)</span>
        </GlassButton>
      ) : (
        <Unavailable label="Live preview" />
      )}
      {project.githubUrl ? (
        <GlassButton href={project.githubUrl} target="_blank" rel="noopener noreferrer" icon={<GithubIcon />}>
          GitHub<span className="sr-only"> repository of {project.title} (opens in a new tab)</span>
        </GlassButton>
      ) : (
        <Unavailable label="Repository" />
      )}
    </div>
  );
}
