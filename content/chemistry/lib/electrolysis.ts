// Electrolysis (pattern catalogue: content/chemistry/analysis/patterns/electrolysis.md). Spec 1N (C), Paper 2 only.
// Half-equations are typed and marked as Pearson does: species, then balance with electrons (M-21).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, OrderSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { cap, explain, pickOne, tex, type Pattern, type Point } from "./common";

type Product = "metal" | "hydrogen" | "oxygen" | "halogen";
type Electrolyte = { name: string; formula: string; state: "molten" | "aqueous"; metal: string; anion: string; cathode: string; anode: string; cathodeKind: Product; anodeKind: Product; anodeSeen: string; cathodeSeen: string };

const E = (name: string, formula: string, state: Electrolyte["state"], metal: string, anion: string, cathode: string, anode: string, cathodeKind: Product, anodeKind: Product, cathodeSeen: string, anodeSeen: string): Electrolyte => ({ name, formula, state, metal, anion, cathode, anode, cathodeKind, anodeKind, cathodeSeen, anodeSeen });

const MOLTEN = [
  E("lead(II) bromide", "PbBr2", "molten", "lead", "bromide", "lead", "bromine", "metal", "halogen", "a silvery liquid metal collects", "a red-brown vapour forms"),
  E("sodium chloride", "NaCl", "molten", "sodium", "chloride", "sodium", "chlorine", "metal", "halogen", "a silvery metal forms", "bubbles of a pale green gas"),
  E("zinc chloride", "ZnCl2", "molten", "zinc", "chloride", "zinc", "chlorine", "metal", "halogen", "a grey metal forms", "bubbles of a pale green gas"),
  E("lithium bromide", "LiBr", "molten", "lithium", "bromide", "lithium", "bromine", "metal", "halogen", "a silvery metal forms", "a red-brown vapour forms"),
  E("potassium iodide", "KI", "molten", "potassium", "iodide", "potassium", "iodine", "metal", "halogen", "a silvery metal forms", "a purple vapour forms")
];
const LESS_REACTIVE = [
  E("copper(II) sulfate", "CuSO4", "aqueous", "copper", "sulfate", "copper", "oxygen", "metal", "oxygen", "a pink-brown solid coats the electrode", "bubbles of a colourless gas"),
  E("copper(II) chloride", "CuCl2", "aqueous", "copper", "chloride", "copper", "chlorine", "metal", "halogen", "a pink-brown solid coats the electrode", "bubbles of a pale green gas"),
  E("silver nitrate", "AgNO3", "aqueous", "silver", "nitrate", "silver", "oxygen", "metal", "oxygen", "a grey-silver solid coats the electrode", "bubbles of a colourless gas")
];
const REACTIVE = [
  E("sodium chloride", "NaCl", "aqueous", "sodium", "chloride", "hydrogen", "chlorine", "hydrogen", "halogen", "bubbles of a colourless gas", "bubbles of a pale green gas"),
  E("potassium bromide", "KBr", "aqueous", "potassium", "bromide", "hydrogen", "bromine", "hydrogen", "halogen", "bubbles of a colourless gas", "the solution turns orange"),
  E("dilute sulfuric acid", "H2SO4", "aqueous", "hydrogen", "sulfate", "hydrogen", "oxygen", "hydrogen", "oxygen", "bubbles of a colourless gas", "bubbles of a colourless gas"),
  E("sodium sulfate", "Na2SO4", "aqueous", "sodium", "sulfate", "hydrogen", "oxygen", "hydrogen", "oxygen", "bubbles of a colourless gas", "bubbles of a colourless gas"),
  E("magnesium sulfate", "MgSO4", "aqueous", "magnesium", "sulfate", "hydrogen", "oxygen", "hydrogen", "oxygen", "bubbles of a colourless gas", "bubbles of a colourless gas"),
  E("potassium iodide", "KI", "aqueous", "potassium", "iodide", "hydrogen", "iodine", "hydrogen", "halogen", "bubbles of a colourless gas", "the solution turns brown")
];

