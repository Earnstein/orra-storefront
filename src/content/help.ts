import { DELIVERY_BUSINESS_DAYS } from "@/lib/catalog/delivery";
import { site } from "@/lib/site";
import type { ProsePage } from "./prose";

const { min, max } = DELIVERY_BUSINESS_DAYS;

/** The footer's Help column, at /help/<slug>. */
export const helpPages: ProsePage[] = [
  {
    slug: "contact",
    title: "Contact us",
    summary: `${site.name} is a portfolio demo, so there's no customer service team to reach.`,
    sections: [
      {
        body: [
          `${site.name} is a demo storefront built to show how a modern fashion store can work end to end. Nothing is for sale, so there are no orders to chase and no customer service desk.`,
          {
            text: "Questions or feedback about how it's built are welcome as issues on the",
            link: { label: "GitHub repository", href: `${site.repository}/issues` },
          },
        ],
      },
      {
        heading: "Something not working?",
        body: [
          "If a page breaks or something behaves oddly, an issue describing what you did and what you expected helps most. Please don't include card numbers, passwords or other personal details.",
        ],
      },
    ],
  },
  {
    slug: "delivery",
    title: "Delivery",
    summary: `Complimentary US delivery, estimated at ${min}–${max} business days. In this demo, nothing ships.`,
    sections: [
      {
        heading: "How delivery works",
        body: [
          `Every order ships free within the United States. The bag and checkout show an estimated arrival, ${min}–${max} business days from the day you order.`,
          "Delivery addresses must be in the US: a street address, city, state and 5-digit ZIP code, with a phone number for the courier.",
        ],
      },
      {
        heading: "In this demo",
        body: [
          "Orders are test orders paid with Stripe's test card, so nothing is packed or shipped. The estimated date on your confirmation shows how a real order would be scheduled.",
        ],
      },
    ],
  },
  {
    slug: "returns",
    title: "Returns",
    summary: "Our 30-day returns promise, and what it means in a demo where nothing ships.",
    sections: [
      {
        heading: "Our promise",
        body: [
          "A real store would put it like this: send an item back unworn, with its tags, within 30 days of delivery, and the full price is refunded to the card you paid with.",
        ],
      },
      {
        heading: "In this demo",
        body: [
          "There's nothing to return, since nothing ships. The store owner can cancel a test order from the admin, which refunds the test payment and puts the items back in stock; the order then shows as cancelled and refunded.",
        ],
      },
    ],
  },
];

export function getHelpPage(slug: string): ProsePage | undefined {
  return helpPages.find((page) => page.slug === slug);
}
