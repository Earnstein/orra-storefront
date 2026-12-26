import type { Metadata } from "next";

import { RESERVED_COLLECTION_SLUGS, resolveCollection } from "@/lib/catalog/collections";
import { getCategories } from "@/lib/catalog/queries";
import { listingImages } from "@/lib/listing-metadata";
import { pageMetadata } from "@/lib/seo";
import { CollectionListing } from "../collection-listing";

// Prerendered for every collection (New, Women, Men and each category) from cached catalogue
// reads. Categories added after the build render on first request; unknown slugs 404.

// Params outside generateStaticParams (including unknown slugs) render on request and must block
// rather than stream, so notFound() still returns a real 404 (streaming would send a 200 first).
export const instant = false;

/** Returns build-time paths for built-in collections and all database categories; database errors propagate. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return [...RESERVED_COLLECTION_SLUGS, ...categories.map((category) => category.slug)].map((collection) => ({ collection }));
}

/**
 * Returns collection copy as metadata, or empty metadata for an unknown slug.
 * Database errors propagate; unknown routes are rejected when the listing renders.
 */
export async function generateMetadata({ params }: PageProps<"/collections/[collection]">): Promise<Metadata> {
  const collection = resolveCollection((await params).collection, await getCategories());
  if (!collection) return {};
  return pageMetadata({
    path: `/collections/${collection.slug}`,
    title: collection.title,
    description: collection.description,
    images: await listingImages(collection.scope),
  });
}

/** Renders the requested collection, delegating slug validation and data loading to CollectionListing. */
export default async function CollectionPage({ params, searchParams }: PageProps<"/collections/[collection]">) {
  return <CollectionListing collectionSlug={(await params).collection} searchParams={searchParams} />;
}
