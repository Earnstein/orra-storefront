"use client";

type LoaderProps = { src: string; width: number; quality?: number };

/**
 * next/image loader. Unsplash (imgix) resizes and re-encodes on its own CDN, so those
 * URLs get width/quality/format params and load straight from the CDN.
 *
 * Every other photo (admin uploads in our Vercel Blob store, files in public/) loads as it is.
 * Next's own optimiser can't take them: with a custom loader its `/_next/image` route answers
 * 404 to everything (next-server.js, `loader !== 'default'`), so pointing at it left uploads
 * broken. Uploads are capped at 4 MB (src/lib/admin/products/uploads.ts). The `w` parameter
 * only keeps each srcset entry distinct (Blob and static files ignore it) and tells
 * next/image the loader handles widths.
 */
export default function imageLoader({ src, width, quality }: LoaderProps) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format"); // AVIF/WebP where supported
    // Keep crops baked into the source URL (e.g. product close-ups); otherwise never upscale.
    if (!url.searchParams.has("fit")) url.searchParams.set("fit", "max");
    return url.toString();
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
