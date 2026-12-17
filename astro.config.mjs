import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@tailwindcss/vite";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkAlert from "remark-github-blockquote-alert";
import pagefind from "astro-pagefind";
import { visit } from "unist-util-visit";
import { render } from "mermaid";

// Mermaid 13 runs in Node. Keeping SVG inside an image isolates its IDs and styles.
function diagrams() {
  return async tree => {
    const fences = [];
    visit(tree, "code", node => { if (node.lang === "mermaid") fences.push(node); });
    for (const node of fences) {
      const { svg } = await render("diagram", node.value);
      node.type = "image";
      node.url = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
      node.alt = node.meta || "Mermaid 图表";
    }
  };
}

export default defineConfig({
  site: "https://vitus213.xyz",
  integrations: [mdx(), sitemap(), pagefind()],
  markdown: { processor: unified({
    remarkPlugins: [remarkMath, remarkAlert, diagrams],
    rehypePlugins: [rehypeKatex],
  }) },
  vite: { plugins: [tailwind()] },
});
