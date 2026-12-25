import { DEMO_DATA_DAYS } from "@/lib/admin/demo-data";
import { site } from "@/lib/site";
import type { ProsePage } from "./prose";

/** The footer's Legal column, at /legal/<slug>. The cookies page adds its table (`cookies.ts`). */
export const legalPages: ProsePage[] = [
  {
    slug: "privacy",
    title: "Privacy",
    summary: `What ${site.name} stores about you, who processes it for us, and how long it's kept.`,
    sections: [
      {
        body: [
          `${site.name} is a portfolio demo. It stores only what the features you use need, sells nothing to anyone and shows no ads.`,
        ],
      },
      {
        heading: "What we store",
        body: [
          {
            list: [
              "Your account: your name, your email address and a hash of your password (never the password itself).",
              "Your sign-ins: each signed-in device's session, with its IP address and browser, so you can see and sign out your devices from your account.",
              "Your orders: what you bought, your email address, the name and delivery address you typed at checkout, and the card's brand and last four digits as Stripe reports them. Your phone number and card details go straight to Stripe and never reach our database.",
              "Your bag, on our servers: in your account when signed in, or linked to this browser by a cookie when not. Saved items are kept in your account when signed in, or in this browser when not.",
              "Counters by IP address that limit how often sign-in, sign-up, checkout and other actions can be tried.",
            ],
          },
        ],
      },
      {
        heading: "Who processes it for us",
        body: [
          {
            list: [
              "Vercel hosts the site, keeps request logs briefly and counts page views without cookies (Web Analytics).",
              "Neon runs the database.",
              "Stripe takes the test payments, and receives your email, name, delivery address, phone number and the card details you type into its form. It keeps them under its own privacy policy, beyond our deletion below.",
              "Resend sends emails, such as password resets and order confirmations.",
              "Better Auth Infra records sign-in events for the store owner's dashboard.",
              "Sentry receives error reports with email addresses, query strings, cookies and request bodies removed, and no IP address.",
            ],
          },
        ],
      },
      {
        heading: "How long we keep it",
        body: [
          `Orders, unfinished checkouts and bags left untouched are deleted after ${DEMO_DATA_DAYS} days, whether you're signed in or not, and the counters by IP address within two days. Your account, its sessions and saved items stay until you delete the account from your account page, which removes them and your bag at once; its orders then follow the ${DEMO_DATA_DAYS}-day rule.`,
        ],
      },
      {
        heading: "Your choices",
        body: [
          "You can change your name and password, sign out other devices or delete your account at any time from your account page. There's no tracking to opt out of: nothing on the site follows you elsewhere.",
          { text: "Questions about your data can be raised on the", link: { label: "contact page", href: "/help/contact" } },
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms",
    summary: `${site.name} is a demo: nothing is sold, no real money is taken, and content may change or reset.`,
    sections: [
      {
        heading: "A demo, not a shop",
        body: [
          `${site.name} looks and works like a store so that it can be tried end to end, but nothing on it is for sale and no order will ever be delivered.`,
        ],
      },
      {
        heading: "Payments",
        body: [
          "Checkout runs in Stripe's test mode. Use Stripe's test card (4242 4242 4242 4242, any future date, any security code); a real card is refused and never charged.",
        ],
      },
      {
        heading: "Content",
        body: [
          "Products, prices, stock and photos are examples and may change at any time. The catalogue is reset every night, which undoes changes made through the demo admin.",
          "The catalogue's photos come from Unsplash under its license; product names and descriptions are invented for the demo.",
        ],
      },
      {
        heading: "Accounts",
        body: [
          "You can create an account to try saved items and order history. Please don't use a password you use anywhere else; you can delete the account at any time.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookies",
    summary: "Every cookie and browser storage key the site sets, what each is for and how long it lasts.",
    sections: [
      {
        body: [
          "Each of these is needed for something you asked the site to do: stay signed in, keep a bag, check out or save items. None tracks you across sites or is used for advertising, and page views are counted without cookies, so there's no consent banner.",
          "Stripe sets its own cookies only on the checkout page, where its card form runs, to help prevent fraud.",
        ],
      },
    ],
  },
];

export function getLegalPage(slug: string): ProsePage | undefined {
  return legalPages.find((page) => page.slug === slug);
}
