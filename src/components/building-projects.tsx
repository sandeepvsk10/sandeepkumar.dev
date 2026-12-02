import { Link } from "react-router";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { RiseIn } from "./rise-in";

type BuildingProject = {
  title: string;
  subtitle: string;
  to?: string;
};

const projects: BuildingProject[] = [
  {
    title: "This portfolio",
    subtitle: "Kintsugi hand experiment",
    to: "/experiments",
  },
  {
    title: "gitelligence",
    subtitle: "For who still reads code",
  },
];

function ProjectCard({ title, subtitle, to }: BuildingProject) {
  const content = (
    <>
      <div aria-hidden="true" className="aspect-[2/1] w-full bg-[#fafaf9] dark:bg-white/98" />
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm leading-4 font-medium text-foreground">{title}</h3>
          <p className="text-[0.6875rem] leading-3.5 text-muted-foreground">{subtitle}</p>
        </div>
        {to && (
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            size={17}
            strokeWidth={1.7}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground transition-[translate,color] group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          />
        )}
      </div>
    </>
  );

  if (!to) return <article>{content}</article>;

  return (
    <Link
      to={to}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      {content}
    </Link>
  );
}

export function BuildingProjects({ delay = 0 }: { delay?: number }) {
  return (
    <div className="flex flex-col gap-8">
      {projects.map((project, index) => (
        <RiseIn key={project.title} delay={delay + index * 0.05}>
          <ProjectCard {...project} />
        </RiseIn>
      ))}
    </div>
  );
}
