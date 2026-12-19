import { expect, test } from "@playwright/test";

const lab = "/blog/cmu15-445_project0/";

test("formulas, code folding, highlighted lines and full clipboard contents", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(lab);
  await expect(page.locator(".katex .msupsub").first()).toBeVisible();
  const box = page.locator("article .code").first();
  const lines = box.locator(".line");
  const fold = box.locator(".code-fold");
  await expect(box).toHaveAttribute("data-lang", "C++");
  await expect(lines.nth(29)).toBeVisible();
  await expect(lines.nth(30)).toBeHidden();
  expect(await lines.first().evaluate(el => getComputedStyle(el, "::before").content)).toContain("counter");
  expect(await lines.evaluateAll(all => all.flatMap((el, i) => el.classList.contains("highlighted") ? [i + 1] : []))).toEqual([8, 9, 10, 14]);
  await box.locator(".code-copy").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await box.locator("pre").textContent());
  await fold.click();
  await expect(lines.last()).toBeVisible();
  await fold.click();
  await expect(lines.last()).toBeHidden();
  await page.emulateMedia({ media: "print" });
  await expect(lines.last()).toBeVisible();
  await expect(fold).toBeHidden();
});

test("long code is readable without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto(lab);
  await expect(page.locator("article pre").first().locator(".line").nth(30)).toBeVisible();
  await page.close();
});

test("mobile loads a small image and fetches the full resolution on zoom", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const requests = new Set();
  page.on("request", request => requests.add(request.url()));
  await page.goto("/blog/week1-report/");
  const image = page.getByRole("img", { name: /Swagger Editor/ });
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(img => img.decode());
  const full = await image.evaluate(img => img.src);
  expect(requests.has(full)).toBe(false);
  await image.click();
  await expect.poll(() => page.locator("body > img.medium-zoom-image--opened").evaluateAll(images => images.map(i => i.currentSrc))).toContain(full);
  expect(requests.has(full)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("body > img.medium-zoom-image--opened")).toHaveCount(0);
});
