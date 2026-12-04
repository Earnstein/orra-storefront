import { expect, test } from "@playwright/test";

const pages = [
  ["/help/contact", "Contact us"],
  ["/help/delivery", "Delivery"],
  ["/help/returns", "Returns"],
  ["/legal/privacy", "Privacy"],
  ["/legal/terms", "Terms"],
  ["/legal/cookies", "Cookies"],
] as const;

for (const [path, title] of pages) {
  test(`${path} answers with its page`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page).toHaveTitle(new RegExp(`^${title} `));
  });
}

test("the cookies page lists the site's cookies", async ({ page }) => {
  await page.goto("/legal/cookies", { waitUntil: "domcontentloaded" });
  // The table on wide screens, a list on phones: one of the two is shown.
  await expect(page.getByText("__Host-orra_cart").locator("visible=true")).toHaveCount(1);
  await expect(page.getByText("__stripe_mid").locator("visible=true")).toHaveCount(1);
});

test("removed and unknown help and legal pages return 404", async ({ page }) => {
  for (const path of ["/help/size-guide", "/legal/nope", "/stores", "/services/gifting"]) {
    expect((await page.goto(path, { waitUntil: "domcontentloaded" }))?.status(), path).toBe(404);
  }
});

test("the footer's help and legal links open their pages", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const footer = page.getByRole("contentinfo");
  for (const [path, title] of pages) {
    await expect(footer.getByRole("link", { name: title, exact: true })).toHaveAttribute("href", path);
  }
  await expect(footer.getByRole("link", { name: "Size guide" })).toHaveCount(0);
  await expect(footer.getByRole("link", { name: "Gift wrapping" })).toHaveCount(0);
});
