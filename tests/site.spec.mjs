import { test, expect } from "@playwright/test";

const post = "/blog/ted2_how-to-speak-that-others-want-to-listen/";

test("mobile portfolio and public resume", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["/", "/blog/", "/projects/", "/work/", "/about/"]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    if (path === "/blog/") {
      await page.locator(`a[href="#year-2024"]`).click();
      await expect(page.locator("#year-2024")).toBeInViewport();
    }
  }
  await page.locator(`a[href="/work/#alipay"]`).click();
  await expect(page.locator("#alipay")).toBeInViewport();
  const download = page.waitForEvent("download");
  await page.locator(`a[download][href="/resume.pdf"]`).click();
  const pdf = await (await download).createReadStream();
  const chunks = [];
  for await (const chunk of pdf) chunks.push(chunk);
  expect(Buffer.concat(chunks).subarray(0, 5).toString()).toBe("%PDF-");
});

test("reading preferences persist through navigation and reload", async ({ page }) => {
  await page.goto(post);
  await page.getByRole("button", { name: "Reading settings" }).click();
  for (const value of ["dark", "gruvbox", "contour"]) {
    await page.locator(`#preferences label:has(input[value="${value}"])`).click();
  }
  await page.keyboard.press("Escape");
  await page.locator(`header a[href="/"]`).click();
  await expect(page).toHaveURL("/");
  await page.reload();
  await expect(page.locator("html.dark")).toHaveAttribute("data-palette", "gruvbox");
  await expect(page.locator("html")).toHaveAttribute("data-background", "contour");
});

test("search waits for styles and opens once on repeated activation", async ({ page }) => {
  const styles = Promise.withResolvers();
  await page.route("**/pagefind-component-ui.css", async route => {
    await styles.promise;
    await route.continue();
  });
  await page.goto("/");
  await page.click("#search");
  await page.evaluate(() => customElements.whenDefined("pagefind-modal"));
  await page.keyboard.press("Control+k");
  const dialog = page.locator("pagefind-modal dialog[open]");
  await expect(dialog).toHaveCount(0);
  styles.resolve();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});
test("search retries a failed stylesheet and returns indexed posts", async ({ page }) => {
  await page.route("**/pagefind-component-ui.css", route => route.abort(), { times: 1 });
  await page.goto("/");
  const failed = page.waitForEvent("requestfailed", req => req.url().endsWith("pagefind-component-ui.css"));
  await page.click("#search");
  await failed;
  await expect(page.locator("#search")).not.toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Control+k");
  const dialog = page.locator("pagefind-modal dialog[open]");
  await dialog.locator("input").first().fill("cgroup");
  await expect(dialog.locator(`a[href*="/blog/cgroup"]`).first()).toBeVisible();
});

for (const width of [360, 700, 1440]) {
  test(`outline jumps and natural scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    for (const [slug, target] of [["guitar-learn", "喜欢的曲子"], ["openclash-game-dns-fix", "国内-dns-服务器选项"], ["2024年终总结", "生活"], ["cgroup", "九参考资料"]]) {
      await page.goto(`/blog/${slug}/`);
      await page.evaluate(() => document.fonts.ready);
      const selected = page.locator(`[data-anchor="${target}"]`);
      if (width < 1200) await page.click(".outline-nav summary");
      await selected.click();
      await expect(selected).toHaveAttribute("aria-current", "location");
      await expect(page.locator(`[id="${target}"]`)).toBeInViewport();
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(selected).not.toHaveAttribute("aria-current", "location");
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator("[data-anchor]").last()).toHaveAttribute("aria-current", "location");
    }
    await page.goto(post);
    if (width < 1200) await page.click(".outline-nav summary");
    await page.click(`[data-anchor="judging"]`);
    await expect(page.locator(`[data-anchor="judging"]`)).toHaveAttribute("aria-current", "location");
    const top = await page.locator("#judging").evaluate(el => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(await page.locator("header").evaluate(el => el.getBoundingClientRect().bottom));
  });
}
