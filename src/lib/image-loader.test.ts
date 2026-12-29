import { describe, expect, it } from "vitest";

import imageLoader from "./image-loader";

const upload = "https://abc123xyz.public.blob.vercel-storage.com/products/tote-Xy12ab.jpg";

describe("imageLoader", () => {
  it("resizes Unsplash photos on Unsplash's CDN", () => {
    const url = new URL(imageLoader({ src: "https://images.unsplash.com/photo-1", width: 640, quality: 60 }));
    expect(url.origin).toBe("https://images.unsplash.com");
    expect(Object.fromEntries(url.searchParams)).toEqual({ w: "640", q: "60", auto: "format", fit: "max" });
  });

  it("keeps a crop baked into an Unsplash URL", () => {
    const url = new URL(imageLoader({ src: "https://images.unsplash.com/photo-1?fit=crop&crop=focalpoint", width: 828 }));
    expect(url.searchParams.get("fit")).toBe("crop");
    expect(url.searchParams.get("q")).toBe("75");
  });

  // With a custom loader Next answers 404 on /_next/image, so nothing may be sent there.
  it("loads an admin upload straight from Blob, never through /_next/image", () => {
    const src = imageLoader({ src: upload, width: 1080 });
    expect(src).toBe(`${upload}?w=1080`);
    expect(src).not.toContain("/_next/image");
  });

  it("loads the site's own files as they are", () => {
    expect(imageLoader({ src: "/case-study/home.webp", width: 750 })).toBe("/case-study/home.webp?w=750");
  });

  it("adds the width to a URL that already has a query", () => {
    expect(imageLoader({ src: `${upload}?v=2`, width: 640 })).toBe(`${upload}?v=2&w=640`);
  });

  it("gives each width its own URL, so srcset entries stay distinct", () => {
    expect(imageLoader({ src: upload, width: 640 })).not.toBe(imageLoader({ src: upload, width: 1200 }));
  });
});
