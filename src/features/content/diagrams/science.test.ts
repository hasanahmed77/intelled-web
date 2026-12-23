import { describe, expect, it } from "vitest";
import { ADDITION, COMPOUNDS, DOT_CROSS, monomer, repeatUnit } from "../../../../content/chemistry/lib/structures";
import { describeDisplayed, displayedDrawing, renderDisplayed, validateDisplayed } from "./displayed";
import { atomDrawing, describeAtom, describeIon, describeMolecule, renderAtoms, renderIons, renderMolecule, validateMolecule } from "./electrons";
import * as A from "./apparatus";
import { describeChromatogram, renderChromatogram, validateChromatogram } from "./chromatogram";
import { describeEnergy, renderEnergy, validateEnergy, type EnergyDiagram } from "./energy";
import * as P from "./particles";
import { describePeriodic, renderPeriodic } from "./periodic";
import { describeScale, renderScale, renderScales, validateScale, type Scale } from "./scales";
import { describeScienceGraph, renderScienceGraph, validateScienceGraph, type ScienceGraph } from "./science-graph";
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
function expectClean(svg: string) {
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
    expect(describeAtom({ shells: [2, 8, 1] })).toBe("An atom with its nucleus in the middle. Electrons are drawn as crosses in rings: 2 on the first (inner) shell, 8 on the second shell, 1 on the third shell.");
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

describe("science graphs", () => {
  const graph: ScienceGraph = {
    x: { min: 0, max: 100, major: 20, minor: 4, title: "Time in s" },
    y: { min: 0, max: 60, major: 10, minor: 5, title: "Volume of gas in cm³" },
    curves: [{ points: [[0, 0], [20, 30], [60, 50], [100, 50]], label: "P" }, { points: [[0, 0], [100, 50]], label: "Q", style: "dashed", labelSide: "below", labelAt: 60 }],
    lines: [{ from: [0, 10], to: [40, 60] }],
    points: [[20, 30]]
  };
  it("puts values where the axes say", () => {
    const svg = renderScienceGraph(graph);
    expectClean(svg);
    // plot area: x from 50 to 318, y from 240 (0) up to 10 (60)
    expect(svg).toContain("M50 240L103.6 125 210.8 48.3 318 48.3");
    expect(svg).toContain('stroke-dasharray="7 4"');
    expect(letters(svg)).toEqual(expect.arrayContaining(["Time in s", "P", "Q", "100", "60"]));
  });
  it("describes readings at the numbered lines", () => {
    const words = describeScienceGraph(graph);
    expect(words).toContain("Curve P: 0 at 0, 30 at 20, 40 at 40, 50 at 60, 50 at 80, 50 at 100.");
    expect(words).toContain("runs from (0, 10) to (40, 60)");
  });
  it("refuses curves off the grid, crowded grids and unlabelled pairs", () => {
    expect(() => renderScienceGraph({ ...graph, curves: [{ points: [[0, 0], [120, 5]] }] })).toThrow(/leaves the grid/);
    expect(validateScienceGraph({ ...graph, x: { ...graph.x, minor: 20 } })).toContain("x axis has too many small squares to read");
    expect(validateScienceGraph({ ...graph, x: { ...graph.x, major: 30, title: "" }, curves: graph.curves.map((c) => ({ points: c.points })) })).toEqual(["x axis must be a whole number of numbered lines", "x axis needs a title", "several curves need different labels"]);
  });
});

describe("chromatograms", () => {
  const c = { front: 8, lanes: [{ label: "X", spots: [2, 5.5] }, { label: "A", spots: [0] }, { label: "B", spots: [] }] };
  it("draws a spot for each distance and a ruler to the solvent front", () => {
    const svg = renderChromatogram(c);
    expectClean(svg);
    expect(count(svg, "<ellipse")).toBe(3);
    expect(letters(svg)).toEqual(expect.arrayContaining(["0", "8", "cm", "solvent front", "start line"]));
    expect(letters(renderChromatogram({ ...c, ruler: false }))).not.toContain("cm");
  });
  it("describes distances, not Rf values", () => {
    expect(describeChromatogram(c)).toBe("Paper chromatogram. A ruler starts at the start line; the solvent front is at 8 cm. X: at 2 cm, 5.5 cm. A: at the start line. B: no spots.");
    expect(describeChromatogram({ ...c, ruler: false })).toContain("Heights above the start line are out of 8");
  });
  it("refuses spots off the paper, off the scale or overlapping", () => {
    expect(validateChromatogram({ front: 8, lanes: [{ label: "X", spots: [9] }] })).toHaveLength(1);
    expect(validateChromatogram({ front: 8.2, lanes: [] })).toHaveLength(2);
    expect(() => renderChromatogram({ front: 8, lanes: [{ label: "X", spots: [2, 2] }] })).toThrow(/overlap/);
  });
});

describe("energy diagrams", () => {
  const e: EnergyDiagram = { reactants: 55, products: 20, names: { reactants: "reactants", products: "products" }, peak: 90, peak2: 72, arrows: [{ from: "reactants", to: "peak", label: "A" }, { from: "reactants", to: "peak2", label: "B" }, { from: "reactants", to: "products", label: "C" }, { from: "products", to: "peak", label: "D" }] };
  it("draws levels, curves and arrows", () => {
    const svg = renderEnergy(e);
    expectClean(svg);
    expect(letters(svg)).toEqual(expect.arrayContaining(["energy", "progress of reaction", "A", "B", "C", "D"]));
    expectClean(renderEnergy({ reactants: 20, products: 60, names: { reactants: "N₂", products: "NO" } }));
  });
  it("describes heights and arrows without saying exothermic or activation energy", () => {
    const words = describeEnergy(e);
    expect(words).toContain("Arrow B runs from the reactants level to the top of the dashed curve.");
    expect(words).not.toMatch(/exo|endo|activation|catalys/i);
  });
  it("refuses diagrams that can't be read", () => {
    expect(validateEnergy({ ...e, products: 50 })).toContain("the two levels are too close to compare");
    expect(validateEnergy({ ...e, peak: 60, peak2: 58 })).toHaveLength(2);
    expect(() => renderEnergy({ ...e, reactants: 0 })).toThrow(/5 to 100/);
  });

  it("draws bonds breaking and forming as a level between the two, not a curve", () => {
    const bonds: EnergyDiagram = { reactants: 22, products: 58, names: { reactants: "2HBr", products: "H₂ + Br₂" }, peak: 92, middle: "separate atoms", arrows: [{ from: "reactants", to: "peak", label: "A" }, { from: "peak", to: "products", label: "B" }] };
    const svg = renderEnergy(bonds);
    expect(svg).toContain("separate atoms");
    expect(svg).not.toMatch(/ ?C[\d.]+[ ,][\d.]+[^"]*C/);
    expect(describeEnergy(bonds)).toContain("Between them is a level labelled separate atoms at height 92. Arrow A runs from the 2HBr level to the separate atoms level.");
    expect(validateEnergy({ ...bonds, peak2: 75 })).toContain("a middle level needs a peak and no second curve");
  });

  it("leaves the heat out of the copper and air apparatus once it has cooled", () => {
    expect(renderApparatusOf(true)).toContain("heat");
    expect(renderApparatusOf(false)).not.toContain("heat");
    expect(A.describeCopperAndAir(75, 5, 100, false)).toMatch(/^Two gas syringes joined by a tube of small pieces/);
  });
});

describe("Periodic Table outline", () => {
  it("shades the named boxes and says only where they are", () => {
    const places = [{ label: "Q", group: 1, period: 3 }, { label: "R", group: "T" as const, period: 4 }, { label: "Z", group: 0, period: 1 }];
    const svg = renderPeriodic(places);
    expectClean(svg);
    expect(count(svg, "<rect")).toBe(3);
    expect(describePeriodic(places)).toContain("Q is in row 3, in the column headed 1; R is in row 4, in the block between groups 2 and 3; Z is in row 1, in the column headed 0.");
    expect(() => renderPeriodic([{ label: "Q", group: 3, period: 1 }])).toThrow(/no box/);
    expect(() => renderPeriodic([places[0], places[0]])).toThrow(/no box/);
  });
});

describe("scales", () => {
  const burette: Scale = { kind: "burette", from: 23, to: 26, major: 1, minor: 10, reading: 24.65 };
  it("numbers a burette downwards and a thermometer upwards", () => {
    const y = (svg: string, n: string) => Number(new RegExp(`y="([\\d.]+)"[^>]*>${n}</text>`).exec(svg)![1]);
    const b = renderScale(burette);
    expectClean(b);
    expect(y(b, "23")).toBeLessThan(y(b, "26"));
    const t = renderScale({ kind: "thermometer", from: 10, to: 40, major: 10, minor: 10, reading: 21 });
    expect(y(t, "40")).toBeLessThan(y(t, "10"));
    expectClean(renderScales([{ label: "Start", scale: burette }, { label: "End", scale: { ...burette, kind: "cylinder" } }]));
  });
  it("describes divisions, not the reading", () => {
    const words = describeScale(burette);
    expect(words).toContain("6 and a half divisions past the 24 mark, towards 25");
    expect(words).not.toContain("24.6");
    expect(describeScale({ ...burette, reading: 24 })).toContain("The level is at the 24 mark");
  });
  it("refuses readings off the scale or between divisions", () => {
    expect(validateScale({ ...burette, reading: 30 })).toHaveLength(1);
    expect(validateScale({ ...burette, reading: 24.62 })).toHaveLength(1);
    expect(() => renderScale({ ...burette, to: 40 })).toThrow(/1 to 5/);
  });
});

describe("particles and structures", () => {
  /** Circles as x, y, r. */
  const circles = (body: string) => [...body.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g)].map((m) => m.slice(1, 4).map(Number));
  const noOverlap = (list: number[][]) => list.forEach(([x, y, r], i) => list.slice(i + 1).forEach(([u, v, s]) => expect(Math.hypot(x - u, y - v)).toBeGreaterThan(r + s - 1.2)));
  it("keeps particles apart and inside the box", () => {
    for (const state of ["solid", "liquid", "gas"] as const) {
      const d = P.stateDrawing(state);
      noOverlap(circles(d.body));
      for (const [x, y, r] of circles(d.body)) expect(x - r >= -0.5 && y - r >= -0.5 && x + r <= d.width + 0.5 && y + r <= d.height + 0.5).toBe(true);
      expect(P.describeState(state)).not.toContain(state);
    }
    noOverlap(circles(P.metalDrawing().body));
    noOverlap(circles(P.metalDrawing({ larger: ["1/1", "3/2", "0/3", "4/0", "2/3"] }).body));
  });
  it("keeps the particles of a mixture apart", () => {
    const box = Array.from({ length: 9 }, () => ["open", "filled", "filled"] as P.Particle);
    const list = circles(P.mixtureDrawing(box).body);
    expect(list).toHaveLength(27);
    list.forEach(([x, y, r], i) => list.forEach(([u, v, s], j) => { if (Math.floor(i / 3) !== Math.floor(j / 3)) expect(Math.hypot(x - u, y - v)).toBeGreaterThan(r + s); }));
    expect(P.describeMixture([["open"], ["open"], ["filled", "filled"]])).toBe("open, open, filled–filled");
    expect(() => P.mixtureDrawing([...box, ["open"]])).toThrow(/at most 9/);
  });
  it("draws as many free electrons as the metal ions' charges need", () => {
    const electrons = (c: "+" | "2+") => circles(P.metallicLattice({ ion: "X", electron: "Y" }, c).body).filter((k) => k[2] === 2.8);
    expect(electrons("+")).toHaveLength(12);
    expect(electrons("2+")).toHaveLength(24);
    const ions = circles(P.metallicLattice({}, "2+").body).filter((k) => k[2] === 15);
    for (const [x, y] of electrons("2+")) for (const [u, v] of ions) expect(Math.hypot(x - u, y - v)).toBeGreaterThan(18);
    expectClean(finish(P.metallicLattice({}, "+")));
    expectClean(finish(P.ionicLattice("Na⁺", "Cl⁻")));
  });
  it("draws the four giant or cage structures and describes them without naming them", () => {
    for (const kind of ["diamond", "graphite", "silicon dioxide", "C60"] as const) {
      expectClean(P.renderParticlePanels([{ label: "A", drawing: P.giantDrawing(kind) }]));
      expect(P.GIANT_WORDS[kind]).not.toMatch(/diamond|graphite|silicon|C60|fullerene|weak|strong/i);
    }
  });
});

describe("apparatus", () => {
  it("draws each piece, with letters only where asked", () => {
    const all = [
      A.distillation(true, { thermometer: "T", column: "X", condenser: "Y", flask: "Z", beaker: "W", waterIn: "water in", waterOut: "water out", mixture: "V" }),
      A.distillation(false, {}), A.filtration({ residue: "X", filtrate: "Y", paper: "Z" }), A.filtration(), A.evaporation(), A.chromatographyTank(), A.smallDistillation(),
      A.flaskAndSyringe(45, 100, { flask: "A", syringe: "B", solid: "zinc", acid: "acid", gas: "G" }), A.overWater({ flask: "A", cylinder: "B", trough: "water", tube: "T" }),
      A.calorimeter({ thermometer: "T", can: "can", water: "water", burner: "X", fuel: "ethanol" }, true), A.copperAndAir(75, 5, { copper: "copper", syringe: "S" }),
      A.electrolysisCell({ positive: "X", negative: "Y", electrolyte: "Z" }, { ions: [{ text: "Pb²⁺", toward: "left" }, { text: "Br⁻", toward: "right" }], bubbles: { left: true, right: true }, heated: true }),
      A.electrolysisCell({}, { positiveOnLeft: false }), A.fractionatingColumn(["gases", "", "Q", "R"], "crude oil"),
      A.nailTubes([{ label: "A", water: true, oil: true, stopper: true }, { label: "B", water: false, drying: true, stopper: true }])
    ];
    for (const d of all) {
      const svg = A.renderApparatus(d);
      expectClean(svg);
      // no label starts off the canvas
      for (const [, x, attrs, body] of svg.matchAll(/<text x="([-\d.]+)"([^>]*)>(.*?)<\/text>/g)) if (attrs.includes('anchor="end"')) expect(Number(x) - body.replace(/<[^>]+>/g, "").length * 6.4, body).toBeGreaterThan(-8);
    }
    expect(letters(A.renderApparatus(A.distillation(false, {}))).filter((l) => l !== "heat")).toEqual([]);
  });
  it("puts + on the side asked for", () => {
    const x = (d: string, s: string) => Number(new RegExp(`x="([\\d.]+)"[^>]*>${s.replace("+", "\\+")}</text>`).exec(d)![1]);
    const left = A.electrolysisCell({ positive: "P", negative: "N" }).body;
    const right = A.electrolysisCell({ positive: "P", negative: "N" }, { positiveOnLeft: false }).body;
    expect(x(left, "\\+".slice(1))).toBeLessThan(x(left, "−"));
    expect(x(left, "P")).toBeLessThan(x(left, "N"));
    expect(x(right, "P")).toBeGreaterThan(x(right, "N"));
  });
  it("describes readings in divisions and labels by part", () => {
    expect(A.describeFlaskAndSyringe(45, 100, { flask: "A" })).toContain("1 division past 40. Labels: A points to the flask.");
    expect(A.describeCopperAndAir(75, 5)).toContain("Left syringe: numbered every 50 cm³ with 10 equal divisions between numbers; the front of the plunger is 5 divisions past 50.");
    expect(A.describeNailTubes([{ label: "B", water: true, oil: true, stopper: true }])).toBe("Tube B: an iron nail, half under water with a dark layer floating on top, a stopper.");
    expect(() => A.flaskAndSyringe(46, 100, {})).toThrow(/on the scale/);
    // the long marks are the numbered ones
    const long = (body: string) => body.match(/v11(?=M|")/g)?.length;
    expect(long(A.flaskAndSyringe(45, 100, {}).body)).toBe(6);
    expect(long(A.copperAndAir(75, 5, {}).body)).toBe(6); // 0, 50 and 100 on each
    // no empty strip where the flame would be
    expect(A.copperAndAir(75, 5, {}, 100, false).height).toBeLessThan(60);
    expect(() => A.fractionatingColumn(["a"], "x")).toThrow(/4 to 7/);
  });
});

const renderApparatusOf = (heated: boolean) => finish(A.copperAndAir(75, 5, {}, 100, heated));
