import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { deleteTestUser, newUser, signUp } from "./auth";
import { gotoHydrated, hydrated } from "./hydration";

// No serious or critical axe violations on a listing, with and without the filter sheet open, and
// with the search panel open.

async function seriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`);
}

test("a listing", async ({ page }) => {
  await page.goto("/collections/women?colour=black", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Remove filter: Black" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test("the open filter sheet", async ({ page }) => {
  await gotoHydrated(page, "/collections/women", (page) => page.getByRole("button", { name: /^Filter and sort/ }));
  await page.getByRole("button", { name: /^Filter and sort/ }).click();
  const sheet = page.getByRole("dialog", { name: "Filter and sort" });
  for (const section of ["Sort by", "Colour", "Material", "Price"]) await sheet.getByRole("button", { name: section }).click();
  await expect(sheet.getByRole("checkbox").first()).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test("the open search panel", async ({ page }) => {
  const searchButton = (page: Page) => page.getByRole("button", { name: "Search", exact: true });
  await gotoHydrated(page, "/", searchButton);
  await searchButton(page).click();
  await page.getByRole("searchbox", { name: "Search for" }).fill("leather");
  await expect(page.getByRole("dialog", { name: "Search" }).locator('a[href^="/products/"]').first()).toBeVisible();
  // The homepage hero stops advancing behind the panel (its timer is the progress bar's animation)...
  await expect
    .poll(() =>
      page
        .locator('[aria-roledescription="carousel"] [style*="animation-play-state"]')
        .evaluateAll((bars) => bars.length > 0 && bars.every((bar) => (bar as HTMLElement).style.animationPlayState === "paused")),
    )
    .toBe(true);
  // ...so once a slide change already under way has finished fading in, contrast is measured at rest.
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  expect(await seriousViolations(page)).toEqual([]);
});

test("sign in", async ({ page }) => {
  await gotoHydrated(page, "/sign-in", (page) => page.getByRole("button", { name: "Sign in", exact: true }));
  expect(await seriousViolations(page)).toEqual([]);
});

test("sign up, with its errors shown", async ({ page }) => {
  await gotoHydrated(page, "/sign-up", (page) => page.getByRole("button", { name: "Create account" }));
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test("@writes the account page and the delete dialog", async ({ page, browser, baseURL }) => {
  const user = newUser();
  try {
    await signUp(page, user);
    await expect(page.getByRole("region", { name: "Signed-in devices" }).getByRole("listitem")).toHaveCount(1);
    expect(await seriousViolations(page)).toEqual([]);

    const trigger = page.getByRole("region", { name: "Delete account" }).getByRole("button", { name: "Delete account" });
    await hydrated(trigger);
    await trigger.click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    // Measure contrast once the dialog has finished fading in.
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
    expect(await seriousViolations(page)).toEqual([]);
  } finally {
    await deleteTestUser(browser, baseURL!, user);
  }
});

test("saved items", async ({ page }) => {
  await gotoHydrated(page, "/products/leather-tote-tan", (page) => page.getByRole("button", { name: "Save for later" }));
  await page.getByRole("button", { name: "Save for later" }).click();
  await page.goto("/saved", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "Saved items (1)" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test("the bag, full and empty", async ({ page }) => {
  await page.goto("/bag", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Your bag is empty")).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await gotoHydrated(page, "/products/leather-tote-tan", (page) => page.getByRole("button", { name: "Add to bag" }));
  const answered = page.waitForResponse((response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/api/bag");
  await page.getByRole("button", { name: "Add to bag" }).first().click();
  await answered;
  await page.goto("/bag", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1, name: "Shopping bag (1)" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

test("the added-to-bag panel", async ({ page }) => {
  await gotoHydrated(page, "/products/leather-tote-tan", (page) => page.getByRole("button", { name: "Add to bag" }));
  await page.getByRole("button", { name: "Add to bag" }).first().click();
  await expect(page.getByRole("dialog", { name: "Added to bag" })).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  expect(await seriousViolations(page)).toEqual([]);
});

// Every page type at rest (M7): each waits for its own content, then expects no serious or critical
// violations.
const pages: { name: string; path: string; ready: (page: Page) => ReturnType<Page["locator"]> }[] = [
  { name: "a product page", path: "/products/leather-tote-tan", ready: (page) => page.getByRole("heading", { level: 1, name: "Leather tote" }) },
  { name: "the Women landing", path: "/women", ready: (page) => page.getByRole("heading", { name: "The edit" }) },
  { name: "the stories index", path: "/stories", ready: (page) => page.getByRole("heading", { level: 1 }) },
  { name: "a story", path: "/stories/knitwear", ready: (page) => page.getByRole("heading", { name: "Shop the story" }) },
  { name: "search results", path: "/search?q=leather", ready: (page) => page.getByRole("main").locator('a[href^="/products/"]').first() },
  { name: "the not-found page", path: "/no-such-page", ready: (page) => page.getByRole("heading", { level: 1 }) },
  { name: "the case study", path: "/about", ready: (page) => page.getByRole("heading", { level: 1, name: "About this project" }) },
  { name: "a help page", path: "/help/delivery", ready: (page) => page.getByRole("heading", { level: 1, name: "Delivery" }) },
  // A table from md, one block per cookie on phones.
  { name: "a legal page with its table", path: "/legal/cookies", ready: (page) => page.locator("main table, main ul").filter({ visible: true }).first() },
];

for (const { name, path, ready } of pages) {
  test(name, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(ready(page)).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test("the homepage", async ({ page }) => {
  // Reduced motion stops the hero's autoplay, so the first slide is measured at rest rather than
  // mid-wipe (its progress bar animates for as long as autoplay runs).
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator('[aria-roledescription="carousel"]')).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  expect(await seriousViolations(page)).toEqual([]);
});
