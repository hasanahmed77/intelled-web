import { describe, expect, it } from "vitest";
import { convert, matchUnit, readUnits, superscriptsToPowers, unitOf } from "@/features/marking/units";

const si = (text: string) => unitOf(text)?.factor;

describe("unitOf", () => {
  it.each([
    ["J", "J", 1],
    ["kJ", "J", 1e3],
    ["MJ", "J", 1e6],
    ["mA", "A", 1e-3],
    ["µA", "A", 1e-6],
    ["μA", "A", 1e-6],
    ["uA", "A", 1e-6],
    ["kΩ", "Ω", 1e3],
    ["kΩ", "Ω", 1e3],
    ["MHz", "Hz", 1e6],
    ["nm", "m", 1e-9],
    ["km/s", "m s^-1", 1e3],
    ["kg", "g", 1],
    ["g/cm³", "g m^-3", 1e3],
    ["kg/m^3", "g m^-3", 1],
    ["N/m²", "N m^-2", 1],
    ["m s^-1", "m s^-1", 1],
    ["m s⁻¹", "m s^-1", 1],
    ["ms^-1", "s^-1", 1e3],
    ["m/s²", "m s^-2", 1],
    ["m/s/s", "m s^-2", 1],
    ["kg m/s", "g m s^-1", 1],
    ["N s", "N s", 1],
    ["Ns", "N s", 1],
    ["J/kg °C", "J K^-1 g^-1", 1],
    ["J/(kg °C)", "J K^-1 g^-1", 1],
    ["J/kg K", "J K^-1 g^-1", 1],
    ["kWh", "W h", 3.6e6],
    ["kW h", "W h", 3.6e6],
    ["°C", "°C", 1],
    ["K", "K", 1],
    ["ms", "s", 1e-3],
    ["min", "min", 60],
    ["ml", "l", 1e-6],
    ["cm³", "m^3", 1e-6],
    ["keV", "eV", 1.602176634e-16]
  ])("%s", (text, shape, factor) => {
    const unit = unitOf(text);
    expect(unit?.shape).toBe(shape);
    expect(Math.abs((unit?.factor ?? 0) / factor - 1)).toBeLessThan(1e-9);
  });

  it("reads unit words", () => {
    expect(unitOf("joules")?.shape).toBe("J");
    expect(unitOf("kilojoules")?.factor).toBe(1e3);
    expect(unitOf("metres per second")?.shape).toBe("m s^-1");
    expect(unitOf("metres per second squared")?.shape).toBe("m s^-2");
    expect(unitOf("newtons per square metre")?.shape).toBe("N m^-2");
    expect(unitOf("cubic metres")?.shape).toBe("m^3");
    expect(unitOf("newton metres")?.shape).toBe("N m");
    expect(unitOf("degrees Celsius")?.shape).toBe("°C");
    expect(unitOf("kilowatt hours")?.factor).toBe(3.6e6);
    expect(unitOf("ohms")?.shape).toBe("Ω");
    expect(unitOf("light years")?.shape).toBe("ly");
    expect(unitOf("megaelectronvolts")?.shape).toBe("eV");
    expect(unitOf("hours")?.factor).toBe(3600);
  });

  it("refuses what isn't a unit", () => {
    expect(unitOf("")).toBeNull();
    expect(unitOf("banana")).toBeNull();
    expect(unitOf("/s")).toBeNull();
    expect(unitOf("m/")).toBeNull();
    expect(unitOf("kmin")).toBeNull(); // no prefix on minutes
    expect(unitOf("m^0")).toBeNull();
    expect(readUnits("   ")).toEqual([]);
  });

  it("knows a temperature on its own", () => {
    expect(unitOf("°C")?.temperature).toBe("°C");
    expect(unitOf("oC")?.temperature).toBe("°C");
    expect(unitOf("℃")?.temperature).toBe("°C");
    expect(unitOf("K")?.temperature).toBe("K");
    expect(unitOf("J/K")?.temperature).toBeUndefined();
  });
});

