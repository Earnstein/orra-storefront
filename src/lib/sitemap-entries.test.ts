import { inArray, sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";

import { products } from "@/db/schema";
import type { SeedDatabase } from "@/db/seed";
import { products as seedProducts } from "@/db/seed/catalog";
import { helpPages } from "@/content/help";
import { legalPages } from "@/content/legal";
import { stories } from "@/content/stories";
import { createTestDb } from "@/test/db";
import { PRIVATE_PATHS, robotsFor, sitemapEntries } from "./sitemap-entries";

const base = new URL("https://orra.test");
const archived = seedProducts[0].slug;
let db: SeedDatabase;
let urls: string[];

beforeAll(async () => {
  db = await createTestDb();
  await db.update(products).set({ archivedAt: sql`now()` }).where(inArray(products.slug, [archived]));
  urls = (await sitemapEntries(db, base)).map((entry) => entry.url);
});

describe("sitemapEntries", () => {
  it("lists every live product once, with when it last changed", async () => {
    const entries = await sitemapEntries(db, base);
    for (const product of seedProducts.filter((candidate) => candidate.slug !== archived)) {
      const matches = entries.filter((entry) => entry.url === `https://orra.test/products/${product.slug}`);
      expect(matches, product.slug).toHaveLength(1);
      expect(matches[0].lastModified).toBeInstanceOf(Date);
    }
  });

  it("leaves archived products out", () => {
    expect(urls).not.toContain(`https://orra.test/products/${archived}`);
  });

  it("lists the pages anyone can land on", () => {
    for (const path of ["/", "/women", "/men", "/stories", "/collections/new", "/collections/women", "/collections/men"]) {
      expect(urls, path).toContain(new URL(path, base).toString());
    }
    for (const story of stories) expect(urls).toContain(`https://orra.test/stories/${story.slug}`);
    for (const page of helpPages) expect(urls).toContain(`https://orra.test/help/${page.slug}`);
    for (const page of legalPages) expect(urls).toContain(`https://orra.test/legal/${page.slug}`);
  });

  it("lists categories, and only the tabs that have products", async () => {
    const live = seedProducts.filter((product) => product.slug !== archived);
    const menCategories = new Set(live.filter((p) => p.audience !== "women").map((p) => p.category));
    for (const category of new Set(live.map((p) => p.category))) expect(urls).toContain(`https://orra.test/collections/${category}`);
    const menTabs = urls.filter((url) => url.startsWith("https://orra.test/collections/men/"));
    expect(menTabs.map((url) => url.split("/").at(-1)).sort()).toEqual([...menCategories].sort());
  });

  it("lists only pages that exist: /about waits for its page", () => {
    expect(urls).not.toContain("https://orra.test/about");
  });

  it("lists no private or personal page, and every URL is absolute on the base", () => {
    for (const url of urls) {
      expect(url.startsWith("https://orra.test/")).toBe(true);
      const { pathname } = new URL(url);
      expect(PRIVATE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`)), url).toBe(false);
    }
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe("robotsFor", () => {
  it("lets crawlers in on production, except private pages, and points at the sitemap", () => {
    expect(robotsFor({ VERCEL_ENV: "production" }, base)).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE_PATHS] },
      sitemap: "https://orra.test/sitemap.xml",
    });
    for (const path of ["/admin", "/account", "/api", "/bag", "/checkout", "/orders", "/saved", "/search", "/sign-in", "/sign-up"]) {
      expect(PRIVATE_PATHS).toContain(path);
    }
  });

  it("keeps crawlers out of previews and local runs", () => {
    for (const env of [{ VERCEL_ENV: "preview" }, {}]) {
      expect(robotsFor(env, base)).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    }
  });
});
