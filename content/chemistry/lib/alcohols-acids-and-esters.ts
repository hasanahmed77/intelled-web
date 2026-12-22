// Alcohols, carboxylic acids and esters (pattern catalogue: content/chemistry/analysis/patterns/alcohols-acids-and-esters.md).
// Spec 4F–4H (C), Paper 2 only.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, WordEquationSpec } from "@/features/marking/types";
import { cap, explain, pickOne, tickOne, type Pattern, type Point } from "./common";

const comp = (f: string, accept: string[] = []): ChemFormulaSpec => ({ type: "chem-formula", value: f, match: "composition", ...(accept.length ? { accept } : {}) });
const sub = (f: string) => f.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);

// ---------------------------------------------------------------------------
// AL1 · Alcohols
// ---------------------------------------------------------------------------

const METHODS: Array<[string, string, string]> = [
  ["a temperature of about 30 °C", "fermentation", ""],
  ["yeast", "fermentation", ""],
  ["no oxygen (anaerobic)", "fermentation", ""],
  ["a temperature of about 300 °C", "hydration of ethene", ""],
  ["a pressure of about 60–70 atm", "hydration of ethene", ""],
  ["a phosphoric acid catalyst", "hydration of ethene", ""],
  ["a renewable raw material (sugar)", "fermentation", ""],
  ["a raw material from crude oil", "hydration of ethene", ""]
];
export const FERMENT_TEMP: Point[] = [
  { id: "slow", text: "Below about 30 °C the reaction is too slow", accept: [["low*|cold|cool|below", "slow*"]] },
  { id: "denature", text: "Above about 40 °C the enzymes in the yeast are denatured", accept: [["enzyme*|yeast", "denatur*|destroy*|damage*|killed|kill*|die*|stop working"]], reject: [["enzyme* die|enzyme* are killed|enzyme* is killed"]] }
];
export const AIR_OUT: Point[] = [
  { id: "acid", text: "Oxygen would oxidise the ethanol to ethanoic acid (vinegar)", accept: [["oxidi*|oxidis*|turn* into|turns into|form*|becomes|convert*", "ethanoic acid|acid|vinegar"], ["oxidi*|oxidis*|turn* into|turns into|turn|form*|becomes|become|convert*", "ethanoic acid|acid|vinegar", "not|doesn't|don't|stop*|prevent*|no"]] }
];

type AL1 = { rows: number[]; v: number; w: number };

