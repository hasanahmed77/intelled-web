// Group 7: the halogens (pattern catalogue: content/chemistry/analysis/patterns/group-7.md).
// Spec 2C on both papers; 2D (C, reactivity and electronic configuration) on Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, WordEquationSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { cap, explain, pickOne, tickOne, type Pattern, type Point } from "./common";

type Halogen = { name: string; f: string; ion: string; ionName: string; state: string; colour: string; z: number; config: string };
const HALOGENS: Halogen[] = [
  { name: "fluorine", f: "F2", ion: "F-", ionName: "fluoride", state: "gas", colour: "pale yellow", z: 9, config: "2.7" },
  { name: "chlorine", f: "Cl2", ion: "Cl-", ionName: "chloride", state: "gas", colour: "pale green (yellow-green)", z: 17, config: "2.8.7" },
  { name: "bromine", f: "Br2", ion: "Br-", ionName: "bromide", state: "liquid", colour: "red-brown", z: 35, config: "2.8.18.7" },
  { name: "iodine", f: "I2", ion: "I-", ionName: "iodide", state: "solid", colour: "grey-black", z: 53, config: "2.8.18.18.7" }
];
const H = (name: string) => HALOGENS.find((h) => h.name === name)!;

// ---------------------------------------------------------------------------
// G71 · Colours, states and trends
// ---------------------------------------------------------------------------

const COLOURS = ["pale yellow", "pale green (yellow-green)", "red-brown", "grey-black", "purple", "colourless", "white"];

type G71 = { h: number; v: number };

