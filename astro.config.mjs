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
import { checkSite } from "./src/lib/check-site.mjs";
import { code } from "./src/lib/code.mjs";
import { toString } from "mdast-util-to-string";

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

function validateMarkdown() {
  return (tree, file) => {
    const mathError = file.messages.find(message => message.source === "rehype-katex");
    if (mathError) file.fail(mathError.reason, mathError.place);
    // Spaces in the inner label determine which pair of brackets becomes the link.
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "a") return;
      const before = parent.children[index - 1]?.value;
      const after = parent.children[index + 1]?.value;
      const nestedURL = /^\[.+\]\(/.test(node.properties.href);
      if (nestedURL || (/\[[^\]]+\]\($/.test(before) && after?.startsWith(")"))) {
        file.fail("Nested Markdown link", node.position);
      }
    });
  };
}

// A post's frontmatter title is rendered by the layout; a duplicate leading `#` is dropped,
// and every other `#` becomes `##` so each page has exactly one <h1>.
function stripLeadingH1() {
  return (tree, file) => {
    const { children } = tree;
    const title = file.data?.astro?.frontmatter?.title?.trim();
    const first = children.find(node => node.type !== "text" || node.value.trim());
    if (title && first?.type === "heading" && first.depth === 1 && toString(first).trim() === title) {
      children.splice(children.indexOf(first), 1);
    }
    for (const node of children) if (node.type === "heading" && node.depth === 1) node.depth = 2;
  };
}

// Wide tables scroll inside their own box instead of overflowing the page.
function wrapTables() {
  return tree => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName !== "table" || parent.tagName === "div" && parent.properties?.className?.includes("table-wrap")) return;
      parent.children[index] = { type: "element", tagName: "div", properties: { className: ["table-wrap"] }, children: [node] };
    });
  };
}

// `auto` lets lazy images use their laid-out width. Browsers without it fall back to the column,
// capped at the widest reader width (see --article-width and --gutter in global.css).
const articleSizes = "auto, (min-width: 1008px) 960px, calc(100vw - 48px)";

function articleImages() {
  // Astro optimizes the same paths: neither a URL nor a site-absolute public file.
  const isLocal = src => typeof src === "string" && !URL.canParse(src) && !src.startsWith("/");
  return tree => visit(tree, "element", node => {
    if (node.tagName === "img" && isLocal(node.properties.src)) node.properties.sizes = articleSizes;
  });
}

const site = "https://vitus213.github.io";
export default defineConfig({
  site,
  integrations: [mdx(), sitemap(), {
    name: "check-site",
    hooks: { "astro:build:done": ({ dir }) => checkSite(dir, site) },
  }, pagefind()],
  // Candidates never exceed the source, so small images keep their size and `src` stays the
  // full-size file, which medium-zoom loads on zoom (ArticleTools).
  image: { layout: "constrained", breakpoints: [480, 960, 1600] },
  markdown: {
    shikiConfig: { theme: "catppuccin-latte", transformers: [syntax, code()] },
    processor: unified({
      remarkPlugins: [remarkMath, remarkAlert, diagrams, stripLeadingH1],
      rehypePlugins: [rehypeKatex, validateMarkdown, articleImages, wrapTables],
    }),
  },
  vite: { plugins: [tailwind()] },
});
