import type { MetadataRoute } from "next";

import { site } from "@/lib/site";
import { robotsFor } from "@/lib/sitemap-entries";

/** Production lets crawlers in; previews and local runs keep them out (VERCEL_ENV is set at build). */
export default function robots(): MetadataRoute.Robots {
  return robotsFor({ VERCEL_ENV: process.env.VERCEL_ENV }, new URL(site.url));
}
