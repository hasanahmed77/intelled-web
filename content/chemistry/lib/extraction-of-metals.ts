// Extraction and uses of metals (pattern catalogue: content/chemistry/analysis/patterns/extraction-of-metals.md).
// Spec 2G (C), Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { equationSpec, equationText, type Reaction } from "./equations";
import { cap, explain, matchUp, pickOne, type Pattern, type Point } from "./common";

type Method = "electrolysis of the molten compound" | "heating the oxide with carbon" | "found uncombined (as the element)";
const METALS: Array<[string, Method]> = [
  ["potassium", "electrolysis of the molten compound"], ["sodium", "electrolysis of the molten compound"], ["calcium", "electrolysis of the molten compound"],
  ["magnesium", "electrolysis of the molten compound"], ["aluminium", "electrolysis of the molten compound"],
  ["zinc", "heating the oxide with carbon"], ["iron", "heating the oxide with carbon"], ["lead", "heating the oxide with carbon"], ["copper", "heating the oxide with carbon"],
  ["gold", "found uncombined (as the element)"]
];
const METHODS: Method[] = ["electrolysis of the molten compound", "heating the oxide with carbon", "found uncombined (as the element)"];

export const ABOVE_CARBON: Point[] = [
  { id: "more", text: "The metal is more reactive than carbon", accept: [["more reactive|higher in the reactivity series|above carbon", "carbon|metal|it|aluminium|magnesium|sodium|potassium|calcium"], ["carbon", "less reactive|lower|below"], ["more reactive|higher in the reactivity series|above carbon", "carbon", "not|cannot|cant|can not|unable|wont|doesnt"]], reject: [["less reactive than carbon|carbon is more reactive"], ["less reactive than carbon|carbon is more reactive", "not|cannot|cant|can not|unable|wont|doesnt"]] },
  { id: "cannot", text: "so carbon cannot reduce its oxide (cannot remove the oxygen)", accept: [["carbon|it", "cannot|cant|can not|unable|not able|wont|will not|doesnt|does not", "reduce|remove|take|displace|extract|react"]], reject: [["carbon can reduce|carbon can remove|carbon reduces"]] }
];
export const BELOW_CARBON: Point[] = [
  { id: "less", text: "The metal is less reactive than carbon", accept: [["less reactive|lower in the reactivity series|below carbon", "carbon|metal|it|iron|zinc|lead|copper"], ["carbon", "more reactive|higher|above"]], reject: [["more reactive than carbon|carbon is less reactive"], ["more reactive than carbon|carbon is less reactive", "not|cannot|cant|can not|unable|wont|doesnt"]] },
  { id: "reduce", text: "so carbon can reduce the oxide (remove the oxygen from it)", accept: [["carbon|it", "reduce*|remove* the oxygen|removes oxygen|takes the oxygen|take the oxygen|displace*|takes oxygen"]], reject: [["cannot reduce|cant reduce|can not reduce|oxidises the metal|metal is oxidised"]] }
];

const REDUCTIONS: Array<{ r: Reaction; metal: string; oxide: string; agent: string }> = [
  { r: { words: "Zinc oxide is reduced by carbon.", left: [[1, "ZnO", "s", "zinc oxide"], [1, "C", "s", "carbon"]], right: [[1, "Zn", "s", "zinc"], [1, "CO", "g", "carbon monoxide"]] }, metal: "zinc", oxide: "zinc oxide", agent: "carbon" },
  { r: { words: "Copper(II) oxide is reduced by carbon.", left: [[2, "CuO", "s", "copper(II) oxide"], [1, "C", "s", "carbon"]], right: [[2, "Cu", "s", "copper"], [1, "CO2", "g", "carbon dioxide"]] }, metal: "copper", oxide: "copper(II) oxide", agent: "carbon" },
  { r: { words: "Lead(II) oxide is reduced by carbon.", left: [[2, "PbO", "s", "lead(II) oxide"], [1, "C", "s", "carbon"]], right: [[2, "Pb", "s", "lead"], [1, "CO2", "g", "carbon dioxide"]] }, metal: "lead", oxide: "lead(II) oxide", agent: "carbon" },
  { r: { words: "Iron(III) oxide is reduced by carbon monoxide.", left: [[1, "Fe2O3", "s", "iron(III) oxide"], [3, "CO", "g", "carbon monoxide"]], right: [[2, "Fe", "l", "iron"], [3, "CO2", "g", "carbon dioxide"]] }, metal: "iron", oxide: "iron(III) oxide", agent: "carbon monoxide" }
];

type EX1 = { m: number; r: number; v: number };

