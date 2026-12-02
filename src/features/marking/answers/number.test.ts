import { describe, expect, it } from "vitest";
import { canonicalNumber, checkNumber, meetsAccuracy, normalizeUnit, parseNumber } from "@/features/marking/answers/number";
import type { NumberSpec } from "@/features/marking/types";

const ok = (spec: NumberSpec, input: string) => expect(checkNumber(spec, input)).toEqual({ correct: true });
const bad = (spec: NumberSpec, input: string, reason: string) =>
  expect(checkNumber(spec, input)).toEqual({ correct: false, reason });

describe("parseNumber", () => {
  it.each([
    ["12", 12],
    ["-3.5", -3.5],
    ["−3.5", -3.5],
    ["1,250", 1250],
    ["1,250,000.5", 1250000.5],
    ["$12.50", 12.5],
    ["৳ 300", 300],
    ["Tk 300", 300],
    ["45%", 45],
    ["3/4", 0.75],
    ["1 3/4", 1.75],
    ["2^3", 8],
    ["3.2e5", 320000]
  ])("%s -> %d", (input, value) => {
    expect(parseNumber(input)?.value).toBeCloseTo(value);
  });

  it("reads standard form and checks the mantissa", () => {
    expect(parseNumber("3.2 × 10^5")).toEqual({ value: 320000, unit: null, standardForm: true });
    expect(parseNumber("3.2x10^-3")?.standardForm).toBe(true);
    expect(parseNumber("3.2 \\times 10^{5}")?.standardForm).toBe(true);
    expect(parseNumber("32 × 10^4")).toEqual({ value: 320000, unit: null, standardForm: false });
  });

  it("separates a trailing unit", () => {
    expect(parseNumber("12 cm")).toEqual({ value: 12, unit: "cm", standardForm: false });
    expect(parseNumber("45.2cm²")).toEqual({ value: 45.2, unit: "cm²", standardForm: false });
    expect(parseNumber("80 km/h")).toEqual({ value: 80, unit: "km/h", standardForm: false });
    expect(parseNumber("2.5 m^3")?.unit).toBe("m^3");
  });

  it("rejects non-numbers", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("2x")).toBeNull();
    expect(parseNumber("1,25")).toBeNull();
  });
});

describe("normalizeUnit", () => {
  it("treats cm2, cm^2 and cm² as the same", () => {
    expect(normalizeUnit("cm2")).toBe("cm^2");
    expect(normalizeUnit("cm^2")).toBe("cm^2");
    expect(normalizeUnit("CM²")).toBe("cm^2");
    expect(normalizeUnit("km / h")).toBe("km/h");
  });
});

describe("meetsAccuracy", () => {
  it("handles each accuracy kind", () => {
    expect(meetsAccuracy(0.1 + 0.2, 0.3)).toBe(true);
    expect(meetsAccuracy(12.37, 12.4, { kind: "dp", dp: 1 })).toBe(true);
    expect(meetsAccuracy(12.34, 12.4, { kind: "dp", dp: 1 })).toBe(false);
    expect(meetsAccuracy(2.675, 2.68, { kind: "dp", dp: 2 })).toBe(true);
    expect(meetsAccuracy(0.0012345, 0.00123, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(-1235, -1240, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(0, 0, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(12.5, 0, { kind: "range", min: 12.3, max: 12.6 })).toBe(true);
    expect(meetsAccuracy(12.7, 0, { kind: "range", min: 12.3, max: 12.6 })).toBe(false);
  });
});

describe("checkNumber", () => {
  const exact: NumberSpec = { type: "number", value: 12 };

  it("accepts the value written in different ways", () => {
    ok(exact, "12");
    ok(exact, " 12 ");
    ok(exact, "12.0");
    ok(exact, "24/2");
    ok({ type: "number", value: 0.75 }, "3/4");
  });

  it("explains why an answer is wrong", () => {
    bad(exact, "", "empty");
    bad(exact, "twelve", "unreadable");
    bad(exact, "13", "wrong");
    bad(exact, "12 cm", "units");
  });

  it("accepts listed units only", () => {
    const spec: NumberSpec = { type: "number", value: 45.2, units: ["cm^2"] };
    ok(spec, "45.2");
    ok(spec, "45.2 cm²");
    ok(spec, "45.2cm2");
    bad(spec, "45.2 m²", "units");
  });

  it("marks to Pearson's 'answer which rounds to' accuracy", () => {
    const spec: NumberSpec = { type: "number", value: 12.37, accuracy: { kind: "dp", dp: 1 } };
    ok(spec, "12.4");
    ok(spec, "12.37");
    ok(spec, "12.366");
    bad(spec, "12.3", "wrong");
    bad(spec, "12", "wrong");
  });

  it("requires standard form when asked", () => {
    const spec: NumberSpec = { type: "number", value: 320000, standardForm: true };
    ok(spec, "3.2 × 10^5");
    bad(spec, "320000", "standard-form");
    bad(spec, "32 × 10^4", "standard-form");
    bad(spec, "3.3 × 10^5", "wrong");
  });

  it("accepts money and percentages", () => {
    ok({ type: "number", value: 12.5 }, "$12.50");
    ok({ type: "number", value: 35 }, "35%");
  });
});

describe("canonicalNumber", () => {
  it("produces an input that marks as correct", () => {
    const specs: NumberSpec[] = [
      { type: "number", value: 12 },
      { type: "number", value: 0.1 + 0.2 },
      { type: "number", value: 12.37, accuracy: { kind: "dp", dp: 1 } },
      { type: "number", value: 0.0012345, accuracy: { kind: "sf", sf: 3 } },
      { type: "number", value: 320000, standardForm: true },
      { type: "number", value: 0.000045, standardForm: true },
      { type: "number", value: 12.4, accuracy: { kind: "range", min: 12.3, max: 12.5 } }
    ];
    for (const spec of specs) {
      expect(checkNumber(spec, canonicalNumber(spec)), JSON.stringify(spec)).toEqual({ correct: true });
    }
    expect(canonicalNumber({ type: "number", value: 12.37, accuracy: { kind: "dp", dp: 1 } })).toBe("12.4");
  });
});
