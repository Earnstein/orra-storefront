import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { DEMO_DATA_DAYS } from "@/lib/admin/demo-data";
import { DELIVERY_BUSINESS_DAYS } from "@/lib/catalog/delivery";
import { site } from "@/lib/site";
import { knownFromSeed } from "@/test/known-content";
import { aboutPage, aboutShots } from "./about";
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

  it("say bags left untouched go after the demo's retention period, signed in or not", () => {
    // The nightly reset deletes every cart untouched for DEMO_DATA_DAYS, account carts included.
    const privacy = text(getLegalPage("privacy")!);
    expect(privacy).toContain(`bags left untouched are deleted after ${DEMO_DATA_DAYS} days`);
    expect(privacy).not.toMatch(/saved items and bag stay/);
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

describe("the case study", () => {
  it("has a summary short enough for a search result and promises nothing for later", () => {
    expect(aboutPage.summary.length).toBeLessThan(160);
    expect(text(aboutPage)).not.toMatch(/M7|until launch|coming soon/i);
  });

  it("links only to pages that exist or to the repository, its milestone log and releases", () => {
    const hrefs = aboutPage.sections.flatMap((section) => links(section.body));
    expect(hrefs).toEqual(expect.arrayContaining([site.repository, `${site.repository}/blob/main/docs/milestones.md`, `${site.repository}/releases/latest`]));
    const known = knownFromSeed();
    for (const href of hrefs) expect(href.startsWith(site.repository) || isKnownRoute(href, known), href).toBe(true);
  });

  it("shows screenshots that exist, each with alt text, under the sections it names", () => {
    const headings = aboutPage.sections.map((section) => section.heading);
    for (const [heading, shots] of Object.entries(aboutShots)) {
      expect(headings).toContain(heading);
      for (const shot of shots) {
        expect(shot.alt.length, shot.src).toBeGreaterThan(20);
        expect(existsSync(`public${shot.src}`), shot.src).toBe(true);
      }
    }
  });
});
