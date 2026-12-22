import { describe, expect, it } from "vitest";
import { atomCount, arData, atoms, mr, stdForm, tex } from "./common";

describe("IAL Chemistry lib", () => {
  it("counts atoms with brackets and hydrates", () => {
    expect(Object.fromEntries(atoms("Fe2(SO4)3"))).toEqual({ Fe: 2, S: 3, O: 12 });
    expect(Object.fromEntries(atoms("CuSO4.5H2O"))).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(Object.fromEntries(atoms("[Cu(H2O)6]"))).toEqual({ Cu: 1, O: 6, H: 12 });
    expect(atomCount("H2O2")).toBe(4);
  });
  it("works out molar masses from the IAL Ar values", () => {
    expect(mr("NaNO3")).toBe(85);
    expect(mr("Na2CO3•10H2O")).toBe(286);
    expect(mr("CH3COOH")).toBe(60);
    expect(mr("BaCl2")).toBe(208.3);
    expect(() => mr("Xx")).toThrow();
    expect(() => mr("Ca(OH")).toThrow();
  });
  it("writes formulae, data lines and standard form", () => {
    expect(tex("Na2CO3.10H2O")).toBe("\\mathrm{Na_{2}CO_{3}{\\cdot}10\\,H_{2}O}");
    expect(tex("Cl-")).toBe("\\mathrm{Cl}^{-}");
    expect(tex("SO4 2-")).toBe("\\mathrm{SO_{4}}^{2-}");
    expect(arData("H2O", "NaOH")).toBe("[Data: \\(A_r\\)(H) = 1.0, \\(A_r\\)(O) = 16.0, \\(A_r\\)(Na) = 23.0]");
    expect(stdForm(1.2041e24)).toBe("1.20 \\times 10^{24}");
  });
});
