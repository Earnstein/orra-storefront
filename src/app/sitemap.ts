import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";

import { db } from "@/db";
import { site } from "@/lib/site";
import { sitemapEntries } from "@/lib/sitemap-entries";

/** Cached like the catalogue pages, so an admin edit (updateTag("catalog")) refreshes it too. */
async function entries(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("catalog");
  cacheLife("catalog");
  return sitemapEntries(db, new URL(site.url));
}

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return entries();
}
