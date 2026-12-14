import { describe, expect, it } from "vitest";
import { derivative, evaluate, exprText, integral, pow, simpson, tidy, trig } from "./calculus";
import { Q } from "./rational";

describe("calculus terms", () => {
  it("collects like terms and drops zeros", () => {
    expect(tidy([pow(2, 3), pow(-2, 3), pow(1, 2), pow(4, 2)])).toEqual([pow(5, 2)]);
  });
  it("differentiates powers, trig and exponentials", () => {
    expect(derivative([pow(5, Q(-1, 2))])).toEqual([pow(Q(-5, 2), Q(-3, 2))]);
    expect(derivative([trig("cos", 1, 5)])).toEqual([trig("sin", -5, 5)]);
    expect(derivative([trig("exp", 9, -3)])).toEqual([trig("exp", -27, -3)]);
  });
  it("integrates and differentiates back", () => {
    const f = [pow(3, 2), trig("sin", 3, 5), trig("exp", 4, 2)];
    expect(derivative(integral(f))).toEqual(tidy(f));
  });
  it("writes value strings and agrees with Simpson's rule", () => {
    expect(exprText([pow(Q(3, 2), Q(1, 2)), trig("sin", -2, 3)])).toBe("(3/2)*x^(1/2) + (-2)*sin(3*x)");
    const f = [trig("exp", 4, 2), pow(-5, 2)];
    const F = integral(f);
    expect(evaluate(F, 1) - evaluate(F, 0)).toBeCloseTo(simpson((x) => evaluate(f, x), 0, 1), 8);
  });
});
