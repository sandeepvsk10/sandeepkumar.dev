import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { ClaudeMascot } from "@/components/claude-mascot";
import { EntryWaves } from "@/components/entry-waves";
import { Masonry, MasonryItem } from "@/components/core/masonry";
import { TextScramble } from "@/components/core/text-scramble";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { BuildingProjects } from "@/components/building-projects";
import {
  PortfolioDotMatrix,
  type DotMatrixVariant,
} from "@/components/ui/portfolio-dot-matrix";
import { publicAsset } from "@/lib/public-asset";

import { HOME_FEATURES } from "../constants/feature-flags";
import { TileImageSlideshow } from "./tile-image-slideshow";

interface PortfolioTile extends MasonryItem {
  title: string;
  bg: string;
  loader: DotMatrixVariant;
  images?: string[];
  portrait?: string;
  /** Show the looping Claude mascot animations in the tile. */
  mascot?: boolean;
  /** Fine wave lines over a solid or gradient background. */
  pattern?: TilePattern;
}

interface TilePattern {
  background: string;
  /** Colour of the wave lines. */
  ink: string;
  waves: "ribbon" | "fan";
  /** Line count (defaults: ribbon 28, fan 22); fewer lines widen the gaps. */
  lines?: number;
  /** Where the lines fade out, so they read as texture rather than a fill. */
  mask: string;
  /** Mirror or turn the lines so neighbouring tiles don't repeat the same flow. */
  transform?: string;
}

const monotoneTileBackground = "var(--monotone-tile-background)";

const portfolioItems: PortfolioTile[] = [
  {
    id: "open-source",
    title: "Open Source",
    bg: "bg-violet-200",
    loader: "ripple-echo",
    url: "/open-source",
    height: 550,
    pattern: {
      background: "radial-gradient(ellipse at 14% 82%, #d4c2f2b0, transparent 50%), linear-gradient(120deg, #f3eefb, #e2d6f6)",
      ink: "#6f36bd",
      waves: "fan",
      lines: 16,
      mask: "radial-gradient(ellipse 53% 38% at center, #0001, #0003 55%, #000 100%)",
      transform: "scale(-1, 1)",
    },
  },
  {
    id: "ai",
    title: "AI",
    bg: "bg-orange-200",
    loader: "middle-ring",
    url: "#",
    height: 550,
    mascot: true,
    pattern: {
      background: "radial-gradient(ellipse at 90% 0%, #ffc28f, transparent 70%), linear-gradient(160deg, #fff0df, #ffdab8)",
      ink: "#da4f0a",
      waves: "ribbon",
      lines: 20,
      mask: "linear-gradient(to bottom, #000 20%, #000b 56%, transparent 94%)",
      // Flatten the ribbon's swoop so it runs more horizontally across the tile.
      transform: "translateY(-6%) scale(1.15, 0.55)",
    },
  },
  {
    id: "blog",
    title: "Blog",
    bg: "bg-rose-200",
    loader: "path-row",
    url: "/blog",
    height: 550,
    pattern: {
      background: "radial-gradient(ellipse at 100% 60%, #f4a9b78f, transparent 68%), linear-gradient(115deg, #fdf0f2, #f9dbe1)",
      ink: "#bc315a",
      waves: "ribbon",
      lines: 20,
      mask: "linear-gradient(to right, transparent 7%, #0006 37%, #000 74%)",
      transform: "scale(-1, 1)",
    },
  },
  {
    id: "gaming",
    title: "Gaming",
    bg: "bg-white",
    loader: "spiral",
    url: "#",
    height: 550,
    portrait: "/home/gaming/chamber-cutout.webp",
    pattern: {
      background: "#dce9fa",
      ink: "#356bb3",
      waves: "fan",
      mask: "linear-gradient(to bottom, #000 12%, #0009 62%, transparent 95%)",
    },
  },
];

