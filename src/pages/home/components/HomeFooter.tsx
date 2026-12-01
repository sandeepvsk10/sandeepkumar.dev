import { HomeFooterSocials } from "./home-footer-socials";
import { HomeFooterBubble, type FooterMessage } from "./home-footer-bubble";

const giphy = "https://media.giphy.com/media/nWolkCULqLT4oG9dph";

const FOOTER_MESSAGES: FooterMessage[] = [
  { kind: "text", text: "Thanks for stopping by" },
  {
    kind: "image",
    src: `${giphy}/200w.webp`,
    alt: "A cat shaking its head",
    width: 36,
    height: 36,
    instant: true,
  },
];

export function HomeFooter() {
  return (
    <footer
      className="flex flex-col items-center gap-8 border-t border-border/60 pb-[60px] pt-10 text-center sm:flex-row sm:items-stretch sm:justify-between sm:gap-12 sm:text-left"
      aria-label="Site footer"
    >
      <div className="flex min-w-0 max-w-lg flex-1 flex-col items-center justify-center gap-1.5 sm:max-w-xl sm:items-start">
        <HomeFooterBubble messages={FOOTER_MESSAGES} />
      </div>
      <HomeFooterSocials />
    </footer>
  );
}
