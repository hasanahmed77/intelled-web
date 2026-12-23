import { describe, expect, it } from "vitest";
import {
  canonicalNumber,
  checkUnit,
  withUnitFrom,
  checkNumber,
  isPrime,
  meetsAccuracy,
  normalizeUnit,
  parseNumber,
  primeFactorisation,
  primeFactors
} from "@/features/marking/answers/number";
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
    expect(parseNumber("3.2 × 10^5")).toMatchObject({ value: 320000, unit: null, standardForm: true });
    expect(parseNumber("3.2x10^-3")?.standardForm).toBe(true);
    expect(parseNumber("3.2 \\times 10^{5}")?.standardForm).toBe(true);
    expect(parseNumber("32 × 10^4")).toMatchObject({ value: 320000, unit: null, standardForm: false });
  });

  it("separates a trailing unit", () => {
    expect(parseNumber("12 cm")).toMatchObject({ value: 12, unit: "cm", standardForm: false });
    expect(parseNumber("45.2cm²")).toMatchObject({ value: 45.2, unit: "cm²", standardForm: false });
    expect(parseNumber("80 km/h")).toMatchObject({ value: 80, unit: "km/h", standardForm: false });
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

describe("meetsAccuracy: very small and very large numbers", () => {
  it("marks particle-sized values relative to their size", () => {
    expect(meetsAccuracy(6.2e-21, 6.2e-21)).toBe(true);
    expect(meetsAccuracy(3e-21, 6.2e-21)).toBe(false);
    expect(meetsAccuracy(0, 6.2e-21)).toBe(false);
    expect(meetsAccuracy(6.21e-21, 6.2134e-21, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(6.3e-21, 6.2134e-21, { kind: "sf", sf: 2 })).toBe(false);
    expect(meetsAccuracy(1.67e-27, 1.6726e-27, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(9.11e-31, 9.109e-31, { kind: "sf", sf: 3 })).toBe(true);
    expect(meetsAccuracy(9.2e-31, 9.109e-31, { kind: "sf", sf: 3 })).toBe(false);
    expect(meetsAccuracy(6e-21, 0, { kind: "range", min: 5.9e-21, max: 6.1e-21 })).toBe(true);
    expect(meetsAccuracy(7e-21, 0, { kind: "range", min: 5.9e-21, max: 6.1e-21 })).toBe(false);
  });

  it("still rounds halves up and handles large numbers", () => {
    expect(meetsAccuracy(-2.5, -3, { kind: "dp", dp: 0 })).toBe(true);
    expect(meetsAccuracy(3.0e8, 2.998e8, { kind: "sf", sf: 2 })).toBe(true);
    expect(meetsAccuracy(3.1e8, 2.998e8, { kind: "sf", sf: 2 })).toBe(false);
    expect(meetsAccuracy(6.02e23, 6.022e23, { kind: "sf", sf: 3 })).toBe(true);
  });

  it("checkNumber marks a wrong tiny answer wrong", () => {
    const spec: NumberSpec = { type: "number", value: 6.2134e-21, accuracy: { kind: "sf", sf: 3 } };
    expect(checkNumber(spec, "6.21 \\times 10^{-21}").correct).toBe(true);
    expect(checkNumber(spec, "3 \\times 10^{-21}").correct).toBe(false);
    expect(checkNumber(spec, "0").correct).toBe(false);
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

describe("number form", () => {
  const primes: NumberSpec = { type: "number", value: 72, form: "prime-factors" };
  const plain: NumberSpec = { type: "number", value: 6, form: "plain" };

  it.each(["2^3×3^2", "2^3 \\times 3^2", "2^{3}\\cdot3^{2}", "3² × 2³", "2×2×2×3×3", "2 * 2^2 * 3^2", "2³×3²", "2^3 x 3^2", "2^3X3^2"])(
    "accepts %s as a product of primes",
    (input) => ok(primes, input)
  );

  it.each([
    ["72", "prime-factors"],
    ["8×9", "prime-factors"],
    ["2^3×9", "prime-factors"],
    ["4×2×3^2", "prime-factors"],
    ["2^3×3^2×1", "prime-factors"],
    ["2^3+3^2", "wrong"],
    ["2^2×3^2", "wrong"],
    ["", "empty"]
  ])("rejects %s (%s)", (input, reason) => bad(primes, input, reason));

  it("accepts a prime on its own", () => ok({ type: "number", value: 7, form: "prime-factors" }, "7"));

  it("plain needs a single number", () => {
    ok(plain, "6");
    ok({ type: "number", value: 1250, form: "plain" }, "1,250");
    ok({ type: "number", value: 34700000, form: "plain" }, "34 700 000");
    ok({ type: "number", value: 0.00000637, form: "plain" }, "0.000 006 37");
    ok({ type: "number", value: 12345.5, form: "plain" }, "12\u2009345.5");
    bad({ type: "number", value: 23, form: "plain" }, "2 3", "form");
    bad(plain, "2×3", "form");
    bad(plain, "2 x 3", "form");
    expect(parseNumber("2x")).toBeNull();
    expect(parseNumber("3 x")).toBeNull();
    bad(plain, "12/2", "form");
    bad(plain, "7", "wrong");
  });

  it("primes and factorisations", () => {
    expect([1, 2, 9, 13, 91, 97].map(isPrime)).toEqual([false, true, false, true, false, true]);
    expect(isPrime(2.5)).toBe(false);
    expect(primeFactors(360)).toEqual([[2, 3], [3, 2], [5, 1]]);
    expect(primeFactors(97)).toEqual([[97, 1]]);
    expect(() => primeFactors(1)).toThrow();
    expect(primeFactorisation(72)).toBe("2^3 × 3^2");
    expect(canonicalNumber(primes)).toBe("2^3 × 3^2");
    ok(primes, canonicalNumber(primes));
  });
});

describe("checkNumber: units, prefixes and powers of ten (M-17)", () => {
  const energy: NumberSpec = { type: "number", value: 25, unit: { accept: ["kJ"] }, pot: true };

  it("converts prefixes", () => {
    ok(energy, "25");
    ok(energy, "25 kJ");
    ok(energy, "25kJ");
    ok(energy, "25 000 J");
    ok(energy, "25000 J");
    ok(energy, "2.5 × 10^4 J");
    ok(energy, "2.5 x 10^4 J");
    ok(energy, "2.5 × 10⁴ J");
    ok(energy, "2.5e4 J");
    ok(energy, "0.025 MJ");
    ok(energy, "25 kilojoules");
  });

  it("marks a power-of-ten slip separately", () => {
    bad(energy, "25 J", "power-of-ten");
    bad(energy, "2.5", "power-of-ten");
    bad(energy, "26 kJ", "wrong");
    bad(energy, "0", "wrong");
    bad({ ...energy, pot: undefined }, "25 J", "wrong");
  });

  it("refuses a wrong or missing unit", () => {
    bad(energy, "25 kN", "units");
    bad(energy, "25 kW", "units");
    bad(energy, "25 bananas", "units");
    bad({ ...energy, unit: { accept: ["kJ"], required: true } }, "25", "no-unit");
    ok({ ...energy, unit: { accept: ["kJ"], required: true } }, "25 kJ");
    bad(energy, "", "empty");
    bad(energy, "kJ", "unreadable");
  });

  it("accepts any of the listed units", () => {
    const momentum: NumberSpec = { type: "number", value: 12, unit: { accept: ["kg m/s", "N s"], required: true } };
    ok(momentum, "12 kg m/s");
    ok(momentum, "12 N s");
    ok(momentum, "12 Ns");
    ok(momentum, "12 kg m s^-1");
    ok(momentum, "12 kgm/s");
    bad(momentum, "12 N", "units");
    const pressure: NumberSpec = { type: "number", value: 2000, unit: { accept: ["Pa", "N/m^2"] } };
    ok(pressure, "2 kPa");
    ok(pressure, "2000 N/m²");
    const shc: NumberSpec = { type: "number", value: 4200, unit: { accept: ["J/kg °C"] } };
    ok(shc, "4200 J/kg°C");
    ok(shc, "4.2 J/g °C");
    ok(shc, "4200 J/kg K");
    bad(shc, "4200 J/kg", "units");
  });

  it("converts between kelvin and degrees Celsius", () => {
    const temperature: NumberSpec = { type: "number", value: 300, unit: { accept: ["K", "°C"], required: true } };
    ok(temperature, "300 K");
    ok(temperature, "27 °C");
    ok(temperature, "27 degrees Celsius");
    bad(temperature, "27 K", "wrong");
  });

  it("applies accuracy in the template's unit", () => {
    const current: NumberSpec = { type: "number", value: 0.0425, accuracy: { kind: "sf", sf: 2 }, unit: { accept: ["A"] }, pot: true };
    ok(current, "0.043 A");
    ok(current, "43 mA");
    ok(current, "42.5 mA");
    bad(current, "43 A", "power-of-ten");
    expect(canonicalNumber(current)).toBe("0.043 A");
    expect(canonicalNumber({ type: "number", value: 3.14159, accuracy: { kind: "dp", dp: 2 }, unit: { accept: ["m"] } })).toBe("3.14 m");
    expect(canonicalNumber({ type: "number", value: 3e8, standardForm: true, unit: { accept: ["m/s"] } })).toBe("3 × 10^8 m/s");
  });

  it("takes efficiency as a decimal or a percentage", () => {
    const efficiency: NumberSpec = { type: "number", value: 0.25, ratio: true };
    ok(efficiency, "0.25");
    ok(efficiency, "25%");
    ok(efficiency, "25 %");
    bad(efficiency, "25", "wrong");
    // without ratio a % sign is read as before
    ok({ type: "number", value: 45 }, "45%");
  });

  it("takes a ratio to one with or without the : 1", () => {
    const current: NumberSpec = { type: "number", value: 1.8, toOne: true, accuracy: { kind: "dp", dp: 2 } };
    for (const right of ["1.8 : 1", "1.80:1", "1.8 to 1", "1.8 to1", "1.8to1", "1.8", "1.8 : 1.0"]) ok(current, right);
    bad(current, "1.9 : 1", "wrong");
    bad(current, "1 : 1.8", "unreadable");
    bad(current, "3.6 : 2", "unreadable");
    expect(canonicalNumber(current)).toBe("1.80 : 1");
    ok(current, canonicalNumber(current));
    // without toOne a ratio isn't a number
    bad({ type: "number", value: 1.8 }, "1.8 : 1", "unreadable");
  });

  it("accepts the answers from other values of g", () => {
    const weight: NumberSpec = { type: "number", value: 490, alternatives: [480.2, 480.69], accuracy: { kind: "sf", sf: 2 }, unit: { accept: ["N"] } };
    ok(weight, "490 N");
    ok(weight, "480 N");
    ok(weight, "480.69");
    bad(weight, "470", "wrong");
  });

  it("reads standard form with superscripts", () => {
    expect(parseNumber("3.2 × 10⁵")?.value).toBeCloseTo(320000);
    expect(parseNumber("3.2 × 10⁻³")?.value).toBeCloseTo(0.0032);
    expect(parseNumber("25%")?.percent).toBe(true);
  });
});

describe("checkUnit", () => {
  it("marks a unit on its own", () => {
    expect(checkUnit({ type: "unit", accept: ["W"] }, "W")).toEqual({ correct: true });
    expect(checkUnit({ type: "unit", accept: ["W"] }, "watts")).toEqual({ correct: true });
    expect(checkUnit({ type: "unit", accept: ["W", "J/s"] }, "J/s")).toEqual({ correct: true });
    expect(checkUnit({ type: "unit", accept: ["W"] }, "kW")).toEqual({ correct: true });
    expect(checkUnit({ type: "unit", accept: ["W"], prefixes: false }, "kW")).toEqual({ correct: false, reason: "wrong" });
    expect(checkUnit({ type: "unit", accept: ["W"] }, "J")).toEqual({ correct: false, reason: "wrong" });
    expect(checkUnit({ type: "unit", accept: ["W"] }, " ")).toEqual({ correct: false, reason: "empty" });
  });

  it("joins a separate unit box onto the value", () => {
    expect(withUnitFrom("25", "kJ", ["J"])).toBe("25 kJ");
    expect(withUnitFrom("25 kJ", "kJ", ["J"])).toBe("25 kJ");
    expect(withUnitFrom("25", "kN", ["J"])).toBe("25");
    expect(withUnitFrom("25", "", ["J"])).toBe("25");
  });
});
