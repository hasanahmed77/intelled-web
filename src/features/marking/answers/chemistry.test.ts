import { describe, expect, it } from "vitest";
import {
  canonicalChemistry,
  checkChemistry,
  chemistryItemCount,
  normalizeChem,
  readFormula,
  validateChemistry,
  type ChemEquationSpec,
  type ChemFormulaSpec,
  type ElectronConfigSpec,
  type WordEquationSpec
} from "@/features/marking/answers/chemistry";

const formula = (value: string, extra: Partial<ChemFormulaSpec> = {}): ChemFormulaSpec => ({ type: "chem-formula", value, ...extra });
const ok = (spec: Parameters<typeof checkChemistry>[0], raw: string) => checkChemistry(spec, raw).correct;
const reason = (spec: Parameters<typeof checkChemistry>[0], raw: string) => {
  const r = checkChemistry(spec, raw);
  return r.correct ? "correct" : r.reason;
};

describe("normalizeChem", () => {
  it("turns subscripts, superscripts, minus signs and dots into plain text", () => {
    expect(normalizeChem("H₂SO₄")).toBe("H2SO4");
    expect(normalizeChem("SO₄²⁻")).toBe("SO42-");
    expect(normalizeChem("Fe³⁺")).toBe("Fe3+");
    expect(normalizeChem("CuSO₄·5H₂O")).toBe("CuSO4.5H2O");
    expect(normalizeChem("Cl−")).toBe("Cl-");
    expect(normalizeChem("CuSO4 \\cdot 5H2O")).toBe("CuSO4 . 5H2O");
  });
});

describe("readFormula", () => {
  it("reads brackets, hydrates and charges", () => {
    expect(readFormula("Ca(OH)2")[0]).toMatchObject({ canonical: "Ca(OH)2", charge: 0 });
    expect(readFormula("Ca(OH)2")[0].atoms).toEqual(new Map([["Ca", 1], ["O", 2], ["H", 2]]));
    expect(readFormula("CuSO4.5H2O")[0].atoms.get("O")).toBe(9);
    expect(readFormula("[Cu(H2O)6]2+").find((f) => f.charge === 2)).toMatchObject({ canonical: "[Cu(H2O)6]^2+" });
    expect(readFormula("SO4 2-")[0]).toMatchObject({ canonical: "SO4^2-", charge: -2 });
    expect(readFormula("SO4^{2-}")[0].charge).toBe(-2);
    expect(readFormula("Fe+++")[0].charge).toBe(3);
  });

  it("returns both readings of a charge written straight after a digit", () => {
    expect(readFormula("SO42-").map((f) => f.charge).sort((a, b) => a - b)).toEqual([-2, -1]);
    expect(readFormula("Na+")).toHaveLength(1);
  });

  it("refuses what isn't a formula", () => {
    for (const bad of ["", "nacl", "Xy2", "Ca(OH", "Ca()2", "H0", "H02", ".H2O", "CuSO4.0H2O", "CuSO4.5H2O.H2O.", "Na+-", "x".repeat(61)]) {
      expect(readFormula(bad), bad).toEqual([]);
    }
    expect(readFormula("CuSO4.H2O.H2O")).toHaveLength(1);
    expect(readFormula("CuSO4.(H2O.H2O)")).toEqual([]);
  });
});

