import { expect, test, type Page } from "@playwright/test";

// Every same-site link on each page type answers below 400, and none leads into a removed route
// (success criterion 3). It runs against the local build in CI and against production in the
// exit check. Product links are capped at 3: they all share one route, and each page links many.

const PAGES = [
  "/",
  "/women",
  "/collections/women",
  "/products/leather-tote-tan",
  "/stories/knitwear",
  "/help/contact",
  "/legal/privacy",
];
const PRODUCT_LINKS = 3;
const REMOVED = /^\/(stores|services)(\/|$)|^\/about\//;
// The footer links to /about before its page exists (module 6 adds it, and this exception goes).
const NOT_YET = new Set(["/about"]);

/** Same-site links in the header, footer and main content, the hash dropped and the query kept. */
async function linksOn(page: Page): Promise<string[]> {
  const hrefs = await page
    .locator('header a[href^="/"], footer a[href^="/"], main a[href^="/"]')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")!));
  return hrefs.filter((href) => !href.startsWith("//")).map((href) => href.split("#")[0] || "/");
}

test("every same-site link answers below 400, and none leads into a removed route", async ({ page }) => {
  test.setTimeout(180_000);
  const links = new Set<string>();
  let products = 0;
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    for (const href of await linksOn(page)) {
      if (links.has(href)) continue;
      if (href.startsWith("/products/") && ++products > PRODUCT_LINKS) continue;
      links.add(href);
    }
  }

  expect([...links].filter((href) => REMOVED.test(href))).toEqual([]);
  // Enough to mean something: the header, footer and each page's own links.
  expect(links.size).toBeGreaterThan(20);

  const broken: string[] = [];
  for (const href of links) {
    if (NOT_YET.has(href)) continue;
    const response = await page.request.get(href);
    if (response.status() >= 400) broken.push(`${href} → ${response.status()}`);
  }
  expect(broken).toEqual([]);
});
