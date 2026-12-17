import { publicAsset } from "@/lib/public-asset";
import "./insertdisc-preview.css";

const discs = [
  { name: "Grok Bot", image: "/building/insertdisc-grok-bot.webp" },
  { name: "OpenCode", image: "/building/insertdisc-opencode.webp" },
  { name: "Tailscale", image: "/building/insertdisc-tailscale.webp" },
];

export function InsertDiscPreview() {
  return (
    <div
      role="img"
      aria-label="Grok Bot, OpenCode, and Tailscale compact discs"
      className="absolute inset-0 overflow-hidden"
    >
      <div className="insertdisc-wheel">
        {discs.map(({ name, image }) => (
          <div key={name} className="insertdisc-wheel-cabin">
            <img
              src={publicAsset(image)}
              alt=""
              width={960}
              height={960}
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