describe("chem-formula", () => {
  it("marks the exact formula, its groups as written", () => {
    const spec = formula("Ca(OH)2");
    expect(ok(spec, "Ca(OH)2")).toBe(true);
    expect(ok(spec, "Ca(OH)₂")).toBe(true);
    expect(reason(spec, "CaO2H2")).toBe("form");
    expect(reason(spec, "CaOH2")).toBe("wrong");
    expect(reason(spec, "CaOH")).toBe("wrong");
    expect(reason(spec, "")).toBe("empty");
    expect(reason(spec, "calcium hydroxide")).toBe("unreadable");
  });

  it("marks ions, with the charge in any usual style", () => {
    const sulfate = formula("SO4 2-");
    for (const typed of ["SO4 2-", "SO42-", "SO₄²⁻", "SO4^2-", "SO4^{2−}"]) expect(ok(sulfate, typed), typed).toBe(true);
    expect(reason(sulfate, "SO4")).toBe("wrong");
    expect(reason(sulfate, "SO4-")).toBe("wrong");
    const nitrate = formula("NO3-");
    expect(ok(nitrate, "NO3-")).toBe(true);
    expect(ok(nitrate, "NO3 -")).toBe(true);
    expect(ok(formula("Fe^3+"), "Fe3+")).toBe(true);
  });

  it("composition accepts any formula with the same atoms", () => {
    const ethanol = formula("C2H6O", { match: "composition" });
    expect(ok(ethanol, "C2H5OH")).toBe(true);
    expect(ok(ethanol, "CH3CH2OH")).toBe(true);
    expect(reason(ethanol, "CH4O")).toBe("wrong");
  });

  it("accepts the alternatives listed", () => {
    const spec = formula("C2H5OH", { accept: ["CH3CH2OH"] });
    expect(ok(spec, "CH3CH2OH")).toBe(true);
    expect(reason(spec, "C2H6O")).toBe("form");
  });

  it("validates the spec", () => {
    expect(validateChemistry(formula("CuSO4"))).toEqual([]);
    expect(validateChemistry(formula("Cuso4"))).toEqual(['can\'t read the formula "Cuso4"']);
    expect(validateChemistry(formula("SO42-"))[0]).toMatch(/two ways/);
    expect(canonicalChemistry(formula("CuSO4"))).toBe("CuSO₄");
    expect(canonicalChemistry(formula("SO4 2-"))).toBe("SO₄²⁻");
    expect(canonicalChemistry(formula("CuSO4.5H2O"))).toBe("CuSO₄·5H₂O");
    expect(canonicalChemistry(formula("Fe+++"))).toBe("Fe⁺⁺⁺");
    for (const f of ["SO4 2-", "CuSO4.5H2O", "Ca(OH)2", "NH4+", "Fe^3+"]) expect(ok(formula(f), canonicalChemistry(formula(f)) as string), f).toBe(true);
    expect(chemistryItemCount(formula("CuSO4"))).toBeNull();
  });
});

const water: ChemEquationSpec = {
  type: "chem-equation",
  reactants: [
    { formula: "H2", coefficient: 2, state: "g" },
    { formula: "O2", state: "g" }
  ],
  products: [{ formula: "H2O", coefficient: 2, state: "l" }]
};

