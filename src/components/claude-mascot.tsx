import { useEffect, useRef, useState } from "react";

import flag from "@/assets/claude-mascot/claude-flag.svg";
import confetti from "@/assets/claude-mascot/claude-mascot.svg";
import props from "@/assets/claude-mascot/claude-props.svg";

const versions = [
  { src: confetti, alt: "Claude mascot waving with confetti", duration: 1750, offset: -1 },
  { src: flag, alt: "Claude mascot waving a checkered flag", duration: 630, offset: -7 },
  { src: props, alt: "Claude mascot dancing and playing with props", duration: 3360, offset: -4 },
] as const;

/** Base size the per-animation offsets were tuned for. */
const BASE_SIZE = 40;
const HOLD_DURATION = 2000;

interface ClaudeMascotProps {
  /** Default animation size in pixels. CSS can override it with --claude-mascot-size. */
  size?: number;
  className?: string;
}

/** Plays each mascot animation once and holds its resting pose before moving on. */
export function ClaudeMascot({ size = BASE_SIZE, className = "h-8 w-10" }: ClaudeMascotProps) {
  const animationSize = `var(--claude-mascot-size, ${size}px)`;
  const imageRef = useRef<HTMLImageElement>(null);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;

    function syncPlayback() {
      clearTimeout(timer);
      if (!motion.matches && image?.complete && image.naturalWidth > 0) {
        timer = setTimeout(() => {
          setIndex((current) => (current + 1) % versions.length);
        }, versions[index].duration + HOLD_DURATION);
      }
    }

    syncPlayback();
    image.addEventListener("load", syncPlayback);
    motion.addEventListener("change", syncPlayback);
    return () => {
      clearTimeout(timer);
      image.removeEventListener("load", syncPlayback);
      motion.removeEventListener("change", syncPlayback);
    };
  }, [index]);

  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <img
        ref={imageRef}
        key={index}
        src={versions[index].src}
        alt={versions[index].alt}
        width={size}
        height={size}
        className="absolute left-1/2 top-1/2 max-w-none object-contain"
        style={{
          width: animationSize,
          height: animationSize,
          transform: `translate(-50%, -50%) translateY(calc(${animationSize} * ${versions[index].offset / BASE_SIZE}))`,
        }}
      />
    </span>
  );
}
