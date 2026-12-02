import { describe, expect, it } from "vitest";
import { parseMath } from "@/features/marking/expr";
import {
  canonicalExact,
  checkExact,
  isRationalised,
  isSimplestFraction,
  isSimplestSurd
} from "@/features/marking/answers/exact";
import type { ExactSpec } from "@/features/marking/types";

const p = (s: string) => parseMath(s)!;
const result = (spec: ExactSpec, input: string) => checkExact(spec, input);

describe("form helpers", () => {
  it("recognises simplest fractions", () => {
    expect(isSimplestFraction(p("3/4"))).toBe(true);
    expect(isSimplestFraction(p("-3/4"))).toBe(true);
    expect(isSimplestFraction(p("7"))).toBe(true);
    expect(isSimplestFraction(p("1 3/4"))).toBe(true);
    expect(isSimplestFraction(p("6/8"))).toBe(false);
    expect(isSimplestFraction(p("4/2"))).toBe(false);
    expect(isSimplestFraction(p("0.75"))).toBe(false);
    expect(isSimplestFraction(p("3/4 + 1/4"))).toBe(false);
    expect(isSimplestFraction(p("x/4"))).toBe(false);
  });

  it("recognises simplest surds", () => {
    expect(isSimplestSurd(p("2√3"))).toBe(true);
    expect(isSimplestSurd(p("√12"))).toBe(false);
    expect(isSimplestSurd(p("√1"))).toBe(false);
    expect(isSimplestSurd(p("3 + √50"))).toBe(false);
    expect(isSimplestSurd(p("nthRoot(8, 3)"))).toBe(true);
  });

  it("recognises rationalised denominators", () => {
    expect(isRationalised(p("√3/3"))).toBe(true);
    expect(isRationalised(p("1/√3"))).toBe(false);
    expect(isRationalised(p("5/(2+√3)"))).toBe(false);
  });
});

describe("checkExact", () => {
  it("accepts equivalent exact values", () => {
    const spec: ExactSpec = { type: "exact", value: "2sqrt(3)" };
    expect(result(spec, "2√3")).toEqual({ correct: true });
    expect(result(spec, "√12")).toEqual({ correct: true });
    expect(result(spec, "\\sqrt{12}")).toEqual({ correct: true });
    expect(result({ type: "exact", value: "12pi" }, "12π")).toEqual({ correct: true });
    expect(result({ type: "exact", value: "7/4" }, "1 3/4")).toEqual({ correct: true });
    expect(result({ type: "exact", value: "7/4" }, "1.75")).toEqual({ correct: true });
  });

  it("rejects calculator decimals for surds and π", () => {
    expect(result({ type: "exact", value: "2sqrt(3)" }, "3.464101615")).toEqual({ correct: false, reason: "not-exact" });
    expect(result({ type: "exact", value: "12pi" }, "37.70")).toEqual({ correct: false, reason: "not-exact" });
    expect(result({ type: "exact", value: "12pi" }, "40.1")).toEqual({ correct: false, reason: "wrong" });
  });

  it("checks the form when asked", () => {
    expect(result({ type: "exact", value: "2sqrt(3)", simplestSurd: true }, "√12")).toEqual({ correct: false, reason: "form" });
    expect(result({ type: "exact", value: "3/4", simplestFraction: true }, "6/8")).toEqual({ correct: false, reason: "form" });
    expect(result({ type: "exact", value: "sqrt(3)/3", rationalised: true }, "1/√3")).toEqual({ correct: false, reason: "form" });
    expect(result({ type: "exact", value: "sqrt(3)/3", rationalised: true }, "√3/3")).toEqual({ correct: true });
  });

  it("explains other wrong answers", () => {
    const spec: ExactSpec = { type: "exact", value: "2sqrt(3)" };
    expect(result(spec, "")).toEqual({ correct: false, reason: "empty" });
    expect(result(spec, "2√")).toEqual({ correct: false, reason: "unreadable" });
    expect(result(spec, "2√x")).toEqual({ correct: false, reason: "unreadable" });
    expect(result(spec, "√-3")).toEqual({ correct: false, reason: "unreadable" });
    expect(result(spec, "3√2")).toEqual({ correct: false, reason: "wrong" });
  });

  it("throws on a broken spec", () => {
    expect(() => result({ type: "exact", value: "sqrt(" }, "1")).toThrow();
  });

  it("canonical answer marks as correct", () => {
    const spec: ExactSpec = { type: "exact", value: "2sqrt(3)", simplestSurd: true };
    expect(result(spec, canonicalExact(spec))).toEqual({ correct: true });
  });
});
