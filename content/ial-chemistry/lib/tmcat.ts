// Transition metal catalysis (pattern catalogue: content/ial-chemistry/analysis/patterns/transition-metal-catalysis.md). Spec 5E, Unit 5.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec, OrderSpec } from "@/features/marking/types";
import { calc, hashChoice, pickOne, plain, type Pattern } from "./common";
import { equationPart, type Rx } from "./equations";

const volts = (v: number): NumberSpec => ({ ...plain(Number(v.toFixed(2))), accuracy: { kind: "range", min: v - 0.006, max: v + 0.006 } });
const sv = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);

const STEPS = [
  { id: "adsorb", text: "reactant molecules are adsorbed onto active sites on the surface" },
  { id: "weaken", text: "bonds in the reactants are weakened" },
  { id: "react", text: "the reaction takes place on the surface" },
  { id: "desorb", text: "the product molecules are desorbed from the surface" }
];
const HET: Array<[string, string, Array<[string, string]>, string]> = [
  ["What is the first step in heterogeneous catalysis called?", "adsorption", [["absorption", "Reactants stick to the surface; they don't soak in."], ["desorption", "That is the last step."], ["activation", "The first step is adsorption onto active sites."]], "Reactants are adsorbed (held on the surface) first."],
  ["Why is the catalyst in a catalytic converter coated thinly onto a ceramic honeycomb?", "to give a large surface area with only a small mass of expensive metal", [["to stop the catalyst from melting", "The point is surface area per gram."], ["so the catalyst reacts with the exhaust gases", "A catalyst isn't used up."], ["to absorb the exhaust gases", "Gases are adsorbed on the surface."]], "A thin layer on a honeycomb maximises surface area and minimises the use of Pt/Rh."],
  ["Why does lead poison the catalyst in a catalytic converter?", "lead is adsorbed strongly onto the active sites and blocks them", [["lead reacts with carbon monoxide", "It blocks the surface."], ["lead melts the catalyst", "It is adsorbed onto active sites."], ["lead increases the activation energy of the gases", "It stops reactants reaching the surface."]], "Lead binds irreversibly to the surface, so reactants can't be adsorbed."],
  ["Why is iron used as the catalyst in the Haber process rather than a more active metal such as platinum?", "iron is much cheaper and still adsorbs nitrogen and hydrogen well enough", [["iron is a homogeneous catalyst", "It is a solid catalysing gas reactions: heterogeneous."], ["platinum would be used up", "Catalysts aren't used up; cost is the reason."], ["iron raises the yield of ammonia", "Catalysts don't change the position of equilibrium."]], "Iron is cheap and effective; catalysts change the rate, not the yield."],
  ["How does a heterogeneous catalyst lower the activation energy?", "adsorption weakens bonds in the reactants and holds them in a favourable position to react", [["it gives the molecules more kinetic energy", "Temperature does that; the catalyst provides an alternative route."], ["it increases the concentration of the gas", "It provides a surface route with weakened bonds."], ["it reacts permanently with the reactants", "The products desorb and the surface is free again."]], "Adsorbed molecules have weakened bonds and are held close together, giving a lower-energy route."],
  ["Why must adsorption be neither too strong nor too weak?", "too weak and the reactants aren't held long enough to react; too strong and the products can't desorb", [["strong adsorption always gives the fastest reaction", "Products must leave the surface."], ["weak adsorption breaks the bonds best", "Bonds are weakened by adsorption that is strong enough."], ["adsorption strength doesn't matter", "It decides whether the catalyst works (e.g. tungsten is too strong)."]], "Good catalysts (Pt, Ni) adsorb moderately: enough to weaken bonds, not so much that products stay."]
];
const CONV: Rx[] = [
  { words: "", left: [[2, "CO", "g"], [2, "NO", "g"]], right: [[2, "CO2", "g"], [1, "N2", "g"]] },
  { words: "", left: [[2, "CO", "g"], [1, "O2", "g"]], right: [[2, "CO2", "g"]] }
];
const V2O5: Array<[string, Rx, string]> = [
  ["V₂O₅ oxidises sulfur dioxide to sulfur trioxide and is reduced to V₂O₄.", { words: "", left: [[1, "SO2", "g"], [1, "V2O5", "s"]], right: [[1, "SO3", "g"], [1, "V2O4", "s"]] }, "SO₂ + V₂O₅ → SO₃ + V₂O₄"],
  ["V₂O₄ is reoxidised to V₂O₅ by oxygen.", { words: "", left: [[1, "V2O4", "s"], [0.5, "O2", "g"]], right: [[1, "V2O5", "s"]] }, "V₂O₄ + ½O₂ → V₂O₅"]
];

type TK1 = { h: number; c: number; v: number };

