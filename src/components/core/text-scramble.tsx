import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
} from "react";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const POOL =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function randomChar() {
  return POOL[Math.floor(Math.random() * POOL.length)]!;
}

type TextScrambleOwnProps = {
  children: string;
  speed?: number;
  trigger?: boolean;
  onHoverStart?: () => void;
  onScrambleComplete?: () => void;
};

type TextScrambleProps<T extends ElementType = "span"> = TextScrambleOwnProps &
  Omit<ComponentPropsWithoutRef<T>, keyof TextScrambleOwnProps | "children"> & {
    as?: T;
  };

export function TextScramble<T extends ElementType = "span">({
  children: text,
  className,
  as,
  speed = 0.03,
  trigger = false,
  onHoverStart,
  onScrambleComplete,
  ...rest
}: TextScrambleProps<T>) {
  const Component = (as ?? "span") as ElementType;
  const prefersReducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(text);
  const completeRef = useRef(onScrambleComplete);
  const completedRun = useRef<{ text: string; speed: number } | null>(null);

  useEffect(() => {
    completeRef.current = onScrambleComplete;
  }, [onScrambleComplete]);

  useEffect(() => {
    if (!trigger) {
      completedRun.current = null;
      return;
    }
    if (completedRun.current?.text === text && completedRun.current.speed === speed) return;

    const finish = () => {
      completedRun.current = { text, speed };
      setDisplay(text);
      completeRef.current?.();
    };

    if (prefersReducedMotion) {
      finish();
      return;
    }

    const characters = Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
      ({ segment }) => segment
    );
    const len = characters.length;
    const totalIterations = Math.max(len * 5, 8);
    let frame = 0;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      const progress = Math.min(1, frame / totalIterations);
      const revealed = Math.floor(progress * len);

      let out = "";
      for (let i = 0; i < len; i++) {
        const ch = characters[i]!;
        if (i < revealed) out += ch;
        else if (ch === " " || ch === "—" || ch === "-") out += ch;
        else if (!/[\p{L}\p{N}]/u.test(ch)) out += ch;
        else out += randomChar();
      }

      if (revealed >= len) {
        finish();
        return;
      }

      setDisplay(out);
      frame++;

      const delayMs = Math.max(1, speed * 1000);
      timeout = setTimeout(tick, delayMs);
    };

    tick();

    return () => clearTimeout(timeout);
  }, [trigger, text, speed, prefersReducedMotion]);

  return (
    <Component
      className={className}
      onMouseEnter={() => onHoverStart?.()}
      {...rest}
    >
      {trigger && !prefersReducedMotion ? display : text}
    </Component>
  );
}
