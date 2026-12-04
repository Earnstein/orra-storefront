import { describe, expect, it } from "vitest";

import { isKnownRoute } from "@/content/blocks";
import { knownFromSeed } from "@/test/known-content";
import { footerNav, primaryNav, utilityNav } from "./site";

const footerLinks = footerNav.flatMap((column) => column.links);
const allLinks = [...primaryNav, ...utilityNav, ...footerLinks];

describe("header and footer links", () => {
  it("all lead to pages that exist", () => {
    const known = knownFromSeed();
    for (const link of allLinks) expect(isKnownRoute(link.href, known), link.href).toBe(true);
  });

  it("leave out what the demo doesn't offer", () => {
    expect(footerNav.map((column) => column.title)).toEqual(["Help", "About", "Legal"]);
    for (const { href } of allLinks) {
      expect(href, href).not.toMatch(/^\/(stores|services)(\/|$)|^\/about\/|^\/help\/size-guide$/);
    }
  });

  it("name the project honestly in the About column", () => {
    expect(footerNav.find((column) => column.title === "About")?.links).toEqual([
      { label: "About this project", href: "/about" },
      { label: "Stories", href: "/stories" },
      { label: "Try the admin", href: "/admin/try" },
    ]);
    expect(utilityNav).toEqual([{ label: "Contact us", href: "/help/contact" }]);
  });
});
