import { describe, expect, it } from "vitest";
import { ADDITION, COMPOUNDS, DOT_CROSS, monomer, repeatUnit } from "../../../../content/chemistry/lib/structures";
import { describeDisplayed, displayedDrawing, renderDisplayed, validateDisplayed } from "./displayed";
import { atomDrawing, describeAtom, describeIon, describeMolecule, renderAtoms, renderIons, renderMolecule, validateMolecule } from "./electrons";
import { CANVAS, finish, panels, text } from "./svg";

const count = (s: string, part: string) => s.split(part).length - 1;
/** Filled small circles are dots; paths with stroke-width 1.8 are crosses. */
const dots = (svg: string) => count(svg, 'r="3.6"');
const crosses = (svg: string) => count(svg, 'stroke-width="1.8"');
/** Atoms of each element in a formula such as C2H5Br. */
const composition = (f: string) => {
  const out: Record<string, number> = {};
  for (const [, el, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[el] = (out[el] ?? 0) + Number(n || 1);
  return out;
};
const letters = (svg: string) => [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));

/** What every science diagram must satisfy to be stored and shown. */
export function expectClean(svg: string) {
  expect(svg).toMatch(/^<svg [^>]*viewBox="[-\d. ]+"/);
  expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  // one colour only: the page's text colour
  expect([...svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)].every((m) => ["none", "currentColor"].includes(m[1]))).toBe(true);
  expect(Number(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+)/.exec(svg)![1])).toBeGreaterThanOrEqual(CANVAS);
}

describe("dot-and-cross molecules", () => {
  it.each(DOT_CROSS.map((d) => [d.name, d] as const))("%s: right atoms, electrons and full shells", (_, d) => {
    expect(validateMolecule(d.m)).toEqual([]);
    const svg = renderMolecule(d.m);
    expectClean(svg);
    expect(dots(svg) + crosses(svg)).toBe(2 * (d.shared + d.lone));
    const drawn: Record<string, number> = {};
    for (const l of letters(svg)) drawn[l] = (drawn[l] ?? 0) + 1;
    expect(drawn).toEqual(composition(d.formula));
    // outer electrons brought by the atoms = electrons drawn
    const OUTER: Record<string, number> = { H: 1, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7 };
    expect(d.m.atoms.reduce((s, a) => s + OUTER[a.symbol], 0)).toBe(2 * (d.shared + d.lone));
  });
  it("is deterministic and refuses atoms without a full shell or with the same marks", () => {
    expect(renderMolecule(DOT_CROSS[7].m)).toBe(renderMolecule(DOT_CROSS[7].m));
    const h = { symbol: "H", mark: "dot" as const };
    expect(() => renderMolecule({ atoms: [{ symbol: "O", mark: "cross" }, h], bonds: [{ a: 0, b: 1, angle: 0, pairs: 1 }] })).toThrow(/O \(atom 0\) has 2 outer electrons/);
    expect(validateMolecule({ atoms: [h, h], bonds: [{ a: 0, b: 1, angle: 0, pairs: 1 }] })[0]).toMatch(/different marks/);
  });
  it("describes dots and crosses, not pairs or names", () => {
    const water = DOT_CROSS.find((d) => d.name === "water")!;
    expect(describeMolecule(water.m)).toBe(
      "Overlapping circles show the outer shells of O, H, H: the overlap between O and H has 1 dot and 1 cross; the overlap between O and H has 1 dot and 1 cross; O has 4 crosses outside any overlap."
    );
    for (const d of DOT_CROSS) expect(describeMolecule(d.m)).not.toMatch(new RegExp(`pair|shared|lone|${d.name}`, "i"));
  });
});

describe("atoms and ions", () => {
  it("draws every electron on its shell", () => {
    for (const shells of [[1], [2], [2, 5], [2, 8, 3], [2, 8, 8, 2]]) {
      const svg = renderAtoms([{ shells, centre: "X" }]);
      expectClean(svg);
      expect(crosses(svg)).toBe(shells.reduce((a, b) => a + b));
      expect(count(svg, 'stroke-width="1"')).toBe(shells.length);
    }
    expect(() => atomDrawing({ shells: [2, 9] })).toThrow(/at most 8/);
  });
  it("describes an atom shell by shell without naming the element", () => {
    expect(describeAtom({ shells: [2, 8, 1] })).toBe("An atom with its nucleus in the middle. Electrons are drawn as crosses on 3 shells: 2 on the first (inner) shell, 8 on the second shell, 1 on the third shell.");
  });
  it("draws ions with gained electrons in the other mark and the charge only when given", () => {
    const svg = renderIons([{ symbol: "Mg", own: 0, charge: "2+" }, { symbol: "O", own: 6, gained: 2 }]);
    expectClean(svg);
    expect([dots(svg), crosses(svg)]).toEqual([6, 2]);
    expect(letters(svg)).toEqual(["Mg", "2+", "O"]);
    expect(describeIon({ symbol: "O", own: 6, gained: 2 })).toBe("O in square brackets with 6 dots and 2 crosses on its outer shell");
    expect(describeIon({ symbol: "Mg", own: 0, charge: "2+" })).toBe("Mg in square brackets with no electrons on its outer shell, and the charge 2+ outside the bracket");
  });
});

describe("displayed formulae", () => {
  it.each(COMPOUNDS.map((c) => [c.name, c] as const))("%s: atoms match the molecular formula and every atom has its bonds", (_, c) => {
    expect(validateDisplayed(c.d)).toEqual([]);
    const svg = renderDisplayed(c.d);
    expectClean(svg);
    const drawn: Record<string, number> = {};
    for (const l of letters(svg)) drawn[l] = (drawn[l] ?? 0) + 1;
    expect(drawn).toEqual(composition(c.mol));
    expect(describeDisplayed(c.d).toLowerCase()).not.toContain(c.name);
  });
  it("draws repeat units with brackets and n, and monomers with a double bond", () => {
    for (const p of ADDITION) {
      const unit = renderDisplayed(repeatUnit(p));
      expectClean(unit);
      expect(letters(unit)).toContain("n");
      expect(describeDisplayed(repeatUnit(p))).not.toMatch(/double bond/);
      expect(describeDisplayed(monomer(p))).toMatch(/double bond/);
      expectClean(renderDisplayed(monomer(p)));
    }
  });
  it("no two letters touch", () => {
    for (const c of COMPOUNDS) {
      const at = [...displayedDrawing(c.d).body.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
      at.forEach(([x, y], i) => at.slice(i + 1).forEach(([u, v]) => expect(Math.hypot(x - u, y - v), c.name).toBeGreaterThan(24)));
    }
  });
  it("refuses a carbon without four bonds", () => {
    expect(() => renderDisplayed({ chain: [{ up: "H" }] })).toThrow(/C number 1 has 3 bonds/);
  });
});

describe("layout", () => {
  it("puts lettered panels in a grid and refuses text too small for a phone", () => {
    const one = displayedDrawing(COMPOUNDS[0].d);
    const svg = finish(panels(["A", "B", "C"].map((label) => ({ label, drawing: one }))));
    expectClean(svg);
    expect(letters(svg).filter((l) => /^[ABC]$/.test(l) && l !== "C").sort()).toEqual(["A", "B"]);
    expect(() => text(0, 0, "x", { size: 9 })).toThrow(/too small/);
  });
});
