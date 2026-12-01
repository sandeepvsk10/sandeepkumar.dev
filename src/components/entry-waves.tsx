import type { CSSProperties } from "react";

/** The ribbon's lines spread across the same band; fewer lines leave wider gaps between them. */
const ribbonPaths = (count: number) => Array.from({ length: count }, (_, index) => {
  const t = index / (count - 1);
  return `M -22 ${85 + 45 * t}
    C ${100 + 28 * t} ${29 - 28 * t}, ${147 + 31 * t} ${-9 + 36 * t}, ${167 + 10 * t} ${39 + 9 * t}
    C ${175 + 94 * t} ${99 + 23 * t}, ${111 + 120 * t} ${228 - 3 * t}, ${232 + 76 * t} ${184 - 14 * t}
    C ${302 - 8 * t} ${159 + 73 * t}, ${344 + 33 * t} ${119 + 99 * t}, 422 ${160 + 32 * t}`;
});

const ribbons = new Map<number, string[]>();
const ribbon = (count: number) => {
  if (!ribbons.has(count)) ribbons.set(count, ribbonPaths(count));
  return ribbons.get(count)!;
};

const fanPaths = (count: number) => Array.from({ length: count }, (_, index) => {
  const t = index / (count - 1);
  return `M ${-56 + 166 * t} -22
    C ${-22 + 136 * t} ${103 + 54 * t}, ${92 + 121 * t} ${192 + 38 * t}, ${213 + 43 * t} ${146 + 71 * t}
    S ${341 - 28 * t} ${101 + 93 * t}, 424 ${119 + 96 * t}`;
});

/** Faint lines that cross the fan, thinned in step with it. */
const crossingPaths = (count: number) => Array.from({ length: count }, (_, index) => {
  const t = index / (count - 1);
  return `M -22 ${170 + 57 * t}
    C ${46 + 29 * t} ${182 - 102 * t}, ${116 + 33 * t} ${-9 + 82 * t}, ${158 + 36 * t} ${103 + 34 * t}
    S ${221 + 24 * t} ${218 - 6 * t}, 424 ${112 + 93 * t}`;
});

const fans = new Map<number, { lines: string[]; crossing: string[] }>();
const fan = (count: number) => {
  if (!fans.has(count)) {
    fans.set(count, { lines: fanPaths(count), crossing: crossingPaths(Math.max(2, Math.round(count * 16 / 22))) });
  }
  return fans.get(count)!;
};

/**
 * Fine flowing line patterns used as card backgrounds (Mistakes cards, home masonry tiles). Lines keep a
 * hairline width at any card size (non-scaling strokes) and take their colour from `currentColor`.
 */
export function EntryWaves({
  variant,
  className = "mistakes-entry-waves",
  style,
  lines,
}: {
  variant: "ribbon" | "fan";
  className?: string;
  style?: CSSProperties;
  /** How many lines to draw across the same band (ribbon 28, fan 22 by default); fewer means wider gaps. */
  lines?: number;
}) {
  const fanSet = variant === "fan" ? fan(lines ?? 22) : null;
  const paths = fanSet ? fanSet.lines : ribbon(lines ?? 28);

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 400 220"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.65"
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((path, index) => (
        <path key={path} d={path} strokeOpacity={0.42 + 0.42 * index / paths.length} vectorEffect="non-scaling-stroke" />
      ))}
      {fanSet && (
        <g strokeOpacity="0.33">
          {fanSet.crossing.map((path) => (
            <path key={path} d={path} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      )}
    </svg>
  );
}