export const g71: Pattern<G71> = {
  pick(rng) {
    return { h: rng.int(1, 3), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const h = HALOGENS[p.h];
    const states = tickOne("a", "(a)", "Tick one box in each row to show the state of each halogen at room temperature.", ["solid", "liquid", "gas"], HALOGENS.slice(1).map((x) => [x.name, x.state] as [string, string]), 2, "At room temperature chlorine is a gas, bromine a liquid and iodine a solid: melting and boiling points increase down the group.");
    const colour = pickOne("b", "(b)", `What is the colour of ${h.name} at room temperature?`, h.colour, COLOURS.filter((c) => c !== h.colour && !(h.name === "iodine" && c === "colourless")).slice(0, 3).map((c) => [c, c === "purple" ? "Iodine vapour is purple; the solid is grey-black." : `That is not the colour of ${h.name}.`] as [string, string]), `${cap(h.name)} is a ${h.colour} ${h.state} at room temperature.`);
    if (difficulty === "easy") return { stem: "The halogens are the elements in Group 7.", parts: [states, colour] };
    const trend = [
      pickOne("c", "(c)", "How do the melting and boiling points change down Group 7?", "they increase", [["they decrease", "Chlorine is a gas but iodine is a solid, so they increase."], ["they stay the same", "The states change from gas to solid down the group."], ["they increase, then decrease", "The trend is steady down the group."]], "Melting and boiling points increase down Group 7 (gas → liquid → solid)."),
      pickOne("c", "(c)", "How does the colour of the halogens change down Group 7?", "it gets darker", [["it gets lighter", "Fluorine is pale yellow and iodine grey-black: the colour darkens."], ["it stays the same", "The colours range from pale yellow to grey-black."], ["they are all colourless", "Only their ions are colourless."]], "The colour gets darker down the group: pale yellow, pale green, red-brown, grey-black."),
      pickOne("c", "(c)", "How does the reactivity of the halogens change down Group 7?", "it decreases", [["it increases", "That is the Group 1 trend; halogens get less reactive down the group."], ["it stays the same", "Chlorine displaces bromine and iodine, so it is more reactive."], ["it increases, then decreases", "The trend is steady down the group."]], "Reactivity decreases down Group 7: a more reactive halogen displaces a less reactive one.")
    ][p.v];
    if (difficulty === "medium") return { stem: "The halogens are the elements in Group 7.", parts: [states, colour, trend] };
    const astatine = [
      pickOne("a", "(a)", "Astatine is below iodine in Group 7. Predict its state at room temperature.", "solid", [["liquid", "Melting points increase down the group, and iodine is already a solid."], ["gas", "Gases are at the top of the group."], ["it cannot be predicted", "Use the trend: melting points increase down the group."]], "Melting points increase down the group and iodine is a solid, so astatine is a solid."),
      pickOne("a", "(a)", "Astatine is below iodine in Group 7. Predict its colour.", "black", [["pale yellow", "Colours get darker down the group."], ["red-brown", "That is bromine; astatine is darker than iodine."], ["colourless", "The halogens get darker down the group."]], "The colour gets darker down the group, so astatine is black."),
      pickOne("a", "(a)", "Fluorine is above chlorine in Group 7. Predict its state at room temperature.", "gas", [["liquid", "Chlorine is already a gas and boiling points fall up the group."], ["solid", "Solids are at the bottom of the group."], ["it cannot be predicted", "Use the trend: boiling points decrease up the group."]], "Boiling points decrease up the group and chlorine is a gas, so fluorine is a gas.")
    ][p.v];
    const react = pickOne("b", "(b)", p.v === 2 ? "Would fluorine displace chlorine from sodium chloride solution?" : "Would astatine displace iodine from potassium iodide solution?", p.v === 2 ? "yes, because fluorine is more reactive than chlorine" : "no, because astatine is less reactive than iodine", p.v === 2
      ? [["no, because fluorine is less reactive than chlorine", "Reactivity decreases down the group, so fluorine is the most reactive halogen."], ["no, because fluorine is a gas", "The state doesn't decide displacement; reactivity does."], ["yes, because fluorine is less reactive than chlorine", "A halogen displaces only a less reactive one."]]
      : [["yes, because astatine is more reactive than iodine", "Reactivity decreases down the group."], ["yes, because astatine is a solid", "The state doesn't decide displacement; reactivity does."], ["no, because astatine is more reactive than iodine", "A more reactive halogen would displace iodine; astatine is less reactive."]], "A halogen displaces a less reactive halogen from its compounds; reactivity decreases down Group 7.");
    return { stem: "The halogens are the elements in Group 7.", parts: [astatine, react, { ...colour, id: "c", label: "(c)" }] };
  }
};

// ---------------------------------------------------------------------------
// G72 · Displacement reactions
// ---------------------------------------------------------------------------

/** [halogen, halide, reacts]. */
const MIXES: Array<[string, string, boolean]> = [
  ["chlorine", "bromine", true], ["chlorine", "iodine", true], ["bromine", "iodine", true],
  ["bromine", "chlorine", false], ["iodine", "chlorine", false], ["iodine", "bromine", false]
];
const SEEN: Record<string, string> = { bromine: "the solution turns orange", iodine: "the solution turns brown" };

const NOT_REACT: Point[] = [
  { id: "less", text: "The added halogen is less reactive than the halogen in the salt", accept: [["less reactive|lower in the group|below|further down", "iodine|bromine|it|halogen"], ["more reactive", "chlorine|bromine|halide|salt"], ["less reactive", "iodine|bromine|it|halogen", "not|cannot|cant|can not|unable|doesnt|wont"], ["more reactive", "chlorine|bromine", "not|cannot|cant|can not|unable|doesnt|wont"]], reject: [["more reactive than chlorine|iodine is more reactive|bromine is more reactive than chlorine"], ["more reactive than chlorine|iodine is more reactive|bromine is more reactive than chlorine|more reactive than bromine|astatine is more reactive", "not|cannot|cant|can not|unable|doesnt|wont"]] },
  { id: "cannot", text: "so it cannot displace it (no reaction)", accept: [["cannot|cant|can not|unable|doesnt|does not|wont|will not|no", "displace|replace|take the place|take its place|take their place|react|swap"]], reject: [["can displace|will displace|displaces it"]] }
];

type G72 = { rows: number[]; r: number; salt: number };

export const g72: Pattern<G72> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b), r: rng.int(0, 5), salt: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    const okRows = new Set(p.rows.map((k) => MIXES[k][2])).size === 2;
    if (difficulty === "easy") return okRows;
    if (difficulty === "medium") return MIXES[p.r][2];
    return okRows;
  },
  build(p, difficulty): QuestionContent {
    const metal = p.salt === 0 ? "potassium" : "sodium";
    const M = p.salt === 0 ? "K" : "Na";
    const table = tickOne("a", "(a)", `Some halogens are added to solutions of ${metal} halides. Tick one box in each row to show whether a reaction happens.`, ["reaction", "no reaction"], p.rows.map((k) => {
      const [x, y, ok] = MIXES[k];
      return [`${x} + ${metal} ${H(y).ionName}`, ok ? "reaction" : "no reaction"] as [string, string];
    }), 2, "A halogen displaces a less reactive halogen (one lower in Group 7) from its compounds; it can't displace a more reactive one.");
    if (difficulty === "easy") return { stem: "This question is about displacement reactions of the halogens.", parts: [table] };
    const [x, y] = MIXES[p.r][2] ? MIXES[p.r] : MIXES[[0, 1, 2][p.r % 3]];
    const X = H(x);
    const Y = H(y);
    const word: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Write the word equation for the reaction of ${x} with ${metal} ${Y.ionName} solution.`,
      boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [[x, X.f], [`${metal} ${Y.ionName}`, `${M}${Y.ion.slice(0, -1)}`]], products: [[`${metal} ${X.ionName}`, `${M}${X.ion.slice(0, -1)}`], [y, Y.f]] } satisfies WordEquationSpec }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${x} + ${metal} ${Y.ionName} → ${metal} ${X.ionName} + ${y}`],
      explanation: `${cap(x)} is more reactive than ${y}, so it displaces it: ${x} + ${metal} ${Y.ionName} → ${metal} ${X.ionName} + ${y}.`
    };
    const seen = pickOne("a", "(a)", `${cap(x)} water is added to ${metal} ${Y.ionName} solution. What is seen?`, SEEN[y], [[y === "iodine" ? "the solution turns orange" : "the solution turns brown", y === "iodine" ? "Orange is bromine; iodine in solution is brown." : "Brown is iodine; bromine in solution is orange."], ["a white precipitate forms", "Nothing insoluble forms; a halogen is released into the solution."], ["the solution turns colourless", `The ${y} formed colours the solution.`]], `${cap(y)} is released, so ${SEEN[y]}.`);
    if (difficulty === "medium") return { stem: "This question is about displacement reactions of the halogens.", parts: [seen, word] };
    const ionic: ChemEquationSpec = { type: "chem-equation", reactants: [{ formula: X.f }, { formula: Y.ion, coefficient: 2 }], products: [{ formula: X.ion, coefficient: 2 }, { formula: Y.f }], items: ["formulae", "balance"] };
    const text = `${prettyFormula(X.f)} + 2${prettyFormula(Y.ion)} → 2${prettyFormula(X.ion)} + ${prettyFormula(Y.f)}`;
    const [nx, ny] = MIXES[p.rows.find((k) => !MIXES[k][2])!];
    return {
      stem: `${cap(x)} reacts with ${metal} ${Y.ionName} solution.`,
      parts: [
        { id: "a", label: "(a)", stem: "Write the ionic equation for the reaction.", boxes: [{ id: "eq", label: "Equation:", answer: ionic }], rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }, markScheme: ["M1 correct species (no spectator ions)", "M2 balanced", text], explanation: `${text}. The ${metal} ions are spectator ions.` },
        pickOne("b", "(b)", "Which substance is the oxidising agent?", x, [[`${Y.ionName} ions`, `The ${Y.ionName} ions lose electrons: they are oxidised (the reducing agent).`], [`${metal} ions`, `The ${metal} ions are spectator ions.`], [y, `${cap(y)} is formed in the reaction.`]], `${cap(x)} gains electrons (it is reduced), so it oxidises the ${Y.ionName} ions: it is the oxidising agent.`),
        explain("c", "(c)", `Explain why there is no reaction when ${nx} is added to ${metal} ${H(ny).ionName} solution.`, NOT_REACT, 2, `${cap(nx)} is less reactive than ${ny}, so it cannot displace ${ny} from its compound.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// G73 · Reactivity and electronic configuration (C, Paper 2)
// ---------------------------------------------------------------------------

export const HALOGEN_DOWN: Point[] = [
  { id: "shells", text: "Down the group the atoms have more shells, so the outer shell is further from the nucleus", accept: [["more shells|more energy levels|larger atom|bigger atom|atoms get bigger|atoms are bigger|larger radius|bigger radius|further from|farther from|further away|further out|more orbits", "electron*|nucleus|shell*|atom*|radius|outer"]], reject: [["closer to the nucleus|nearer the nucleus|fewer shells|smaller atom"]] },
  { id: "attraction", text: "so there is weaker attraction for an incoming electron (more shielding)", accept: [["weaker|less|lower attraction|lower force|decreas*|reduc*", "attract*|pull|hold|force*"], ["more|increas*|greater", "shield*"]], reject: [["stronger attraction|attraction increases|more attraction|attraction is stronger|pulls harder|pull harder|pulls more strongly|pulls it more|stronger pull|more strongly|holds it more tightly|held more tightly"]] },
  { id: "gain", text: "so an electron is gained less easily", accept: [["gain*|gained|accept*|attract* an electron|take in|pick up", "less easily|harder|less readily|more difficult|less likely|not as easily"]], reject: [["lose*|lost|losing|give away|gives away|gain* more easily"]] }
];

type G73 = { a: number; v: number; ion: number };
const DOWN_PAIRS: Array<[string, string]> = [["chlorine", "bromine"], ["bromine", "iodine"], ["chlorine", "iodine"], ["fluorine", "chlorine"], ["fluorine", "bromine"]];

export const g73: Pattern<G73> = {
  pick(rng) {
    return { a: rng.int(0, 1), v: rng.int(0, 4), ion: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const h = HALOGENS[p.a];
    const ionCfg = h.config.replace(/7$/, "8");
    const config: QuestionPart = p.ion === 0
      ? { id: "a", label: "(a)", stem: `Give the electronic configuration of ${h.name} (atomic number ${h.z}).`, boxes: [{ id: "c", label: "Configuration:", answer: { type: "electron-config", value: h.config } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${h.config}`], explanation: `${cap(h.name)} has ${h.z} electrons: ${h.config}, with seven in the outer shell like every halogen.` }
      : { id: "a", label: "(a)", stem: `Give the electronic configuration of the ${h.ionName} ion, \\(\\mathrm{${h.ion.replace("-", "^{-}")}}\\) (atomic number ${h.z}).`, boxes: [{ id: "c", label: "Configuration:", answer: { type: "electron-config", value: ionCfg }, commonErrors: [{ match: { type: "electron-config", value: h.config }, feedback: "That is the atom. The ion has gained one electron." }] }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${ionCfg}`], explanation: `The atom is ${h.config}; it gains one electron to fill its outer shell: ${ionCfg}.` };
    const gain = pickOne("b", "(b)", "What happens to a halogen atom when it reacts with a metal?", "it gains one electron to form a 1− ion", [["it loses one electron to form a 1+ ion", "Metals lose electrons; halogens gain them."], ["it loses seven electrons", "Gaining one electron is far easier than losing seven."], ["it shares all its electrons", "With metals, halogens form ionic compounds."]], "A halogen atom has seven outer electrons; it gains one to form a 1− ion with a full outer shell.");
    const [a, b] = DOWN_PAIRS[p.v];
    const full = explain("b", "(b)", "Explain why reactivity decreases down Group 7.", HALOGEN_DOWN, 3, "Down the group the atoms have more shells, so the outer shell is further from the nucleus and more shielded; the attraction for an incoming electron is weaker, so an electron is gained less easily.");
    if (difficulty === "easy") return { stem: "This question is about the halogens.", parts: [config, gain] };
    if (difficulty === "medium") return { stem: "This question is about the halogens.", parts: [config, { ...full, stem: `Explain why ${a} is more reactive than ${b}.`, rule: { kind: "points", box: "x", marks: 2 }, markScheme: ["Any two from:", ...full.markScheme.filter((l) => l.startsWith("B1"))] }] };
    return { stem: "This question is about the halogens.", parts: [{ ...gain, id: "a", label: "(a)" }, full] };
  }
};
