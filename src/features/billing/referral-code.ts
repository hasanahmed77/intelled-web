/** Promoter codes: the pure parts, shared by the browser, the checkout and tests. */

/** Holds the code from a promoter's link (?ref=CODE) until the student pays. */
export const REFERRAL_COOKIE = "ref";
export const REFERRAL_COOKIE_DAYS = 30;

/** A code as stored (capitals and digits, 3 to 20), or null if it can't be one. */
export function normalizeReferralCode(input: string | null | undefined): string | null {
  const code = (input ?? "").trim().toUpperCase().replace(/[\s-]+/g, "");
  return /^[A-Z0-9]{3,20}$/.test(code) ? code : null;
}

/** The price after a discount: never below ৳1, so a payment always has a transaction. */
export function discountedPrice(priceBdt: number, discountBdt: number): number {
  return Math.max(1, priceBdt - Math.max(0, discountBdt));
}
