// Unit 6 preparations: A level preparations, purifying solids and steam distillation
// (pattern catalogue: content/ial-chemistry/analysis/patterns/preparations-ii.md). Spec 6C.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec, OrderSpec, SelectSpec } from "@/features/marking/types";
import { calc, fmt, pickOne, plain, type Pattern } from "./common";
import { equationPart, type Rx } from "./equations";

const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const rel = (v: number, r = 0.01): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v * (1 - r), max: v * (1 + r) } });

const PREPS: Array<{ name: string; reagents: string; wrong: Array<[string, string]> }> = [
  { name: "methyl benzoate", reagents: "benzoic acid and methanol, with a few drops of concentrated sulfuric acid, heated under reflux", wrong: [["benzoic acid and methanol with sodium hydroxide", "Acid catalysis is needed; alkali would hydrolyse the ester."], ["benzene and methanol", "An ester needs a carboxylic acid (or acyl chloride)."]] },
  { name: "methyl 3-nitrobenzoate", reagents: "methyl benzoate with a mixture of concentrated nitric and sulfuric acids, kept below 10 °C", wrong: [["methyl benzoate with dilute nitric acid at 80 °C", "Concentrated acids form NO₂⁺; high temperature gives more substitution."], ["benzoic acid with sodium nitrite", "That is used for diazotisation."]] },
  { name: "nylon-6,10", reagents: "hexane-1,6-diamine in water layered under decanedioyl dichloride in hexane", wrong: [["hexane-1,6-diol and decanedioic acid", "That gives a polyester."], ["hexane-1,6-diamine with ethanoyl chloride", "A dichloride is needed to make a chain."]] },
  { name: "an azo dye", reagents: "phenylamine, NaNO₂ and HCl below 10 °C, then an alkaline solution of phenol", wrong: [["phenylamine and phenol heated together", "A diazonium salt must be made first."], ["phenylamine, NaNO₂ and HCl at 60 °C", "The diazonium salt decomposes above 10 °C."]] },
  { name: "aspirin", reagents: "2-hydroxybenzoic acid and ethanoic anhydride, warmed with a little acid catalyst", wrong: [["2-hydroxybenzoic acid and ethanol", "The phenol group is acylated by ethanoic anhydride."], ["phenol and ethanoic acid", "Phenol is acylated by anhydrides or acyl chlorides, not acids."]] }
];
const TEMP_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why is the nitrating mixture added slowly while the flask stands in ice?", "the reaction is exothermic; above about 10 °C more than one nitro group is substituted", [["to make the reaction faster", "Cooling slows it."], ["the nitrating mixture freezes at room temperature", "It's to control temperature and stop further nitration."], ["to stop the ester evaporating", "The main reason is preventing dinitration."]], "Controlling the temperature stops a second nitration."],
  ["Why is the diazotisation done below 10 °C?", "the diazonium salt decomposes above about 10 °C", [["nitrous acid is only formed when hot", "HNO₂ forms in the cold."], ["phenylamine boils at 10 °C", "It boils at 184 °C."], ["to make the dye more soluble", "The diazonium ion must not decompose."]], "Above 10 °C, C₆H₅N₂⁺ + H₂O → C₆H₅OH + N₂ + H⁺."],
  ["Why is excess methanol used in the esterification?", "to move the equilibrium to the right, increasing the yield of ester", [["to speed up the reaction only", "It shifts the equilibrium."], ["methanol is the catalyst", "Sulfuric acid is the catalyst."], ["to dissolve the sulfuric acid", "Excess shifts the equilibrium."]], "Esterification is reversible; excess of one reactant raises the yield."]
];
const SIDE: Array<[string, Rx, string]> = [
  ["the diazonium ion decomposes in warm water to give phenol and nitrogen", { words: "", left: [[1, "C6H5N2+", "aq"], [1, "H2O", "l"]], right: [[1, "C6H5OH", "aq"], [1, "N2", "g"], [1, "H+", "aq"]] }, "C₆H₅N₂⁺ + H₂O → C₆H₅OH + N₂ + H⁺"],
  ["nitric acid and sulfuric acid form the nitronium ion", { words: "", left: [[1, "HNO3", "l"], [2, "H2SO4", "l"]], right: [[1, "NO2+", "aq"], [2, "HSO4-", "aq"], [1, "H3O+", "aq"]] }, "HNO₃ + 2H₂SO₄ → NO₂⁺ + 2HSO₄⁻ + H₃O⁺"]
];

