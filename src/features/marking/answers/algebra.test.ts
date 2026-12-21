import { describe, expect, it } from "vitest";
import { parseMath } from "@/features/marking/expr";
import {
  canonicalAlgebra,
  checkEquation,
  checkExpression,
  isExpanded,
  isFullyFactorised,
  isSimplified
} from "@/features/marking/answers/algebra";
import type { EquationSpec, ExpressionSpec } from "@/features/marking/types";

const p = (s: string) => parseMath(s)!;

describe("isExpanded", () => {
  it("spots brackets left to expand", () => {
    expect(isExpanded(p("x^2 + 3x + 2"))).toBe(true);
    expect(isExpanded(p("(x+1)(x+2)"))).toBe(false);
    expect(isExpanded(p("2(x+1)"))).toBe(false);
    expect(isExpanded(p("(x+1)^2"))).toBe(false);
  });
});

describe("isFullyFactorised", () => {
  it.each([
    ["(x+1)(x+2)", ["x"], true],
    ["2(x+3)", ["x"], true],
    ["x(x+3)", ["x"], true],
    ["(x+1)^2", ["x"], true],
    ["(2x-1)(x+3)", ["x"], true],
    ["(x-2)(x^2+2x+4)", ["x"], true],
    ["x^2 + 3x + 2", ["x"], false],
    ["2(2x+6)", ["x"], false],
    ["(x^2-4)(x+1)", ["x"], false],
    ["x(x^2+3x)", ["x"], false],
    ["(x^3-1)(x+5)", ["x"], false],
    ["(x^3-x)(x+5)", ["x"], false],
    ["(x^2-4)^2", ["x"], false],
    ["3a(b+2c)", ["a", "b", "c"], true],
    ["a(ab+ac)", ["a", "b", "c"], false],
    ["7b(4a+3)", ["a", "b"], true],
    ["x(9+12xy)", ["x", "y"], false],
    ["3x(3+4xy)", ["x", "y"], true],
    ["5p^2q^2(2q^2-3pq)", ["p", "q"], false],
    ["2(x+0.5)(x-5)", ["x"], false],
    ["5", ["x"], false],
    ["2x", ["x"], false]
  ])("%s -> %s", (input, vars, expected) => {
    expect(isFullyFactorised(p(input), vars as string[])).toBe(expected);
  });
});

describe("isSimplified", () => {
  it("compares against the expected simplest form", () => {
    expect(isSimplified(p("5x"), p("5x"))).toBe(true);
    expect(isSimplified(p("2x + 3x"), p("5x"))).toBe(false);
    expect(isSimplified(p("2*3x"), p("6x"))).toBe(false);
    expect(isSimplified(p("(x+2)/(x-3)"), p("(x+2)/(x-3)"))).toBe(true);
    expect(isSimplified(p("3/4 x"), p("3x/4"))).toBe(true);
  });
});

describe("single fraction in lowest terms", () => {
  const spec = (value: string): ExpressionSpec => ({ type: "expression", value, variables: ["x"], form: "fraction" });
  const ok = { correct: true };
  const form = { correct: false, reason: "form" };

  it("accepts a fraction with nothing left to cancel, either sign arrangement", () => {
    expect(checkExpression(spec("(25 - 4x)/14"), "(25-4x)/14")).toEqual(ok);
    expect(checkExpression(spec("(25 - 4x)/14"), "-(4x-25)/14")).toEqual(ok);
    expect(checkExpression(spec("2/(x+4)"), "2/(x+4)")).toEqual(ok);
    expect(checkExpression(spec("(x+2)/(2x+8)"), "(x+2)/(2(x+4))")).toEqual(ok);
    expect(checkExpression(spec("-(x+2)(2x+1)/((x-1)(x-2))"), "(x+2)(2x+1)/((1-x)(x-2))")).toEqual(ok);
    expect(checkExpression(spec("x+3"), "x+3")).toEqual(ok);
  });

  it("rejects a number or a bracket common to the top and bottom, and fractions inside", () => {
    expect(checkExpression(spec("(25 - 4x)/14"), "(50-8x)/28")).toEqual(form);
    expect(checkExpression(spec("2/(x+4)"), "(2x+4)/((x+4)(x+2))")).toEqual(form);
    expect(checkExpression(spec("2/(x+4)"), "(2x+4)/(x^2+6x+8)")).toEqual(form);
    expect(checkExpression(spec("2/(x+4)"), "1/(x+4) + 1/(x+4)")).toEqual(form);
    expect(checkExpression(spec("(x+1)/2"), "(x/2+1/2)")).toEqual(form);
    expect(checkExpression(spec("(x+1)/2"), "(0.5x+0.5)")).toEqual(form);
  });
});