describe("chem-equation", () => {
  const regions = (spec: ChemEquationSpec, raw: string) => {
    const r = checkChemistry(spec, raw);
    return r.regions;
  };

  it("marks formulae, balance and state symbols as separate items", () => {
    expect(regions(water, "2H2(g) + O2(g) → 2H2O(l)")).toEqual({ formulae: true, balance: true, states: true });
    expect(ok(water, "2H2(g) + O2(g) -> 2H2O(l)")).toBe(true);
    expect(ok(water, "O2 (g) + 2 H2 (g) = 2 H2O (l)")).toBe(true);
    expect(regions(water, "H2(g) + O2(g) → H2O(l)")).toEqual({ formulae: true, balance: false, states: true });
    expect(regions(water, "2H2 + O2 → 2H2O")).toEqual({ formulae: true, balance: true, states: false });
    expect(regions(water, "2H2(g) + O2(g) → 2H2O(aq)")).toEqual({ formulae: true, balance: true, states: false });
    expect(regions(water, "2H(g) + O2(g) → 2H2O(l)")).toEqual({ formulae: false, balance: false, states: false });
    expect(regions(water, "2H2 + O2 → 2H2O + H2")).toEqual({ formulae: false, balance: false, states: false });
    expect(reason(water, "2H2 + O2 → 2H2O")).toBe("wrong");
  });

  it("allows multiples and fractions unless whole numbers are asked for", () => {
    expect(ok(water, "4H2(g) + 2O2(g) → 4H2O(l)")).toBe(true);
    expect(ok(water, "H2(g) + ½O2(g) → H2O(l)")).toBe(true);
    expect(ok(water, "H2(g) + 1/2O2(g) → H2O(l)")).toBe(true);
    expect(ok(water, "H2(g) + 0.5O2(g) → H2O(l)")).toBe(true);
    expect(ok({ ...water, wholeNumbers: true }, "H2(g) + ½O2(g) → H2O(l)")).toBe(false);
    const formation: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "H2", state: "g" }, { formula: "O2", coefficient: 0.5, state: "g" }], products: [{ formula: "H2O", state: "l" }], exactCoefficients: true };
    expect(validateChemistry(formation)).toEqual([]);
    expect(ok(formation, "H2(g) + ½O2(g) → H2O(l)")).toBe(true);
    expect(regions(formation, "2H2(g) + O2(g) → 2H2O(l)")).toEqual({ formulae: true, balance: false, states: true });
    expect(reason(water, "H2(g) + 1/0O2(g) → H2O(l)")).toBe("unreadable");
  });

  it("marks the equation item as formulae and balance together", () => {
    const spec: ChemEquationSpec = { ...water, items: ["equation", "states"] };
    expect(regions(spec, "2H2(g) + O2(g) → 2H2O(l)")).toEqual({ equation: true, states: true });
    expect(regions(spec, "H2(g) + O2(g) → H2O(l)")).toEqual({ equation: false, states: true });
    expect(chemistryItemCount(spec)).toBe(2);
    expect(chemistryItemCount(water)).toBe(3);
  });

  it("marks ionic equations and half-equations, with + as a charge or a separator", () => {
    const neutral: ChemEquationSpec = {
      type: "chem-equation",
      reactants: [{ formula: "H+", state: "aq" }, { formula: "OH-", state: "aq" }],
      products: [{ formula: "H2O", state: "l" }]
    };
    expect(ok(neutral, "H+(aq) + OH-(aq) → H2O(l)")).toBe(true);
    expect(ok(neutral, "H⁺(aq) + OH⁻(aq) → H₂O(l)")).toBe(true);
    expect(regions(neutral, "H+ + OH- → H2O")).toEqual({ formulae: true, balance: true, states: false });
    expect(ok({ ...neutral, items: ["formulae", "balance"] }, "H++OH-→H2O")).toBe(true);
    const precip: ChemEquationSpec = {
      type: "chem-equation",
      reactants: [{ formula: "Ba^2+" }, { formula: "SO4 2-" }],
      products: [{ formula: "BaSO4" }]
    };
    expect(ok(precip, "Ba2+ + SO42- → BaSO4")).toBe(true);
    expect(ok(precip, "Ba2+ + SO42- + 2Cl- → BaSO4 + 2Cl-")).toBe(false);
    const half: ChemEquationSpec = {
      type: "chem-equation",
      reactants: [{ formula: "Cu^2+" }, { formula: "e-", coefficient: 2 }],
      products: [{ formula: "Cu" }]
    };
    expect(ok(half, "Cu2+ + 2e- → Cu")).toBe(true);
    expect(ok(half, "Cu²⁺ + 2e⁻ → Cu")).toBe(true);
    expect(ok(half, "Cu2+ + e- → Cu")).toBe(false);
    expect(ok(half, "Cu2+ → Cu + 2e-")).toBe(false);
    expect(validateChemistry(half)).toEqual([]);
  });

  it("checks the arrow when the reaction must be shown as reversible", () => {
    const spec: ChemEquationSpec = {
      type: "chem-equation",
      reactants: [{ formula: "N2" }, { formula: "H2", coefficient: 3 }],
      products: [{ formula: "NH3", coefficient: 2 }],
      reversible: "required"
    };
    expect(ok(spec, "N2 + 3H2 ⇌ 2NH3")).toBe(true);
    expect(ok(spec, "N2 + 3H2 <=> 2NH3")).toBe(true);
    expect(checkChemistry(spec, "N2 + 3H2 → 2NH3").regions).toEqual({ formulae: false, balance: true });
    expect(ok({ ...spec, items: ["equation"] }, "N2 + 3H2 → 2NH3")).toBe(false);
    expect(canonicalChemistry(spec)).toBe("N₂ + 3H₂ ⇌ 2NH₃");
  });

  it("accepts alternative equations", () => {
    const spec: ChemEquationSpec = {
      type: "chem-equation",
      reactants: [{ formula: "C" }, { formula: "O2" }],
      products: [{ formula: "CO2" }],
      alternatives: [{ reactants: [{ formula: "C", coefficient: 2 }, { formula: "O2" }], products: [{ formula: "CO", coefficient: 2 }] }]
    };
    expect(ok(spec, "2C + O2 → 2CO")).toBe(true);
    expect(ok(spec, "C + O2 → CO2")).toBe(true);
  });

  it("reads the answer key and refuses broken input", () => {
    expect(ok(water, canonicalChemistry(water) as string)).toBe(true);
    expect(canonicalChemistry({ ...water, reactants: [{ formula: "H2", coefficient: 2, state: ["g", "aq"] }, { formula: "O2", state: "g" }] })).toBe(
      "2H₂(g) + O₂(g) → 2H₂O(l)"
    );
    const half: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "Cu^2+" }, { formula: "e-", coefficient: 2 }], products: [{ formula: "Cu" }] };
    expect(canonicalChemistry(half)).toBe("Cu²⁺ + 2e⁻ → Cu");
    expect(ok(half, canonicalChemistry(half) as string)).toBe(true);
    expect(reason(water, "")).toBe("empty");
    expect(reason(water, "2H2 + O2")).toBe("unreadable");
    expect(reason(water, "2H2 + O2 → 2H2O → H2O")).toBe("unreadable");
    expect(reason(water, "2H2 + O2 → ")).toBe("unreadable");
    expect(reason(water, "hydrogen + oxygen → water")).toBe("unreadable");
    expect(reason(water, `${"H2 + ".repeat(13)}O2 → H2O`)).toBe("unreadable");
  });

  it("validates the spec: readable, balanced, states for every species", () => {
    expect(validateChemistry(water)).toEqual([]);
    const broken: ChemEquationSpec = { ...water, products: [{ formula: "H2O", state: "l" }] };
    expect(validateChemistry(broken)).toEqual(["the equation isn't balanced (H)"]);
    expect(
      validateChemistry({ type: "chem-equation", reactants: [{ formula: "Cu^2+" }, { formula: "e-" }], products: [{ formula: "Cu" }] })
    ).toEqual(["the equation isn't balanced (charge)"]);
    expect(
      validateChemistry({
        type: "chem-equation",
        reactants: [{ formula: "Xx", coefficient: 0, state: "solid" }],
        products: []
      })
    ).toEqual([
      "an equation needs reactants and products",
      'can\'t read the formula "Xx"',
      "coefficient of Xx must be positive",
      'unknown state symbol "solid"'
    ]);
    expect(validateChemistry({ ...water, items: ["equation", "balance", "balance"] })).toEqual([
      "equation items must be different",
      "the equation item already includes formulae and balance"
    ]);
    expect(validateChemistry({ ...water, items: ["states"], reactants: [{ formula: "H2", coefficient: 2 }, { formula: "O2", state: "g" }] })).toEqual([
      "marking state symbols needs a state for every species (except electrons)"
    ]);
    expect(
      validateChemistry({ type: "chem-equation", reactants: [{ formula: "Na" }], products: [{ formula: "Na" }] }).length
    ).toBe(0);
    expect(validateChemistry({ ...water, alternatives: [{ reactants: [{ formula: "H2" }], products: [{ formula: "H2O" }] }] })).toEqual([
      "the equation isn't balanced (O)"
    ]);
  });
});

