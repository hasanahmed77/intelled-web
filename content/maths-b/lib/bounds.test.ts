import { describe, expect, it } from "vitest";
import { checkAnswer } from "@/features/marking/check";
import { boundSpec, bounds, clean, roundDp, roundingText, sf3Spec, show, step, withCommas, writeDp, writeSf, writtenSpec } from "./bounds";

describe("bounds helpers", () => {
  it("bounds of rounded values", () => {
    expect(bounds(15, { kind: "nearest", unit: 5 })).toEqual([12.5, 17.5]);
    expect(bounds(25.4, { kind: "dp", dp: 1 })).toEqual([25.35, 25.45]);
    expect(bounds(9.512, { kind: "sf", sf: 4 })).toEqual([9.5115, 9.5125]);
    expect(bounds(50, { kind: "sf", sf: 1 })).toEqual([45, 55]);
    expect(bounds(9, { kind: "sf", sf: 1 })).toEqual([8.5, 9.5]);
    expect(bounds(8.5, { kind: "nearest", unit: 0.5 })).toEqual([8.25, 8.75]);
    expect(bounds(0.7, { kind: "nearest", unit: 0.1 })).toEqual([0.65, 0.75]);
    expect(step(51860, { kind: "sf", sf: 4 })).toBe(10);
    expect(clean(0.1 + 0.2)).toBe(0.3);
    expect(show(25.450000000000003)).toBe("25.45");
  });

  it("describes the rounding", () => {
    expect(roundingText({ kind: "nearest", unit: 10 }, "g")).toBe("to the nearest 10 g");
    expect(roundingText({ kind: "dp", dp: 1 })).toBe("to 1 decimal place");
    expect(roundingText({ kind: "dp", dp: 2 })).toBe("to 2 decimal places");
    expect(roundingText({ kind: "sf", sf: 1 })).toBe("to 1 significant figure");
    expect(roundingText({ kind: "sf", sf: 3 })).toBe("to 3 significant figures");
  });

  it("writes rounded numbers with the zeros that count", () => {
    expect(writeDp(5.896, 2)).toBe("5.90");
    expect(writeDp(9.996, 2)).toBe("10.00");
    expect(writeDp(2.345, 2)).toBe("2.35");
    expect(roundDp(-2.345, 2)).toBe(-2.35);
    expect(writeSf(0.046993, 3)).toBe("0.0470");
    expect(writeSf(3456789, 3)).toBe("3460000");
    expect(writeSf(9.996, 3)).toBe("10.0");
    expect(writeSf(0.000408, 2)).toBe("0.00041");
    expect(writeSf(-12.34, 2)).toBe("-12");
    expect(writeSf(0, 2)).toBe("0");
    expect(withCommas("3460000")).toBe("3,460,000");
  });

  it("answer specs", () => {
    const written = writtenSpec("0.0470");
    expect(checkAnswer(written, "0.0470").correct).toBe(true);
    expect(checkAnswer(written, "0.047").correct).toBe(false);
    expect(checkAnswer(writtenSpec("3460000"), "3,460,000").correct).toBe(true);
    expect(checkAnswer(writtenSpec("3460000"), "3 460 000").correct).toBe(true);
    expect(checkAnswer(boundSpec(25.45, ["cm"]), "25.45 cm").correct).toBe(true);
    expect(checkAnswer(boundSpec(25.45), "25.4").correct).toBe(false);
    expect(checkAnswer(sf3Spec(22.3017), "22.3").correct).toBe(true);
    expect(checkAnswer(sf3Spec(22.3017), "22.4").correct).toBe(false);
  });
});