export const al1: Pattern<AL1> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), v: rng.int(0, 2), w: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => METHODS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Ethanol is made by fermentation or by the hydration of ethene. Tick one box in each row to show which method it describes.", ["fermentation", "hydration of ethene"], p.rows.map((k) => [METHODS[k][0], METHODS[k][1]] as [string, string]), 2, "Fermentation: sugar with yeast at about 30 °C, no oxygen. Hydration: ethene (from crude oil) with steam at 300 °C, 60–70 atm and a phosphoric acid catalyst.");
    const oxid = [
      pickOne("b", "(b)", "Ethanol is warmed with acidified potassium dichromate(VI). What colour change is seen?", "orange to green", [["green to orange", "The dichromate is reduced: orange to green."], ["purple to colourless", "That is manganate(VII)."], ["orange to colourless", "That is bromine water with an alkene."]], "Dichromate(VI) is orange; it is reduced to green chromium(III) as ethanol is oxidised."),
      pickOne("b", "(b)", "Ethanol is oxidised by acidified potassium dichromate(VI). What does it form?", "ethanoic acid", [["ethene", "Ethene forms by dehydration, not oxidation."], ["ethane", "Oxidation adds oxygen; ethane has none."], ["ethyl ethanoate", "That forms when ethanol reacts with ethanoic acid."]], "Ethanol is oxidised to ethanoic acid."),
      pickOne("b", "(b)", "What forms when ethanol is left open to the air with microbes present?", "ethanoic acid (vinegar)", [["ethene", "Ethene forms by dehydration."], ["carbon monoxide", "Microbes oxidise ethanol to ethanoic acid."], ["sugar", "Fermentation goes the other way: sugar to ethanol."]], "Microbial oxidation turns ethanol into ethanoic acid: wine goes sour.")
    ][p.v];
    if (difficulty === "easy") return { stem: "This question is about ethanol.", parts: [table, oxid] };
    const why = p.w === 0 ? explain("b", "(b)", "Fermentation is done at about 30 °C. Explain why the temperature must not be much lower or much higher.", FERMENT_TEMP, 2, "Lower: the reaction is too slow. Higher: the enzymes in the yeast are denatured.") : explain("b", "(b)", "Explain why air must be kept out of a fermentation vessel.", AIR_OUT, 1, "Oxygen would let microbes oxidise the ethanol to ethanoic acid.");
    if (difficulty === "medium") return { stem: "This question is about making ethanol.", parts: [table, why] };
    const ferm: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: p.v === 0 ? "Write the word equation for fermentation of glucose." : "Write the word equation for the hydration of ethene.",
      boxes: [{ id: "eq", label: "Word equation:", answer: (p.v === 0 ? { type: "word-equation", reactants: [["glucose"]], products: [["ethanol"], ["carbon dioxide"]] } : { type: "word-equation", reactants: [["ethene"], ["steam", "water"]], products: [["ethanol"]] }) satisfies WordEquationSpec }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["B1 reactants", "B1 products", p.v === 0 ? "glucose → ethanol + carbon dioxide" : "ethene + steam → ethanol"],
      explanation: p.v === 0 ? "glucose → ethanol + carbon dioxide" : "ethene + steam → ethanol"
    };
    return { stem: "This question is about making ethanol.", parts: [{ ...why, id: "a", label: "(a)" }, oxid, ferm] };
  }
};

// ---------------------------------------------------------------------------
// AL2 · Carboxylic acids
// ---------------------------------------------------------------------------

const ACIDS = [
  { name: "methanoic acid", f: "HCOOH", salt: "methanoate", n: 1 },
  { name: "ethanoic acid", f: "CH3COOH", salt: "ethanoate", n: 2 },
  { name: "propanoic acid", f: "CH3CH2COOH", salt: "propanoate", n: 3 }
];
const PARTNERS = [
  { name: "magnesium", metal: "magnesium", products: (s: string) => [[`magnesium ${s}`], ["hydrogen"]], see: "fizzing (bubbles of hydrogen) and the magnesium disappears" },
  { name: "sodium carbonate", metal: "sodium", products: (s: string) => [[`sodium ${s}`], ["water"], ["carbon dioxide"]], see: "fizzing (bubbles of carbon dioxide)" },
  { name: "calcium carbonate", metal: "calcium", products: (s: string) => [[`calcium ${s}`], ["water"], ["carbon dioxide"]], see: "fizzing (bubbles of carbon dioxide) and the solid disappears" },
  { name: "sodium hydroxide", metal: "sodium", products: (s: string) => [[`sodium ${s}`], ["water"]], see: "no visible change (the solution warms up)" },
  { name: "zinc", metal: "zinc", products: (s: string) => [[`zinc ${s}`], ["hydrogen"]], see: "fizzing (bubbles of hydrogen)" }
];

type AL2 = { a: number; r: number; v: number };

