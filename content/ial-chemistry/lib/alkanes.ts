// Alkanes (pattern catalogue: content/ial-chemistry/analysis/patterns/alkanes.md). Spec 1K, Unit 1.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ChemFormulaSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { explain, f, pickOne, type Pattern, type Point } from "./common";

type T = [number, string];
const side = (list: T[]) => list.map(([c, x]) => `${c === 1 ? "" : c}${prettyFormula(x)}`).join(" + ");
const eqText = (l: T[], r: T[]) => `${side(l)} → ${side(r)}`;
const RADICAL_LABEL = "Equation (write a radical as Cl• or Cl.):";

function eqPart(id: string, label: string, stem: string, l: T[], r: T[], explanation: string, boxLabel = "Equation:"): QuestionPart {
  const spec: ChemEquationSpec = { type: "chem-equation", reactants: l.map(([c, x]) => ({ formula: x, ...(c !== 1 ? { coefficient: c } : {}) })), products: r.map(([c, x]) => ({ formula: x, ...(c !== 1 ? { coefficient: c } : {}) })), items: ["equation"] };
  return { id, label, stem, boxes: [{ id: "eq", label: boxLabel, answer: spec }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${eqText(l, r)}${l.some(([, x]) => x.includes("•")) || r.some(([, x]) => x.includes("•")) ? " (radical dots needed)" : " (multiples allowed)"}`], explanation };
}
const alkane = (n: number) => `C${n > 1 ? n : ""}H${2 * n + 2}`;
const alkene = (n: number) => `C${n}H${2 * n}`;
const formula = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value });

// ---------------------------------------------------------------------------
// AK1 · Fuels: cracking, reforming, combustion and pollution
// ---------------------------------------------------------------------------

const POLLUTANTS: Array<{ name: string; effect: string; source: string }> = [
  { name: "carbon monoxide", effect: "it is toxic because it reduces the blood's ability to carry oxygen", source: "incomplete combustion of the fuel" },
  { name: "nitrogen oxides", effect: "acid rain and photochemical smog", source: "nitrogen and oxygen from the air reacting at the high temperature in the engine" },
  { name: "sulfur dioxide", effect: "acid rain", source: "sulfur impurities in the fuel burning" },
  { name: "carbon particulates (soot)", effect: "breathing problems and global dimming", source: "incomplete combustion of the fuel" },
  { name: "unburnt hydrocarbons", effect: "photochemical smog", source: "fuel that passes through the engine without burning" },
  { name: "carbon dioxide", effect: "global warming (it is a greenhouse gas)", source: "complete combustion of the fuel" }
];
const CONVERTER: Array<{ words: string; l: T[]; r: T[] }> = [
  { words: "carbon monoxide and nitrogen monoxide react to form carbon dioxide and nitrogen", l: [[2, "CO"], [2, "NO"]], r: [[2, "CO2"], [1, "N2"]] },
  { words: "octane, C₈H₁₈, reacts with nitrogen monoxide to form carbon dioxide, water and nitrogen", l: [[2, "C8H18"], [50, "NO"]], r: [[16, "CO2"], [18, "H2O"], [25, "N2"]] },
  { words: "carbon monoxide reacts with oxygen to form carbon dioxide", l: [[2, "CO"], [1, "O2"]], r: [[2, "CO2"]] },
  { words: "nitrogen dioxide and carbon monoxide react to form nitrogen and carbon dioxide", l: [[2, "NO2"], [4, "CO"]], r: [[1, "N2"], [4, "CO2"]] }
];
const REFORM: Array<{ from: string; fromName: string; to: string; toName: string; h2: number }> = [
  { from: "C6H14", fromName: "hexane", to: "C6H12", toName: "cyclohexane", h2: 1 },
  { from: "C7H16", fromName: "heptane", to: "C7H14", toName: "methylcyclohexane", h2: 1 },
  { from: "C6H14", fromName: "hexane", to: "C6H6", toName: "benzene", h2: 4 },
  { from: "C7H16", fromName: "heptane", to: "C7H8", toName: "methylbenzene", h2: 4 },
  { from: "C5H12", fromName: "pentane", to: "C5H10", toName: "cyclopentane", h2: 1 },
  { from: "C8H18", fromName: "octane", to: "C8H16", toName: "ethylcyclohexane", h2: 1 }
];
const NEUTRAL: Point[] = [
  { id: "absorbed", text: "The carbon dioxide released when it burns was absorbed by the plants (photosynthesis) as they grew", accept: [["absorb*|take in|took in|taken in|photosynth*|used by|remov*", "co2|carbon dioxide|carbon"]] },
  { id: "energy", text: "But fossil fuels are burned for farming, transport and processing (e.g. fertiliser, distillation), releasing extra carbon dioxide", accept: [["farm*|transport*|process*|fertili*|machinery|harvest*|tractor*|distil*|manufactur*|lorr*|truck*|fossil fuel*"]] }
];

type AK1 = { p: number; c: number; n: number; m: number; ask: number; r: number; v: number };

export const ak1: Pattern<AK1> = {
  pick(rng) {
    return { p: rng.int(0, POLLUTANTS.length - 1), c: rng.int(0, CONVERTER.length - 1), n: rng.int(8, 16), m: rng.int(3, 10), ask: rng.int(0, 1), r: rng.int(0, REFORM.length - 1), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    return difficulty !== "medium" || (p.n - p.m >= 2 && p.n - p.m <= 6);
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const P = POLLUTANTS[p.p];
      const C = CONVERTER[p.c];
      return {
        stem: "Burning fuels in car engines releases pollutants.",
        parts: [
          pickOne("a", "(a)", `What is the main environmental or health effect of ${P.name}?`, P.effect, POLLUTANTS.filter((x) => x.effect !== P.effect && !(P.effect.includes("acid rain") && x.effect.includes("acid rain")) && !(P.effect.includes("smog") && x.effect.includes("smog"))).slice(0, 3).map((x) => [x.effect, `That is caused by ${x.name}.`] as [string, string]), `${P.name[0].toUpperCase() + P.name.slice(1)} comes from ${P.source}; its main effect is ${P.effect}.`),
          eqPart("b", "(b)", `In a catalytic converter, ${C.words}. Write the balanced equation.`, C.l, C.r, `${eqText(C.l, C.r)}. Check each element is balanced.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const k = p.n - p.m;
      const [big, small, ene] = [alkane(p.n), alkane(p.m), alkene(k)];
      const missing = p.ask === 0 ? ene : small;
      const shownEq = p.ask === 0 ? `\\(\\mathrm{${big.replace(/(\d+)/g, "_{$1}")} \\rightarrow ${small.replace(/(\d+)/g, "_{$1}")}}\\) + ?` : `\\(\\mathrm{${big.replace(/(\d+)/g, "_{$1}")} \\rightarrow ? + ${ene.replace(/(\d+)/g, "_{$1}")}}\\)`;
      const ethenes = k % 2 === 0 && k > 2 ? k / 2 : 0;
      return {
        stem: "Long-chain alkanes are cracked to make smaller, more useful molecules.",
        parts: [
          { id: "a", label: "(a)", stem: `Give the formula of the missing product in this cracking reaction: ${shownEq}`, boxes: [{ id: "v", label: "Formula:", answer: formula(missing) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${prettyFormula(missing)}`], explanation: `Carbon and hydrogen must balance: ${big} has ${p.n} C and ${2 * p.n + 2} H, so the missing product is ${f(missing)}.` },
          ethenes
            ? eqPart("b", "(b)", `${f(big)} is cracked into ${f(small)} and ethene, \\(\\mathrm{C_{2}H_{4}}\\), only. Write the balanced equation.`, [[1, big]], [[1, small], [ethenes, "C2H4"]], `${eqText([[1, big]], [[1, small], [ethenes, "C2H4"]])}: ${k} carbons go into ${ethenes} ethene molecules.`)
            : pickOne("b", "(b)", "Why is cracking useful?", "it makes shorter-chain alkanes for petrol, which are in high demand, and alkenes for making polymers", [["it makes longer-chain alkanes, which burn more cleanly", "Cracking breaks long chains into shorter ones."], ["it removes sulfur from crude oil", "That is desulfurisation, not cracking."], ["it turns alkenes into alkanes", "Cracking makes alkenes from alkanes."]], "There is more demand for short-chain alkanes (fuels) than crude oil supplies, and the alkenes made are used to make polymers and other chemicals.")
        ]
      };
    }
    const R = REFORM[p.r];
    if (p.v === 0) {
      return {
        stem: `In reforming, ${R.fromName} is converted into ${R.toName}, \\(\\mathrm{${R.to.replace(/(\d+)/g, "_{$1}")}}\\), and hydrogen.`,
        parts: [
          eqPart("a", "(a)", "Write the balanced equation for this reaction.", [[1, R.from]], [[1, R.to], [R.h2, "H2"]], `${eqText([[1, R.from]], [[1, R.to], [R.h2, "H2"]])}: the hydrogen atoms balance with ${R.h2} H₂.`),
          pickOne("b", "(b)", "Why are reformed (branched and cyclic) hydrocarbons added to petrol?", "they burn more smoothly, reducing knocking in the engine", [["they have higher boiling temperatures, so less evaporates", "Reforming doesn't aim to change volatility."], ["they produce no carbon dioxide when burned", "All hydrocarbons give CO₂ when they burn."], ["they are cheaper than straight-chain alkanes", "Reforming costs energy; the benefit is efficient combustion."]], "Branched and cyclic hydrocarbons burn more smoothly in the engine, so there is less pre-ignition (knocking); petrol needs them for a high octane number.")
        ]
      };
    }
    return {
      stem: "Bioethanol made by fermenting sugar cane is sometimes described as carbon neutral.",
      parts: [
        explain("a", "(a)", "Explain why bioethanol is not completely carbon neutral.", NEUTRAL, 2, "The carbon dioxide released when bioethanol burns was absorbed by the sugar cane in photosynthesis as it grew. But fossil fuels are burned for farming, transport, fertiliser and distillation, releasing extra carbon dioxide."),
        pickOne("b", "(b)", "Which is an advantage of using bioethanol rather than petrol?", "it is renewable", [["it releases no carbon dioxide when burned", "Bioethanol still releases CO₂ when it burns."], ["it doesn't need land to produce", "Growing the crops uses land that could grow food."], ["it releases more energy per gram", "Ethanol releases less energy per gram than petrol."]], "Bioethanol comes from crops that can be regrown, so it is renewable.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AK2 · Free radical substitution
// ---------------------------------------------------------------------------

const PAIRS: Array<{ rh: string; rhName: string; x: string; xName: string; r: string; rx: string; rxName: string; dimer: string; dimerName: string }> = [
  { rh: "CH4", rhName: "methane", x: "Cl", xName: "chlorine", r: "CH3", rx: "CH3Cl", rxName: "chloromethane", dimer: "C2H6", dimerName: "ethane" },
  { rh: "CH4", rhName: "methane", x: "Br", xName: "bromine", r: "CH3", rx: "CH3Br", rxName: "bromomethane", dimer: "C2H6", dimerName: "ethane" },
  { rh: "C2H6", rhName: "ethane", x: "Cl", xName: "chlorine", r: "C2H5", rx: "C2H5Cl", rxName: "chloroethane", dimer: "C4H10", dimerName: "butane" },
  { rh: "C2H6", rhName: "ethane", x: "Br", xName: "bromine", r: "C2H5", rx: "C2H5Br", rxName: "bromoethane", dimer: "C4H10", dimerName: "butane" },
  { rh: "CH3Cl", rhName: "chloromethane", x: "Cl", xName: "chlorine", r: "CH2Cl", rx: "CH2Cl2", rxName: "dichloromethane", dimer: "C2H4Cl2", dimerName: "1,2-dichloroethane" },
  { rh: "C3H8", rhName: "propane", x: "Cl", xName: "chlorine", r: "C3H7", rx: "C3H7Cl", rxName: "1-chloropropane", dimer: "C6H14", dimerName: "hexane" },
  { rh: "CH2Cl2", rhName: "dichloromethane", x: "Cl", xName: "chlorine", r: "CHCl2", rx: "CHCl3", rxName: "trichloromethane", dimer: "C2H2Cl4", dimerName: "1,1,2,2-tetrachloroethane" },
  { rh: "CH3Br", rhName: "bromomethane", x: "Br", xName: "bromine", r: "CH2Br", rx: "CH2Br2", rxName: "dibromomethane", dimer: "C2H4Br2", dimerName: "1,2-dibromoethane" },
  { rh: "C6H12", rhName: "cyclohexane", x: "Cl", xName: "chlorine", r: "C6H11", rx: "C6H11Cl", rxName: "chlorocyclohexane", dimer: "C12H22", dimerName: "bicyclohexyl" }
];
const rad = (s: string) => `${s}•`;

type AK2 = { k: number; v: number };

export const ak2: Pattern<AK2> = {
  pick(rng) {
    return { k: rng.int(0, PAIRS.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const P = PAIRS[p.k];
    const X2 = `${P.x}2`;
    const stem = `${P.rhName[0].toUpperCase() + P.rhName.slice(1)} reacts with ${P.xName} to form ${P.rxName} and hydrogen ${P.xName === "chlorine" ? "chloride" : "bromide"}, by free radical substitution.`;
    const init = eqPart("a", "(a)", "Write the equation for the initiation step.", [[1, X2]], [[2, rad(P.x)]], `${eqText([[1, X2]], [[2, rad(P.x)]])}: ultraviolet light breaks the ${P.x}–${P.x} bond homolytically, each atom keeping one electron.`, RADICAL_LABEL);
    const prop1 = (id: string, label: string) => eqPart(id, label, "Write the equation for the first propagation step.", [[1, rad(P.x)], [1, P.rh]], [[1, rad(P.r)], [1, `H${P.x}`]], `${eqText([[1, rad(P.x)], [1, P.rh]], [[1, rad(P.r)], [1, `H${P.x}`]])}: the halogen radical takes a hydrogen atom, leaving an organic radical.`, RADICAL_LABEL);
    const prop2 = (id: string, label: string) => eqPart(id, label, "Write the equation for the second propagation step.", [[1, rad(P.r)], [1, X2]], [[1, P.rx], [1, rad(P.x)]], `${eqText([[1, rad(P.r)], [1, X2]], [[1, P.rx], [1, rad(P.x)]])}: the product forms and a ${P.x}• radical is regenerated, so the chain continues.`, RADICAL_LABEL);
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          pickOne("a", "(a)", "What condition is needed?", "ultraviolet light", [["a nickel catalyst", "A nickel catalyst is used to add hydrogen to alkenes."], ["concentrated sulfuric acid", "That isn't needed; UV light starts the reaction."], ["heating under reflux with aqueous sodium hydroxide", "Those are the conditions for hydrolysing a halogenoalkane."]], `UV light provides the energy to break the ${P.x}–${P.x} bond into radicals.`),
          pickOne("b", "(b)", `What does the dot in ${f(rad(P.x))} represent?`, "an unpaired electron", [["a lone pair of electrons", "A radical has a single, unpaired electron."], ["a positive charge", "Radicals are uncharged."], ["a covalent bond", "The dot is one electron, not a shared pair."]], "A radical is a species with an unpaired electron, shown by the dot."),
          pickOne("c", "(c)", `What type of bond breaking happens when ${f(X2)} forms radicals?`, "homolytic fission", [["heterolytic fission", "In heterolytic fission one atom takes both electrons, forming ions."], ["electrophilic addition", "That is a mechanism for alkenes, not a type of bond breaking."], ["hydrolysis", "Hydrolysis is breaking a bond by reaction with water."]], "Each atom takes one electron from the bond: homolytic fission, making two radicals.")
        ]
      };
    }
    if (difficulty === "medium") {
      const extra = [
        pickOne("d", "(d)", "Why is this called a chain reaction?", "each propagation step regenerates a radical that continues the reaction", [["the product molecules form long chains", "The 'chain' is the repeating cycle of propagation steps."], ["the halogen molecules join in a chain", "Halogen molecules are split, not joined."], ["it only works with long-chain alkanes", "It works with methane too."]], `The ${P.x}• made in the second propagation step starts the first step again, so one initiation can lead to many product molecules.`),
        pickOne("d", "(d)", "What type of species attacks the alkane in the first propagation step?", "a free radical", [["an electrophile", "Electrophiles attack alkenes; here the attacking species is a radical."], ["a nucleophile", "Nucleophiles attack halogenoalkanes; here it is a radical."], ["a positive ion", "The halogen atom formed is uncharged, with an unpaired electron."]], `${f(rad(P.x))} is a radical: an atom with an unpaired electron.`),
        pickOne("d", "(d)", "Why is ultraviolet light needed to start the reaction?", `to provide the energy to break the ${P.x}–${P.x} bond homolytically`, [[`to break the C–H bonds in ${P.rhName}`, `The weaker ${P.x}–${P.x} bond is broken in initiation.`], ["to heat the mixture so the alkane boils", "UV supplies energy to break a bond, not heat to boil."], ["to act as a catalyst", "UV light isn't a catalyst; it starts the chain by making radicals."]], `UV light provides the energy to break ${f(X2)} into two ${f(rad(P.x))} radicals.`)
      ][p.v];
      return { stem, parts: [init, prop1("b", "(b)"), prop2("c", "(c)"), extra] };
    }
    const term = eqPart("b", "(b)", `Write an equation for a termination step that forms ${P.dimerName}.`, [[2, rad(P.r)]], [[1, P.dimer]], `${eqText([[2, rad(P.r)]], [[1, P.dimer]])}: two radicals join, removing radicals from the chain.`, RADICAL_LABEL);
    const why = p.v === 0
      ? pickOne("c", "(c)", `Why is free radical substitution a poor way to make pure ${P.rxName}?`, "further substitution and termination steps give a mixture of products", [["the reaction is too slow to be useful", "The reaction is fast in UV light; the problem is the mixture of products."], [`${P.rxName} decomposes in UV light`, "The issue is that other products form too."], ["the radicals are too stable to react", "Radicals are very reactive."]], `${P.x}• radicals can replace more hydrogen atoms in ${f(P.rx)}, and radicals can join in many ways, so a mixture forms that must be separated.`)
      : pickOne("c", "(c)", "Which of these is a termination step?", `${prettyFormula(rad(P.r))} + ${prettyFormula(rad(P.x))} → ${prettyFormula(P.rx)}`, [[`${prettyFormula(rad(P.x))} + ${prettyFormula(P.rh)} → ${prettyFormula(rad(P.r))} + ${prettyFormula(`H${P.x}`)}`, "That is propagation: a radical is still produced."], [`${prettyFormula(X2)} → 2${prettyFormula(rad(P.x))}`, "That is initiation: radicals are made."], [`${prettyFormula(rad(P.x))} + ${prettyFormula(P.rh)} → ${prettyFormula(P.rx)} + H•`, "H• is not formed in this mechanism."]], "In termination two radicals combine, so no radical is left.");
    return { stem, parts: [prop1("a", "(a)"), term, why] };
  }
};
