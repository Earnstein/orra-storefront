import { site } from "@/lib/site";
import type { ProsePage } from "./prose";

/** A screenshot under public/case-study/ (made by scripts/case-study-shots.ts), at its pixel size. */
export type Shot = { src: string; alt: string; width: number; height: number; caption: string };

const DESKTOP = { width: 1440, height: 900 };
// Pixel 7 as Playwright emulates it (412×839 at a device scale factor of 2.625).
const PHONE = { width: 1082, height: 2202 };

/** The screenshots each section shows, by section heading. */
export const aboutShots: Record<string, Shot[]> = {
  "What you can try": [
    { src: "/case-study/home-desktop.webp", ...DESKTOP, alt: "The Orra homepage on a desktop: a full-width campaign photo with the Orra wordmark and navigation above it.", caption: "The homepage" },
    { src: "/case-study/listing-desktop.webp", ...DESKTOP, alt: "The Women listing on a desktop: category tabs, a filter and sort bar, and a grid of product photos with names and prices.", caption: "A listing with filters" },
    { src: "/case-study/product-phone.webp", ...PHONE, alt: "The leather tote's product page on a phone: the photo, name, price and an Add to bag button.", caption: "A product page on a phone" },
    { src: "/case-study/checkout-desktop.webp", ...DESKTOP, alt: "The checkout's first step on a desktop: an email field, a Check out as a guest button and a Sign in button.", caption: "Checkout" },
    { src: "/case-study/admin-desktop.webp", ...DESKTOP, alt: "The admin's product table on a desktop, signed in as the demo admin, with the band saying changes reset nightly.", caption: "The demo admin" },
  ],
};

export const aboutPage: ProsePage = {
  slug: "about",
  title: "About this project",
  summary: "Orra is a portfolio demo: a fashion storefront with a real catalogue, accounts, Stripe test payments and a store admin.",
  sections: [
    {
      body: [
        "Orra is modelled on a luxury fashion storefront, but nothing here is for sale. The catalogue, bag, checkout, accounts and admin all work end to end; payments run in Stripe's test mode and nothing ships.",
        { text: "The code, the plans behind each milestone and their pull requests are public:", link: { label: "the repository on GitHub", href: site.repository } },
      ],
    },
    {
      heading: "What you can try",
      body: [
        {
          list: [
            "Browse Women, Men and New in, filter by colour, material and price, and search (it forgives a typo).",
            "Save items, add them to your bag, and check out as a guest or with an account.",
            "Pay with Stripe's test card 4242 4242 4242 4242, any future date and any CVC. Your order gets a confirmation page and an order history.",
            "Try the admin from the footer: edit a product's name, price or stock and see the store change within moments. Orders are shown with the shoppers' details masked, and the catalogue is put back every night.",
          ],
        },
      ],
    },
    {
      heading: "How it's built",
      body: [
        {
          list: [
            "Next.js 16 with the App Router and Cache Components: pages are prerendered from cached catalogue reads, and only what depends on the visitor streams in.",
            "Postgres on Neon through Drizzle, with a database branch for local work, each preview and each CI run.",
            "Better Auth for email and password accounts, sessions, rate limits and admin roles.",
            "Stripe Checkout Sessions in test mode, with the card fields as Stripe's own frame inside our checkout page.",
            "TanStack Query, Form and Table; shadcn/ui on Base UI, restyled to one monochrome type system in Tailwind CSS 4.",
            "Vercel for hosting, previews, the nightly cron and photo uploads; server errors go to Sentry, with no Sentry code in the browser.",
          ],
        },
      ],
    },
    {
      heading: "Decisions worth telling",
      body: [
        "Stock is held while you pay. Starting checkout takes the units for 31 minutes in one transaction, so two shoppers can't buy the last tote; a hold that runs out gives them back.",
        "The card is only authorised at first. The money is taken once the order is safely written, and if that fails the authorisation is cancelled, so a shopper is never charged for an order that doesn't exist.",
        "The demo admin is shared by every visitor, so the server masks names, emails and addresses before they leave it, closes every account and session endpoint to that role, and the nightly reset re-seeds the catalogue.",
        "Admin edits reach the store within moments: saving a product invalidates the cached catalogue and its CDN entries, so the next visit renders it afresh, while every other page stays prerendered.",
      ],
    },
    {
      heading: "Milestones",
      body: [
        {
          list: [
            "Baseline and delivery pipeline: the design system, CI and per-pull-request previews.",
            "Browse: the catalogue in Postgres, listings and product pages.",
            "Find: search with typo matching, filters and sorting.",
            "Accounts: sign-in, password reset, saved items and the account page.",
            "Bag and checkout: a server bag, stock holds, Stripe test payments, orders and emails.",
            "Store admin: roles, product and order management, the demo admin and its nightly reset.",
            "Launch: help and legal pages, search engine and sharing metadata, monitoring, and checks that keep accessibility, speed and links from slipping.",
          ],
        },
        { text: "Each one's scope, budgets and pull requests are in", link: { label: "the milestone log", href: `${site.repository}/blob/main/docs/milestones.md` } },
      ],
    },
    {
      heading: "How it's tested and shipped",
      body: [
        "Every change is one pull request. CI runs lint, type checks and about 700 unit tests (the database ones on an in-memory Postgres with the real migrations), then builds the site against its own throwaway database branch and runs the browser tests on a desktop and a phone, axe on every page type, a check of every link and Lighthouse budgets for script size, layout shift and load time.",
        "Each pull request also gets a Vercel preview with its own seeded database. A milestone ends with a tag and release notes.",
        { text: "What changed in each release is in", link: { label: "the release notes", href: `${site.repository}/releases/latest` } },
      ],
    },
  ],
};
