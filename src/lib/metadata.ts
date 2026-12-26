import type { Metadata } from "next";

import type { EditorialPage } from "@/content/types";
import type { CatalogImage } from "@/lib/catalog/types";
import { pageMetadata } from "@/lib/seo";

/** Open Graph image for an Unsplash photo: Unsplash's CDN resizes it to 1200px, keeping any crop. */
export function ogImage(image: CatalogImage) {
  const url = new URL(image.src);
  url.searchParams.set("w", "1200");
  return { url: url.toString(), alt: image.alt };
}

/** A landing page's title, description and canonical URL, with its hero image for sharing. */
export function landingMetadata(page: EditorialPage, path: string): Metadata {
  const hero = page.blocks.find((block) => block.type === "hero");
  return pageMetadata({ path, title: page.title, description: page.description, images: hero ? [ogImage(hero.image)] : undefined });
}
