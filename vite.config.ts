import { readFileSync, existsSync } from "node:fs";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

function siteMeta() {
  return {
    name: "site-meta",
    transformIndexHtml(html: string) {
      if (!existsSync("data/site.config.json")) return html;
      const site = JSON.parse(readFileSync("data/site.config.json", "utf8")) as {
        title: string;
        description: string;
      };
      return html
        .replace("<title>Family history</title>", `<title>${site.title}</title>`)
        .replace('content="A family history site."', `content="${site.description}"`)
        .replace('content="Family history"', `content="${site.title}"`);
    },
  };
}

export default defineConfig({
  plugins: [react(), siteMeta()],
  test: {
    environment: "node",
    testTimeout: 60000,
    hookTimeout: 60000,
  },
});
