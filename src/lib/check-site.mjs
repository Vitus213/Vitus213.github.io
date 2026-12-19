import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "parse5";
import { parseSrcset } from "srcset";

export function checkSite(dir, site) {
  const root = fileURLToPath(dir);
  const pages = new Map();
  const links = [];
  const errors = [];
  for (const file of readdirSync(root, { recursive: true })) {
    if (!file.endsWith(".html")) continue;
    const ids = new Set();
    const headings = [];
    const anchors = [];
    let minimum, depth, title;
    const path = join(root, file);
    const base = new URL(file.replace(/index\.html$/, ""), site);
    pages.set(path, ids);
    function text(node) {
      return node.value ?? node.childNodes.map(text).join("");
    }
    function reference(ref) {
      if (!ref || ref.startsWith("data:")) return;
      const url = new URL(ref, base);
      if (url.origin === base.origin) links.push({ file, ref, url });
    }
    function walk(node, inPost = false) {
      if (node.attrs?.length) {
        const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
        const { id, href, src, "data-anchor": anchor } = attrs;
        if ("data-toc-min" in attrs) {
          minimum = Number(attrs["data-toc-min"]);
          depth = Number(attrs["data-toc-depth"]);
        }
        if (attrs["data-pagefind-meta"] === "title") title = text(node);
        if (node.tagName === "article" && "data-post" in attrs) inPost = true;
        if (id) {
          if (ids.has(id)) errors.push(`${file}: duplicate id ${id}`);
          ids.add(id);
          if (inPost && /^h[1-6]$/.test(node.tagName) && !(node.tagName === "h1" && text(node) === title)) {
            headings.push({ id, level: Number(node.tagName[1]) });
          }
        }
        if (anchor) {
          if (href !== `#${anchor}`) errors.push(`${file}: invalid outline link ${anchor}`);
          anchors.push(anchor);
        }
        if (node.tagName === "img" && (!("alt" in attrs) || (inPost && !attrs.alt.trim()))) {
          errors.push(`${file}: missing image description ${src}`);
        }
        reference(href);
        reference(src);
        reference(attrs["data-zoom-src"]);
        if (attrs.srcset) for (const candidate of parseSrcset(attrs.srcset, { strict: true })) reference(candidate.url);
      }
      for (const child of node.childNodes ?? []) walk(child, inPost);
    }
    walk(parse(readFileSync(path, "utf8")));
    const first = Math.min(...headings.map(h => h.level));
    const eligible = headings.filter(h => h.level - first < depth);
    const expected = minimum && eligible.length >= minimum ? eligible : [];
    if (anchors.length !== expected.length || expected.some((h, i) => h.id !== anchors[i])) {
      errors.push(`${file}: outline does not match article headings (${anchors.length} links, expected ${expected.length})`);
    }
  }
  const checked = new Set();
  for (const { file, ref, url } of links) {
    if (checked.has(url.href)) continue;
    const path = join(root, decodeURIComponent(url.pathname));
    const ids = pages.get(path) ?? pages.get(join(path, "index.html"));
    const valid = ids ? !url.hash || ids.has(decodeURIComponent(url.hash.slice(1)))
      : statSync(path, { throwIfNoEntry: false })?.isFile();
    if (valid) checked.add(url.href);
    else errors.push(`${file}: broken link ${ref}`);
  }
  if (errors.length) throw new Error([...new Set(errors)].join("\n"));
}