describe("checkExpression", () => {
  const spec: ExpressionSpec = { type: "expression", value: "x^2 - x - 2", variables: ["x"] };

  it("accepts 'subject = …' either way round when the spec names a subject", () => {
    const formula: ExpressionSpec = { type: "expression", value: "(g + 4e^2)/5", variables: ["g", "e"], subject: "d" };
    expect(checkExpression(formula, "d = (g + 4e^2)/5")).toEqual({ correct: true });
    expect(checkExpression(formula, "g/5 + 4e^2/5 = d")).toEqual({ correct: true });
    expect(checkExpression(formula, "(g + 4e^2)/5")).toEqual({ correct: true });
    expect(checkExpression(formula, "d = ")).toEqual({ correct: false, reason: "empty" });
    expect(checkExpression(formula, "5d = g + 4e^2")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkExpression(formula, "d = (g - 4e^2)/5")).toEqual({ correct: false, reason: "wrong" });
    expect(checkExpression(spec, "y = x^2 - x - 2")).toEqual({ correct: false, reason: "unreadable" });
  });

  it("accepts any equivalent form by default", () => {
    expect(checkExpression(spec, "x² − x − 2")).toEqual({ correct: true });
    expect(checkExpression(spec, "(x+1)(x-2)")).toEqual({ correct: true });
  });

  it("checks the form when asked", () => {
    const factorise: ExpressionSpec = { ...spec, form: "factorised" };
    expect(checkExpression(factorise, "(x+1)(x-2)")).toEqual({ correct: true });
    expect(checkExpression(factorise, "(x-2)(x+1)")).toEqual({ correct: true });
    expect(checkExpression(factorise, "x^2-x-2")).toEqual({ correct: false, reason: "form" });
    const expandSimplify: ExpressionSpec = { type: "expression", value: "x^2 + 2x - 15", variables: ["x"], form: "expanded" };
    expect(checkExpression(expandSimplify, "x^2+2x-15")).toEqual({ correct: true });
    expect(checkExpression(expandSimplify, "x^2-3x+5x-15")).toEqual({ correct: false, reason: "form" });
    expect(checkExpression(expandSimplify, "(x+5)(x-3)")).toEqual({ correct: false, reason: "form" });

    const expand: ExpressionSpec = { ...spec, form: "expanded" };
    expect(checkExpression(expand, "x^2-x-2")).toEqual({ correct: true });
    expect(checkExpression(expand, "(x+1)(x-2)")).toEqual({ correct: false, reason: "form" });

    const simplify: ExpressionSpec = { type: "expression", value: "5x", variables: ["x"], form: "simplified" };
    expect(checkExpression(simplify, "5x")).toEqual({ correct: true });
    expect(checkExpression(simplify, "2x+3x")).toEqual({ correct: false, reason: "form" });
  });

  it("explains wrong answers", () => {
    expect(checkExpression(spec, "")).toEqual({ correct: false, reason: "empty" });
    expect(checkExpression(spec, "(x+1)(x-2")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkExpression(spec, "y = x^2")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkExpression(spec, "(y+1)(y-2)")).toEqual({ correct: false, reason: "unknown-variable" });
    expect(checkExpression(spec, "(x-1)(x+2)")).toEqual({ correct: false, reason: "wrong" });
  });

  it("throws on a broken spec", () => {
    expect(() => checkExpression({ type: "expression", value: "x+", variables: ["x"] }, "x")).toThrow();
  });
});

