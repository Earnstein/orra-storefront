// Screenshots for /about and the README (M7 module 6): `npx tsx scripts/case-study-shots.ts`
// against a production build on :3100 (`npm run build`, then `npm run start -- -p 3100` with
// BETTER_AUTH_URL=http://localhost:3100). Desktop 1440×900 and Pixel 7, saved as WebP at quality 80
// in public/case-study/. It types nothing personal: checkout stops at the email gate, and the admin
// is the shared demo admin. The bag line it adds is removed before the demo signs in. Check every image at full size
// before committing (no personal data, the demo band visible on the admin).
import { mkdir, writeFile } from "node:fs/promises";

import { chromium, devices, type Browser, type Locator, type Page } from "@playwright/test";

const BASE = process.env.SHOTS_BASE_URL ?? "http://localhost:3100";
const OUT = "public/case-study";
const PRODUCT = "leather-tote-tan";

const viewports = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: devices["Pixel 7"],
} as const;

type Shot = { name: string; open: (page: Page) => Promise<void>; after?: (page: Page) => Promise<void> };

const shots: Shot[] = [
  { name: "home", open: (page) => visit(page, "/") },
  { name: "listing", open: (page) => visit(page, "/collections/women") },
  { name: "product", open: (page) => visit(page, `/products/${PRODUCT}`) },
  {
    name: "checkout",
    open: async (page) => {
      await page.goto(`${BASE}/bag`, { waitUntil: "domcontentloaded" });
      await page.evaluate(
        (slug) => fetch("/api/bag", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "add", slug, quantity: 1 }) }),
        PRODUCT,
      );
      await visit(page, "/checkout");
      await page.getByRole("button", { name: "Check out as a guest" }).waitFor();
    },
    // Takes the guest's bag line back out before the demo admin signs in (whose bag is shared).
    after: emptyBag,
  },
  {
    name: "admin",
    open: async (page) => {
      await visit(page, "/admin/try");
      const start = page.getByRole("button", { name: "Start the demo" });
      await waitHydrated(start);
      await start.click();
      await page.waitForURL(/\/admin\/products$/, { timeout: 30_000 });
      await page.getByText("Demo admin — changes reset nightly").waitFor();
      // The table from md, stacked rows on phones: either way, product links once the rows are in.
      await page.locator('main a[href^="/admin/products/"]:visible').first().waitFor();
    },
  },
];

async function emptyBag(page: Page) {
  await page.goto(`${BASE}/bag`, { waitUntil: "domcontentloaded" });
  await page.evaluate(async () => {
    const bag = await (await fetch("/api/bag")).json();
    for (const line of bag.lines ?? []) {
      await fetch("/api/bag", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "remove", slug: line.slug }) });
    }
  });
}

async function visit(page: Page, path: string) {
  await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
}

/** Waits until React has hydrated the element, so a click reaches its handler (e2e/hydration.ts). */
async function waitHydrated(locator: Locator) {
  for (let tries = 0; tries < 150; tries++) {
    if (await locator.evaluate((element) => Object.keys(element).some((key) => key.startsWith("__reactProps")))) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("The control never hydrated");
}

/** Waits for the page's images and fonts, and for motion to stop (reduced motion is emulated). */
async function settle(page: Page) {
  await page.waitForLoadState("load", { timeout: 30_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((image) => image.complete), undefined, { timeout: 30_000 }).catch(() => {});
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"), undefined, { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(500);
}

/** Chromium encodes the PNG as WebP, so no image library is needed. */
async function toWebp(browser: Browser, png: Buffer): Promise<Buffer> {
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    return canvas.toDataURL("image/webp", 0.8);
  }, `data:image/png;base64,${png.toString("base64")}`);
  await page.close();
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const [width, options] of Object.entries(viewports)) {
      // One context per width, so the bag and the demo session stay in it.
      const context = await browser.newContext({ ...options, reducedMotion: "reduce" });
      const page = await context.newPage();
      for (const shot of shots) {
        await shot.open(page);
        await settle(page);
        const file = `${OUT}/${shot.name}-${width}.webp`;
        await writeFile(file, await toWebp(browser, await page.screenshot()));
        console.log(file);
        await shot.after?.(page);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