export const tk1: Pattern<TK1> = {
  pick(rng) {
    return { h: rng.int(0, HET.length - 1), c: rng.int(0, CONV.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const [q, r, w, y] = HET[p.h];
    if (difficulty === "easy") {
      const order: OrderSpec = { type: "order", items: [STEPS[2], STEPS[0], STEPS[3], STEPS[1]], answer: STEPS.map((s) => s.id) };
      return {
        stem: "Heterogeneous catalysts work on their surface.",
        parts: [pickOne("a", "(a)", q, r, w, y), { id: "b", label: "(b)", stem: "Put the steps of heterogeneous catalysis in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }, markScheme: ["2 marks for adsorption, weakening of bonds, reaction, desorption", "1 mark for at least two in the right place"], explanation: "Adsorb, weaken bonds, react, desorb." }]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: "A catalytic converter contains platinum and rhodium on a ceramic support.",
        parts: [equationPart("a", "(a)", p.c ? "Write an equation for the oxidation of carbon monoxide by oxygen in the converter. State symbols are not required." : "Write an equation for the reaction of carbon monoxide with nitrogen monoxide in the converter. State symbols are not required.", CONV[p.c], false, p.c ? "2CO + O₂ → 2CO₂." : "2CO + 2NO → 2CO₂ + N₂: both pollutants are removed."), pickOne("b", "(b)", q, r, w, y)]
      };
    }
    const [hq, hr, hw, hy] = HET[(p.h + 1) % HET.length];
    const [desc, rx, text] = V2O5[p.v];
    const [desc2, rx2, text2] = V2O5[1 - p.v];
    return {
      stem: "In the Contact process, vanadium(V) oxide catalyses 2SO₂ + O₂ → 2SO₃ by changing oxidation state.",
      parts: [
        equationPart("a", "(a)", `${desc} Write the equation. State symbols are not required.`, rx, false, `${text}.`),
        equationPart("b", "(b)", `${desc2} Write the equation. State symbols are not required.`, rx2, false, `${text2}. Adding the two steps gives SO₂ + ½O₂ → SO₃, with V₂O₅ regenerated.`),
        pickOne("c", "(c)", hq, hr, hw, hy)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TK2 · Homogeneous catalysis and autocatalysis
// ---------------------------------------------------------------------------

const E_S2O8 = 2.01;
const E_FE = 0.77;
const E_I2 = 0.54;

type TK2 = { s: number; q: number; c: number; d: number };

const OTHER: Array<[string, number]> = [["Mn³⁺/Mn²⁺", 1.49], ["Ce⁴⁺/Ce³⁺", 1.7], ["Co³⁺/Co²⁺", 1.82]];
const NOT_OTHER: Array<[string, number]> = [["Cr³⁺/Cr²⁺", -0.41], ["V³⁺/V²⁺", -0.26], ["Sn⁴⁺/Sn²⁺", 0.15], ["Cu²⁺/Cu⁺", 0.15], ["Zn²⁺/Zn", -0.76]];

export const tk2: Pattern<TK2> = {
  pick(rng) {
    return { s: rng.int(0, 1), q: rng.int(0, 2), c: rng.int(0, 2), d: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      return {
        stem: "Manganate(VII) ions react with ethanedioate ions in acid; Mn²⁺ ions, a product, catalyse the reaction.",
        parts: [
          pickOne("a", "(a)", "How does the rate change during the reaction at constant temperature?", "slow at first, then faster as Mn²⁺ builds up, then slower as the reactants are used up", [["fastest at the start, then falls steadily", "That is a normal reaction; here the catalyst is a product."], ["constant throughout", "The rate rises as Mn²⁺ forms."], ["slow at first, then faster until the end", "It slows as the reactants run out."]], "Autocatalysis: the product catalyses, so the rate rises after a slow start before falling as reactants run out."),
          pickOne("b", "(b)", ["What is autocatalysis?", "Why is the uncatalysed reaction slow?", "What type of catalyst is Mn²⁺ here?"][p.q], ["catalysis of a reaction by one of its own products", "both reactants are negative ions, which repel each other", "homogeneous, because it is in the same phase as the reactants"][p.q], [[["catalysis by a solid surface", "That is heterogeneous catalysis."], ["a reaction that needs no activation energy", "Activation energy is lowered, not removed."], ["catalysis by an enzyme", "Enzymes are biological catalysts."]], [["the reaction is endothermic", "The issue is a high activation energy from repulsion."], ["MnO₄⁻ is a weak oxidising agent", "It is strong; the anions repel."], ["the solution is too dilute", "The anions repel."]], [["heterogeneous, because it is a solid", "Mn²⁺ is dissolved, like the reactants."], ["an inhibitor", "It speeds the reaction up."], ["a reactant", "It is formed and isn't used up overall."]]][p.q] as Array<[string, string]>, ["A product speeds up the reaction that forms it.", "MnO₄⁻ and C₂O₄²⁻ are both anions: they repel, giving a high activation energy.", "Mn²⁺(aq) is in the same (aqueous) phase as the reactants."][p.q])
        ]
      };
    }
    const fe2first = p.s === 0;
    const rx1: Rx = fe2first ? { words: "", left: [[1, "S2O8 2-", "aq"], [2, "Fe 2+", "aq"]], right: [[2, "SO4 2-", "aq"], [2, "Fe 3+", "aq"]] } : { words: "", left: [[2, "Fe 3+", "aq"], [2, "I-", "aq"]], right: [[2, "Fe 2+", "aq"], [1, "I2", "aq"]] };
    const rx2: Rx = fe2first ? { words: "", left: [[2, "Fe 3+", "aq"], [2, "I-", "aq"]], right: [[2, "Fe 2+", "aq"], [1, "I2", "aq"]] } : { words: "", left: [[1, "S2O8 2-", "aq"], [2, "Fe 2+", "aq"]], right: [[2, "SO4 2-", "aq"], [2, "Fe 3+", "aq"]] };
    const t1 = fe2first ? "S₂O₈²⁻ + 2Fe²⁺ → 2SO₄²⁻ + 2Fe³⁺" : "2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂";
    const t2 = fe2first ? "2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂" : "S₂O₈²⁻ + 2Fe²⁺ → 2SO₄²⁻ + 2Fe³⁺";
    if (difficulty === "medium") {
      return {
        stem: `Iron ions catalyse S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂. The first step is ${t1}.`,
        parts: [
          equationPart("a", "(a)", "Write the ionic equation for the second step. State symbols are not required.", rx2, false, `${t2}: the iron ion used in step 1 is regenerated.`),
          pickOne("b", "(b)", `Why can either Fe²⁺ or Fe³⁺ be used as the catalyst?`, "each is used in one step and regenerated in the other", [["both are strong oxidising agents", "Fe²⁺ is a reducing agent here."], ["they don't take part in the reaction", "They take part but are regenerated."], ["they both react with iodine", "Fe³⁺ reacts with I⁻, Fe²⁺ with S₂O₈²⁻."]], "The two steps form a cycle: Fe²⁺ → Fe³⁺ → Fe²⁺.")
        ]
      };
    }
    const e1 = E_S2O8 - E_FE;
    const e2 = E_FE - E_I2;
    return {
      stem: `Iron ions catalyse S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂. E° values: S₂O₈²⁻/SO₄²⁻ ${sv(E_S2O8)} V; Fe³⁺/Fe²⁺ ${sv(E_FE)} V; I₂/I⁻ ${sv(E_I2)} V.`,
      parts: [
        calc("a", "(a)", "Calculate \\(E^\\circ_{cell}\\) for S₂O₈²⁻ + 2Fe²⁺ → 2SO₄²⁻ + 2Fe³⁺, in V.", { label: "\\(E^\\circ_{cell}\\) / V:", answer: volts(e1), errors: [] }, 1, [`B1 ${sv(e1)} V`], `${sv(E_S2O8)} − (${sv(E_FE)}) = ${sv(e1)} V: feasible.`),
        calc("b", "(b)", "Calculate \\(E^\\circ_{cell}\\) for 2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂, in V.", { label: "\\(E^\\circ_{cell}\\) / V:", answer: volts(e2), errors: [] }, 1, [`B1 ${sv(e2)} V`], `${sv(E_FE)} − (${sv(E_I2)}) = ${sv(e2)} V: feasible.`),
        pickOne("c", "(c)", "What do these values show?", "both steps are feasible, so iron ions can catalyse the reaction by cycling between Fe²⁺ and Fe³⁺", [["only the first step is feasible", "Both E°cell values are positive."], ["the catalysed reaction has a larger E°cell overall", "A catalyst doesn't change the overall E°cell."], ["iron ions are used up", "They are regenerated."]], "Both steps have positive E°cell; the Fe³⁺/Fe²⁺ E° lies between the two reactant couples."),
        hashChoice("d", "(d)", "Which other couple could also catalyse the reaction?", `${OTHER[p.c][0]} (${sv(OTHER[p.c][1])} V)`, [0, 1, 2].map((k) => NOT_OTHER[(p.d + k) % NOT_OTHER.length]).map(([c, e]) => [`${c} (${sv(e)} V)`, `Its E° must lie between ${sv(E_I2)} and ${sv(E_S2O8)} V so both steps are feasible.`] as [string, string]), `${OTHER[p.c][0]} has E° between ${sv(E_I2)} V and ${sv(E_S2O8)} V: S₂O₈²⁻ can oxidise the lower ion, and the higher ion can oxidise I⁻.`),
        equationPart("e", "(e)", `Write the ionic equation for the step in which ${fe2first ? "Fe²⁺" : "Fe³⁺"} ions react. State symbols are not required.`, rx1, false, `${t1}.`)
      ]
    };
  }
};
