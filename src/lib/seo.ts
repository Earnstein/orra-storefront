import type { Metadata } from "next";

import { site } from "@/lib/site";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/**
 * A page's canonical URL: its path without query, hash or trailing slash. Relative, so the root
 * layout's `metadataBase` (`site.url`) makes it absolute on production from every environment.
 */
export function canonical(path: string): { canonical: string } {
  const bare = path.split(/[?#]/)[0].replace(/\/+$/, "");
  return { canonical: bare || "/" };
}

/**
 * Open Graph fields with the site-wide ones kept. Next merges metadata shallowly, so a page that
 * sets its own `openGraph` would otherwise drop the root layout's site name, type and locale.
 */
export function openGraph(extra: Partial<OpenGraph> = {}): OpenGraph {
  return { siteName: site.name, type: "website", locale: "en_US", ...extra } as OpenGraph;
}

/** An indexable page's title, description, canonical URL and sharing fields. */
export function pageMetadata({
  path,
  title,
  description,
  images,
  type,
}: {
  path: string;
  title?: string;
  description?: string;
  images?: { url: string; alt: string }[];
  type?: "website" | "article";
}): Metadata {
  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    alternates: canonical(path),
    openGraph: openGraph({
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(images && { images }),
      ...(type && { type }),
    }),
  };
}
