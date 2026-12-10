import {
  type FocusEvent,
  type MouseEvent,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router";
import { gsap } from "gsap";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

import "./masonry.css";

export interface MasonryItem {
  id: string;
  height: number;
  url?: string;
  [key: string]: unknown;
}

export interface GridItem extends MasonryItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface MasonryProps<T extends MasonryItem> {
  items: T[];
  renderItem: (item: T & { x: number; y: number; w: number; h: number }) => ReactNode;
  ease?: string;
  duration?: number;
  stagger?: number;
  animateFrom?: "top" | "bottom" | "left" | "right" | "center" | "random";
  scaleOnHover?: boolean;
  hoverScale?: number;
  blurToFocus?: boolean;
}

const useMeasure = (prefersReducedMotion: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState({ width: 0, columns: 1, gutter: 0, referenceWidthScale: 1 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = (nextWidth: number, styles = getComputedStyle(element)) => {
      // Hidden tabs can briefly report zero; keep the last usable layout.
      if (!(nextWidth > 0)) return;
      const preferredColumns = Number(styles.getPropertyValue("--masonry-columns"));
      const columns = preferredColumns > 0
        ? preferredColumns
        : nextWidth >= 540 ? 3 : nextWidth >= 440 ? 2 : 1;
      const gutter = Number.parseFloat(styles.getPropertyValue("--masonry-tile-gutter")) || 0;
      const referenceWidthScale = Number(styles.getPropertyValue("--masonry-reference-width-scale")) || 1;
      setLayout((current) => (
        current.width === nextWidth && current.columns === columns &&
        current.gutter === gutter && current.referenceWidthScale === referenceWidthScale
          ? current
          : { width: nextWidth, columns, gutter, referenceWidthScale }
      ));
    };

    if (prefersReducedMotion) {
      // Use the layout width so the site's CSS zoom does not affect the measurement.
      const styles = getComputedStyle(element);
      measure(Number.parseFloat(styles.width), styles);
    }
    const ro = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    ro.observe(element);
    return () => ro.disconnect();
  }, [prefersReducedMotion]);

  return [ref, layout] as const;
};

function settleTile(element: HTMLElement, item: GridItem) {
  gsap.killTweensOf(element);
  gsap.set(element, {
    opacity: 1,
    filter: "blur(0px)",
    x: item.x,
    y: item.y,
    width: item.w,
    height: item.h,
    scale: 1,
  });
}

export function Masonry<T extends MasonryItem>({
  items,
  renderItem,
  ease = "power3.out",
  duration = 0.6,
  stagger = 0.05,
  animateFrom = "bottom",
  scaleOnHover = true,
  hoverScale = 0.95,
  blurToFocus = true,
}: MasonryProps<T>) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [containerRef, { width, columns, gutter, referenceWidthScale }] = useMeasure(prefersReducedMotion);

  const getInitialPosition = (item: GridItem) => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!containerRect) return { x: item.x, y: item.y };

    let direction: string = animateFrom;

    if (animateFrom === "random") {
      const directions = ["top", "bottom", "left", "right"];
      direction = directions[Math.floor(Math.random() * directions.length)];
    }

    switch (direction) {
      case "top":
        return { x: item.x, y: -200 };
      case "bottom":
        return { x: item.x, y: window.innerHeight + 200 };
      case "left":
        return { x: -200, y: item.y };
      case "right":
        return { x: window.innerWidth + 200, y: item.y };
      case "center":
        return {
          x: containerRect.width / 2 - item.w / 2,
          y: containerRect.height / 2 - item.h / 2,
        };
      default:
        return { x: item.x, y: item.y + 100 };
    }
  };

  const grid = useMemo(() => {
    if (!width) return [];

    const colHeights = new Array(columns).fill(0);
    const columnWidth = width / columns;
    const referenceWidth = columnWidth * referenceWidthScale;
    // Preserve the visible tile's proportions while keeping the gutter fixed.
    const heightScale = referenceWidth > gutter ? (columnWidth - gutter) / (referenceWidth - gutter) : 1;

    return items.map((child) => {
      const col = colHeights.indexOf(Math.min(...colHeights));
      const x = columnWidth * col;
      const height = gutter + (child.height * 0.4 - gutter) * heightScale;
      const y = colHeights[col];

      colHeights[col] += height;

      return { ...child, x, y, w: columnWidth, h: height };
    });
  }, [columns, gutter, items, referenceWidthScale, width]);

  const containerHeight = useMemo(() => {
    if (grid.length === 0) return 0;
    return Math.max(...grid.map((item) => item.y + item.h));
  }, [grid]);

  const hasMounted = useRef(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || grid.length === 0) return;

    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const targets: HTMLElement[] = [];

    grid.forEach((item, index) => {
      const element = container.querySelector<HTMLElement>(`[data-key="${item.id}"]`);
      if (!element) return;
      targets.push(element);

      const animationProps = {
        x: item.x,
        y: item.y,
        width: item.w,
        height: item.h,
      };

      if (prefersReducedMotion || document.hidden || (!hasMounted.current && isMobile)) {
        settleTile(element, item);
      } else if (!hasMounted.current) {
        const initialPos = getInitialPosition(item);
        gsap.fromTo(element, {
          opacity: 0,
          x: initialPos.x,
          y: initialPos.y,
          width: item.w,
          height: item.h,
          ...(blurToFocus && { filter: "blur(10px)" }),
        }, {
          opacity: 1,
          ...animationProps,
          ...(blurToFocus && { filter: "blur(0px)" }),
          duration: 0.8,
          ease: "power3.out",
          delay: index * stagger,
        });
      } else {
        gsap.to(element, {
          opacity: 1,
          ...animationProps,
          filter: "blur(0px)",
          duration,
          ease,
          overwrite: "auto",
        });
      }
    });

    hasMounted.current = true;

    return () => {
      gsap.killTweensOf(targets);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid, stagger, animateFrom, blurToFocus, duration, ease, prefersReducedMotion]);

  useEffect(() => {
    const restoreTiles = () => {
      const container = containerRef.current;
      if (!container) return;

      grid.forEach((item) => {
        const element = container.querySelector<HTMLElement>(`[data-key="${item.id}"]`);
        if (element) settleTile(element, item);
      });
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restoreTiles();
    };

    document.addEventListener("visibilitychange", restoreTiles);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", restoreTiles);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [grid, containerRef]);

  useEffect(() => {
    return () => {
      hasMounted.current = false;
    };
  }, []);

  const animateHover = (event: MouseEvent<HTMLElement>, scale: number) => {
    if (!scaleOnHover || prefersReducedMotion) return;
    gsap.to(event.currentTarget, {
      scale,
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  return (
    <div
      ref={containerRef}
      className="masonry-list"
      style={{ height: containerHeight > 0 ? containerHeight : undefined }}
    >
      {grid.map((item) => {
        const { url } = item;
        const wrapper = { "data-key": item.id, className: "masonry-item-wrapper" };
        const content = (
          <div className="masonry-item-content">
            {renderItem(item)}
          </div>
        );

        if (!url || url === "#") {
          return <div key={item.id} {...wrapper}>{content}</div>;
        }

        const linkProps = {
          ...wrapper,
          onFocus: (event: FocusEvent<HTMLElement>) => {
            if (event.currentTarget.matches(":focus-visible")) settleTile(event.currentTarget, item);
          },
          onMouseEnter: (event: MouseEvent<HTMLElement>) => animateHover(event, hoverScale),
          onMouseLeave: (event: MouseEvent<HTMLElement>) => animateHover(event, 1),
        };

        return /^(?:https?:)?\/\//i.test(url) ? (
          <a key={item.id} {...linkProps} href={url} target="_blank" rel="noopener">{content}</a>
        ) : (
          <Link key={item.id} {...linkProps} to={url}>{content}</Link>
        );
      })}
    </div>
  );
}

export default Masonry;