const lithiumWater: WordEquationSpec = {
  type: "word-equation",
  reactants: [["lithium"], ["water"]],
  products: [["lithium hydroxide"], ["hydrogen"]]
};

describe("word-equation", () => {
  it("marks reactants and products in any order, as two items", () => {
    expect(ok(lithiumWater, "lithium + water → lithium hydroxide + hydrogen")).toBe(true);
    expect(ok(lithiumWater, "Water + Lithium -> Hydrogen and lithium hydroxide")).toBe(true);
    expect(checkChemistry(lithiumWater, "lithium + water → lithium oxide + hydrogen").regions).toEqual({ reactants: true, products: false });
    expect(checkChemistry(lithiumWater, "lithium → lithium hydroxide + hydrogen").regions).toEqual({ reactants: false, products: true });
    expect(reason(lithiumWater, "lithium + water")).toBe("unreadable");
    expect(reason(lithiumWater, "")).toBe("empty");
    expect(chemistryItemCount(lithiumWater)).toBe(2);
    expect(canonicalChemistry(lithiumWater)).toBe("lithium + water → lithium hydroxide + hydrogen");
  });

  it("ignores state symbols, spelling variants sulph/sulf and aluminum", () => {
    const spec: WordEquationSpec = {
      type: "word-equation",
      reactants: [["aluminium"], ["sulfuric acid"]],
      products: [["aluminium sulfate"], ["hydrogen"]]
    };
    expect(ok(spec, "aluminum(s) + sulphuric acid(aq) → aluminium sulphate(aq) + hydrogen(g)")).toBe(true);
  });

  it("validates the spec", () => {
    expect(validateChemistry(lithiumWater)).toEqual([]);
    expect(validateChemistry({ type: "word-equation", reactants: [], products: [[" "]] })).toEqual([
      "a word equation needs reactants and products",
      "every species needs a name"
    ]);
  });
});

