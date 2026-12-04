import type { KnownContent } from "@/content/blocks";
import { helpPages } from "@/content/help";
import { legalPages } from "@/content/legal";
import { stories } from "@/content/stories";
import type { Audience } from "@/db/schema/catalog";
import { categories, products } from "@/db/seed/catalog";

/**
 * What content and navigation may link to, from the seed catalogue. Previews are seeded from it and
 * production was seeded from it once; products edited later in a database aren't covered.
 */
export function knownFromSeed(): KnownContent {
  const forAudience = (audience: Audience) =>
    new Set(products.filter((p) => p.audience === audience || p.audience === "unisex").map((p) => p.category));
  return {
    productAudiences: new Map(products.map((p) => [p.slug, p.audience])),
    categories: new Set(categories.map((c) => c.slug)),
    audienceCategories: { women: forAudience("women"), men: forAudience("men") },
    storySlugs: new Set(stories.map((story) => story.slug)),
    helpSlugs: new Set(helpPages.map((page) => page.slug)),
    legalSlugs: new Set(legalPages.map((page) => page.slug)),
  };
}
