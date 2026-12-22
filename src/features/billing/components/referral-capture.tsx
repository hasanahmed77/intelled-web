"use client";

import { useEffect } from "react";
import { REFERRAL_COOKIE, REFERRAL_COOKIE_DAYS, normalizeReferralCode } from "@/features/billing/referral-code";

/** Remembers the code from a promoter's link (any page with ?ref=CODE) for checkout. */
export function ReferralCapture() {
  useEffect(() => {
    const code = normalizeReferralCode(new URLSearchParams(window.location.search).get("ref"));
    if (!code) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${REFERRAL_COOKIE}=${code}; Max-Age=${REFERRAL_COOKIE_DAYS * 86_400}; Path=/; SameSite=Lax${secure}`;
  }, []);
  return null;
}
