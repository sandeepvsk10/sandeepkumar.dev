import { AiMagicIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { BlogPost } from "@/components/blog-post";

export default function GrokDotMusePostPage() {
  return (
    <BlogPost
      category="AI"
      title="How Grok Dot Muse Works"
      icon={<HugeiconsIcon icon={AiMagicIcon} size={32} strokeWidth={1.5} aria-hidden="true" />}
    >
      <p className="text-base font-normal leading-6 text-muted-foreground">Coming soon.</p>
    </BlogPost>
  );
}