describe("matchUnit", () => {
  it("accepts any prefix on an accepted unit", () => {
    expect(matchUnit("kJ", ["J"])?.factor).toBe(1e3);
    expect(matchUnit("N s", ["kg m/s", "N s"])?.factor).toBe(1);
    expect(matchUnit("N/m^2", ["Pa", "N/m^2"])).not.toBeNull();
    expect(matchUnit("kPa", ["Pa", "N/m^2"])?.factor).toBe(1e3);
  });

  it("refuses a different unit, even one with the same dimensions", () => {
    expect(matchUnit("N m", ["J"])).toBeNull();
    expect(matchUnit("W", ["J"])).toBeNull();
    expect(matchUnit("m", ["s"])).toBeNull();
  });

  it("chooses the reading that fits: ms^-1 is metres per second when that is asked for", () => {
    expect(matchUnit("ms^-1", ["m/s"])?.factor).toBe(1);
    expect(matchUnit("ms", ["s"])?.factor).toBe(1e-3);
    expect(matchUnit("mm", ["m"])?.factor).toBe(1e-3);
  });

  it("falls back to ignoring case only when that's unambiguous", () => {
    expect(matchUnit("KJ", ["J"])?.factor).toBe(1e3);
    expect(matchUnit("kj", ["J"])?.factor).toBe(1e3);
    expect(matchUnit("mj", ["J"])).toBeNull(); // mJ or MJ?
    expect(matchUnit("MJ", ["J"])?.factor).toBe(1e6);
    expect(matchUnit("mJ", ["J"])?.factor).toBe(1e-3);
  });

  it("can refuse prefixes", () => {
    expect(matchUnit("kJ", ["J"], false)).toBeNull();
    expect(matchUnit("J", ["J"], false)).not.toBeNull();
    expect(matchUnit("kg", ["kg"], false)).not.toBeNull();
    expect(matchUnit("g", ["kg"], false)).toBeNull();
  });

  it("treats °C and K as the same inside a compound unit", () => {
    expect(matchUnit("J/kg K", ["J/kg °C"])).not.toBeNull();
    expect(matchUnit("J/g°C", ["J/kg °C"])?.factor).toBe(1e3);
  });

  it("never reads a unit typed in its own case as other units with case ignored", () => {
    // "kg" is kilograms, not kelvin × grams, so J/kg is not a specific heat capacity unit
    expect(matchUnit("J/kg", ["J/kg °C", "J/kg K"])).toBeNull();
    expect(matchUnit("J kg^-1", ["J/kg K"])).toBeNull();
    expect(matchUnit("J/kg °C", ["J/kg °C"])).not.toBeNull();
    expect(matchUnit("J/KG°C", ["J/kg °C"])).not.toBeNull();
    expect(matchUnit("j/kg k", ["J/kg K"])).not.toBeNull();
  });
});

describe("IAL Physics units", () => {
  it("reads farads, webers, radians and parsecs with prefixes and words", () => {
    expect(matchUnit("µF", ["F"])?.factor).toBeCloseTo(1e-6);
    expect(matchUnit("microfarads", ["F"])?.factor).toBeCloseTo(1e-6);
    expect(matchUnit("mWb", ["Wb"])?.factor).toBeCloseTo(1e-3);
    expect(matchUnit("webers", ["Wb"])).not.toBeNull();
    expect(matchUnit("rad s^-1", ["rad/s"])).not.toBeNull();
    expect(matchUnit("radians per second", ["rad/s"])).not.toBeNull();
    expect(matchUnit("Mpc", ["pc"])?.factor).toBeCloseTo(3.0857e22, -18);
    expect(matchUnit("parsecs", ["pc"])).not.toBeNull();
  });

  it("keeps them apart from units that share letters", () => {
    expect(matchUnit("pC", ["C"])?.factor).toBeCloseTo(1e-12);
    // a parsec asked for: "PC" or "pC" is read ignoring case, as "KJ" is kJ
    expect(matchUnit("PC", ["pc"])).not.toBeNull();
    expect(matchUnit("s^-1", ["rad/s"])).toBeNull();
    expect(matchUnit("F", ["N"])).toBeNull();
  });
});

describe("convert", () => {
  it("scales by prefixes", () => {
    expect(convert(25, unitOf("kJ")!, unitOf("J")!)).toBe(25000);
    expect(convert(1, unitOf("g/cm^3")!, unitOf("kg/m^3")!)).toBeCloseTo(1000);
  });

  it("uses 273 between kelvin and degrees Celsius", () => {
    expect(convert(20, unitOf("°C")!, unitOf("K")!)).toBe(293);
    expect(convert(300, unitOf("K")!, unitOf("°C")!)).toBe(27);
    expect(convert(300, unitOf("K")!, unitOf("K")!)).toBe(300);
  });
});

describe("superscriptsToPowers", () => {
  it("turns superscripts into ^", () => {
    expect(superscriptsToPowers("m²")).toBe("m^2");
    expect(superscriptsToPowers("s⁻¹")).toBe("s^-1");
    expect(si("m³")).toBe(1);
  });
});

describe("chemistry units", () => {
  it("reads mol, dm³ and atm, with prefixes", () => {
    for (const [typed, accept] of [
      ["mol dm^-3", "mol dm^-3"],
      ["mol/dm³", "mol dm^-3"],
      ["moles per cubic decimetre", "mol dm^-3"],
      ["g dm-3", "g dm^-3"],
      ["kJ mol⁻¹", "kJ mol^-1"],
      ["J K^-1 mol^-1", "J K^-1 mol^-1"],
      ["dm³ mol⁻¹ s⁻¹", "dm^3 mol^-1 s^-1"],
      ["mol^-1 dm^3", "dm^3 mol^-1"],
      ["atm^-1", "atm^-1"],
      ["mmol", "mol"],
      ["cm3", "dm^3"]
    ] as const)
      expect(matchUnit(typed, [accept]), typed).not.toBeNull();
    expect(matchUnit("atm", ["Pa"])).toBeNull();
    expect(matchUnit("katm", ["atm"])).toBeNull();
    expect(matchUnit("days", ["day"])).not.toBeNull();
    expect(convert(250, unitOf("cm^3")!, unitOf("dm^3")!)).toBeCloseTo(0.25);
    expect(convert(2, unitOf("mol dm^-3")!, unitOf("mmol cm^-3")!)).toBeCloseTo(2);
  });
});
