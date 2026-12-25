import type { CollectionScope } from "@/lib/catalog/collections";
import { emptyFilters, normaliseQuery } from "@/lib/catalog/filters";
import { getResults } from "@/lib/catalog/results";
import { ogImage } from "@/lib/metadata";

/**
 * A listing's sharing image: its newest product's photo. Reads the listing's unfiltered first
 * page, the same cached entry the page renders, so it costs no extra query.
 */
export async function listingImages(scope: CollectionScope, tab?: string) {
  const { products } = await getResults(normaliseQuery({ scope, tab, filters: emptyFilters(), sort: "newest", page: 1 }));
  const image = products[0]?.images[0];
  return image ? [ogImage(image)] : undefined;
}