const HALOGEN: Record<string, string> = { chloride: "chlorine", bromide: "bromine", iodide: "iodine" };

/** Wrong options for a product, each with why it is wrong. */
function wrongProducts(el: Electrolyte, at: "cathode" | "anode"): Array<[string, string]> {
  const right = at === "cathode" ? el.cathode : el.anode;
  const halogen = HALOGEN[el.anion];
  const all: Array<[string, string]> = at === "cathode"
    ? [
        [el.metal === "hydrogen" ? "sulfur" : el.metal, `${cap(el.metal)} is more reactive than hydrogen, so in solution hydrogen is made at the cathode instead.`],
        ["hydrogen", el.state === "molten" ? "A molten salt contains no water, so there are no hydrogen ions." : `${cap(el.metal)} is less reactive than hydrogen, so ${el.metal} is deposited.`],
        [halogen ?? "oxygen", "Non-metal products form at the anode (positive electrode); positive ions go to the cathode."],
        ["sulfur dioxide", "Sulfate ions are not discharged in electrolysis at this level."]
      ]
    : [
        ["oxygen", el.state === "molten" ? "A molten salt contains no water, so there are no hydroxide ions." : `Halide ions are discharged in preference to hydroxide ions, so ${halogen ?? "the halogen"} forms.`],
        [halogen ?? "sulfur", halogen ? "" : "Sulfate and nitrate ions are not discharged; hydroxide ions from water give oxygen."],
        [el.metal === "hydrogen" ? "sulfur" : el.metal, "Metals and hydrogen form at the cathode (negative electrode)."],
        ["hydrogen", "Hydrogen forms at the cathode (negative electrode), not the anode."]
      ];
  const seen = new Set([right]);
  return all.filter(([t]) => (seen.has(t) ? false : (seen.add(t), true))).slice(0, 3);
}

const MORE_REACTIVE: Point[] = [
  { id: "reactive", text: "The metal is more reactive than hydrogen", accept: [["more reactive|higher in the reactivity series|above hydrogen", "metal|sodium|potassium|magnesium|it"], ["hydrogen", "less reactive|lower in the reactivity series|below"]], reject: [["hydrogen is more reactive|metal is less reactive|sodium is less reactive|potassium is less reactive|magnesium is less reactive|less reactive than hydrogen"]] },
  { id: "discharged", text: "so hydrogen ions (from the water) are discharged instead and hydrogen gas forms", accept: [["hydrogen|h\\+|h\\+ ions", "discharged|gain electrons|gains electrons|reduced|forms|form|given off|produced|made|released"]], reject: [["hydrogen ions lose electrons|hydrogen is oxidised|hydrogen at the anode"]] }
];
export const MOLTEN_WHY: Point[] = [
  { id: "solid", text: "In the solid the ions are held in fixed positions (cannot move)", accept: [["ion*|particles", "fixed|cannot move|cant move|can not move|not free|held|locked|vibrate", "solid"], ["ion*|particles", "fixed|cannot move|cant move|can not move|not free|held|locked"]], reject: [["electrons cannot move|electrons are fixed|no free electrons|no electrons"]] },
  { id: "free", text: "When molten the ions are free to move (and carry charge to the electrodes)", accept: [["ion*|particles", "free|move|moving|mobile|flow|carry", "molten|melt*|liquid|dissolved|solution"], ["ion*", "free|mobile|can move"]], reject: [["electrons move|electrons are free|free electrons|delocalised electrons|electrons carry"]] }
];

type EL1 = { i: number; v: number };

