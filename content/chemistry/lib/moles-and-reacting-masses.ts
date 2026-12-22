// Moles, reacting masses and yield (pattern catalogue: content/chemistry/analysis/patterns/moles-and-reacting-masses.md).
// Spec 1H (1.26–1.30), both papers. Relative atomic masses are those on Pearson's Periodic Table.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { readFormula } from "@/features/marking/answers/chemistry";
import { AR, s3, calc, fmt, plain, sig, tex, explain, type Pattern, type Point } from "./common";

/** Relative formula mass from Pearson's relative atomic masses. */
export function mr(formula: string): number {
  const f = readFormula(formula)[0];
  let total = 0;
  for (const [el, n] of f.atoms) {
    if (AR[el] === undefined) throw new Error(`no Ar for ${el}`);
    total += AR[el] * n;
  }
  return Math.round(total * 10) / 10;
}

/** A working box accepting the value to about 1% (Pearson's ecf and rounding in working). */
export const near = (v: number): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v * 0.99, max: v * 1.01 } });
/** A final answer to 3 significant figures, also accepting the value to 2 sf where that is how it is written (awrt). */
export const sf3 = (v: number): NumberSpec => plain(v, 3);

/** "Ca(OH)2: 40 + 2 × (16 + 1) = 74", for explanations. */
export function mrWorking(formula: string): string {
  const f = readFormula(formula)[0];
  const terms = [...f.atoms].map(([el, n]) => (n === 1 ? `${fmt(AR[el])}` : `${n} × ${fmt(AR[el])}`));
  return `${terms.join(" + ")} = ${fmt(mr(formula))}`;
}

/** "\(A_r\) of Na = 23" for an element, "\(M_r\) of \(Na_2O\) = 62" for a compound or molecule. */
export function relMass(f: string): string {
  const atoms = readFormula(f)[0].atoms;
  const element = atoms.size === 1 && [...atoms.values()][0] === 1;
  return `${element ? "\\(A_r\\)" : "\\(M_r\\)"} of \\(${tex(f)}\\) = ${fmt(mr(f))}`;
}

const arList = (formulas: string[]) => {
  const els = [...new Set(formulas.flatMap((f) => [...readFormula(f)[0].atoms.keys()]))];
  return `[\\(A_r\\): ${els.map((e) => `${e} = ${fmt(AR[e])}`).join(", ")}]`;
};

// ---------------------------------------------------------------------------
// MR1 · Relative formula mass and MR2 · moles and mass
// ---------------------------------------------------------------------------

const SIMPLE = [["sodium chloride", "NaCl"], ["magnesium oxide", "MgO"], ["carbon dioxide", "CO2"], ["water", "H2O"], ["methane", "CH4"], ["ammonia", "NH3"], ["calcium carbonate", "CaCO3"], ["sulfuric acid", "H2SO4"], ["copper(II) oxide", "CuO"], ["potassium bromide", "KBr"], ["nitric acid", "HNO3"], ["sodium hydroxide", "NaOH"]];
const BRACKETS = [["calcium hydroxide", "Ca(OH)2"], ["magnesium nitrate", "Mg(NO3)2"], ["aluminium sulfate", "Al2(SO4)3"], ["ammonium sulfate", "(NH4)2SO4"], ["iron(III) hydroxide", "Fe(OH)3"], ["calcium nitrate", "Ca(NO3)2"], ["lead(II) nitrate", "Pb(NO3)2"], ["ammonium carbonate", "(NH4)2CO3"]];
const HYDRATES = [["hydrated copper(II) sulfate", "CuSO4.5H2O"], ["hydrated magnesium sulfate", "MgSO4.7H2O"], ["hydrated sodium carbonate", "Na2CO3.10H2O"], ["hydrated iron(II) sulfate", "FeSO4.7H2O"]];

type MR1 = { s: number; b: number; h: number; m: number; d: number };

