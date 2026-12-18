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
import { flavors } from "@catppuccin/palette";

// Keep one token stream for every palette, including light/dark switches.
const tokenRoles = new Map();
for (const [role, names] of Object.entries({
  accent: ["mauve", "pink", "lavender"], blue: ["blue", "sky", "sapphire"],
  green: ["green", "teal"], amber: ["yellow", "peach", "rosewater"],
  red: ["red", "maroon", "flamingo"], muted: ["overlay2", "subtext0"],
})) {
  for (const name of names) tokenRoles.set(flavors.latte.colors[name].hex, role);
}
const syntax = {
  tokens(lines) {
    for (const line of lines) for (const token of line) {
      token.color = `var(--${tokenRoles.get(token.color?.toLowerCase()) ?? "text"})`;
    }
  },
};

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
  site: "https://vitus213.github.io",
  integrations: [mdx(), sitemap(), pagefind()],
  markdown: {
    shikiConfig: { theme: "catppuccin-latte", transformers: [syntax] },
    processor: unified({
      remarkPlugins: [remarkMath, remarkAlert, diagrams],
      rehypePlugins: [rehypeKatex],
    }),
  },
  vite: { plugins: [tailwind()] },
});
