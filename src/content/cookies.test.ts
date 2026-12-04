import { getCookies } from "better-auth/cookies";
import { describe, expect, it } from "vitest";

import { EMAIL_HANDOFF_KEY } from "@/components/auth/email-handoff";
import { ACCOUNT_DELETED_KEY } from "@/lib/account/deleted-flag";
import { authOptions } from "@/lib/auth.options";
import { SESSION_CHANGED_AT } from "@/lib/auth/browser-session";
import { SIGNED_OUT_AT } from "@/lib/auth/signed-out-marker";
import { BAG_COUNT_COOKIE, cartCookieName } from "@/lib/bag/cookies";
import { STORAGE_KEY as BROWSER_BAG_KEY } from "@/lib/bag/store";
import { CHECKOUT_EMAIL_KEY } from "@/lib/checkout/email-key";
import { cookieRows } from "./cookies";

const rowsOf = (kind: (typeof cookieRows)[number]["kind"]) =>
  cookieRows.filter((row) => row.kind === kind).map((row) => row.name);

describe("the cookies page's list", () => {
  it("names every cookie the site sets, as production names them", () => {
    // Production runs on HTTPS, where Better Auth and the bag add their secure prefixes.
    const auth = getCookies({ ...authOptions, baseURL: "https://orra.test" });
    const ours = [
      cartCookieName(true),
      BAG_COUNT_COOKIE,
      auth.sessionToken.name,
      auth.sessionData.name,
      auth.dontRememberToken.name,
    ];
    expect(rowsOf("cookie")).toEqual(expect.arrayContaining(ours));
  });

  it("names every browser storage key the site uses, in the right storage", () => {
    expect(rowsOf("local").sort()).toEqual([BROWSER_BAG_KEY, SESSION_CHANGED_AT, SIGNED_OUT_AT].sort());
    expect(rowsOf("session").sort()).toEqual([ACCOUNT_DELETED_KEY, CHECKOUT_EMAIL_KEY, EMAIL_HANDOFF_KEY].sort());
  });

  it("lists Stripe's cookies as Stripe's, and each row once with a purpose and a lifetime", () => {
    const stripe = cookieRows.filter((row) => row.setBy === "Stripe");
    expect(stripe.map((row) => row.name).sort()).toEqual(["__stripe_mid", "__stripe_sid"]);
    expect(new Set(cookieRows.map((row) => row.name)).size).toBe(cookieRows.length);
    for (const row of cookieRows) {
      expect(row.purpose.trim(), row.name).not.toBe("");
      expect(row.lasts.trim(), row.name).not.toBe("");
    }
  });
});
