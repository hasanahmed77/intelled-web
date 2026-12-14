import { describe, expect, it } from "vitest";
import { comboL, comboT, ve4 } from "./vectors";
import { Q } from "./rational";

describe("vectors", () => {
  it("writes combinations", () => {
    expect(comboL(Q(-1, 2), Q(3, 5))).toBe("-\\frac{1}{2}\\mathbf{a} + \\frac{3}{5}\\mathbf{b}");
    expect(comboL(Q(1), Q(-1))).toBe("\\mathbf{a} - \\mathbf{b}");
    expect(comboT(Q(2), Q(-3, 4))).toBe("(2)*a + (-3/4)*b");
  });
  it("intersection of AQ and BP", () => {
    const c = ve4.build({ p: Q(1, 2), q: Q(1, 4) }, "hard");
    const val = (id: string) => (c.parts.flatMap((p) => p.boxes).find((b) => b.id === id)!.answer as { value: unknown }).value;
    expect(val("lam")).toBe("4/7");
    expect(val("ox")).toBe("(3/7)*a + (1/7)*b");
    expect(val("area")).toBe("3/7");
  });
});