type PT4 = { r: number; t: number; v: number; y: number; s: number };

export const pt4: Pattern<PT4> = {
  pick(rng) {
    return { r: rng.int(0, PREPS.length - 1), t: rng.int(0, TEMP_Q.length - 1), v: rng.int(40, 120) / 10, y: rng.int(45, 85), s: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const P = PREPS[p.r];
    if (difficulty === "easy") return { stem: `A student prepares ${P.name}.`, parts: [pickOne("a", "(a)", "Which reagents and conditions are used?", P.reagents, P.wrong, `${P.name[0].toUpperCase() + P.name.slice(1)}: ${P.reagents}.`)] };
    if (difficulty === "medium") return { stem: "Temperature and amounts are controlled in organic preparations.", parts: [pickOne("a", "(a)", ...TEMP_Q[p.t]), pickOne("b", "(b)", `Which reagents and conditions make ${P.name}?`, P.reagents, P.wrong, `${P.name[0].toUpperCase() + P.name.slice(1)}: ${P.reagents}.`)] };
    // methyl benzoate (d 1.09, Mr 136) nitrated to methyl 3-nitrobenzoate (Mr 181)
    const n = (p.v * 1.09) / 136;
    const m = Number(((n * 181 * p.y) / 100).toFixed(2));
    const yld = (m / (n * 181)) * 100;
    const [desc, rx, txt] = SIDE[p.s];
    return {
      stem: `${p.v.toFixed(1)} cm\\(^3\\) of methyl benzoate (density 1.09 g cm\\(^{-3}\\), \\(M_r\\) = 136) gives ${m.toFixed(2)} g of methyl 3-nitrobenzoate (\\(M_r\\) = 181).`,
      parts: [
        calc("a", "(a)", "Calculate the percentage yield. Give your answer to three significant figures.", { label: "Yield / %:", answer: rel(yld), errors: [{ match: rel((m / ((p.v / 136) * 181)) * 100), feedback: "Use the density to find the mass of methyl benzoate first." }] }, 3, [`M1 mass = ${p.v.toFixed(1)} × 1.09 = ${sg(p.v * 1.09)} g; moles = ${sg(n)}`, `M1 theoretical mass = ${sg(n * 181)} g`, `A1 ${sg(yld)}%`], `${sg(p.v * 1.09)} g ÷ 136 = ${sg(n)} mol; × 181 = ${sg(n * 181)} g; ${m.toFixed(2)} ÷ ${sg(n * 181)} × 100 = ${sg(yld)}%.`, [{ id: "w", label: "Moles of methyl benzoate:", answer: rel(n), marks: 1 }]),
        equationPart("b", "(b)", `In a related preparation, ${desc}. Write the equation. State symbols are not required.`, rx, false, `${txt}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// PT5 · Purifying solids and steam distillation
// ---------------------------------------------------------------------------

const RECRYST = [
  { id: "dissolve", text: "dissolve the solid in the minimum volume of hot solvent" },
  { id: "hotfilter", text: "filter the hot solution to remove insoluble impurities" },
  { id: "cool", text: "cool slowly so crystals form, leaving soluble impurities in solution" },
  { id: "suction", text: "filter under reduced pressure (Büchner funnel)" },
  { id: "wash", text: "wash with a little cold solvent" },
  { id: "dry", text: "dry between filter papers or in a desiccator" }
];
const PUR_Q: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why are the crystals washed with cold solvent rather than warm?", "the product is less soluble in cold solvent, so less is lost", [["cold solvent removes insoluble impurities", "Those were removed by hot filtration."], ["warm solvent would melt the crystals", "Warm solvent dissolves the product."], ["cold solvent dries the crystals", "Washing removes the impure solution."]], "Cold solvent rinses off impurities without dissolving much product."],
  ["Why is the solution cooled slowly?", "slow cooling gives larger, purer crystals", [["fast cooling gives purer crystals", "Fast cooling traps impurities in small crystals."], ["to stop the solvent evaporating", "Slow cooling grows larger crystals."], ["so the impurities crystallise first", "Impurities should stay dissolved."]], "Slow crystal growth excludes impurities."],
  ["Which is a property of a good recrystallisation solvent?", "the product is very soluble when hot and much less soluble when cold", [["the product is equally soluble hot and cold", "Then nothing crystallises on cooling."], ["the product is insoluble when hot", "It must dissolve when hot."], ["the solvent reacts with impurities", "It mustn't react."]], "A big difference in solubility gives a good recovery."],
  ["Why is steam distillation used to extract an oil from plant material?", "the oil distils with steam below its boiling temperature, so it doesn't decompose", [["the oil reacts with steam", "Steam carries the oil over without reacting."], ["steam is a better solvent than water", "It allows distillation below the oil's boiling point."], ["it separates the oil from steam in the flask", "The oil and water condense together and are separated later."]], "Immiscible liquids boil when their combined vapour pressures reach atmospheric pressure, below 100 °C."]
];

type PT5 = { a: number; b: number; m: number; d: number };

export const pt5: Pattern<PT5> = {
  pick(rng) {
    return { a: rng.int(0, PUR_Q.length - 1), b: rng.int(0, PUR_Q.length - 1), m: rng.int(1150, 1650) / 10, d: rng.int(3, 9) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => pickOne(id, label, PUR_Q[i][0], PUR_Q[i][1], PUR_Q[i][2], PUR_Q[i][3]);
    if (difficulty === "easy") return { stem: "An impure organic solid is purified by recrystallisation.", parts: [q("a", "(a)", p.a)] };
    if (difficulty === "medium") {
      const sel: SelectSpec = { type: "select", options: [{ id: "low", text: "it melts below the data-book value" }, { id: "range", text: "it melts over a range of temperatures" }, { id: "high", text: "it melts above the data-book value" }, { id: "sharp", text: "it melts sharply" }], answers: ["low", "range"] };
      return {
        stem: `Pure aspirin melts at ${p.m.toFixed(1)} °C. A student's crude sample is impure.`,
        parts: [{ id: "a", label: "(a)", stem: "Select the two ways the impure sample's melting behaviour differs.", boxes: [{ id: "s", label: "Differences:", answer: sel }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["2 marks for: melts below the data-book value; melts over a range (score = right ticks − wrong ticks)", "1 mark for a score of 1"], explanation: `Impurities lower the melting temperature (below ${p.m.toFixed(1)} °C) and widen the range.` }, q("b", "(b)", p.a)]
      };
    }
    const order: OrderSpec = { type: "order", items: [RECRYST[3], RECRYST[0], RECRYST[5], RECRYST[2], RECRYST[1], RECRYST[4]], answer: RECRYST.map((r) => r.id) };
    return {
      stem: `A crude solid contains both soluble and insoluble impurities. Its pure melting temperature is ${p.m.toFixed(1)} °C; the crude sample melts at ${(p.m - p.d - 2).toFixed(0)}–${(p.m - p.d).toFixed(0)} °C.`,
      parts: [
        { id: "a", label: "(a)", stem: "Put the steps of the recrystallisation in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 3, partial: [{ minCorrect: 4, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: ["3 marks for: dissolve in minimum hot solvent, filter hot, cool slowly, filter under reduced pressure, wash with cold solvent, dry", "2 marks for at least four in the right place, 1 mark for two"], explanation: "Insoluble impurities are removed by hot filtration; soluble ones stay in the cold solvent." },
        q("b", "(b)", p.b)
      ]
    };
  }
};
