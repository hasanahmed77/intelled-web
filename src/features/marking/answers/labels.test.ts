import { describe, expect, it } from "vitest";
import { ACCOUNT_NAMES, currentTerm, isPaymentMethod, labelMatches, normalizeLabel } from "@/features/marking/answers/labels";

describe("account names", () => {
  it.each([
    ["balance b/d", "Balance b/d"],
    ["Bal b/d", "Balance b/d"],
    ["Balance brought down", "Balance b/d"],
    ["b/f", "Balance b/d"],
    ["Balance c/d", "Balance c/d"],
    ["bal. carried forward", "Balance c/d"],
    ["Bank a/c", "Bank"],
    ["cash book", "Bank"],
    ["Purchase returns", "Returns outwards"],
    ["Sales returns", "Returns inwards"],
    ["Less: Closing inventory", "Closing inventory"],
    ["Trade receivables ledger control account", "Trade receivables"],
    ["Discounts allowed", "Discount allowed"],
    ["Irrecoverable debt", "Irrecoverable debts"],
    ["Owner’s equity", "Equity"],
    ["non current assets", "Non-current assets"],
    ["Wages & salaries", "Wages and salaries"],
    ["Contra", "Set-off"]
  ])("%s names %s", (given, label) => expect(labelMatches(given, label)).toBe(true));

  it.each([
    ["", "Bank"],
    ["Balance c/d", "Balance b/d"],
    ["Returns inwards", "Returns outwards"],
    ["Discount received", "Discount allowed"],
    ["Carriage outwards", "Carriage inwards"],
    ["Trade payables", "Trade receivables"],
    ["Opening inventory", "Closing inventory"],
    ["Balance", "Balance b/d"],
    ["Standing order", "Bank"],
    ["Bad debts", "Irrecoverable debts"],
    ["Provision for irrecoverable debts", "Irrecoverable debts"],
    ["Rent payable", "Rent receivable"]
  ])("%s doesn't name %s", (given, label) => expect(labelMatches(given, label)).toBe(false));

  it("is one way: a ledger's Sales may be called revenue, but a statement's Revenue isn't Sales", () => {
    expect(labelMatches("Revenue", "Sales")).toBe(true);
    expect(labelMatches("Sales", "Revenue")).toBe(false);
  });

  it("forgives one slip in a long account name, never in a person's name", () => {
    for (const slip of ["Irrecoverable dbts", "Irrecoverabel debts", "Irrecoverablle debts", "Irrecoverible debts"]) expect(labelMatches(slip, "Irrecoverable debts")).toBe(true);
    expect(labelMatches("Nessa Traders", "Tessa Traders")).toBe(false);
    expect(labelMatches("Drawngs", "Drawings")).toBe(false); // too short to be sure
  });

  it("takes extra names from the entry", () => expect(labelMatches("Bella Ltd", "Bella", ["Bella Ltd"])).toBe(true));

  it("knows old terms and payment methods", () => {
    expect(currentTerm("Bad debts")).toBe("Irrecoverable debts");
    expect(currentTerm("creditors")).toBe("Trade payables");
    expect(currentTerm("Bank")).toBeUndefined();
    expect(isPaymentMethod("Standing order")).toBe(true);
    expect(isPaymentMethod("Rent")).toBe(false);
  });

  it("suggests no old term and no duplicate", () => {
    expect(new Set(ACCOUNT_NAMES.map(normalizeLabel)).size).toBe(ACCOUNT_NAMES.length);
    // "Sales" is a ledger account, though a statement calls it revenue
    expect(ACCOUNT_NAMES.filter((n) => n !== "Sales" && currentTerm(n))).toEqual([]);
  });

  it("no accepted name is also its opposite", () => {
    for (const [a, b] of [["Returns inwards", "Returns outwards"], ["Discount allowed", "Discount received"], ["Carriage inwards", "Carriage outwards"], ["Trade receivables", "Trade payables"], ["Other receivables", "Other payables"]]) {
      expect(labelMatches(a, b)).toBe(false);
      expect(labelMatches(b, a)).toBe(false);
    }
  });
});
