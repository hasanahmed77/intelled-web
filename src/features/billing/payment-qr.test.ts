import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { paymentQr } from "./payment-qr";

describe("payment QR codes", () => {
  it("has a QR for the full price and the price with a promoter's code", () => {
    for (const price of [299, 249]) {
      const qr = paymentQr(price);
      expect(qr?.src).toContain(`-${price}.`);
      expect(existsSync(`public${qr?.src}`)).toBe(true);
    }
  });

  it("shows none at any other price, since the amount inside would be wrong", () => {
    expect(paymentQr(199)).toBeNull();
    expect(paymentQr(1)).toBeNull();
  });
});