export const el1: Pattern<EL1> = {
  pick(rng) {
    return { i: rng.int(0, 5), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    const n = difficulty === "easy" ? MOLTEN.length : difficulty === "medium" ? LESS_REACTIVE.length : REACTIVE.length;
    return p.i < n;
  },
  build(p, difficulty): QuestionContent {
    const el = (difficulty === "easy" ? MOLTEN : difficulty === "medium" ? LESS_REACTIVE : REACTIVE)[p.i];
    const what = el.state === "molten" ? `molten ${el.name}, \\(${tex(el.formula)}\\),` : el.name === "dilute sulfuric acid" ? "dilute sulfuric acid" : `${el.name} solution`;
    const stem = `A student electrolyses ${what} using inert electrodes.`;
    const cathode = pickOne("a", "(a)", "Name the product at the cathode (negative electrode).", el.cathode, wrongProducts(el, "cathode"), el.cathodeKind === "metal" ? `Positive ${el.metal} ions are attracted to the cathode and gain electrons, forming ${el.metal}.` : `${cap(el.metal)} is more reactive than hydrogen, so hydrogen ions from the water gain electrons and hydrogen gas forms.`);
    const anode = pickOne("b", "(b)", "Name the product at the anode (positive electrode).", el.anode, wrongProducts(el, "anode"), el.anodeKind === "halogen" ? `${cap(el.anion)} ions are attracted to the anode and lose electrons, forming ${el.anode}.` : "Sulfate and nitrate ions are not discharged; hydroxide ions from the water lose electrons and oxygen forms.");
    const seen = pickOne("c", "(c)", "What would the student see at the anode?", el.anodeSeen, [
      [el.anodeSeen === "bubbles of a colourless gas" ? "a pink-brown solid coats the electrode" : "bubbles of a colourless gas", "Think about the product at the anode."],
      ["the electrode dissolves", "Inert electrodes don't react."],
      ["a white precipitate forms", "No precipitate forms in electrolysis."]
    ].filter(([t]) => t !== el.anodeSeen) as Array<[string, string]>, `At the anode ${el.anode} forms: ${el.anodeSeen}.`);
    if (difficulty === "easy") {
      return { stem, parts: p.v === 0 ? [cathode, anode] : [cathode, anode, explain("c", "(c)", `Explain why ${el.name} conducts electricity when molten but not when solid.`, MOLTEN_WHY, 2, "In the solid the ions are held in fixed positions in the lattice; when molten they are free to move and carry the charge.")] };
    }
    if (difficulty === "medium") return { stem, parts: [cathode, anode, seen] };
    return {
      stem,
      parts: [cathode, anode, explain("c", "(c)", `Explain why hydrogen, not ${el.metal === "hydrogen" ? "a metal" : el.metal}, forms at the cathode.`, MORE_REACTIVE, 2, `${cap(el.metal === "hydrogen" ? "the solution" : el.metal)} ${el.metal === "hydrogen" ? "contains hydrogen ions" : "is more reactive than hydrogen"}, so hydrogen ions (from the water) gain electrons and hydrogen gas forms instead.`)].slice(0, el.metal === "hydrogen" ? 2 : 3)
    };
  }
};

// ---------------------------------------------------------------------------
// EL2 · Half-equations
// ---------------------------------------------------------------------------

/** [species, electrons, product, coefficient of the ion, product formula, extra products, describe]. */
export type Half = { ion: string; ionN: number; e: number; product: string; productN: number; water?: number; at: "cathode" | "anode"; name: string };
export const HALVES: Half[] = [
  { ion: "Cu 2+", ionN: 1, e: 2, product: "Cu", productN: 1, at: "cathode", name: "copper is deposited" },
  { ion: "Pb 2+", ionN: 1, e: 2, product: "Pb", productN: 1, at: "cathode", name: "lead forms" },
  { ion: "Zn 2+", ionN: 1, e: 2, product: "Zn", productN: 1, at: "cathode", name: "zinc forms" },
  { ion: "Na+", ionN: 1, e: 1, product: "Na", productN: 1, at: "cathode", name: "sodium forms" },
  { ion: "Ag+", ionN: 1, e: 1, product: "Ag", productN: 1, at: "cathode", name: "silver is deposited" },
  { ion: "Al 3+", ionN: 1, e: 3, product: "Al", productN: 1, at: "cathode", name: "aluminium forms" },
  { ion: "H+", ionN: 2, e: 2, product: "H2", productN: 1, at: "cathode", name: "hydrogen gas forms" },
  { ion: "Cl-", ionN: 2, e: 2, product: "Cl2", productN: 1, at: "anode", name: "chlorine gas forms" },
  { ion: "Br-", ionN: 2, e: 2, product: "Br2", productN: 1, at: "anode", name: "bromine forms" },
  { ion: "I-", ionN: 2, e: 2, product: "I2", productN: 1, at: "anode", name: "iodine forms" },
  { ion: "OH-", ionN: 4, e: 4, product: "O2", productN: 1, water: 2, at: "anode", name: "oxygen gas forms" }
];

export const halfSpec = (h: Half): ChemEquationSpec => {
  const e = { formula: "e-", ...(h.e !== 1 ? { coefficient: h.e } : {}) };
  const ion = { formula: h.ion, ...(h.ionN !== 1 ? { coefficient: h.ionN } : {}) };
  const products = [{ formula: h.product }, ...(h.water ? [{ formula: "H2O", coefficient: h.water }] : [])];
  return h.at === "cathode"
    ? { type: "chem-equation", reactants: [ion, e], products, items: ["formulae", "balance"] }
    : { type: "chem-equation", reactants: [ion], products: [...products, e], items: ["formulae", "balance"] };
};
export function halfText(h: Half): string {
  const n = (k: number, f: string) => `${k !== 1 ? k : ""}${prettyFormula(f)}`;
  const prods = [n(h.productN, h.product), ...(h.water ? [n(h.water, "H2O")] : [])];
  return h.at === "cathode" ? `${n(h.ionN, h.ion)} + ${n(h.e, "e-")} → ${prods.join(" + ")}` : `${n(h.ionN, h.ion)} → ${[...prods, n(h.e, "e-")].join(" + ")}`;
}

type EL2 = { h: number; h2: number };

export const el2: Pattern<EL2> = {
  pick(rng) {
    return { h: rng.int(0, HALVES.length - 1), h2: rng.int(0, HALVES.length - 1) };
  },
  accept(p, difficulty) {
    const h = HALVES[p.h];
    if (difficulty === "easy") return h.at === "cathode" && h.ion !== "H+";
    if (difficulty === "medium") return h.at === "anode" && !h.water && HALVES[p.h2].at === "cathode";
    return (h.water !== undefined || h.ion === "H+") && HALVES[p.h2].at !== h.at;
  },
  build(p, difficulty): QuestionContent {
    const h = HALVES[p.h];
    const part = (id: string, label: string, x: Half): QuestionPart => ({
      id,
      label,
      stem: `At the ${x.at}, ${x.name}. Write the half-equation for this reaction. Use e⁻ for an electron.`,
      boxes: [{ id: "eq", label: "Half-equation:", answer: halfSpec(x) }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["M1 correct species, electrons on the correct side", "M2 balanced (atoms and charge)", halfText(x)],
      explanation: `${halfText(x)}. ${x.at === "cathode" ? "Positive ions gain electrons at the cathode (reduction)." : "Negative ions lose electrons at the anode (oxidation)."}`
    });
    const redox = (id: string, label: string, x: Half) =>
      pickOne(id, label, `Is the reaction at the ${x.at} oxidation or reduction?`, x.at === "cathode" ? "reduction, because electrons are gained" : "oxidation, because electrons are lost", [
        [x.at === "cathode" ? "oxidation, because electrons are lost" : "reduction, because electrons are gained", x.at === "cathode" ? "At the cathode positive ions gain electrons." : "At the anode negative ions lose electrons."],
        [x.at === "cathode" ? "oxidation, because electrons are gained" : "reduction, because electrons are lost", "Oxidation is loss of electrons; reduction is gain (OIL RIG)."],
        ["neither, because no oxygen is involved", "Oxidation and reduction are about electrons too."]
      ], "Oxidation is loss of electrons, reduction is gain (OIL RIG).");
    if (difficulty === "easy") return { stem: "This question is about the reactions at the electrodes in electrolysis.", parts: [part("a", "(a)", h), redox("b", "(b)", h)] };
    const h2 = HALVES[p.h2];
    return { stem: "This question is about the reactions at the electrodes in electrolysis.", parts: [part("a", "(a)", h), part("b", "(b)", h2), redox("c", "(c)", h)] };
  }
};

// ---------------------------------------------------------------------------
// EL3 · Electrolysis practical
// ---------------------------------------------------------------------------

const STEPS = [
  "Pour the solution into a beaker.",
  "Fill two small test tubes with the solution and turn them upside down over the electrodes.",
  "Connect the electrodes to a low-voltage d.c. power supply.",
  "Switch on and leave until gas has collected in each tube.",
  "Remove each tube and test the gas."
];
const TESTS: Array<[string, string]> = [
  ["hydrogen", "a lighted splint gives a squeaky pop"],
  ["oxygen", "a glowing splint relights"],
  ["chlorine", "damp blue litmus paper turns red, then white (is bleached)"]
];
const TEST_POINTS: Point[] = [
  { id: "hydrogen", text: "Hydrogen: a lighted (burning) splint gives a (squeaky) pop", accept: [["lit|lighted|burning|flame", "splint", "pop*"], ["hydrogen", "pop*"]], reject: [["glowing splint pops|relight* hydrogen|hydrogen relight*"]] },
  { id: "oxygen", text: "Oxygen: a glowing splint relights", accept: [["glowing|smouldering", "splint|it", "relight*|re-light*|reignite*|bursts into flame|catches fire"], ["oxygen", "relight*|re-light*|reignite*"]], reject: [["oxygen pops|lighted splint relights|lit splint relights|burning splint relights"]] }
];

type EL3 = { swap: number; t: number };

export const el3: Pattern<EL3> = {
  pick(rng) {
    return { swap: rng.int(0, 3), t: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const sol = ["dilute sulfuric acid", "sodium sulfate solution", "magnesium sulfate solution", "potassium nitrate solution"][p.swap];
    const stem = `A student electrolyses ${sol} using inert electrodes and collects the gases. Hydrogen forms at the cathode and oxygen at the anode.`;
    const [gas, test] = TESTS[p.t];
    const testPart = pickOne("a", "(a)", `Which is the test for ${gas}?`, test, TESTS.filter(([g]) => g !== gas).map(([g, t]) => [t, `That is the test for ${g}.`] as [string, string]).concat([["limewater turns milky", "That is the test for carbon dioxide."]]), `Test for ${gas}: ${test}.`);
    const electrodes = pickOne("b", "(b)", "Which material is used for inert electrodes?", ["graphite", "platinum", "graphite"][p.swap % 3], [["copper", "Copper takes part in the reaction at the anode."], ["iron", "Iron reacts; inert electrodes don't."], ["zinc", "Zinc is a reactive metal."]], "Inert electrodes, usually graphite (carbon) or platinum, don't take part in the reactions.");
    if (difficulty === "easy") return { stem, parts: [testPart, electrodes] };
    if (difficulty === "medium") {
      const ids = STEPS.map((_, i) => `s${i + 1}`);
      const order: OrderSpec = { type: "order", items: STEPS.map((text, i) => ({ id: ids[i], text })), answer: ids };
      return {
        stem,
        parts: [
          { id: "a", label: "(a)", stem: "The steps of the method are in the wrong order. Put them in the right order.", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: ["2 marks for all 5 in the right order", "1 mark for 3 or more in the right place"], explanation: STEPS.join(" → ") },
          { ...testPart, id: "b", label: "(b)" }
        ]
      };
    }
    return {
      stem,
      parts: [
        { ...electrodes, id: "a", label: "(a)" },
        explain("b", "(b)", "Describe how the student could show that the gases are hydrogen and oxygen.", TEST_POINTS, 2, "Hydrogen: a lighted splint gives a squeaky pop. Oxygen: a glowing splint relights.")
      ]
    };
  }
};
