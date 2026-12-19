import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { checkSite } from "../src/lib/check-site.mjs";

test("validate article outline completeness and local image references", () => {
  const dir = pathToFileURL(test.info().outputPath("site") + "/");
  mkdirSync(dir, { recursive: true });
  function check(markup) {
    writeFileSync(new URL("index.html", dir), markup);
    checkSite(dir, "https://example.org");
  }
  const link = id => `<a href="#${id}" data-anchor="${id}">${id}</a>`;
  const page = `<div data-toc-min="2" data-toc-depth="2">
    <article data-post><h2 id="a">A</h2><h3 id="b">B</h3><h4 id="c">C</h4></article>
    <footer><h2 id="d">D</h2></footer></div>`;
  check(page + link("a") + link("b"));
  for (const ids of [[], ["a"], ["a", "d"], ["b", "a"], ["a", "a"]]) {
    expect(() => check(page + ids.map(link).join(""))).toThrow(/outline/);
  }
  writeFileSync(new URL("image.svg", dir), `<svg xmlns="http://www.w3.org/2000/svg"/>`);
  check(`<img alt="" src="/image.svg" srcset="/image.svg 1x">`);
  expect(() => check(`<img src="/image.svg">`)).toThrow(/missing image description/);
  expect(() => check(`<article data-post><img alt="" src="/image.svg"></article>`)).toThrow(/missing image description/);
  expect(() => check(`<img alt="chart" srcset="/image.svg 1x, /missing.webp 2x">`)).toThrow(/missing.webp/);
  expect(() => check(`<a href="https://example.org/old/">old</a>`)).toThrow(/broken link/);
});
