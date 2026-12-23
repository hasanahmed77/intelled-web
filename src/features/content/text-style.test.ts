import { describe, expect, it } from "vitest";
import { readableStrings, textStyleProblem } from "./text-style";

describe("textStyleProblem", () => {
  it("flags e-notation and caret powers, and allows LaTeX and superscripts", () => {
    expect(textStyleProblem("4.180e-4 K")).toMatch(/e-notation/);
    expect(textStyleProblem("gradient 3.9E5")).toMatch(/e-notation/);
    expect(textStyleProblem("4.180 × 10^−4")).toMatch(/power of ten/);
    expect(textStyleProblem("4.180 \\(\\times 10^{-4}\\) K⁻¹")).toBeNull();
    expect(textStyleProblem("4.180 × 10⁻⁴ K⁻¹")).toBeNull();
    expect(textStyleProblem("× \\(10^6\\) ppm")).toBeNull();
    expect(textStyleProblem("2e⁻ are gained; Fe³⁺ + e⁻ → Fe²⁺")).toBeNull();
  });
  it("flags a hyphen used as a minus sign, outside LaTeX only", () => {
    expect(textStyleProblem("r = -3 Ω")).toMatch(/hyphen/);
    expect(textStyleProblem("0.65 − (-0.02) mm")).toMatch(/hyphen/);
    expect(textStyleProblem("-1.5 eV")).toMatch(/hyphen/);
    expect(textStyleProblem("r = −3 Ω")).toBeNull();
    expect(textStyleProblem("\\(x = -3\\)")).toBeNull();
    expect(textStyleProblem("a 2-mark answer, carbon-12, 10-15 cm")).toBeNull();
  });
  it("flags a double full stop but not an ellipsis", () => {
    expect(textStyleProblem("for the same p.d..")).toMatch(/double full stop/);
    expect(textStyleProblem("1, 2, 3 ... and so on.")).toBeNull();
    expect(textStyleProblem("for the same p.d.")).toBeNull();
  });
  it("collects readable strings but not ids or answers", () => {
    expect(readableStrings({ id: "a", stem: "S", parts: [{ label: "(a)", answer: { value: 3, type: "number" } }] })).toEqual(["S", "(a)"]);
  });
});