describe("electron-config", () => {
  const sodium: ElectronConfigSpec = { type: "electron-config", value: "2.8.1" };

  it("reads shells with dots, commas or spaces", () => {
    for (const typed of ["2.8.1", "2,8,1", "2 8 1", "2. 8. 1", "2-8-1"]) expect(ok(sodium, typed), typed).toBe(true);
    expect(reason(sodium, "2.8.2")).toBe("wrong");
    expect(reason(sodium, "2.8")).toBe("wrong");
    expect(reason(sodium, "2.8.1a")).toBe("unreadable");
    expect(reason(sodium, "2.0.1")).toBe("unreadable");
    expect(reason(sodium, "")).toBe("empty");
  });

  it("reads orbitals, superscripts, cores and 4s/3d in either order", () => {
    const iron: ElectronConfigSpec = { type: "electron-config", value: "1s2 2s2 2p6 3s2 3p6 3d6 4s2", notation: "orbitals" };
    expect(ok(iron, "1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶")).toBe(true);
    expect(ok(iron, "[Ar] 3d6 4s2")).toBe(true);
    expect(ok(iron, "1s^2 2s^2 2p^6 3s^2 3p^6 3d^6 4s^2")).toBe(true);
    expect(reason(iron, "[Ar] 3d8")).toBe("wrong");
    expect(reason(iron, "[Ar] 3d6 4s2 4s2")).toBe("unreadable");
    expect(reason(iron, "[Ar] 3d11")).toBe("unreadable");
    expect(reason(iron, "2.8.14.2")).toBe("unreadable");
    expect(validateChemistry(iron)).toEqual([]);
  });

  it("validates the spec", () => {
    expect(validateChemistry(sodium)).toEqual([]);
    expect(validateChemistry({ type: "electron-config", value: "2.8.x" })).toEqual(['can\'t read the configuration "2.8.x"']);
    expect(validateChemistry({ type: "electron-config", value: "1s2 2s9", notation: "orbitals" })).toHaveLength(1);
    expect(canonicalChemistry(sodium)).toBe("2.8.1");
    expect(chemistryItemCount(sodium)).toBeNull();
  });
});

describe("chemistry answers in the marking engine", async () => {
  const { checkAnswer, canonicalAnswer, validateSpec } = await import("@/features/marking/check");
  const { markPart, itemCount, validatePart } = await import("@/features/marking/mark");
  const { answerSpecSchema } = await import("@/features/marking/schema");

  it("parses, checks and gives a canonical answer for every chemistry type", () => {
    const specs = [formula("CuSO4"), water, lithiumWater, { type: "electron-config", value: "2.8.1" } as ElectronConfigSpec];
    for (const spec of specs) {
      expect(answerSpecSchema.safeParse(spec).success, spec.type).toBe(true);
      expect(validateSpec(spec), spec.type).toEqual([]);
      expect(checkAnswer(spec, canonicalAnswer(spec)).correct, spec.type).toBe(true);
      expect(checkAnswer(spec, ["not", "a string"]).correct).toBe(false);
    }
    expect(answerSpecSchema.safeParse({ ...water, reactants: [{ formula: "H2", state: "solid" }] }).success).toBe(false);
  });

  it("marks an equation item by item under the regions rule (M1 formulae, M2 balancing)", () => {
    const part = {
      id: "a",
      boxes: [{ id: "eq", answer: { ...water, items: ["formulae", "balance"] } as ChemEquationSpec }],
      rule: { kind: "regions" as const, box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }
    };
    expect(validatePart(part)).toEqual([]);
    expect(itemCount(part.boxes[0].answer)).toBe(2);
    expect(itemCount(lithiumWater)).toBe(2);
    expect(markPart(part, { eq: "2H2 + O2 → 2H2O" }).awarded).toBe(2);
    expect(markPart(part, { eq: "H2 + O2 → H2O" }).awarded).toBe(1);
    expect(markPart(part, { eq: "H2 + O → H2O" }).awarded).toBe(0);
  });
});