function PortfolioTileContent({ item, width }: { item: PortfolioTile; width: number }) {
  const [trigger, setTrigger] = useState(false);
  const isLink = Boolean(item.url && item.url !== "#");
  const hasImages = Boolean(item.images?.length);
  const background = HOME_FEATURES.monotoneTileBackground ? monotoneTileBackground : item.pattern?.background;
  const useSolidDarkBackground = HOME_FEATURES.monotoneTileBackground || item.id === "gaming";
  const matrixSize = Math.min(22, Math.max(14, width * 0.12));
  const dotSize = 2.5 * matrixSize / 22;
  const dotGap = Math.max(1, Math.floor((matrixSize - 5 * dotSize) / 4));
  // The AI animation lights only the middle three rows and columns of the matrix.
  const matrixScale = item.loader === "middle-ring"
    ? 1
    : (3 * dotSize + 2 * dotGap) / (5 * dotSize + 4 * dotGap);

  return (
    <div
      className={`${isLink ? "group " : ""}relative flex h-full flex-col gap-4 overflow-hidden rounded-4xl p-5 lg:@container lg:p-3 dark:shadow-sm dark:ring-1 dark:ring-black/5`}
      onMouseEnter={isLink ? () => setTrigger(true) : undefined}
    >
      <div
        aria-hidden
        className={`absolute inset-0 ${background ? "" : item.bg} opacity-80 motion-safe:transition-opacity group-hover:opacity-100 ${useSolidDarkBackground ? "dark:opacity-[0.98] dark:group-hover:opacity-100" : ""}`}
        style={background ? { background } : undefined}
      />
      {item.pattern && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            color: item.pattern.ink,
            maskImage: "radial-gradient(ellipse 105% 55% at 16% 100%, transparent 25%, #0003 54%, #000 82%)",
          }}
        >
          <EntryWaves
            variant={item.pattern.waves}
            lines={item.pattern.lines}
            className="absolute inset-0 size-full opacity-65"
            style={{ maskImage: item.pattern.mask, transform: item.pattern.transform }}
          />
        </div>
      )}
      {item.portrait && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={publicAsset(item.portrait)}
            alt=""
            width={740}
            height={683}
            decoding="async"
            draggable={false}
            className="absolute right-0 bottom-0 h-[88%] w-[64%] object-contain [object-position:right_bottom] [mask-image:linear-gradient(to_top_right,transparent,#000_44%)]"
          />
        </div>
      )}
      {item.images && <TileImageSlideshow images={item.images} />}
      {item.mascot && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-8 -bottom-11 translate-y-[10%] scale-x-[1.2] brightness-[1.12] lg:right-[5cqi] lg:-bottom-[20cqi]"
        >
          {/* Bottom-right like the Gaming tile's portrait, stretched a little wider and tucked
              partly past the tile's clipped corner. */}
          <ClaudeMascot
            size={152}
            className="block size-38 lg:size-[var(--claude-mascot-size)] lg:[--claude-mascot-size:clamp(3.5rem,66cqi,5rem)]"
          />
        </div>
      )}
      <div className="relative z-10 mt-auto flex flex-col gap-4 lg:gap-2">
        <span aria-hidden className="inline-flex w-fit shrink-0" style={{ scale: matrixScale }}>
          <PortfolioDotMatrix
            variant={item.loader}
            size={matrixSize}
            dotSize={dotSize}
            color={hasImages ? "#ffffff" : "#000000"}
            speed={0.65}
            animated
          />
        </span>
        <div className="flex flex-col gap-1">
          <h3
            className={`text-base tracking-tight sm:text-lg lg:text-[length:clamp(0.8125rem,11cqi,0.9375rem)] lg:leading-tight ${
              hasImages ? "text-white" : "text-zinc-800"
            }`}
          >
            <TextScramble
              speed={0.004}
              trigger={trigger}
              onScrambleComplete={() => setTrigger(false)}
            >
              {item.title}
            </TextScramble>
          </h3>
        </div>
      </div>
    </div>
  );
}

/** Fade article titles in one after another, each followed by its category, like the header bio. */
const articleFadeDelay = (index: number) => 250 + index * 150;
const articleFadeClass = "motion-safe:animate-fade-in-once";

