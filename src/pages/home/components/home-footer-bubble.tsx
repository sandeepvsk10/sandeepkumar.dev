import { useEffect, useRef, useState } from "react";

import { publicAsset } from "@/lib/public-asset";

import "./home-footer-bubble.css";

export type FooterMessage = (
  | { kind: "text"; text: string }
  | { kind: "image"; src: string; srcSet?: string; alt: string; width: number; height: number }
) & {
  /** Arrive straight after the pause, without a typing indicator first. */
  instant?: boolean;
};

const typingTime = 900;
const pauseBetween = 500;
/** Extra beat before a message that arrives without typing, so it doesn't feel instant. */
const instantDelay = 350;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * An incoming iMessage thread: once the footer scrolls near, messages pop in one by one with iMessage's springy
 * arrival, each preceded by a typing indicator unless marked instant. The avatar stays put beside the first
 * message, and only the newest text bubble keeps its tail, as in Messages. Every message is laid out from the
 * start (just hidden), so nothing shifts as they arrive.
 */
export function HomeFooterBubble({ messages }: { messages: FooterMessage[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(prefersReducedMotion);
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? messages.length : 0));
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || started) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setStarted(true);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

  // Pause → (typing →) message, until the thread is complete. The first message starts without the pause.
  useEffect(() => {
    if (!started || shown >= messages.length) return;
    const reveal = () => {
      setTyping(false);
      setShown((count) => count + 1);
    };
    const timer = typing
      ? window.setTimeout(reveal, typingTime)
      : window.setTimeout(
          () => (messages[shown]?.instant ? reveal() : setTyping(true)),
          shown === 0 ? 0 : pauseBetween + (messages[shown]?.instant ? instantDelay : 0),
        );
    return () => window.clearTimeout(timer);
  }, [started, typing, shown, messages]);

  return (
    <div ref={ref} className="flex flex-col items-start gap-[0.45em] text-xs">
      {messages.map((message, index) => {
        const isShown = index < shown;
        return (
          <div key={index} className="flex items-start gap-[0.55em]">
            {/* Sender avatar, as in a group chat: it arrives with the first typing indicator and stays beside the
                first message; later rows keep its width so the messages line up. */}
            {index === 0 ? (
              <img
                src={publicAsset("/home/portfolio-128.webp")}
                alt=""
                width={28}
                height={28}
                className="home-footer-avatar size-7 shrink-0 rounded-full object-cover"
                data-shown={started || undefined}
              />
            ) : (
              <span aria-hidden="true" className="w-7 shrink-0" />
            )}
            <div className="relative ml-[0.4em]">
              {message.kind === "text" ? (
                <p
                  className="home-footer-bubble"
                  data-shown={isShown || undefined}
                  data-tail={(!typing && index === shown - 1) || undefined}
                >
                  {message.text}
                </p>
              ) : (
                <img
                  src={message.src}
                  srcSet={message.srcSet}
                  sizes={`${message.width}px`}
                  alt={message.alt}
                  width={message.width}
                  height={message.height}
                  style={{ width: message.width, height: message.height }}
                  className="home-footer-media"
                  data-shown={isShown || undefined}
                />
              )}
              {typing && index === shown && (
                <span className="home-footer-bubble home-footer-typing" data-tail role="status" aria-label="Typing">
                  <span />
                  <span />
                  <span />
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
