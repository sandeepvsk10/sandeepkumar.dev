import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

import { publicAsset } from "@/lib/public-asset";
import { InsertDiscPreview } from "./insertdisc-preview";
import { RiseIn } from "./rise-in";

type BuildingProject = {
  title: string;
  description: string;
  href: string;
  previewClassName?: string;
  preview: ReactNode;
};

const projects: BuildingProject[] = [
  {
    title: "AGI Sans",
    description: "Inspired by OpenAI Sans, built on DM Sans.",
    href: "https://github.com/sandeepvsk10/AGI-Sans",
    preview: (
      <img
        src={publicAsset("/building/agi-sans-banner.svg")}
        alt="AGI Sans type specimen"
        width={1600}
        height={1200}
        className="absolute inset-0 size-full object-contain"
        decoding="async"
      />
    ),
  },
  {
    title: "InsertDisc",
    description: "Retro disk concepts for modern AI dev tools.",
    href: "https://github.com/sandeepvsk10/insertDisc",
    previewClassName: "bg-[#fafaf9] dark:bg-white/98",
    preview: <InsertDiscPreview />,
  },
];

function ProjectCard({ title, description, href, preview, previewClassName }: BuildingProject) {
  return (
    <a
      href={href}
      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      <div className={`relative aspect-[2/1] w-full ${previewClassName ?? "bg-black"}`}>
        {preview}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm leading-4 text-foreground">{title}</h3>
          <p className="text-[0.6875rem] leading-3.5 text-muted-foreground">{description}</p>
        </div>
        <HugeiconsIcon
          icon={ArrowUpRight01Icon}
          size={17}
          strokeWidth={1.7}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground transition-[translate,color] group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </div>
    </a>
  );
}

export function BuildingProjects({ delay = 0 }: { delay?: number }) {
  return (
    <div className="flex flex-col gap-8">
      {projects.map((project, index) => (
        <RiseIn key={project.href} delay={delay + index * 0.05}>
          <ProjectCard {...project} />
        </RiseIn>
      ))}
    </div>
  );
}