export const mr1: Pattern<MR1> = {
  pick(rng) {
    return { s: rng.int(0, SIMPLE.length - 1), b: rng.int(0, BRACKETS.length - 1), h: rng.int(0, HYDRATES.length - 1), m: rng.int(12, 95), d: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [name, f] = difficulty === "easy" ? SIMPLE[p.s] : difficulty === "medium" ? BRACKETS[p.b] : HYDRATES[p.h];
    const M = mr(f);
    const mrPart: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Calculate the relative formula mass (\\(M_r\\)) of ${name}, \\(${tex(f)}\\). ${arList([f])}`,
      boxes: [{ id: "v", label: "\\(M_r\\) =", answer: plain(M) }],
      rule: { kind: "all", marks: difficulty === "easy" ? 1 : 2 },
      markScheme: difficulty === "easy" ? [`B1 ${fmt(M)}`] : [`M1 ${mrWorking(f)}`, `A1 ${fmt(M)}`, "The correct answer scores both marks."],
      explanation: `\\(M_r\\) = ${mrWorking(f)}.`
    };
    if (difficulty !== "easy") {
      mrPart.rule = { kind: "all", marks: 2 };
      mrPart.markScheme = [`B2 ${fmt(M)}`, "The correct answer scores both marks; a wrong answer scores none, because the working can't be seen."];
    }
    const mass = sig(((p.m / 10) * M) / 10, 3);
    const n = mass / M;
    const toMoles = calc(
      "b",
      "(b)",
      `Calculate the amount, in moles, of ${name} in ${fmt(mass)} g.`,
      { label: "Amount (mol):", answer: sf3(n), errors: [{ match: sf3(M / mass), feedback: "Amount = mass ÷ \\(M_r\\), not \\(M_r\\) ÷ mass." }, { match: sf3(mass * M), feedback: "Divide the mass by \\(M_r\\)." }].filter((e) => Math.abs(e.match.value - n) > 0.02 * n) },
      2,
      [`M1 ${fmt(mass)} ÷ ${fmt(M)}`, `A1 ${s3(n)} mol`],
      `Amount = mass ÷ \\(M_r\\) = ${fmt(mass)} ÷ ${fmt(M)} = ${s3(n)} mol.`
    );
    const moles = sig(p.m / 100, 2);
    const toMass = calc(
      "b",
      "(b)",
      `Calculate the mass of ${fmt(moles)} mol of ${name}.`,
      { label: "Mass (g):", answer: sf3(moles * M), errors: [{ match: sf3(M / moles), feedback: "Mass = amount × \\(M_r\\)." }].filter((e) => Math.abs(e.match.value - moles * M) > 0.02 * moles * M) },
      2,
      [`M1 ${fmt(moles)} × ${fmt(M)}`, `A1 ${s3(moles * M)} g`],
      `Mass = amount × \\(M_r\\) = ${fmt(moles)} × ${fmt(M)} = ${s3(moles * M)} g.`
    );
    return { stem: `This question is about ${name}.`, parts: [mrPart, [toMoles, toMass][p.d]] };
  }
};

// ---------------------------------------------------------------------------
// MR3 · Reacting masses and MR4 · percentage yield
// ---------------------------------------------------------------------------

type Species = { f: string; c: number; name: string };
type Reaction = { words: string; reactants: Species[]; products: Species[]; from: number; to: number };

const sp = (c: number, f: string, name: string): Species => ({ c, f, name });
/** from/to index the reactants then the products together. */
const REACTIONS: Reaction[] = [
  { words: "Calcium carbonate decomposes when heated.", reactants: [sp(1, "CaCO3", "calcium carbonate")], products: [sp(1, "CaO", "calcium oxide"), sp(1, "CO2", "carbon dioxide")], from: 0, to: 1 },
  { words: "Copper(II) carbonate decomposes when heated.", reactants: [sp(1, "CuCO3", "copper(II) carbonate")], products: [sp(1, "CuO", "copper(II) oxide"), sp(1, "CO2", "carbon dioxide")], from: 0, to: 1 },
  { words: "Copper(II) oxide reacts with sulfuric acid.", reactants: [sp(1, "CuO", "copper(II) oxide"), sp(1, "H2SO4", "sulfuric acid")], products: [sp(1, "CuSO4", "copper(II) sulfate"), sp(1, "H2O", "water")], from: 0, to: 2 },
  { words: "Zinc reacts with hydrochloric acid.", reactants: [sp(1, "Zn", "zinc"), sp(2, "HCl", "hydrochloric acid")], products: [sp(1, "ZnCl2", "zinc chloride"), sp(1, "H2", "hydrogen")], from: 0, to: 2 },
  { words: "Magnesium burns in oxygen.", reactants: [sp(2, "Mg", "magnesium"), sp(1, "O2", "oxygen")], products: [sp(2, "MgO", "magnesium oxide")], from: 0, to: 2 },
  { words: "Iron(III) oxide is reduced by carbon monoxide in a blast furnace.", reactants: [sp(1, "Fe2O3", "iron(III) oxide"), sp(3, "CO", "carbon monoxide")], products: [sp(2, "Fe", "iron"), sp(3, "CO2", "carbon dioxide")], from: 0, to: 2 },
  { words: "Aluminium reacts with chlorine.", reactants: [sp(2, "Al", "aluminium"), sp(3, "Cl2", "chlorine")], products: [sp(2, "AlCl3", "aluminium chloride")], from: 1, to: 2 },
  { words: "Sodium reacts with oxygen.", reactants: [sp(4, "Na", "sodium"), sp(1, "O2", "oxygen")], products: [sp(2, "Na2O", "sodium oxide")], from: 0, to: 2 },
  { words: "Propane burns completely in oxygen.", reactants: [sp(1, "C3H8", "propane"), sp(5, "O2", "oxygen")], products: [sp(3, "CO2", "carbon dioxide"), sp(4, "H2O", "water")], from: 0, to: 2 },
  { words: "Nitrogen reacts with hydrogen to make ammonia.", reactants: [sp(1, "N2", "nitrogen"), sp(3, "H2", "hydrogen")], products: [sp(2, "NH3", "ammonia")], from: 1, to: 2 },
  { words: "Sodium hydrogencarbonate decomposes when heated.", reactants: [sp(2, "NaHCO3", "sodium hydrogencarbonate")], products: [sp(1, "Na2CO3", "sodium carbonate"), sp(1, "H2O", "water"), sp(1, "CO2", "carbon dioxide")], from: 0, to: 1 },
  { words: "Lead(II) nitrate solution reacts with potassium iodide solution.", reactants: [sp(1, "Pb(NO3)2", "lead(II) nitrate"), sp(2, "KI", "potassium iodide")], products: [sp(1, "PbI2", "lead(II) iodide"), sp(2, "KNO3", "potassium nitrate")], from: 0, to: 2 }
];

const equation = (r: Reaction) =>
  `\\(${r.reactants.map((s) => `${s.c > 1 ? s.c : ""}${tex(s.f)}`).join(" + ")} \\rightarrow ${r.products.map((s) => `${s.c > 1 ? s.c : ""}${tex(s.f)}`).join(" + ")}\\)`;

export const YIELD_REASONS: Point[] = [
  { id: "incomplete", text: "The reaction may not go to completion (or is reversible)", accept: [["not complete*|incomplete|not go to completion|didn't finish|did not finish|not all .* react*|unreacted|reversible|equilibrium|not fully react*"]] },
  { id: "lost", text: "Some product is lost when it is separated (filtering, transferring, crystallising)", accept: [["lost|loss|left behind|spill*|stuck|remain* (in|on)|transfer*|filter*"]], reject: [["heat lost|heat was lost|heat is lost|energy lost|energy was lost|energy is lost|lost heat|lost energy|heat loss|energy loss|loss of heat|loss of energy"]] },
  { id: "side", text: "Other (side) reactions make different products", accept: [["side reaction*|other reaction*|unwanted reaction*|other product*|different product*|by-product*|byproduct*"]] },
  { id: "impure", text: "The reactants may be impure", accept: [["impur*|not pure"]] }
];

type MR3 = { r: number; m: number; y: number; v: number };

export const mr3: Pattern<MR3> = {
  pick(rng) {
    return { r: rng.int(0, REACTIONS.length - 1), m: rng.int(15, 90), y: rng.int(55, 92), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    const R = REACTIONS[p.r];
    const all = [...R.reactants, ...R.products];
    const oneToOne = all[R.from].c === all[R.to].c;
    return difficulty === "medium" ? oneToOne : difficulty === "hard" ? !oneToOne : true;
  },
  build(p, difficulty): QuestionContent {
    const R = REACTIONS[p.r];
    const all = [...R.reactants, ...R.products];
    const A = all[R.from];
    const B = all[R.to];
    const mA = sig(((p.m / 10) * mr(A.f)) / 20, 3);
    const nA = mA / mr(A.f);
    const nB = (nA * B.c) / A.c;
    const mB = nB * mr(B.f);
    const ratio = A.c === B.c ? "1 : 1" : `${A.c} : ${B.c}`;
    const mrs = `[${relMass(A.f)}; ${relMass(B.f)}]`;
    const rm = calc(
      "a",
      "(a)",
      `Calculate the maximum mass of ${B.name} that can be made from ${fmt(mA)} g of ${A.name}. ${mrs}`,
      {
        label: "Mass (g):",
        answer: sf3(mB),
        errors: [
          { match: sf3(nA * mr(B.f)), feedback: `Use the ratio in the equation: ${A.c} mol of ${A.name} gives ${B.c} mol of ${B.name}.` },
          { match: sf3((mA * mr(B.f)) / mr(A.f) * (A.c / B.c)), feedback: "The ratio is the wrong way round: moles of product = moles of reactant × (product coefficient ÷ reactant coefficient)." },
          { match: sf3(mA * mr(A.f) / mr(B.f)), feedback: "Find the moles first: mass ÷ \\(M_r\\)." }
        ].filter((e, i, arr) => Math.abs(e.match.value - mB) > 0.02 * mB && arr.findIndex((x) => Math.abs(x.match.value - e.match.value) < 1e-9) === i)
      },
      difficulty === "hard" ? 4 : 3,
      [
        `M1 moles of ${A.name} = ${fmt(mA)} ÷ ${fmt(mr(A.f))} = ${s3(nA)}`,
        ...(difficulty === "hard" ? [`M2 moles of ${B.name} = ${s3(nA)} × ${B.c} ÷ ${A.c} = ${s3(nB)} (ratio ${ratio})`] : []),
        `M${difficulty === "hard" ? 3 : 2} mass = ${s3(nB)} × ${fmt(mr(B.f))}`,
        `A1 ${s3(mB)} g`,
        "Allow ecf throughout."
      ],
      `Moles of ${A.name} = ${fmt(mA)} ÷ ${fmt(mr(A.f))} = ${s3(nA)} mol. The ratio is ${ratio}, so moles of ${B.name} = ${s3(nB)} mol. Mass = ${s3(nB)} × ${fmt(mr(B.f))} = ${s3(mB)} g.`,
      [
        { id: "n1", label: `Moles of ${A.name}:`, answer: near(nA), marks: 1 },
        ...(difficulty === "hard" ? [{ id: "n2", label: `Moles of ${B.name}:`, answer: near(nB), marks: 1 }] : [])
      ]
    );
    const actual = sig((mB * p.y) / 100, 3);
    const pct = (actual / mB) * 100;
    const yieldPart = calc(
      "b",
      "(b)",
      `In an experiment, ${fmt(actual)} g of ${B.name} is obtained. Calculate the percentage yield.`,
      { label: "Percentage yield (%):", answer: plain(pct, 3), errors: [{ match: plain((mB / actual) * 100, 3), feedback: "Percentage yield = actual mass ÷ theoretical mass × 100." }] },
      2,
      [`M1 ${fmt(actual)} ÷ ${s3(mB)} × 100`, `A1 ${s3(pct)}%`, "Allow ecf from (a)."],
      `Percentage yield = ${fmt(actual)} ÷ ${s3(mB)} × 100 = ${s3(pct)}%.`
    );
    const reasons = explain("c", "(c)", `The mass of ${B.name} obtained is less than the maximum possible mass. Give two reasons why the yield is less than 100%.`, YIELD_REASONS, 2, "Some reactant may not react, product is lost when it is separated and transferred, side reactions may make other products, and the reactants may be impure.");
    const stem = `${R.words} The equation for the reaction is ${equation(R)}`;
    if (difficulty === "easy") {
      const known = REACTIONS[p.r];
      const X = known.reactants[0];
      const n = sig(p.m / 100, 2);
      const g = n * mr(X.f);
      const easy: QuestionPart = calc(
        "a",
        "(a)",
        `A student uses ${s3(g)} g of ${X.name}. Calculate the amount, in moles, of ${X.name} used. [${relMass(X.f)}]`,
        { label: "Amount (mol):", answer: sf3(sig(g, 3) / mr(X.f)), errors: [{ match: sf3(mr(X.f) / sig(g, 3)), feedback: "Amount = mass ÷ \\(M_r\\)." }].filter((e) => Math.abs(e.match.value - sig(g, 3) / mr(X.f)) > 0.02) },
        2,
        [`M1 ${s3(g)} ÷ ${fmt(mr(X.f))}`, `A1 ${s3(sig(g, 3) / mr(X.f))} mol`],
        `Amount = ${s3(g)} ÷ ${fmt(mr(X.f))} = ${s3(sig(g, 3) / mr(X.f))} mol.`
      );
      return { stem, parts: [easy, { ...reasons, id: "b", label: "(b)" }] };
    }
    return { stem, parts: difficulty === "medium" ? [rm, p.v ? yieldPart : { ...reasons, id: "b", label: "(b)" }] : [rm, yieldPart, reasons] };
  }
};
