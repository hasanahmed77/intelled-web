import { describe, expect, it } from "vitest";
import { latexToText, mixedNumber, normalizeExpression } from "@/features/marking/normalize";

describe("normalizeExpression", () => {
  it.each([
    ["2x", "2*x"],
    ["x(x+1)", "x*(x+1)"],
    ["(x+1)(x-2)", "(x+1)*(x-2)"],
    ["2(x+3)", "2*(x+3)"],
    ["3xy", "3*x*y"],
    ["3x^2", "3*x^2"],
    ["2sqrt(3)", "2*sqrt(3)"],
    ["2pir", "2*pi*r"],
    ["sin(30)", "sin(30)"],
    ["x**2", "x^2"]
  ])("%s -> %s", (input, expected) => {
    expect(normalizeExpression(input)).toBe(expected);
  });

  it("handles Unicode symbols", () => {
    expect(normalizeExpression("2√3")).toBe("2*sqrt(3)");
    expect(normalizeExpression("√(x+1)")).toBe("sqrt(x+1)");
    expect(normalizeExpression("√x")).toBe("sqrt(x)");
    expect(normalizeExpression("5√12.5")).toBe("5*sqrt(12.5)");
    expect(normalizeExpression("12π")).toBe("12*pi");
    expect(normalizeExpression("x² − 3x")).toBe("x^(2)-3*x");
    expect(normalizeExpression("x⁻¹")).toBe("x^(-1)");
    expect(normalizeExpression("6 ÷ 3 × 2")).toBe("6/3*2");
    expect(normalizeExpression("a·b")).toBe("a*b");
    expect(normalizeExpression("∛4")).toBe("nthRoot(4,3)");
    expect(normalizeExpression("∛-5")).toBe("nthRoot(-5,3)");
    expect(normalizeExpression("2∛(x+1)")).toBe("2*nthRoot(x+1,3)");
    expect(() => normalizeExpression("∛")).toThrow();
    expect(() => normalizeExpression("∛(2")).toThrow();
  });

  it("reads 'x 10^' as times only in standard form", () => {
    expect(normalizeExpression("3.2 x 10^5")).toBe("3.2*10^5");
    expect(normalizeExpression("3.2×10^5")).toBe("3.2*10^5");
  });

  it("handles LaTeX from a math keyboard", () => {
    expect(normalizeExpression("\\frac{1}{2}")).toBe("((1)/(2))");
    expect(normalizeExpression("\\frac{x+1}{\\sqrt{3}}")).toBe("((x+1)/(sqrt(3)))");
    expect(normalizeExpression("\\sqrt[3]{8}")).toBe("nthRoot(8,3)");
    expect(normalizeExpression("2\\pi r")).toBe("2*pi*r");
    expect(normalizeExpression("\\left(x+1\\right)^{2}")).toBe("(x+1)^(2)");
    expect(normalizeExpression("3\\times 4\\div 2")).toBe("3*4/2");
    expect(normalizeExpression("\\dfrac{3}{4}")).toBe("((3)/(4))");
  });

  it("returns mixed numbers as a sum", () => {
    expect(normalizeExpression("1 3/4")).toBe("(1+3/4)");
    expect(normalizeExpression("-2 1/2")).toBe("-(2+1/2)");
    expect(mixedNumber("3/4")).toBeNull();
  });

  it("throws on malformed input", () => {
    expect(() => normalizeExpression("\\frac{1}")).toThrow();
    expect(() => normalizeExpression("\\frac{1")).toThrow();
    expect(() => normalizeExpression("\\sqrt")).toThrow();
    expect(() => normalizeExpression("\\sqrt+3")).toThrow();
    expect(normalizeExpression("\\sqrt 3")).toBe("sqrt(3)");
    expect(() => normalizeExpression("\\sqrt[3{8}")).toThrow();
    expect(() => normalizeExpression("\\sqrt{3")).toThrow();
    expect(() => normalizeExpression("\\alpha")).toThrow();
    expect(() => normalizeExpression("√")).toThrow();
    expect(() => normalizeExpression("√(3")).toThrow();
  });
});

describe("latexToText", () => {
  it("maps inequality commands", () => {
    expect(latexToText("x \\le 3")).toBe("x <= 3");
    // MathLive writes no space before a number: \le7, \geq2 (\b missed these)
    expect(latexToText("-2<x\\le7")).toBe("-2<x<=7");
    expect(latexToText("x\\geq2")).toBe("x>=2");
    // spacing MathLive can emit, and brace-less \frac
    expect(latexToText("44\\:+\\:x").replace(/\s/g, "")).toBe("44+x");
    expect(latexToText("a~\\>b").replace(/\s/g, "")).toBe("ab");
    expect(latexToText("\\frac12")).toBe(latexToText("\\frac{1}{2}"));
    expect(latexToText("x \\geq 3")).toBe("x >= 3");
    expect(latexToText("1 \\lt x \\gt 0")).toBe("1 < x > 0");
  });
});

describe("functions written the way they are on paper (M-10)", () => {
  it.each([
    ["\\sin 2x", "sin(2*x)"],
    ["3\\cos 3x", "3*cos(3*x)"],
    ["\\cos^2 x", "(cos(x))^2"],
    ["\\cos^{2}x", "(cos(x))^(2)"],
    ["\\sin x\\cos x", "sin(x)*cos(x)"],
    ["sinxcosx", "sin(x)*cos(x)"],
    ["\\ln x^2", "ln(x^2)"],
    ["\\ln\\left(x+1\\right)", "ln(x+1)"],
    ["\\operatorname{ln}x", "ln(x)"],
    ["\\log_2 8", "log(8,2)"],
    ["\\log_{3}x", "log(x,(3))"],
    ["\\tan\\frac{x}{2}", "tan((x)/(2))"],
    ["\\exponentialE^{2x}", "e^(2*x)"],
    ["\\mathrm{e}^x", "e^x"],
    ["2\\sin(\\cos x)", "2*sin(cos(x))"],
    ["\\frac{2}{11}\\sqrt5", "((2)/(11))*sqrt(5)"],
    ["\\frac{4}{\\sqrt3}", "((4)/(sqrt(3)))"]
  ])("%s -> %s", (input, expected) => {
    expect(normalizeExpression(input)).toBe(expected);
  });
});

describe("words in a math box", () => {
  it("keeps 'or' from \\text{or}", () => {
    expect(latexToText("x<1\\text{ or }x>3")).toBe("x<1 or x>3");
    expect(latexToText("x<1\\operatorname{or}x>3")).toBe("x<1 or x>3");
  });
});
