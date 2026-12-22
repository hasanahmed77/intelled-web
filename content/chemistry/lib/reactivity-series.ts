// The reactivity series (pattern catalogue: content/chemistry/analysis/patterns/reactivity-series.md). Spec 2F, both papers.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, OrderSpec, WordEquationSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { cap, explain, pickOne, tickOne, type Pattern, type Point } from "./common";

const SERIES = ["potassium", "sodium", "calcium", "magnesium", "aluminium", "zinc", "iron", "copper", "silver"];

const orderPart = (id: string, label: string, stem: string, items: string[], explanation: string): QuestionPart => {
  const ids = items.map((t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  const spec: OrderSpec = { type: "order", items: items.map((text, i) => ({ id: ids[i], text })), answer: ids };
  return {
    id,
    label,
    stem,
    boxes: [{ id: "o", label: "Order:", answer: spec }],
    rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
    markScheme: [`2 marks for ${items.join(", ")}`, "1 mark for 2 in the right place"],
    explanation
  };
};

// ---------------------------------------------------------------------------
// RS1 · Ordering metals
// ---------------------------------------------------------------------------

const ACID_SEEN = ["fizzes very quickly and gets hot", "fizzes steadily", "a few bubbles form slowly", "no bubbles"];

export const FAIR: Point[] = [
  { id: "metal", text: "the same mass (or size) of each metal, in the same form (same surface area)", accept: [["same|equal|identical|fixed|constant", "mass|size|amount of metal|amount of each metal|surface area|piece*|powder|length|weight"]] },
  { id: "acid", text: "the same volume of acid", accept: [["same|equal|identical|fixed|constant", "volume"]] },
  { id: "conc", text: "the same concentration of acid", accept: [["same|equal|identical|fixed|constant", "concentration|strength"]] },
  { id: "temp", text: "the same starting temperature", accept: [["same|equal|identical|fixed|constant", "temperature"]] }
];

type RS1 = { start: number; letters: number[]; v: number };

export const rs1: Pattern<RS1> = {
  pick(rng) {
    const start = rng.int(2, 5);
    return { start, letters: rng.shuffle([0, 1, 2, 3]), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "easy" || p.start <= 4;
  },
  build(p, difficulty): QuestionContent {
    const L = ["W", "X", "Y", "Z"];
    // metals in true order (most reactive first), each labelled with a letter
    const metals = difficulty === "easy" ? [SERIES[p.start], SERIES[p.start + 1], SERIES[p.start + 2], "copper"] : [SERIES[p.start], SERIES[p.start + 1], SERIES[p.start + 2], SERIES[p.start + 3]];
    const letterOf = (i: number) => L[p.letters[i]];
    if (difficulty === "easy") {
      const rows = [0, 1, 2, 3].map((i) => `${letterOf(i)}: ${ACID_SEEN[i]}`).sort();
      return {
        stem: `A student adds the same mass of four metal powders, W, X, Y and Z, to separate test tubes of dilute hydrochloric acid.\n${rows.join("\n")}`,
        parts: [
          orderPart("a", "(a)", "Put the metals in order of reactivity, most reactive first.", [0, 1, 2, 3].map(letterOf), `The faster the fizzing, the more reactive the metal: ${[0, 1, 2, 3].map(letterOf).join(", ")}.`),
          pickOne("b", "(b)", "Which gas is given off when a metal reacts with dilute hydrochloric acid?", "hydrogen", [["oxygen", "The metal takes the place of hydrogen in the acid; hydrogen is released."], ["carbon dioxide", "Carbon dioxide comes from carbonates, not metals."], ["chlorine", "The chloride ions stay in solution as the metal chloride."]], "metal + hydrochloric acid → metal chloride + hydrogen.")
        ]
      };
    }
    // displacement table: a metal displaces every metal below it
    const lines: string[] = [];
    for (const i of [0, 1, 2, 3]) for (const j of [0, 1, 2, 3]) if (i < j) {
      const [x, y] = (i + j + p.v) % 2 === 0 ? [i, j] : [j, i];
      lines.push(`${letterOf(x)} added to a solution of a salt of ${letterOf(y)}: ${x < y ? "reaction" : "no reaction"}`);
    }
    const order = orderPart("a", "(a)", "Put the metals in order of reactivity, most reactive first.", [0, 1, 2, 3].map(letterOf), `A metal displaces a less reactive metal from a solution of its salt, so the order is ${[0, 1, 2, 3].map(letterOf).join(", ")}.`);
    const stem = `A student adds four metals, W, X, Y and Z, to solutions of each other's salts.\n${lines.sort().join("\n")}`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          order,
          pickOne("b", "(b)", `Which metal could be ${metals[3]}?`, letterOf(3), [0, 1, 2].map((i) => [letterOf(i), `${letterOf(i)} displaces another metal, so it is more reactive than the least reactive one.`] as [string, string]), `${cap(metals[3])} is the least reactive of the four: it displaces none of them.`)
        ]
      };
    }
    return {
      stem: `A student compares the reactivity of four metals, W, X, Y and Z, by adding each to dilute hydrochloric acid and measuring the temperature rise.`,
      parts: [
        orderPart("a", "(a)", `The temperature rises were: ${[0, 1, 2, 3].map((i) => [letterOf(i), [14, 9, 4, 0][i]] as const).sort().map(([l, t]) => `${l} ${t} °C`).join(", ")}. Put the metals in order of reactivity, most reactive first.`, [0, 1, 2, 3].map(letterOf), "The bigger the temperature rise, the more vigorous the reaction and the more reactive the metal."),
        explain("b", "(b)", "Give two things the student must keep the same to make this a fair test.", FAIR, 2, "Use the same mass of each metal in the same form (surface area), the same volume and concentration of acid, and the same starting temperature.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RS2 · Displacement and redox
// ---------------------------------------------------------------------------

type Disp = { metal: string; m: string; salt: string; ion: string; ionName: string; product: string; p: string; eq: [string, string, string, string, number]; seen: string; mIon: string };
const DISPS: Disp[] = [
  { metal: "zinc", m: "Zn", salt: "copper(II) sulfate", ion: "Cu 2+", ionName: "copper(II)", product: "copper", p: "Cu", eq: ["Zn", "CuSO4", "ZnSO4", "Cu", 1], seen: "a pink-brown solid forms and the blue colour fades", mIon: "Zn 2+" },
  { metal: "magnesium", m: "Mg", salt: "copper(II) sulfate", ion: "Cu 2+", ionName: "copper(II)", product: "copper", p: "Cu", eq: ["Mg", "CuSO4", "MgSO4", "Cu", 1], seen: "a pink-brown solid forms and the blue colour fades", mIon: "Mg 2+" },
  { metal: "iron", m: "Fe", salt: "copper(II) sulfate", ion: "Cu 2+", ionName: "copper(II)", product: "copper", p: "Cu", eq: ["Fe", "CuSO4", "FeSO4", "Cu", 1], seen: "a pink-brown coating forms on the iron and the solution turns from blue to pale green", mIon: "Fe 2+" },
  { metal: "copper", m: "Cu", salt: "silver nitrate", ion: "Ag+", ionName: "silver", product: "silver", p: "Ag", eq: ["Cu", "AgNO3", "Cu(NO3)2", "Ag", 2], seen: "silver crystals form and the solution turns blue", mIon: "Cu 2+" },
  { metal: "magnesium", m: "Mg", salt: "zinc sulfate", ion: "Zn 2+", ionName: "zinc", product: "zinc", p: "Zn", eq: ["Mg", "ZnSO4", "MgSO4", "Zn", 1], seen: "a grey solid forms on the magnesium", mIon: "Mg 2+" }
];
const NO_DISP: Array<[string, string]> = [["copper", "zinc sulfate"], ["copper", "iron(II) sulfate"], ["silver", "copper(II) sulfate"], ["iron", "zinc sulfate"], ["zinc", "magnesium sulfate"]];

type RS2 = { d: number; rows: number[]; v: number };

export const rs2: Pattern<RS2> = {
  pick(rng) {
    return { d: rng.int(0, DISPS.length - 1), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), v: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => k < 5)).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const d = DISPS[p.d];
    if (difficulty === "easy") {
      const rows = p.rows.map((k) => (k < 5 ? [`${DISPS[k].metal} + ${DISPS[k].salt} solution`, "reaction"] : [`${NO_DISP[k - 5][0]} + ${NO_DISP[k - 5][1]} solution`, "no reaction"]) as [string, string]);
      return {
        stem: "A metal displaces a less reactive metal from a solution of its salt.",
        parts: [
          tickOne("a", "(a)", "Tick one box in each row to show whether a reaction happens.", ["reaction", "no reaction"], rows, 2, `Reactivity series (part): ${SERIES.join(" > ")}. A metal displaces only metals below it.`),
          pickOne("b", "(b)", `What forms when ${d.metal} is added to ${d.salt} solution?`, `${d.product} and ${d.eq[2] === "Cu(NO3)2" ? "copper(II) nitrate" : d.metal + " sulfate"}`, [[`${d.metal} and ${d.salt}`, "A reaction happens: the more reactive metal displaces the less reactive one."], [`hydrogen and ${d.metal} oxide`, "Displacement gives the less reactive metal and a new salt."], [`${d.product} oxide and ${d.metal}`, "The less reactive metal is set free as the element."]], `${cap(d.metal)} is more reactive than ${d.product}, so it displaces it.`)
        ]
      };
    }
    const [a, b, c, e, n] = d.eq;
    const eq: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: a }, { formula: b, ...(n !== 1 ? { coefficient: n } : {}) }], products: [{ formula: c }, { formula: e, ...(n !== 1 ? { coefficient: n } : {}) }], items: ["formulae", "balance"] };
    const eqText = `${prettyFormula(a)} + ${n !== 1 ? n : ""}${prettyFormula(b)} → ${prettyFormula(c)} + ${n !== 1 ? n : ""}${prettyFormula(e)}`;
    const seen = pickOne("a", "(a)", `${cap(d.metal)} is added to ${d.salt} solution. What is seen?`, d.seen, [...new Set(DISPS.map((x) => x.seen))].filter((s) => s !== d.seen).slice(0, 2).map((s) => [s, "That describes a different displacement."] as [string, string]).concat([["bubbles of hydrogen form", "Displacement releases a metal, not a gas."]]), `${cap(d.metal)} displaces ${d.product}: ${d.seen}.`);
    if (difficulty === "medium") {
      return {
        stem: `${cap(d.metal)} reacts with ${d.salt} solution.`,
        parts: [
          seen,
          { id: "b", label: "(b)", stem: "Write the balanced equation for the reaction.", boxes: [{ id: "eq", label: "Equation:", answer: eq }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct formulae", "M2 balanced", eqText], explanation: `${eqText}.` }
        ]
      };
    }
    const ionic: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: d.m }, { formula: d.ion, ...(n !== 1 ? { coefficient: n } : {}) }], products: [{ formula: d.mIon }, { formula: d.p, ...(n !== 1 ? { coefficient: n } : {}) }], items: ["formulae", "balance"] };
    const ionicText = `${prettyFormula(d.m)} + ${n !== 1 ? n : ""}${prettyFormula(d.ion)} → ${prettyFormula(d.mIon)} + ${n !== 1 ? n : ""}${prettyFormula(d.p)}`;
    const redox = p.v === 0
      ? pickOne("b", "(b)", "Which is oxidised in this reaction?", `${d.metal} atoms, because they lose electrons`, [[`${d.metal} atoms, because they gain electrons`, "Oxidation is loss of electrons."], [`${d.ionName} ions, because they gain electrons`, "Gaining electrons is reduction."], [`${d.ionName} ions, because they lose electrons`, `The ${d.ionName} ions gain electrons to become ${d.product} atoms.`]], `${cap(d.metal)} atoms lose electrons (oxidation); ${d.ionName} ions gain them (reduction).`)
      : pickOne("b", "(b)", "Which is the oxidising agent in this reaction?", `${d.ionName} ions`, [[`${d.metal} atoms`, `${cap(d.metal)} is oxidised, so it is the reducing agent.`], [d.eq[1] === "AgNO3" ? "nitrate ions" : "sulfate ions", "These are spectator ions."], ["water", "Water doesn't take part in the reaction."]], `The ${d.ionName} ions gain electrons from ${d.metal}, so they oxidise it: they are the oxidising agent.`);
    return {
      stem: `${cap(d.metal)} reacts with ${d.salt} solution.`,
      parts: [
        { id: "a", label: "(a)", stem: "Write the ionic equation for the reaction.", boxes: [{ id: "eq", label: "Equation:", answer: ionic }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct species (no spectator ions)", "M2 balanced, including charge", ionicText], explanation: `${ionicText}. The ${d.eq[1] === "AgNO3" ? "nitrate" : "sulfate"} ions are spectator ions.` },
        redox
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RS3 · Rusting and its prevention
// ---------------------------------------------------------------------------

const TUBES: Array<[string, string]> = [
  ["a nail in tap water, open to the air", "rusts"],
  ["a nail in boiled water with a layer of oil on top", "does not rust"],
  ["a nail in dry air with anhydrous calcium chloride", "does not rust"],
  ["a nail in salty water, open to the air", "rusts"],
  ["a painted nail in tap water, open to the air", "does not rust"],
  ["a galvanised (zinc-coated) nail in tap water, open to the air", "does not rust"]
];
export const BARRIER: Point[] = [
  { id: "layer", text: "The coating (paint, grease, oil or plastic) forms a barrier over the iron", accept: [["paint*|grease|oil|plastic|coat*|layer|barrier|cover*|seal*"]] },
  { id: "keeps", text: "which stops water and oxygen (air) reaching the iron", accept: [["water|oxygen|air|moisture", "stop*|prevent*|keep* out|keep* away|reach*|contact|block*|touch*|get to|getting to"]], reject: [["only water|only oxygen|only air"]] }
];
export const SACRIFICIAL: Point[] = [
  { id: "more", text: "Zinc (or magnesium) is more reactive than iron", accept: [["more reactive|higher in the reactivity series|above iron", "zinc|magnesium|it"], ["iron", "less reactive"]], reject: [["zinc is less reactive|magnesium is less reactive|iron is more reactive"]] },
  { id: "instead", text: "so it corrodes (is oxidised, loses electrons) instead of the iron, even if the coating is scratched", accept: [["zinc|magnesium|it", "corrode*|corrosion|oxidis*|oxidiz*|react|reacts|reacting|reacted|lose* electrons|rust*|sacrific*", "instead|first|rather|before|in place of|not the iron|preference"], ["sacrific*"]], reject: [["iron corrodes instead|iron reacts instead|iron is oxidised instead"]] }
];

type RS3 = { rows: number[]; v: number; m: number };

export const rs3: Pattern<RS3> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), v: rng.int(0, 2), m: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => TUBES[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "A student sets up four test tubes. Tick one box in each row to show whether the nail rusts.", ["rusts", "does not rust"], p.rows.map((k) => TUBES[k]), 2, "Iron rusts only when both water and oxygen are present; boiling removes dissolved air, oil keeps air out, calcium chloride keeps the air dry, and coatings keep both away.");
    const needs = pickOne("b", "(b)", "Which substances are needed for iron to rust?", "water and oxygen", [["water only", "Iron in boiled water under oil (no air) doesn't rust."], ["oxygen only", "Iron in dry air doesn't rust."], ["salt and water", "Salt speeds rusting up, but oxygen and water are what is needed."]], "Iron needs both water and oxygen to rust; salt makes it rust faster.");
    if (difficulty === "easy") return { stem: "This question is about rusting.", parts: [table, needs] };
    const word: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: "Rust is hydrated iron(III) oxide. Write the word equation for the formation of rust.",
      boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [["iron", "Fe"], ["oxygen", "O2"], ["water", "H2O"]], products: [["hydrated iron(III) oxide", "hydrated iron oxide", "rust", "iron(III) oxide"]] } satisfies WordEquationSpec }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 iron + oxygen + water → hydrated iron(III) oxide"],
      explanation: "iron + oxygen + water → hydrated iron(III) oxide (rust)"
    };
    const method = ["painting a bridge", "greasing a bicycle chain", "coating a garden chair with plastic"][p.v];
    if (difficulty === "medium") {
      return { stem: "This question is about rusting.", parts: [{ ...needs, id: "a", label: "(a)" }, word, explain("c", "(c)", `Explain how ${method} prevents rusting.`, BARRIER, 2, "The coating forms a barrier that stops water and oxygen reaching the iron.")] };
    }
    const metal = p.m === 0 ? "zinc" : "magnesium";
    const what = p.m === 0 ? "Galvanised iron is coated with zinc. Even when the zinc coating is scratched, the iron does not rust." : "Blocks of magnesium are bolted to the steel hull of a ship. The steel does not rust.";
    return {
      stem: what,
      parts: [
        { ...table, id: "a", label: "(a)" },
        explain("b", "(b)", `Explain how the ${metal} prevents the iron from rusting.`, SACRIFICIAL, 2, `${cap(metal)} is more reactive than iron, so it corrodes (loses electrons) instead of the iron: sacrificial protection.`)
      ]
    };
  }
};
