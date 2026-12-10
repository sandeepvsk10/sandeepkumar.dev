import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv, type Plugin } from "vite";

import routes from "./src/routes.json" with { type: "json" };

/**
 * GitHub Pages has no SPA fallback, so a direct visit to `/blog` would 404. For Pages builds, copy the
 * built `index.html` to `<route>/index.html` for every registered route, plus `404.html` so unknown URLs
 * still render the app's not-found screen. Asset URLs in the HTML are absolute (they include the base),
 * so the same document works at any depth. Other builds keep the single `index.html` that nginx falls back to.
 */
function staticRouteHtml(): Plugin {
  return {
    name: "static-route-html",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const entry = bundle["index.html"];
      if (!entry || entry.type !== "asset") return;
      for (const { path } of routes) {
        const route = path.replace(/^\/+|\/+$/g, "");
        if (!route) continue;
        this.emitFile({ type: "asset", fileName: `${route}/index.html`, source: entry.source });
      }
      this.emitFile({ type: "asset", fileName: "404.html", source: entry.source });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react(), tailwindcss(), env.PAGES_STATIC_ROUTES === "true" && staticRouteHtml()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
