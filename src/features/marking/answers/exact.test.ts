import { describe, expect, it } from "vitest";
import { parseMath } from "@/features/marking/expr";
import {
  canonicalExact,
  checkExact,
  isRationalised,
  isSimplestFraction,
  isSimplestSurd,
  isSurdForm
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

describe("surd forms", () => {
  it("recognises a + b√c", () => {
    for (const ok of ["1 + 2√2", "2√2 + 1", "-4 + √15", "5√3 - 4", "3√2", "√2*3", "7", "2√3 + √5", "\\sqrt{2}\\cdot 3 - 1"]) {
      expect(isSurdForm(p(ok), "a+b√c"), ok).toBe(true);
    }
    for (const bad of ["(26 + 10√7)/2", "13 + √175", "1 + 2 + √2", "√2 + √2", "2√2·√3", "x√2", "1/2 + √2", "2·3√2", "√(2/3)", "√1 + 2"]) {
      expect(isSurdForm(p(bad), "a+b√c"), bad).toBe(false);
    }
  });

  it("recognises a + √b", () => {
    for (const ok of ["13 + √175", "√175 + 13", "-4 + √15", "√8", "5"]) {
      expect(isSurdForm(p(ok), "a+√b"), ok).toBe(true);
    }
    for (const bad of ["13 + 5√7", "1 + √2 + √3", "(13 + √175)/1", "2 + √(7/4)"]) {
      expect(isSurdForm(p(bad), "a+√b"), bad).toBe(false);
    }
  });

  it("marks the form after the value", () => {
    const spec: ExactSpec = { type: "exact", value: "13+sqrt(175)", form: "a+√b" };
    expect(result(spec, "13 + √175")).toEqual({ correct: true });
    expect(result(spec, "13 + 5√7")).toEqual({ correct: false, reason: "form" });
    expect(result(spec, "13 + √176")).toEqual({ correct: false, reason: "wrong" });
    const ab: ExactSpec = { type: "exact", value: "1+2sqrt(2)", form: "a+b√c" };
    expect(result(ab, "(34√2 + 17)/17")).toEqual({ correct: false, reason: "form" });
    expect(result(ab, "2\\sqrt{2}+1")).toEqual({ correct: true });
  });
});

describe("checkExact with e and logs", () => {
  it("accepts exact e and ln values and refuses their decimals", () => {
    expect(checkExact({ type: "exact", value: "e^2" }, "\\exponentialE^2").correct).toBe(true);
    expect(checkExact({ type: "exact", value: "e^2" }, "7.389056099")).toEqual({ correct: false, reason: "not-exact" });
    expect(checkExact({ type: "exact", value: "ln(3)" }, "1.098612289")).toEqual({ correct: false, reason: "not-exact" });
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

  it("accepts an equal terminating decimal only when decimalOk", () => {
    const strict: ExactSpec = { type: "exact", value: "3/2", simplestFraction: true };
    const oe: ExactSpec = { ...strict, decimalOk: true };
    expect(result(strict, "1.5")).toEqual({ correct: false, reason: "form" });
    expect(result(oe, "1.5")).toEqual({ correct: true });
    expect(result({ ...oe, value: "-1/4" }, "−0.25")).toEqual({ correct: true });
    expect(result({ ...oe, value: "-1/4" }, "-.25")).toEqual({ correct: true });
    expect(result(oe, "6/4")).toEqual({ correct: false, reason: "form" });
    expect(result(oe, "1.5/1")).toEqual({ correct: false, reason: "form" });
    expect(result(oe, "1.4")).toEqual({ correct: false, reason: "wrong" });
    expect(result({ ...oe, value: "1/3" }, "0.333")).toEqual({ correct: false, reason: "wrong" });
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