describe("calculus and trig answers (M-10)", () => {
  const spec = (value: string, variables: string[] = ["x"], extra: Partial<ExpressionSpec> = {}): ExpressionSpec =>
    ({ type: "expression", value, variables, ...extra });

  it("reads trig, ln and e as a math keyboard sends them", () => {
    expect(checkExpression(spec("3cos(3x)"), "3\\cos 3x").correct).toBe(true);
    expect(checkExpression(spec("cos(x)^2 - sin(x)^2"), "\\cos 2x").correct).toBe(true);
    expect(checkExpression(spec("e^(2x)(2x+1)"), "\\exponentialE^{2x}\\left(2x+1\\right)").correct).toBe(true);
    expect(checkExpression(spec("1/x + ln(x)"), "\\frac{1}{x}+\\ln x").correct).toBe(true);
    expect(checkExpression(spec("sin(x)"), "\\cos x")).toEqual({ correct: false, reason: "wrong" });
  });

  it("marks an expression with no letters by value", () => {
    expect(checkExpression(spec("(e^6 - 1)/3", []), "\\frac{e^6-1}{3}").correct).toBe(true);
    expect(checkExpression(spec("2ln(3)", []), "\\ln 9").correct).toBe(true);
    expect(checkExpression(spec("3", []), "\\log_2 8").correct).toBe(true);
    expect(checkExpression(spec("2ln(3)", []), "x")).toEqual({ correct: false, reason: "unknown-variable" });
  });

  it("still treats e as a letter when the question uses it", () => {
    expect(checkExpression(spec("2e + 1", ["e"]), "2e+1").correct).toBe(true);
    expect(checkExpression(spec("2e + 1", ["e"]), "2e+2").correct).toBe(false);
  });

  it("marks a logarithm that is only defined for larger x", () => {
    expect(checkExpression(spec("ln(x - 7)"), "\\ln(x-7)").correct).toBe(true);
    expect(checkExpression(spec("ln(x - 7)"), "\\ln(x-6)").correct).toBe(false);
    expect(checkExpression(spec("ln(x - 7)"), "\\ln x-7").correct).toBe(false);
  });

  it("needs + c on an indefinite integral", () => {
    const integral = spec("x^3/3 - 2x", ["x"], { plusConstant: true });
    expect(checkExpression(integral, "\\frac{x^3}{3}-2x+c").correct).toBe(true);
    expect(checkExpression(integral, "\\frac{1}{3}x^3-2x+C").correct).toBe(true);
    expect(checkExpression(integral, "\\frac{x^3}{3}-2x")).toEqual({ correct: false, reason: "constant" });
    expect(checkExpression(integral, "\\frac{x^3}{3}-2x+cx")).toEqual({ correct: false, reason: "constant" });
    expect(checkExpression(integral, "x^3-2x+c")).toEqual({ correct: false, reason: "wrong" });
    expect(checkExpression(integral, "x^3/3-2x+c+k")).toEqual({ correct: false, reason: "unknown-variable" });
    expect(checkExpression(spec("x^2", ["x"], { plusConstant: true, form: "expanded" }), "x(x+1)-x+c")).toEqual({ correct: false, reason: "form" });
    expect(checkExpression(spec("x^2", ["x"], { plusConstant: true, form: "expanded" }), "x^2+c").correct).toBe(true);
    expect(canonicalAlgebra(integral)).toBe("x^3/3 - 2x + c");
    expect(canonicalAlgebra(spec("c^2/2", ["c"], { plusConstant: true }))).toBe("c^2/2 + k");
  });
});

