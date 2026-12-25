import { expect, test } from "@playwright/test";

// Canonical URLs and sharing images are absolute on production from every environment.
const SITE = "https://orra-storefront.vercel.app";

const canonical = (page: import("@playwright/test").Page) => page.locator('link[rel="canonical"]');
const meta = (page: import("@playwright/test").Page, property: string) => page.locator(`meta[property="${property}"]`);

test("a product page has an absolute, query-free canonical and an absolute sharing image", async ({ page }) => {
  await page.goto("/products/double-monk-shoe?ref=newsletter#details", { waitUntil: "domcontentloaded" });
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/products/double-monk-shoe`);
  await expect(meta(page, "og:image")).toHaveAttribute("content", /^https:\/\//);
  await expect(meta(page, "og:site_name")).toHaveAttribute("content", "Orra");
  await expect(meta(page, "og:url")).toHaveCount(0);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
});

test("a filtered listing's canonical is the plain listing, with its newest product as the sharing image", async ({ page }) => {
  await page.goto("/collections/women?colour=black&page=2", { waitUntil: "domcontentloaded" });
  await expect(canonical(page)).toHaveAttribute("href", `${SITE}/collections/women`);
  await expect(meta(page, "og:image")).toHaveAttribute("content", /^https:\/\/images\.unsplash\.com\//);
});

test("the homepage, landings, stories, help and legal pages have canonicals", async ({ page }) => {
  for (const path of ["/", "/women", "/stories", "/stories/knitwear", "/help/delivery", "/legal/privacy"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(canonical(page), path).toHaveAttribute("href", path === "/" ? new RegExp(`^${SITE}/?$`) : `${SITE}${path}`);
  }
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(meta(page, "og:image")).toHaveAttribute("content", /^https:\/\//);
});

test("search results and guests' order pages stay out of search engines", async ({ page }) => {
  // An order page with a wrong key renders the not-found message, whose metadata adds a second
  // robots tag; every one must say noindex.
  for (const path of ["/search?q=leather", "/orders/ORR-10001?key=nope"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const robots = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
    expect(robots.length, path).toBeGreaterThan(0);
    for (const content of robots) expect(content, path).toMatch(/noindex/);
  }
});

test("the not-found page is titled as one", async ({ page }) => {
  await page.goto("/no-such-page", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle("Page not found | Orra");
});

test("robots.txt and sitemap.xml answer with the right content", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(robots.headers()["content-type"]).toContain("text/plain");
  // Production allows crawlers and names the sitemap; anywhere else keeps them out.
  expect(await robots.text()).toMatch(/User-Agent: \*/i);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()["content-type"]).toContain("xml");
  const xml = await sitemap.text();
  expect(xml).toContain(`<loc>${SITE}/products/double-monk-shoe</loc>`);
  expect(xml).toContain(`<loc>${SITE}/collections/women</loc>`);
  expect(xml).not.toMatch(/\/(admin|account|checkout|bag|search)\b/);
});