/** Section heading that opens the section's own page, marked with a small diagonal arrow. */
function SectionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      {children}
      <HugeiconsIcon
        icon={ArrowUpRight01Icon}
        size={16}
        strokeWidth={1.7}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground transition-[translate,color] group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
      />
    </Link>
  );
}

export function HomePageMasonary() {
  const sectionDivider =
    "relative min-w-0 before:pointer-events-none before:absolute before:inset-x-0 before:-top-4 before:h-px before:bg-linear-to-r before:from-transparent before:via-border before:to-transparent " +
    "lg:before:inset-x-auto lg:before:inset-y-0 lg:before:-left-4 lg:before:h-auto lg:before:w-px lg:before:bg-linear-to-b";

  return (
    <section className="relative w-full py-10">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="relative flex min-w-0 flex-col [--monotone-tile-background:#fafaf9] lg:[--masonry-columns:3] lg:[--masonry-reference-width-scale:1.5] dark:[--monotone-tile-background:#fff]">
          <h2 className="mb-6 flex min-h-7 items-center font-terminal text-sm font-normal tracking-tight text-foreground">
            root@sandeepkumar.dev ~ % ls
          </h2>
          <Masonry
            items={portfolioItems}
            ease="elastic.out"
            duration={0.9}
            stagger={0.05}
            animateFrom="bottom"
            scaleOnHover={true}
            hoverScale={0.98}
            blurToFocus={true}
            renderItem={(item) => <PortfolioTileContent item={item} width={item.w} />}
          />
          <div className="mt-6 flex min-h-7 items-center">
            <SectionLink to="/crafts">Crafts</SectionLink>
          </div>
        </div>
        <div className="grid min-h-[412px] min-w-0 auto-rows-fr gap-8 lg:min-h-[652px] lg:grid-cols-2">
          <section aria-labelledby="currently-building-title" className={sectionDivider}>
            <h2
              id="currently-building-title"
              className="mb-6 flex min-h-7 items-center font-sans text-xl tracking-tight text-foreground"
            >
              <SectionLink to="/building">Currently building</SectionLink>
            </h2>
            {/* Rise in right after the masonry tiles' staggered entrance. */}
            <BuildingProjects delay={portfolioItems.length * 0.05} />
          </section>
          <section aria-labelledby="writing-title" className={sectionDivider}>
            <h2
              id="writing-title"
              className="mb-6 flex min-h-7 items-center font-sans text-xl tracking-tight text-foreground"
            >
              <SectionLink to="/blog">Writing</SectionLink>
            </h2>
            <ol className="flex flex-col border-t border-border/75">
              {BLOG_POSTS.map(({ title, category, url }, index) => (
                <li key={url} className="border-b border-border/75 transition-colors duration-300 hover:border-foreground">
                  <Link
                    to={url}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 pt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    {/* Keep the number's clipped baseline at the divider, even when a title wraps. */}
                    <span
                      aria-hidden="true"
                      className={`mt-3 h-10 self-end overflow-hidden text-[4rem] tracking-tighter tabular-nums text-foreground ${articleFadeClass}`}
                      style={{ animationDelay: `${articleFadeDelay(index)}ms` }}
                    >
                      <span className="block leading-[0.8] transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-[0.06em]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5 pt-2.5">
                      <span
                        className={`text-sm leading-5 text-foreground ${articleFadeClass}`}
                        style={{ animationDelay: `${articleFadeDelay(index)}ms` }}
                      >
                        {title}
                      </span>
                      <span
                        className={`text-xs leading-4 text-muted-foreground transition-colors group-hover:text-foreground ${articleFadeClass}`}
                        style={{ animationDelay: `${articleFadeDelay(index) + 150}ms` }}
                      >
                        {category}
                      </span>
                    </span>
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      size={15}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="mt-3.5 shrink-0 text-muted-foreground transition-[translate,color] group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      <div aria-hidden="true" className="mt-8 min-h-40 rounded-xl border border-border" />
    </section>
  );
}
