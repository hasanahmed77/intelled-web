import { describe, expect, it } from "vitest";
import { comboExpr, comboTex, q, qadd, qdiv, qmul, qnum, qsub, qTex, qText } from "./vectors";

describe("vectors", () => {
  it("does fraction arithmetic in lowest terms", () => {
    expect(qadd(q(1, 2), q(1, 3))).toEqual([5, 6]);
    expect(qsub(q(1, 2), q(1, 2))).toEqual([0, 1]);
    expect(qmul(q(2, 3), q(3, 4))).toEqual([1, 2]);
    expect(qdiv(q(1, 2), q(-3, 4))).toEqual([-2, 3]);
    expect(qnum(q(3, 4))).toBe(0.75);
    expect(qTex(q(-1, 2))).toBe("-\\frac{1}{2}");
    expect(qText(q(6, 3))).toBe("2");
    expect(qText(q(3, 6))).toBe("1/2");
  });

  it("writes combinations of a and b", () => {
    expect(comboExpr([[q(3, 5), "a"], [q(-2), "b"]])).toBe("3/5*a - 2*b");
    expect(comboTex([[q(-1), "a"], [q(1), "b"]])).toBe("-\\mathbf{a} + \\mathbf{b}");
    expect(comboTex([[q(0), "a"], [q(12, 5), "b"]])).toBe("\\frac{12}{5}\\mathbf{b}");
    expect(comboExpr([[q(0), "a"]])).toBe("0");
  });
});