export const ex1: Pattern<EX1> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), r: rng.int(0, REDUCTIONS.length - 1), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty === "easy" || METALS[p.m][1] !== "found uncombined (as the element)";
  },
  build(p, difficulty): QuestionContent {
    const [metal, method] = METALS[p.m];
    const choose = pickOne("a", "(a)", `How is ${metal} obtained from its ore?`, method, METHODS.filter((x) => x !== method).map((x) => [x, x === "heating the oxide with carbon" ? `${cap(metal)} is more reactive than carbon, so carbon can't reduce its oxide.` : x === "electrolysis of the molten compound" ? `${cap(metal)} is less reactive than carbon, so the cheaper carbon method works.` : `${cap(metal)} is too reactive to be found uncombined.`] as [string, string]).concat([["dissolving the ore in water", "Metals are extracted by reduction, not by dissolving."]]), method === "electrolysis of the molten compound" ? `${cap(metal)} is above carbon in the reactivity series, so it is extracted by electrolysis.` : method === "heating the oxide with carbon" ? `${cap(metal)} is below carbon in the reactivity series, so carbon reduces its oxide.` : `${cap(metal)} is so unreactive that it is found as the element.`);
    if (difficulty === "easy") {
      return {
        stem: "Metals are extracted from their ores in different ways.",
        parts: [choose, pickOne("b", "(b)", "Which describes reduction in metal extraction?", "removal of oxygen from the metal oxide", [["addition of oxygen to the metal", "Adding oxygen is oxidation."], ["dissolving the ore in acid", "That is not reduction."], ["melting the metal", "Melting is a physical change."]], "Extracting a metal from its oxide removes oxygen: the oxide is reduced.")]
      };
    }
    const why = method === "electrolysis of the molten compound"
      ? explain("b", "(b)", `Explain why ${metal} cannot be extracted by heating its oxide with carbon.`, ABOVE_CARBON, 2, `${cap(metal)} is more reactive than carbon, so carbon cannot remove the oxygen from its oxide.`)
      : explain("b", "(b)", `Explain why ${metal} can be extracted by heating its oxide with carbon.`, BELOW_CARBON, 2, `${cap(metal)} is less reactive than carbon, so carbon can remove the oxygen from (reduce) its oxide.`);
    if (difficulty === "medium") return { stem: "Metals are extracted from their ores in different ways.", parts: [choose, why] };
    const R = REDUCTIONS[p.r];
    const eq: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Write the balanced equation for the reduction of ${R.oxide} by ${R.agent}.`,
      boxes: [{ id: "eq", label: "Equation:", answer: equationSpec(R.r, ["formulae", "balance"], false) }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["M1 correct formulae", "M2 balanced", equationText(R.r, false)],
      explanation: `${equationText(R.r, false)}.`
    };
    return {
      stem: `${cap(R.metal)} is extracted by heating ${R.oxide} with ${R.agent === "carbon" ? "carbon" : "coke in a blast furnace, where carbon monoxide forms"}.`,
      parts: [
        eq,
        p.v === 0
          ? pickOne("b", "(b)", "Which substance is reduced in this reaction?", R.oxide, [[R.agent, `${cap(R.agent)} gains oxygen, so it is oxidised.`], [R.metal, `${cap(R.metal)} is the product of the reduction.`], [R.agent === "carbon" ? "carbon dioxide" : "carbon dioxide", "Carbon dioxide is a product."]].filter(([t], i, a) => a.findIndex(([u]) => u === t) === i) as Array<[string, string]>, `${cap(R.oxide)} loses oxygen, so it is reduced; ${R.agent} is oxidised.`)
          : pickOne("b", "(b)", "Aluminium is extracted by electrolysis, not with carbon. Why is aluminium more expensive to extract than iron?", "electrolysis needs a large amount of electricity", [["aluminium ore is very rare", "Aluminium is the most common metal in the Earth's crust; the cost is the electricity."], ["carbon is more expensive than electricity", "Carbon (coke) is cheap; electrolysis uses a lot of electricity."], ["aluminium melts at a very low temperature", "The cost comes from the electricity for electrolysis."]], "Electrolysis uses a lot of electrical energy, which makes aluminium expensive.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EX2 · Uses of metals and alloys
// ---------------------------------------------------------------------------

export const ALLOY: Point[] = [
  { id: "sizes", text: "An alloy contains atoms of different sizes", accept: [["different|larger|bigger|smaller", "size*|sized|atoms|metal*|element*"], ["other metal*|other element*|another metal|another element|added element*|added metal*|added atoms|carbon atoms"], ["different|larger|bigger|smaller", "size*|sized|atoms", "not|cannot|cant|can not|unable|less easily|harder"]], reject: [["same size|compound|not different|arent different|are not different|not of different"]] },
  { id: "distort", text: "which distort (disrupt) the regular layers of metal ions", accept: [["distort*|disrupt*|irregular|not regular|break up|out of line|uneven|disorder*"], ["layers|rows|lattice|structure|arrangement", "not regular|irregular|disrupt*|distort*"], ["distort*|disrupt*|irregular|out of line|uneven|disorder*", "not|cannot|cant|can not|unable|less easily|harder"]] },
  { id: "slide", text: "so the layers cannot slide over each other as easily", accept: [["layers|rows|ions|atoms|planes", "slide|slip|move past|move over", "cannot|cant|can not|harder|less easily|difficult|not|less|prevent*|stop*"]], reject: [["slide more easily|slide easily|slide more"]] }
];
const ALLOYS: Array<[string, string]> = [["brass", "copper"], ["steel", "iron"], ["bronze", "copper"], ["solder", "tin"], ["duralumin", "aluminium"]];
const USES: Array<[string, string]> = [
  ["aluminium", "aircraft bodies, because it has a low density"],
  ["copper", "electrical wiring, because it is a good conductor"],
  ["steel", "bridges and buildings, because it is strong"],
  ["stainless steel", "cutlery, because it does not corrode"]
];
const PROPS: Array<[string, string, string, Array<[string, string]>]> = [
  ["aluminium", "overhead power cables", "it has a low density and conducts electricity", [["it is magnetic", "Aluminium is not magnetic."], ["it is the cheapest metal", "Its low density and conductivity are the reasons."], ["it has a very high density", "Aluminium has a low density, so cables are lighter."]]],
  ["copper", "water pipes", "it does not react with water and can be bent into shape", [["it is a good conductor of heat", "That is true, but it isn't why it is used for pipes."], ["it is magnetic", "Copper is not magnetic."], ["it has a low melting point", "Copper melts at over 1000 °C."]]],
  ["aluminium", "drinks cans", "it has a low density and resists corrosion", [["it is very hard", "Cans are thin and easily crushed."], ["it is magnetic", "Aluminium is not magnetic."], ["it reacts quickly with water", "Aluminium's oxide layer protects it from corrosion."]]],
  ["mild steel", "car bodies", "it is strong and can be pressed into shape", [["it does not corrode", "Mild steel rusts unless protected."], ["it has a low density", "Steel is dense; aluminium is used where low density matters."], ["it conducts electricity", "That isn't why it is used for car bodies."]]],
  ["gold", "electrical contacts in phones", "it conducts well and does not corrode", [["it is cheap", "Gold is very expensive."], ["it is very hard", "Gold is soft."], ["it is magnetic", "Gold is not magnetic."]]]
];

type EX2 = { a: number; u: number };

export const ex2: Pattern<EX2> = {
  pick(rng) {
    return { a: rng.int(0, ALLOYS.length - 1), u: rng.int(0, PROPS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [alloy, base] = ALLOYS[p.a];
    const [metal, use, right, wrong] = PROPS[p.u];
    const match = matchUp("a", "(a)", "Draw a line from each metal to a use and the reason for it.", USES, 2, "Aluminium: low density; copper: good electrical conductor; steel: strong; stainless steel: resists corrosion.", ["food wrapping, because it is magnetic"]);
    const prop = pickOne("b", "(b)", `${cap(metal)} is used for ${use}. Give the reason.`, right, wrong, `${cap(metal)} is used for ${use} because ${right}.`);
    const what = pickOne("b", "(b)", `What is ${alloy}?`, `an alloy: a mixture of ${base} with other elements`, [[`a compound of ${base} and another element`, "An alloy is a mixture, not a compound."], [`pure ${base}`, "An alloy contains other elements mixed with the metal."], [`an ore of ${base}`, "An ore is a rock the metal is extracted from."]], `${cap(alloy)} is an alloy: a mixture of ${base} with other elements.`);
    if (difficulty === "easy") return { stem: "This question is about the uses of metals.", parts: [match, p.u % 2 === 0 ? prop : what] };
    const harder = explain("c", "(c)", `Explain why ${alloy} is harder than pure ${base}.`, ALLOY, difficulty === "medium" ? 2 : 3, `${cap(alloy)} contains atoms of different sizes, which distort the regular layers, so the layers cannot slide over each other as easily.`);
    if (difficulty === "medium") return { stem: "This question is about metals and alloys.", parts: [{ ...prop, id: "a", label: "(a)" }, { ...harder, id: "b", label: "(b)", markScheme: ["Any two from:", ...harder.markScheme.filter((l) => l.startsWith("B1"))] }] };
    return { stem: "This question is about metals and alloys.", parts: [{ ...what, id: "a", label: "(a)" }, { ...prop, id: "b", label: "(b)" }, harder] };
  }
};
