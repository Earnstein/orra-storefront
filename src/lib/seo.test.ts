import { describe, expect, it } from "vitest";

import { site } from "@/lib/site";
import { canonical, openGraph, pageMetadata } from "./seo";

describe("canonical", () => {
  it("drops the query, the hash and a trailing slash", () => {
    expect(canonical("/collections/women?colour=black&page=2")).toEqual({ canonical: "/collections/women" });
    expect(canonical("/products/leather-tote#details")).toEqual({ canonical: "/products/leather-tote" });
    expect(canonical("/stories/")).toEqual({ canonical: "/stories" });
  });

  it("keeps the homepage as /", () => {
    expect(canonical("/")).toEqual({ canonical: "/" });
    expect(canonical("/?deleted=1")).toEqual({ canonical: "/" });
  });
});

describe("openGraph", () => {
  it("keeps the site-wide fields when a page adds its own", () => {
    // Next merges metadata shallowly: a page's openGraph replaces the layout's entirely.
    const images = [{ url: "https://images.unsplash.com/photo-1?w=1200", alt: "A bag" }];
    expect(openGraph({ images })).toEqual({ siteName: site.name, type: "website", locale: "en_US", images });
    expect(openGraph({ type: "article" })).toMatchObject({ type: "article" });
  });
});

describe("pageMetadata", () => {
  it("gives a page its title, description, canonical and sharing fields", () => {
    const metadata = pageMetadata({ path: "/help/delivery", title: "Delivery", description: "How long it takes." });
    expect(metadata).toEqual({
      title: "Delivery",
      description: "How long it takes.",
      alternates: { canonical: "/help/delivery" },
      openGraph: { siteName: site.name, type: "website", locale: "en_US", title: "Delivery", description: "How long it takes." },
    });
  });

  it("is absolute on the production site", () => {
    expect(site.url).toBe("https://orra-storefront.vercel.app");
  });
});
