import { describe, expect, it } from "vitest";

import { DELIVERY_BUSINESS_DAYS } from "@/lib/catalog/delivery";
import { knownFromSeed } from "@/test/known-content";
import { isKnownRoute } from "./blocks";
import { getHelpPage, helpPages } from "./help";
import { getLegalPage, legalPages } from "./legal";
import type { ProseBody, ProsePage } from "./prose";

const pages: ProsePage[] = [...helpPages, ...legalPages];
const text = (page: ProsePage) => JSON.stringify(page);
const links = (body: ProseBody[]) => body.flatMap((item) => (typeof item === "object" && "link" in item ? [item.link.href] : []));

describe("help and legal pages", () => {
  it("are the six pages the footer links to, found by slug", () => {
    expect(helpPages.map((page) => page.slug)).toEqual(["contact", "delivery", "returns"]);
    expect(legalPages.map((page) => page.slug)).toEqual(["privacy", "terms", "cookies"]);
    for (const page of helpPages) expect(getHelpPage(page.slug)).toBe(page);
    for (const page of legalPages) expect(getLegalPage(page.slug)).toBe(page);
    expect(getHelpPage("size-guide")).toBeUndefined();
    expect(getLegalPage("contact")).toBeUndefined();
  });

  it("each have a title, a summary short enough for a search result, and content", () => {
    for (const page of pages) {
      expect(page.title.trim(), page.slug).not.toBe("");
      expect(page.summary.length, page.slug).toBeGreaterThan(0);
      expect(page.summary.length, page.slug).toBeLessThan(160);
      expect(page.sections.length, page.slug).toBeGreaterThan(0);
      for (const section of page.sections) expect(section.body.length, page.slug).toBeGreaterThan(0);
    }
  });

  it("state the delivery window the store uses", () => {
    expect(text(getHelpPage("delivery")!)).toContain(`${DELIVERY_BUSINESS_DAYS.min}–${DELIVERY_BUSINESS_DAYS.max} business days`);
  });

  it("promise nothing for later", () => {
    for (const page of pages) expect(text(page), page.slug).not.toMatch(/M7|until launch|coming soon/i);
  });

  it("link only to pages that exist, or to the project's repository", () => {
    const known = knownFromSeed();
    for (const page of pages) {
      for (const href of page.sections.flatMap((section) => links(section.body))) {
        expect(href.startsWith("https://github.com/") || isKnownRoute(href, known), `${page.slug}: ${href}`).toBe(true);
      }
    }
  });
});
