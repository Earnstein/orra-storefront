import { asc, desc, eq } from "drizzle-orm";
import type { MetadataRoute } from "next";

import { categories, products } from "@/db/schema";
import type { SeedDatabase } from "@/db/seed";
import { helpPages } from "@/content/help";
import { legalPages } from "@/content/legal";
import { stories } from "@/content/stories";
import { RESERVED_COLLECTION_SLUGS } from "@/lib/catalog/collections";
import { NEW_ARRIVALS_PAGE_LIMIT } from "@/lib/catalog/merchandising";
import { liveProduct } from "@/lib/catalog/product-columns";

/**
 * Paths no crawler should visit: personal, transactional or endless (search results), and the API.
 * robots.txt disallows them on production, and the sitemap never lists them.
 */
export const PRIVATE_PATHS = [
  "/account",
  "/admin",
  "/api",
  "/bag",
  "/checkout",
  "/orders",
  "/saved",
  "/search",
  "/sign-in",
  "/sign-up",
] as const;

/** Pages from code, not the catalogue. /about joins when its page exists (M7 module 6). */
const STATIC_PATHS = ["/", "/women", "/men", "/stories"];

/**
 * Every indexable URL, absolute on `base`: the static pages, stories, help and legal pages, each
 * collection, the New / Women / Men tabs that have products (as their pages prerender them), and
 * every live product with when it last changed. Three statements.
 */
export async function sitemapEntries(db: SeedDatabase, base: URL): Promise<MetadataRoute.Sitemap> {
  const [live, allCategories, newest] = await Promise.all([
    db
      .select({ slug: products.slug, updatedAt: products.updatedAt, audience: products.audience, category: categories.slug })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(liveProduct)
      .orderBy(asc(products.slug)),
    db.select({ slug: categories.slug }).from(categories).orderBy(asc(categories.slug)),
    db
      .select({ category: categories.slug })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(liveProduct)
      .orderBy(desc(products.createdAt), desc(products.id))
      .limit(NEW_ARRIVALS_PAGE_LIMIT),
  ]);

  const tabs: Record<(typeof RESERVED_COLLECTION_SLUGS)[number], Set<string>> = {
    new: new Set(newest.map((row) => row.category)),
    women: new Set(live.filter((row) => row.audience !== "men").map((row) => row.category)),
    men: new Set(live.filter((row) => row.audience !== "women").map((row) => row.category)),
  };

  const paths = [
    ...STATIC_PATHS,
    ...stories.map((story) => `/stories/${story.slug}`),
    ...helpPages.map((page) => `/help/${page.slug}`),
    ...legalPages.map((page) => `/legal/${page.slug}`),
    ...RESERVED_COLLECTION_SLUGS.map((slug) => `/collections/${slug}`),
    ...allCategories.map((category) => `/collections/${category.slug}`),
    ...RESERVED_COLLECTION_SLUGS.flatMap((slug) => [...tabs[slug]].sort().map((category) => `/collections/${slug}/${category}`)),
  ];

  return [
    ...paths.map((path) => ({ url: new URL(path, base).toString() })),
    ...live.map((product) => ({ url: new URL(`/products/${product.slug}`, base).toString(), lastModified: product.updatedAt })),
  ];
}

/**
 * robots.txt: production lets crawlers in except on PRIVATE_PATHS and names the sitemap; previews
 * and local runs keep every crawler out, so a preview never competes with the live site.
 */
export function robotsFor(env: { VERCEL_ENV?: string }, base: URL): MetadataRoute.Robots {
  if (env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE_PATHS] },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
