import { describe, expect, it } from "vitest";
import { neatText, neatly } from "./neat";

const m = (s: string) => neatText(`\\(${s}\\)`).slice(2, -2);
describe("neat", () => {
  it("drops a coefficient of 1", () => {
    expect(m("x^{2} + 1x - 6 = 0")).toBe("x^{2} + x - 6 = 0");
    expect(m("-1x + 5y = 45")).toBe("-x + 5y = 45");
    expect(m("\\frac{1\\sin\\theta}{\\cos\\theta}")).toBe("\\frac{\\sin\\theta}{\\cos\\theta}");
    expect(m("y - 4 = 1(x + 4)")).toBe("y - 4 = (x + 4)");
    expect(m("-1\\left(x^{2} - 7x\\right)")).toBe("-\\left(x^{2} - 7x\\right)");
  });
  it("drops zeros", () => {
    expect(m("3x^{2} + kx + 0")).toBe("3x^{2} + kx");
    expect(m("3(x - 0)(x - 4) = 0")).toBe("3x(x - 4) = 0");
    expect(m("2x^{2} + 0x - 17 = 0")).toBe("2x^{2} - 17 = 0");
    expect(m("y = 0x + 8")).toBe("y = 8");
    expect(m("y = 0x - 8")).toBe("y = -8");
  });
  it("brackets a negative number after a sign", () => { expect(m("12 \\times 8 + -2 = 94")).toBe("12 \\times 8 + (-2) = 94"); expect(m("7 + -\\frac{1}{6}")).toBe("7 - \\frac{1}{6}"); });
  it("leaves other maths alone", () => {
    for (const s of ["11x + 10y", "x^{1}", "\\binom{6}{1}x", "\\frac{2 - 0}{1 - 0}", "x = 0", "21(x + 1)", "0.1x", "x_1y", "\\int_{0}^{1} x\\,dx", "f(1)", "f(x) = 2", "\\log_{2}(x)", "f^{-1}(x)", "10^{-1}", "2 \\times 1", "x + 0.5", "a_{1}b", "(1)(2)"]) expect(m(s)).toBe(s);
    expect(neatText("the 1st of 1x")).toBe("the 1st of 1x");
  });
  it("tidies text but not answers", () => {
    const p = neatly({ build: () => ({ stem: "\\(1x\\)", parts: [{ id: "a", label: "", stem: "", boxes: [{ id: "x", answer: { type: "expression", value: "1x", variables: ["x"] } }], rule: { kind: "all", marks: 1 }, markScheme: ["\\(1x\\)"], explanation: "\\(1x\\)" }] }) } as never) as { build: (p: unknown, d: string) => { stem: string; parts: Array<{ markScheme: string[]; boxes: Array<{ answer: { value: string } }> }> } };
    const q = p.build({}, "easy");
    expect([q.stem, q.parts[0].markScheme[0], q.parts[0].boxes[0].answer.value]).toEqual(["\\(x\\)", "\\(x\\)", "1x"]);
  });
});
