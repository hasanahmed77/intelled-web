import { describe, expect, it } from "vitest";
import { canonicalIrrational, checkIrrational, isIrrational, nearFraction } from "@/features/marking/answers/irrational";
import { parseMath } from "@/features/marking/expr";
import type { IrrationalSpec } from "@/features/marking/types";

const between3and4: IrrationalSpec = { type: "irrational", min: 3, max: 4 };
const result = (input: string, spec = between3and4) => checkIrrational(spec, input);

describe("irrational in a range", () => {
  it.each(["√10", "\\sqrt{15}", "sqrt(11)", "π", "\\pi", "pi", "1 + √5", "2√3", "√2 + √3", "e + 1", "e^1.2", "π - 0.1", "\\frac{\\pi}{1}", "nthRoot(30, 3)", "\\sqrt[3]{40}", "√(10)", "√12.5", "2^1.6"])(
    "accepts %s",
    (input) => expect(result(input)).toEqual({ correct: true })
  );

  it.each([
    ["3.5", "rational"],
    ["3.14", "rational"],
    ["22/7", "rational"],
    ["\\frac{7}{2}", "rational"],
    ["√9", "rational"],
    ["√(49/4)", "rational"],
    ["√2 × √8", "rational"],
    ["π - π + 3.5", "rational"],
    ["3.14159265", "rational"],
    ["nthRoot(27, 3) + 0.5", "rational"],
    ["4^1.5", "rational"],
    ["√17", "wrong"],
    ["√5", "wrong"],
    ["-π", "wrong"],
    ["2π", "wrong"],
    ["x + 1", "unknown-variable"],
    ["√(-2)", "unreadable"],
    ["((", "unreadable"],
    ["", "empty"]
  ])("rejects %s (%s)", (input, reason) => expect(result(input)).toEqual({ correct: false, reason }));

  it("excludes the end points", () => {
    expect(result("π", { type: "irrational", min: 3, max: Math.PI })).toEqual({ correct: false, reason: "wrong" });
  });

  it("classifies combinations", () => {
    const irr = (s: string) => isIrrational(parseMath(s)!);
    expect(irr("0 × π")).toBe(false);
    expect(irr("π / 2")).toBe(true);
    expect(irr("√2 + √3")).toBe(true);
    expect(irr("(√2)^2")).toBe(false);
    expect(irr("-√3")).toBe(true);
    expect(irr("+3")).toBe(false);
    expect(irr("abs(-2)")).toBe(false);
  });

  it("finds nearby fractions", () => {
    expect(nearFraction(0.75, 100, 1e-12)).toEqual([3, 4]);
    expect(nearFraction(Math.PI, 1000, 1e-11)).toBeNull();
    expect(nearFraction(2, 10, 1e-12)).toEqual([2, 1]);
  });

  it("gives a canonical answer that marks correct", () => {
    for (const spec of [between3and4, { type: "irrational", min: 1, max: 2 }, { type: "irrational", min: -3, max: -2 }, { type: "irrational", min: 0.1, max: 0.12 }] as IrrationalSpec[]) {
      expect(checkIrrational(spec, canonicalIrrational(spec)), JSON.stringify(spec)).toEqual({ correct: true });
    }
    expect(canonicalIrrational(between3and4)).toBe("√10");
  });
});

describe("irrational classification edge cases", () => {
  const irr = (s: string) => isIrrational(parseMath(s)!);

  it("handles roots and powers", () => {
    expect(irr("nthRoot(-8, 3)")).toBe(false); // −2
    expect(irr("nthRoot(-5, 3)")).toBe(true);
    expect(irr("nthRoot(9, 2.5)")).toBe(true); // index not whole: numeric fallback
    expect(irr("sqrt(pi)")).toBe(true); // irrational inside a root: numeric fallback
    expect(irr("8^(1/3)")).toBe(false);
    expect(irr("2^(1/3)")).toBe(true);
    expect(irr("2^pi")).toBe(true);
    expect(irr("pi^2")).toBe(true);
    expect(irr("√2^2")).toBe(false);
    expect(irr("2^0.123456789")).toBe(true); // exponent with no small fraction
  });

  it("handles sums, products and quotients", () => {
    expect(irr("π + π")).toBe(true);
    expect(irr("π - π")).toBe(false);
    expect(irr("√2 / √8")).toBe(false);
    expect(irr("3 / √2")).toBe(true);
    expect(irr("√2 / 3")).toBe(true);
    expect(irr("1/3 + 1/6")).toBe(false);
    expect(irr("sin(1)")).toBe(true);
    expect(irr("x")).toBe(false); // not a number at all
    expect(irr("7 mod 3")).toBe(false);
  });

  it("marks through checkAnswer and canonicalAnswer", async () => {
    const { checkAnswer, canonicalAnswer, validateSpec } = await import("@/features/marking/check");
    const spec: IrrationalSpec = { type: "irrational", min: 1, max: 2 };
    expect(checkAnswer(spec, canonicalAnswer(spec))).toEqual({ correct: true });
    expect(checkAnswer(spec, ["√2"])).toEqual({ correct: false, reason: "unreadable" });
    expect(validateSpec(spec)).toEqual([]);
    expect(validateSpec({ type: "irrational", min: 2, max: 1 })).toEqual(["irrational range min must be below max"]);
  });
});
