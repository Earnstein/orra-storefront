/**
 * The cookies page's table: every cookie and browser storage key the site sets, as production
 * names them (HTTPS adds the `__Host-` and `__Secure-` prefixes). `cookies.test.ts` checks the
 * names against the constants in the code, and pins the files that write cookies or storage, so a
 * file that starts writing one fails until its names are listed here.
 */
export type CookieRow = {
  name: string;
  kind: "cookie" | "local" | "session";
  setBy: "Orra" | "Stripe";
  purpose: string;
  lasts: string;
};

export const cookieRows: CookieRow[] = [
  {
    name: "__Host-orra_cart",
    kind: "cookie",
    setBy: "Orra",
    purpose: "Remembers your bag while you're signed out. It's signed, so it can't be guessed or forged.",
    lasts: "30 days from your last change",
  },
  {
    name: "orra_bag_count",
    kind: "cookie",
    setBy: "Orra",
    purpose: "The number of items in your bag, so the header can show it.",
    lasts: "30 days from your last change",
  },
  {
    name: "__Secure-better-auth.session_token",
    kind: "cookie",
    setBy: "Orra",
    purpose: "Keeps you signed in.",
    lasts: "30 days, renewed as you use the site; until you close the browser if you untick Stay signed in; 2 hours in the demo admin",
  },
  {
    name: "__Secure-better-auth.session_data",
    kind: "cookie",
    setBy: "Orra",
    purpose: "A signed copy of your session, so pages don't ask the database who you are every time.",
    lasts: "5 minutes, or until you close the browser if that comes first and you didn't stay signed in",
  },
  {
    name: "__Secure-better-auth.dont_remember",
    kind: "cookie",
    setBy: "Orra",
    purpose: "Set when you untick Stay signed in, and in the demo admin, so your session isn't extended.",
    lasts: "Until you close the browser",
  },
  {
    name: "__stripe_mid",
    kind: "cookie",
    setBy: "Stripe",
    purpose: "Set by Stripe's card form on the checkout page, to help prevent fraud.",
    lasts: "1 year",
  },
  {
    name: "__stripe_sid",
    kind: "cookie",
    setBy: "Stripe",
    purpose: "Set by Stripe's card form on the checkout page, to help prevent fraud.",
    lasts: "30 minutes",
  },
  {
    name: "orra:bag:v1",
    kind: "local",
    setBy: "Orra",
    purpose: "Items you save while signed out. They move to your account when you sign in.",
    lasts: "Until you remove them",
  },
  {
    name: "orra:signed-out-at",
    kind: "local",
    setBy: "Orra",
    purpose: "When you last signed out, so your other tabs, and pages you return to with Back, stop showing you as signed in.",
    lasts: "Until you sign out again",
  },
  {
    name: "orra:session-changed-at",
    kind: "local",
    setBy: "Orra",
    purpose: "Tells your other tabs that your name changed or you started the demo admin, so they update.",
    lasts: "Until the next change",
  },
  {
    name: "better-auth.message",
    kind: "local",
    setBy: "Orra",
    purpose: "Written by the sign-in library when you sign out, so your other tabs hear of it.",
    lasts: "Until the next change",
  },
  {
    name: "orra:checkout-email",
    kind: "session",
    setBy: "Orra",
    purpose: "The email you check out with as a guest, so you don't type it again in this tab.",
    lasts: "Until you close the tab or sign out",
  },
  {
    name: "orra:sign-in-email",
    kind: "session",
    setBy: "Orra",
    purpose: "Carries your email to the next form, for example from sign-up to sign-in, without putting it in the address bar.",
    lasts: "Removed once read",
  },
  {
    name: "orra:account-deleted",
    kind: "session",
    setBy: "Orra",
    purpose: "Lets the homepage confirm that your account was deleted.",
    lasts: "Removed once read",
  },
];