export const al2: Pattern<AL2> = {
  pick(rng) {
    return { a: rng.int(0, 2), r: rng.int(0, PARTNERS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const A = ACIDS[p.a];
    const R = PARTNERS[p.r];
    const fg = pickOne("a", "(a)", "What is the functional group of the carboxylic acids?", "–COOH", [["–OH", "That is the alcohol functional group."], ["C=C", "That is the alkene functional group."], ["–COO– between two carbon chains", "That is the ester link."]], "Carboxylic acids contain the –COOH group.");
    const salt = pickOne("b", "(b)", `${cap(A.name)} reacts with ${R.name}. Which salt forms?`, `${R.metal} ${A.salt}`, [[`${R.metal} ${A.name.replace(/ acid$/, "ide")}`, `The salt of ${A.name} is a ${A.salt}.`], [`${R.metal} ${ACIDS[(p.a + 1) % 3].salt}`, `That is the salt of ${ACIDS[(p.a + 1) % 3].name}.`], [`${R.metal} carbonate`, "The salt is named after the acid."]], `${cap(A.name)} forms ${A.salt}s: ${R.metal} ${A.salt}.`);
    if (difficulty === "easy") return { stem: "This question is about carboxylic acids.", parts: [fg, salt] };
    const see = pickOne("b", "(b)", `What is seen when ${A.name} is added to ${R.name}?`, R.see, PARTNERS.filter((x) => x.see !== R.see).slice(0, 3).map((x) => [x.see, `That is what you see with ${x.name}.`] as [string, string]), `${cap(R.see)}.`);
    const formula: QuestionPart = { id: "a", label: "(a)", stem: `Give the formula of ${A.name}.`, boxes: [{ id: "f", label: "Formula:", answer: comp(A.f, A.n === 2 ? ["C2H4O2", "CH3CO2H"] : []) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(A.f)}`], explanation: `${cap(A.name)}: ${sub(A.f)}.` };
    if (difficulty === "medium") return { stem: "This question is about carboxylic acids.", parts: [p.v === 0 ? fg : formula, see] };
    const products = R.products(A.salt);
    const eq: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `Write the word equation for the reaction of ${A.name} with ${R.name}.`,
      boxes: [{ id: "eq", label: "Word equation:", answer: { type: "word-equation", reactants: [[A.name], [R.name]], products } satisfies WordEquationSpec }],
      rule: { kind: "regions", box: "eq", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["B1 reactants", "B1 products", `${A.name} + ${R.name} → ${products.map((x) => x[0]).join(" + ")}`],
      explanation: `${A.name} + ${R.name} → ${products.map((x) => x[0]).join(" + ")}`
    };
    return { stem: "This question is about carboxylic acids.", parts: [formula, eq, { ...see, id: "c", label: "(c)" }] };
  }
};

// ---------------------------------------------------------------------------
// AL3 · Esters
// ---------------------------------------------------------------------------

const ALCS = [{ name: "methanol", stem: "methyl", n: 1 }, { name: "ethanol", stem: "ethyl", n: 2 }, { name: "propanol", stem: "propyl", n: 3 }];
const ACS = [{ name: "methanoic acid", stem: "methanoate", n: 1 }, { name: "ethanoic acid", stem: "ethanoate", n: 2 }, { name: "propanoic acid", stem: "propanoate", n: 3 }];
const esterFormula = (alc: number, acid: number) => {
  const r = acid === 1 ? "H" : acid === 2 ? "CH3" : "CH3CH2";
  const rp = alc === 1 ? "CH3" : alc === 2 ? "CH2CH3" : "CH2CH2CH3";
  return `${r}COO${rp}`;
};
/** The ways students write an ester: RCOOR', RCO2R', with C2H5 or C3H7, written from either end, or the molecular formula. */
export function esterForms(alc: number, acid: number): string[] {
  const rs = acid === 1 ? ["H"] : acid === 2 ? ["CH3"] : ["CH3CH2", "C2H5"];
  const rps = alc === 1 ? ["CH3"] : alc === 2 ? ["CH2CH3", "C2H5"] : ["CH2CH2CH3", "C3H7"];
  const back = alc === 1 ? ["CH3"] : alc === 2 ? ["CH3CH2", "C2H5"] : ["CH3CH2CH2", "C3H7"];
  const c = alc + acid;
  const out = new Set<string>([`C${c}H${2 * c}O2`]);
  for (const r of rs) for (const rp of rps) for (const link of ["COO", "CO2"]) out.add(`${r}${link}${rp}`);
  for (const b of back) for (const r of rs) out.add(`${b}OOC${r}`);
  out.delete(esterFormula(alc, acid));
  return [...out];
}
export const ESTER_METHOD: Point[] = [
  { id: "mix", text: "Mix the alcohol and the carboxylic acid", accept: [["mix*|add*|combine*|react*|warm*|heat*", "alcohol|ethanol|methanol|propanol", "acid"]] },
  { id: "catalyst", text: "Add a few drops of concentrated sulfuric acid as a catalyst", accept: [["sulfuric|sulphuric|h2so4|catalyst"]] },
  { id: "warm", text: "Warm the mixture (in a water bath)", accept: [["warm*|heat*|water bath|reflux*"]] },
  { id: "smell", text: "Pour into water (sodium carbonate solution) and smell the fruity ester", accept: [["fruit*|sweet|smell*|odour|pour* into water|sodium carbonate|layer"]] }
];

type AL3 = { alc: number; acid: number; v: number };

export const al3: Pattern<AL3> = {
  pick(rng) {
    return { alc: rng.int(0, 2), acid: rng.int(0, 2), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const alc = ALCS[p.alc];
    const ac = ACS[p.acid];
    const name = `${alc.stem} ${ac.stem}`;
    const wrongs: Array<[string, string]> = [
      [`${ac.stem.replace(/oate$/, "yl")} ${alc.name.replace(/ol$/, "oate")}`, "The alcohol part comes first, as -yl; the acid part ends -oate."],
      [`${alc.stem} ${ACS[(p.acid + 1) % 3].stem}`, `The acid is ${ac.name}, so the second word is ${ac.stem}.`],
      [`${ALCS[(p.alc + 1) % 3].stem} ${ac.stem}`, `The alcohol is ${alc.name}, so the first word is ${alc.stem}.`]
    ];
    const naming = pickOne("a", "(a)", `${cap(alc.name)} reacts with ${ac.name}. Name the ester formed.`, name, wrongs.filter(([w]) => w !== name), `The alcohol gives the -yl part and the acid gives the -oate part: ${name}.`);
    const use = pickOne("b", "(b)", "Give a use of esters.", "flavourings and perfumes", [["fuels for cars", "Esters are used for their fruity smells."], ["fertilisers", "Fertilisers are ammonium salts and nitrates."], ["making steel", "Esters are used in flavourings and perfumes."]], "Esters have sweet, fruity smells: they are used in flavourings and perfumes.");
    const other = pickOne("b", "(b)", "Which other product forms when an ester is made?", "water", [["hydrogen", "The acid and alcohol join and lose water."], ["carbon dioxide", "No carbon dioxide forms."], ["oxygen", "Water is the only other product."]], "Alcohol + carboxylic acid ⇌ ester + water.");
    if (difficulty === "easy") return { stem: "This question is about esters.", parts: [naming, p.v === 0 ? use : other] };
    const f = esterFormula(alc.n, ac.n);
    const formula: QuestionPart = { id: "b", label: "(b)", stem: `Give the formula of ${name}.`, boxes: [{ id: "f", label: "Formula:", answer: { type: "chem-formula", value: f, accept: esterForms(alc.n, ac.n) } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(f)} (any correct formula)`], explanation: `${cap(name)} is ${sub(f)}.` };
    if (difficulty === "medium") return { stem: "This question is about esters.", parts: [naming, formula] };
    return { stem: `A student makes ${name} in the laboratory.`, parts: [explain("a", "(a)", `Describe how the student can make a small sample of ${name}.`, ESTER_METHOD, 3, `Mix ${alc.name} with ${ac.name}, add a few drops of concentrated sulfuric acid as a catalyst, warm in a water bath, then pour into water and smell the fruity ester.`), formula, p.v === 0 ? { ...use, id: "c", label: "(c)" } : { ...other, id: "c", label: "(c)" }] };
  }
};
