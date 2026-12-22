/**
 * bKash QR codes by price. The amount is locked inside each code, so a code is only ever shown
 * for exactly its own price; at any other price checkout shows just the bKash number.
 */
const PAYMENT_QR = {
  299: { src: "/payments/bkash-qr-299.jpg", width: 758, height: 874 },
  249: { src: "/payments/bkash-qr-249.jpg", width: 536, height: 624 }
} as const;

export function paymentQr(priceBdt: number) {
  return Object.hasOwn(PAYMENT_QR, priceBdt) ? PAYMENT_QR[priceBdt as keyof typeof PAYMENT_QR] : null;
}
