# Orra

A portfolio demo of a luxury fashion storefront: a real catalogue, search, accounts, a server-side bag, Stripe test payments, orders, and a store admin anyone can try. Nothing is for sale and nothing ships.

**Live:** https://orra-storefront.vercel.app · **Case study:** https://orra-storefront.vercel.app/about

<p>
  <img src="public/case-study/home-desktop.webp" alt="The Orra homepage on a desktop: a full-width campaign photo with the wordmark and navigation above it." width="640">
  <img src="public/case-study/product-phone.webp" alt="The leather tote's product page on a phone: the photo, name, price and an Add to bag button." width="180">
</p>

## What to try

- Browse Women, Men and New in; filter by colour, material and price; search (it forgives a typo).
- Save items, add them to your bag, and check out as a guest or with an account.
- Pay with Stripe's test card `4242 4242 4242 4242`, any future date and any CVC. You get a confirmation page and an order history.
- **Try the admin** (footer, About): edit a product's name, price or stock and see the store change within moments. Shoppers' details are masked for the demo, and the catalogue is put back every night.

## Stack

| Concern | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| UI | Tailwind CSS 4, shadcn/ui on Base UI, lucide icons, Geist |
| Data | Postgres on Neon, Drizzle ORM (HTTP driver; WebSocket pool for transactions) |
| Accounts | Better Auth: email and password, sessions, rate limits, admin roles |
| Payments | Stripe Checkout Sessions in test mode, manual capture |
| Client state | TanStack Query, Form and Table v9; nuqs for URL state; Zod |
| Email | Resend (test sender: delivers to the owner only) |
| Hosting | Vercel: previews per pull request, cron, Blob for admin photo uploads, Web Analytics |
| Monitoring | Sentry, server side only |
| Tests | Vitest with PGlite (in-memory Postgres, real migrations), Playwright, axe, Lighthouse CI |

## How it works

**Catalogue and search.** Products, categories and stock live in Postgres. Pages are prerendered from cached reads (Cache Components, a `catalog` cache tag), and only what depends on the visitor streams in. Search is Postgres full text plus trigram matching for typos; listings and search share one results query with facet counts and URL state.

**Bag and checkout.** The bag lives on the server, keyed by a signed guest cookie or the account, and merges on sign-in. Starting checkout holds the stock for 31 minutes in one transaction. Stripe only authorises the card; the money is taken after the order is written, and the authorisation is cancelled if it can't be, so nobody is charged for an order that doesn't exist. The webhook and the success page both run the same idempotent fulfilment.

**Accounts.** Better Auth with sessions checked on the server for anything that acts; pages stay static and read who's signed in from the browser. Password reset, saved items, device sign-out and account deletion are built in.

**Admin and demo.** Roles from Better Auth's admin plugin with our own permissions. The owner manages products and orders (fulfil, cancel with a refund). "Try the admin" signs a visitor in as a shared demo admin for two hours: names, emails and addresses are masked on the server, account endpoints are closed to that role, and a nightly cron re-seeds the catalogue and prunes old data. Saving a product invalidates the catalogue cache, so the store shows the edit from the next visit.

## Running locally

You need Node 22 or later and a Neon project (use a development branch, never production).

```bash
npm install
cp .env.example .env.local      # fill in DATABASE_URL (your dev branch), BETTER_AUTH_SECRET, BETTER_AUTH_URL
npm run db:seed -- --check      # which database DATABASE_URL points at (see below)
npm run db:migrate
npm run db:seed
npm run dev                     # http://localhost:3000
```

If you also run a production database, put its host in `PRODUCTION_DB_HOST` (in `.env`): the check then has to say `not production`, and `db:migrate` and `db:seed` refuse production unless run with `-- --production`. Without it the check says `unknown`.

Stripe test keys, Resend, Sentry and Vercel Blob are optional; each is explained in `.env.example`, and the site works without them (checkout says payments are unavailable).

## Scripts

| Script | What it does |
| --- | --- |
| `dev` / `build` / `start` | Next.js |
| `lint` / `typecheck` | ESLint / `next typegen` and `tsc` |
| `test` / `test:watch` | Vitest |
| `test:e2e` | Playwright on a production build (desktop and phone), served on :3100 |
| `test:lighthouse` | Lighthouse budgets for the home, listing and product pages |
| `db:generate` / `db:migrate` / `db:seed` | Migrations and the catalogue seed (refuse production unless told) |
| `auth:generate` | Better Auth tables into `src/db/schema/auth.ts` |
| `admin:grant -- <email>` | Make an existing account the store's admin |

## Testing and shipping

Every change is one pull request with a checklist. CI runs lint, type checks and the unit tests, then builds against a throwaway Neon branch and runs the browser tests, axe on every page type, a check of every link and the Lighthouse budgets. Each pull request gets a Vercel preview with its own seeded database. Each milestone ends with a tag and a release.

- [Roadmap](docs/superpowers/specs/2026-10-04-roadmap-to-live-design.md)
- [Milestone log](docs/milestones.md)
- [Releases](https://github.com/Earnstein/orra-storefront/releases)
- [`CLAUDE.md`](CLAUDE.md): the architecture in detail, as the agent that builds it reads it
