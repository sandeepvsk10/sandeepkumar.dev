import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { publicAsset } from "@/lib/public-asset";
import { RiseIn } from "./rise-in";

export function BuildingProjects({ delay = 0 }: { delay?: number }) {
  return (
    <RiseIn delay={delay}>
      <a
        href="https://github.com/sandeepvsk10/AGI-Sans"
        className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
      >
        <img
          src={publicAsset("/building/agi-sans-banner.svg")}
          alt="AGI Sans type specimen"
          width={1600}
          height={1200}
          className="block h-auto w-full"
          decoding="async"
        />
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm leading-4 text-foreground">AGI Sans</h3>
            <p className="text-[0.6875rem] leading-3.5 text-muted-foreground">
              Inspired by OpenAI Sans, built on DM Sans.
            </p>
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
    </RiseIn>
  );
}
