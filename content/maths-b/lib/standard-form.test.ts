import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { add, anyFormSpec, divide, latex, normal, ordinary, ordinarySpec, sfSpec, times } from "./standard-form";

describe("standard form helpers", () => {
  it("normalises the mantissa", () => {
    expect(normal({ m: 27, e: 204 })).toEqual({ m: 2.7, e: 205 });
    expect(normal({ m: 0.5, e: -3 })).toEqual({ m: 5, e: -4 });
    expect(normal({ m: 43, e: 99 })).toEqual({ m: 4.3, e: 100 });
    expect(normal({ m: 0, e: 7 })).toEqual({ m: 0, e: 0 });
  });

  it("multiplies, divides, adds and subtracts with huge powers", () => {
    expect(normal(times({ m: 3.6, e: 103 }, { m: 7.5, e: 101 }))).toEqual({ m: 2.7, e: 205 });
    expect(normal(divide({ m: 2.3, e: 114 }, { m: 4.6, e: 117 }))).toEqual({ m: 5, e: -4 });
    expect(normal(add({ m: 5, e: 100 }, { m: 7, e: 99 }, -1))).toEqual({ m: 4.3, e: 100 });
    expect(normal(add({ m: 5.4, e: 121 }, { m: 2, e: 120 }))).toEqual({ m: 5.6, e: 121 });
  });

  it("writes LaTeX and ordinary numbers with Pearson's spacing", () => {
    expect(latex({ m: 2.7, e: 205 })).toBe("2.7 \\times 10^{205}");
    expect(ordinary({ m: 3.47, e: 7 })).toBe("34 700 000");
    expect(ordinary({ m: 6.37, e: -6 })).toBe("0.000 006 37");
    expect(ordinary({ m: 9.8, e: 3 })).toBe("9800");
    expect(ordinary({ m: 2.51, e: 4 })).toBe("25 100");
    expect(ordinary({ m: 1.234, e: 1 })).toBe("12.34");
    expect(ordinary({ m: 7, e: -1 })).toBe("0.7");
    expect(ordinary({ m: 2.75, e: -2 })).toBe("0.0275");
    expect(ordinary({ m: -4.5, e: 2 })).toBe("-450");
  });

  it("builds specs the marking engine accepts", () => {
    const x = { m: 27, e: 204 };
    expect(checkAnswer(sfSpec(x), "2.7 × 10^205")).toEqual({ correct: true });
    expect(checkAnswer(sfSpec(x), "27 × 10^204")).toEqual({ correct: false, reason: "standard-form" });
    expect(checkAnswer(anyFormSpec(x), "27 × 10^204")).toEqual({ correct: true });
    expect(checkAnswer(ordinarySpec({ m: 3.47, e: 7 }), "34 700 000")).toEqual({ correct: true });
    expect(checkAnswer(ordinarySpec({ m: 6.37, e: -6 }), "0.00000637")).toEqual({ correct: true });
    expect(checkAnswer(sfSpec({ m: 1.23456, e: 8 }, { kind: "sf", sf: 3 }), "1.23 × 10^8")).toEqual({ correct: true });
  });
});
