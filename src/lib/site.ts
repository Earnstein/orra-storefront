/** Store-wide settings. `name` is a placeholder until the brand is decided. */
export const site = {
  name: "Orra",
  description: "Leather goods, shoes and ready-to-wear, made to last.",
  locale: "en-US",
  currency: "USD",
  repository: "https://github.com/Earnstein/orra-storefront",
  /** The production site: canonical URLs, sharing images and the sitemap are absolute on it. */
  url: "https://orra-storefront.vercel.app",
} as const;

export type NavLink = { label: string; href: string };

export const primaryNav: NavLink[] = [
  { label: "New in", href: "/collections/new" },
  { label: "Women", href: "/women" },
  { label: "Men", href: "/men" },
  { label: "Bags", href: "/collections/bags" },
  { label: "Shoes", href: "/collections/shoes" },
  { label: "Accessories", href: "/collections/accessories" },
];

/** Below the account links in the phone menu. */
export const utilityNav: NavLink[] = [{ label: "Contact us", href: "/help/contact" }];

/** Every link here must lead to a page: `site.test.ts` checks them against the routes. */
export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Help",
    links: [
      { label: "Contact us", href: "/help/contact" },
      { label: "Delivery", href: "/help/delivery" },
      { label: "Returns", href: "/help/returns" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About this project", href: "/about" },
      { label: "Stories", href: "/stories" },
      { label: "Try the admin", href: "/admin/try" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
      { label: "Cookies", href: "/legal/cookies" },
    ],
  },
];