describe("IAL additions", () => {
  it("reads radicals written with a dot, a full stop or a star", () => {
    for (const t of ["Cl•", "Cl·", "Cl.", "Cl*", "•Cl"]) expect(checkChemistry(formula("Cl•"), t).correct, t).toBe(true);
    expect(checkChemistry(formula("Cl•"), "Cl").correct).toBe(false);
    expect(checkChemistry(formula("Cl•"), "Cl-").correct).toBe(false);
    expect(checkChemistry(formula("CH3•"), "CH3*").correct).toBe(true);
    expect(checkChemistry({ type: "chem-formula", value: "CH3•", match: "composition" }, "H3C•").correct).toBe(true);
    expect(checkChemistry({ type: "chem-formula", value: "CH3•", match: "composition" }, "H3C").correct).toBe(false);
    expect(readFormula("Cl..")).toEqual([]);
    expect(readFormula("Cl-•")).toEqual([]);
    expect(canonicalChemistry(formula("CH3•"))).toBe("CH₃•");
    expect(checkChemistry(formula("CuSO4.5H2O"), "CuSO4•5H2O").correct).toBe(true);
    const step: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "CH4" }, { formula: "Cl•" }], products: [{ formula: "CH3•" }, { formula: "HCl" }] };
    expect(validateChemistry(step)).toEqual([]);
    expect(checkChemistry(step, "CH4 + Cl. → CH3. + HCl").correct).toBe(true);
    expect(checkChemistry(step, "CH4 + Cl → CH3 + HCl").correct).toBe(false);
    expect(checkChemistry(step, "Cl• + CH4 → •CH3 + HCl").correct).toBe(true);
    expect(checkChemistry(step, "Cl· + CH4 → ·CH3 + HCl").correct).toBe(true);
  });

  it("reads ^ charges inside an equation, and a compact 1− charge in a spec", () => {
    const half: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "MnO4-" }, { formula: "H+", coefficient: 8 }, { formula: "e-", coefficient: 5 }], products: [{ formula: "Mn^2+" }, { formula: "H2O", coefficient: 4 }] };
    expect(validateChemistry(half)).toEqual([]);
    expect(checkChemistry(half, "MnO4^- + 8H^+ + 5e^- → Mn^2+ + 4H2O").correct).toBe(true);
    expect(checkChemistry(half, "MnO4⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O").correct).toBe(true);
    expect(validateChemistry(formula("SO42-"))).toHaveLength(1);
    expect(validateChemistry(formula("[Fe(CN)6]4-"))).toHaveLength(1);
    expect(validateChemistry(formula("[Fe(CN)6] 4-"))).toEqual([]);
    expect(validateChemistry(formula("NO3-"))).toEqual([]);
  });

  it("treats an empty sub-shell as absent", () => {
    const fe2: ElectronConfigSpec = { type: "electron-config", value: "1s2 2s2 2p6 3s2 3p6 3d6", notation: "orbitals" };
    expect(checkChemistry(fe2, "[Ar] 3d6 4s0").correct).toBe(true);
    expect(checkChemistry(fe2, "[Ar] 3d6").correct).toBe(true);
    expect(checkChemistry(fe2, "[Ar] 3d6 4s2").correct).toBe(false);
  });
});

describe("electrons and state symbols", () => {
  it("needs no state on an electron, and ignores one that is typed", () => {
    const ie: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: "Na", state: "g" }], products: [{ formula: "Na+", state: "g" }, { formula: "e-" }], items: ["equation", "states"] };
    expect(validateChemistry(ie)).toEqual([]);
    expect(checkChemistry(ie, "Na(g) → Na+(g) + e-").correct).toBe(true);
    expect(checkChemistry(ie, "Na(g) → Na+(g) + e-(g)").correct).toBe(true);
    expect(checkChemistry(ie, "Na(s) → Na+(g) + e-").correct).toBe(false);
    expect(checkChemistry({ ...ie, items: undefined }, "Na(g) → Na+(g) + e-").correct).toBe(true);
    expect(validateChemistry({ ...ie, reactants: [{ formula: "Na" }] })).toHaveLength(1);
  });
});
