import type { Metadata } from "next";

import { AccountDeletedNotice } from "@/components/home/account-deleted-notice";
import { FeaturedCollections } from "@/components/home/featured-collections";
import { HomeHero } from "@/components/home/home-hero";
import { HomeIntro } from "@/components/home/home-intro";
import { NewArrivals } from "@/components/home/new-arrivals";
import { ProductSpotlight } from "@/components/home/product-spotlight";
import { ServicesStrip } from "@/components/home/services-strip";
import { StoryBand } from "@/components/home/story-band";
import { heroSlides } from "@/lib/content";
import { ogImage } from "@/lib/metadata";
import { pageMetadata } from "@/lib/seo";

// New arrivals and the spotlight come from cached catalogue reads (refreshed within 5 minutes).

// The title stays the root layout's default ("Orra"); the first hero slide is the sharing image.
export const metadata: Metadata = pageMetadata({ path: "/", images: heroSlides[0] ? [ogImage(heroSlides[0].image)] : undefined });

export default function HomePage() {
  return (
    <>
      <AccountDeletedNotice />
      <HomeHero />
      <HomeIntro />
      <FeaturedCollections />
      <NewArrivals />
      <StoryBand />
      <ProductSpotlight />
      <ServicesStrip />
    </>
  );
}