describe("checkEquation", () => {
  const spec: EquationSpec = { type: "equation", value: "y = 2x + 3", variables: ["x", "y"] };

  it("accepts rearrangements and multiples", () => {
    expect(checkEquation(spec, "y = 2x + 3")).toEqual({ correct: true });
    expect(checkEquation(spec, "2x + 3 = y")).toEqual({ correct: true });
    expect(checkEquation(spec, "2x - y + 3 = 0")).toEqual({ correct: true });
    expect(checkEquation(spec, "4x - 2y = -6")).toEqual({ correct: true });
  });

  it("rejects different lines and bad input", () => {
    expect(checkEquation(spec, "y = 2x - 3")).toEqual({ correct: false, reason: "wrong" });
    expect(checkEquation(spec, "y = 3")).toEqual({ correct: false, reason: "wrong" });
    expect(checkEquation(spec, "0 = 0")).toEqual({ correct: false, reason: "wrong" });
    expect(checkEquation(spec, "y = 2z + 3")).toEqual({ correct: false, reason: "unknown-variable" });
    expect(checkEquation(spec, "2x + 3")).toEqual({ correct: false, reason: "not-equation" });
    expect(checkEquation(spec, "3/4")).toEqual({ correct: false, reason: "not-equation" });
    expect(checkEquation(spec, "y = = 3")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkEquation(spec, "")).toEqual({ correct: false, reason: "empty" });
  });

  it("handles one-variable equations", () => {
    const vertical: EquationSpec = { type: "equation", value: "x = 4", variables: ["x"] };
    expect(checkEquation(vertical, "2x = 8")).toEqual({ correct: true });
    expect(checkEquation(vertical, "x = 5")).toEqual({ correct: false, reason: "wrong" });
  });

  it("throws on a broken spec", () => {
    expect(() => checkEquation({ type: "equation", value: "y 2x", variables: ["x", "y"] }, "y = x")).toThrow();
  });

  it("canonical answer marks as correct", () => {
    expect(checkEquation(spec, canonicalAlgebra(spec))).toEqual({ correct: true });
  });
});

describe("equations with integer coefficients (M-11)", () => {
  const spec: EquationSpec = { type: "equation", value: "6x^2 - 19x + 10 = 0", variables: ["x"], integerCoefficients: true };
  it("accepts whole numbers only", () => {
    expect(checkEquation(spec, "6x^2-19x+10=0").correct).toBe(true);
    expect(checkEquation(spec, "12x^2-38x+20=0").correct).toBe(true);
    expect(checkEquation(spec, "6x^2+10=19x").correct).toBe(true);
    expect(checkEquation(spec, "x^2-\\frac{19}{6}x+\\frac{5}{3}=0")).toEqual({ correct: false, reason: "form" });
    expect(checkEquation(spec, "x^2-3.1666666667x+1.6666666667=0").correct).toBe(false);
    expect(checkEquation({ ...spec, value: "x^2 - 2 = 0" }, "x^2-\\sqrt{4}=0")).toEqual({ correct: false, reason: "form" });
    expect(checkEquation({ ...spec, value: "x^2 - 3 = 0" }, "x^2-\\pi=0")).toEqual({ correct: false, reason: "wrong" });
    expect(checkEquation({ ...spec, integerCoefficients: undefined }, "x^2-\\frac{19}{6}x+\\frac{5}{3}=0").correct).toBe(true);
  });
});

describe("prime-factors form", () => {
  const hcf: ExpressionSpec = { type: "expression", value: "2^2 * 3^(x+1)", variables: ["x"], form: "prime-factors" };
  const lcm: ExpressionSpec = { type: "expression", value: "2^4 * 3^(2x+1) * 7^(x+1)", variables: ["x"], form: "prime-factors" };

  it.each(["2^2 × 3^(x+1)", "2^{2}\\times3^{x+1}", "3^{x+1} \\cdot 2^2", "2 × 2 × 3^(x+1)", "2^2 × 3^x × 3"])("accepts %s", (input) =>
    expect(checkExpression(hcf, input)).toEqual({ correct: true })
  );

  it.each([
    ["4 × 3^(x+1)", "prime-factors"],
    ["12 × 3^x", "prime-factors"],
    ["2^2 × 3^(x+1) × 1", "prime-factors"],
    ["-(-2^2 × 3^(x+1))", "prime-factors"],
    ["2^2 × 3^x", "wrong"]
  ])("rejects %s (%s)", (input, reason) => expect(checkExpression(hcf, input)).toEqual({ correct: false, reason }));

  it("accepts the split powers Pearson condones", () => {
    expect(checkExpression(lcm, "2^4 × 3^(2x) × 3 × 7^x × 7")).toEqual({ correct: true });
    expect(checkExpression(lcm, "16 × 3^(2x+1) × 7^(x+1)")).toEqual({ correct: false, reason: "prime-factors" });
  });
});
