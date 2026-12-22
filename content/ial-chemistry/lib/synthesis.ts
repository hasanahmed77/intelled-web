// Organic synthesis: routes and Grignard reagents, identifying compounds, purification
// (pattern catalogue: content/ial-chemistry/analysis/patterns/organic-synthesis.md). Spec 5H, Unit 5.
import type { QuestionContent } from "@/features/content/template";
import type { ChemFormulaSpec, SelectSpec } from "@/features/marking/types";
import { calc, fmt, hashChoice, pickOne, plain, type Pattern } from "./common";
import { namePart } from "./organic-intro";

const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
const formula = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value });

// ---------------------------------------------------------------------------
// OS1 · Synthetic routes and Grignard reagents
// ---------------------------------------------------------------------------

const HALIDES: Array<[string, string, string, string, string]> = [
  // halogenoalkane, Grignard formula (spec), shown, R name stem, R carbons
  ["bromoethane", "CH3CH2MgBr", "CH₃CH₂MgBr", "ethyl", "2"],
  ["iodomethane", "CH3MgI", "CH₃MgI", "methyl", "1"],
  ["1-bromopropane", "CH3CH2CH2MgBr", "CH₃CH₂CH₂MgBr", "propyl", "3"],
  ["bromobenzene", "C6H5MgBr", "C₆H₅MgBr", "phenyl", "6"],
  ["1-chlorobutane", "CH3CH2CH2CH2MgCl", "CH₃CH₂CH₂CH₂MgCl", "butyl", "4"]
];
const TARGET: Record<string, Array<[string, string]>> = {
  // Grignard R → [reagent, product]
  ethyl: [["carbon dioxide", "propanoic acid"], ["methanal", "propan-1-ol"], ["ethanal", "butan-2-ol"], ["propanone", "2-methylbutan-2-ol"]],
  methyl: [["carbon dioxide", "ethanoic acid"], ["methanal", "ethanol"], ["ethanal", "propan-2-ol"], ["propanone", "2-methylpropan-2-ol"]],
  propyl: [["carbon dioxide", "butanoic acid"], ["methanal", "butan-1-ol"], ["ethanal", "pentan-2-ol"], ["propanone", "2-methylpentan-2-ol"]],
  phenyl: [["carbon dioxide", "benzoic acid"], ["methanal", "phenylmethanol"], ["ethanal", "1-phenylethanol"], ["propanone", "2-phenylpropan-2-ol"]],
  butyl: [["carbon dioxide", "pentanoic acid"], ["methanal", "pentan-1-ol"], ["ethanal", "hexan-2-ol"], ["propanone", "2-methylhexan-2-ol"]]
};
const KIND = ["a carboxylic acid", "a primary alcohol", "a secondary alcohol", "a tertiary alcohol"];
const STEP_REAG: Array<[string, string, string]> = [
  ["bromoethane", "propanenitrile", "potassium cyanide in ethanol, heated under reflux"],
  ["propanenitrile", "propanoic acid", "dilute hydrochloric acid, heated under reflux"],
  ["propan-1-ol", "propanoic acid", "acidified potassium dichromate(VI), heated under reflux"],
  ["propanoic acid", "propan-1-ol", "lithium tetrahydridoaluminate(III) in dry ether"],
  ["methylbenzene", "benzoic acid", "alkaline potassium manganate(VII), heated under reflux, then acidify"],
  ["propanoic acid", "propanoyl chloride", "phosphorus(V) chloride"]
];

type OS1 = { h: number; t: number; s: number; y1: number; y2: number };

export const os1: Pattern<OS1> = {
  pick(rng) {
    return { h: rng.int(0, HALIDES.length - 1), t: rng.int(0, 3), s: rng.int(0, STEP_REAG.length - 1), y1: rng.int(55, 90), y2: rng.int(50, 90) };
  },
  build(p, difficulty): QuestionContent {
    const [hal, spec, shown, r] = HALIDES[p.h];
    const [reagent, product] = TARGET[r][p.t];
    if (difficulty === "easy") {
      return {
        stem: `A Grignard reagent is made from ${hal} and magnesium.`,
        parts: [
          { id: "a", label: "(a)", stem: "Give the formula of the Grignard reagent.", boxes: [{ id: "f", label: "Formula:", answer: formula(spec) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${shown}`], explanation: `Mg inserts between the carbon and the halogen: ${shown}.` },
          pickOne("b", "(b)", "Which condition is essential?", "dry ether (no water present)", [["aqueous ethanol", "Water destroys Grignard reagents."], ["dilute acid", "Acid is added only after the Grignard has reacted."], ["UV light", "Magnesium reacts with the halogenoalkane in dry ether."]], "Grignard reagents react with water, so dry ether is the solvent.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${shown} is used to make ${KIND[p.t]}.`,
        parts: [
          pickOne("a", "(a)", `Which compound reacts with ${shown} (followed by dilute acid) to give ${KIND[p.t]}?`, reagent, TARGET[r].filter(([x]) => x !== reagent).map(([x, y]) => [x, `That gives ${y}.`] as [string, string]), `${reagent[0].toUpperCase() + reagent.slice(1)} gives ${product}.`),
          namePart("b", "(b)", "Name the product.", product, `The Grignard R group adds to the carbon of ${reagent}: ${product}.`)
        ]
      };
    }
    const [from, to, cond] = STEP_REAG[p.s];
    const overall = (p.y1 * p.y2) / 100;
    return {
      stem: `A two-step synthesis has yields of ${p.y1}% and ${p.y2}%.`,
      parts: [
        calc("a", "(a)", "Calculate the overall percentage yield. Give your answer to three significant figures.", { label: "Overall yield / %:", answer: { ...plain(overall), accuracy: { kind: "sf", sf: 3 } }, errors: [{ match: { ...plain((p.y1 + p.y2) / 2), accuracy: { kind: "sf", sf: 3 } }, feedback: "Multiply the fractional yields; don't average them." }] }, 1, [`B1 ${sg(overall)}%`], `${p.y1}% × ${p.y2}% = ${sg(overall)}%.`),
        pickOne("b", "(b)", `Which reagents and conditions convert ${from} into ${to}?`, cond, STEP_REAG.filter((x) => x[2] !== cond).slice(0, 3).map((x) => [x[2], `That converts ${x[0]} into ${x[1]}.`] as [string, string]), `${from} → ${to}: ${cond}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// OS2 · Identifying compounds from data
// ---------------------------------------------------------------------------

const COMB: Array<[string, string, number, number, number]> = [
  // compound name (hidden), empirical formula spec, C, H, O by mass %
  ["ethanoic acid", "CH2O", 40.0, 6.7, 53.3],
  ["ethyl ethanoate", "C2H4O", 54.5, 9.1, 36.4],
  ["propan-1-ol", "C3H8O", 60.0, 13.3, 26.7],
  ["propanoic acid", "C3H6O2", 48.6, 8.1, 43.2],
  ["butane-1,4-diol", "C2H5O", 53.3, 11.1, 35.6],
  ["pentan-2-one", "C5H10O", 69.8, 11.6, 18.6],
  ["propanone", "C3H6O", 62.1, 10.3, 27.6],
  ["ethanol", "C2H6O", 52.2, 13.0, 34.8],
  ["butan-1-ol", "C4H10O", 64.9, 13.5, 21.6]
];
const sub = (f: string) => f.replace(/\d+/g, (d) => [...d].map((c) => "₀₁₂₃₄₅₆₇₈₉"[+c]).join(""));
const scale = (f: string, k: number) => f.replace(/([A-Z][a-z]?)(\d*)/g, (_, el: string, n: string) => `${el}${(Number(n || 1) * k === 1 ? "" : Number(n || 1) * k)}`);
const efMr = (f: string) => [...f.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((t, [, el, n]) => t + ({ C: 12, H: 1, O: 16 } as Record<string, number>)[el] * Number(n || 1), 0);
const PAIRS: Array<[string, string, string, Array<[string, string]>]> = [
  ["propanoic acid", "methyl ethanoate", "a broad O–H absorption at 3300–2500 cm⁻¹ (only the acid)", [["C=O at about 1700–1750 cm⁻¹", "Both have C=O."], ["C–H at about 2900 cm⁻¹", "Both have C–H."], ["C–O at about 1200 cm⁻¹", "Both have C–O."]]],
  ["propanal", "propanone", "Tollens' reagent gives a silver mirror (only propanal)", [["2,4-DNPH gives an orange precipitate", "Both are carbonyls."], ["the C=O absorption in the IR", "Both have C=O."], ["the molecular ion at m/z = 58", "Both have Mr 58."]]],
  ["propan-1-ol", "propan-2-ol", "the low-resolution ¹H NMR shows four peaks (propan-1-ol) or three (propan-2-ol)", [["the broad O–H in the IR", "Both have O–H."], ["the molecular ion at m/z = 60", "Both have Mr 60."], ["acidified dichromate turns green", "Both are oxidised."]]],
  ["butan-2-ol", "2-methylpropan-2-ol", "acidified dichromate turns green with butan-2-ol only", [["the broad O–H in the IR", "Both have O–H."], ["the molecular ion at m/z = 74", "Both have Mr 74."], ["reaction with sodium gives bubbles", "Both are alcohols."]]],
  ["ethanoic acid", "ethanol", "sodium carbonate gives bubbles of CO₂ with ethanoic acid only", [["sodium gives bubbles", "Both react with sodium."], ["a broad O–H absorption", "Both have O–H."], ["they are both soluble in water", "That doesn't distinguish them."]]]
];

type OS2 = { c: number; m: number; k: number; g: number };

export const os2: Pattern<OS2> = {
  pick(rng) {
    return { c: rng.int(0, COMB.length - 1), m: rng.pick([1, 2]), k: rng.int(0, PAIRS.length - 1), g: rng.pick([0, 0, 1.5, 2.0, 2.5, 3.0, 4.0]) };
  },
  accept(p, difficulty) {
    if (difficulty !== "easy") return true;
    // saturated formulae can't be doubled; C₂H₅O isn't a molecule on its own
    const ef = COMB[p.c][1];
    if (["C3H8O", "C2H6O", "C4H10O"].includes(ef)) return p.m === 1;
    if (ef === "C2H5O") return p.m === 2;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [, ef, c, h, o] = COMB[p.c];
      const [vc, vh, vo] = [c, h, o].map((x) => (p.g ? Number(sg((x * p.g) / 100)) : x));
      return {
        stem: `${p.g ? `A ${p.g.toFixed(2)} g sample of an organic compound contains ${sg((c * p.g) / 100)} g carbon, ${sg((h * p.g) / 100)} g hydrogen and ${sg((o * p.g) / 100)} g oxygen.` : `An organic compound contains, by mass, ${c.toFixed(1)}% carbon, ${h.toFixed(1)}% hydrogen and ${o.toFixed(1)}% oxygen.`} [\\(A_r\\): H = 1.0, C = 12.0, O = 16.0]`,
        parts: [
          { id: "a", label: "(a)", stem: "Find the empirical formula.", boxes: [{ id: "f", label: "Empirical formula:", answer: formula(ef) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 divide each ${p.g ? "mass" : "percentage"} by its A_r and find the simplest ratio`, `A1 ${sub(ef)}`], explanation: `C: ${sg(vc)} ÷ 12.0 = ${sg(vc / 12)}; H: ${sg(vh)} ÷ 1.0 = ${sg(vh)}; O: ${sg(vo)} ÷ 16.0 = ${sg(vo / 16)}. Divide by the smallest: ${sub(ef)}.` },
          { id: "b", label: "(b)", stem: `The molecular ion peak in its mass spectrum is at m/z = ${efMr(ef) * p.m}. Give the molecular formula.`, boxes: [{ id: "f", label: "Molecular formula:", answer: formula(scale(ef, p.m)) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${sub(scale(ef, p.m))}`], explanation: `The empirical formula mass is ${efMr(ef)}; ${efMr(ef) * p.m} ÷ ${efMr(ef)} = ${p.m}, so the molecular formula is ${sub(scale(ef, p.m))}.` }
        ]
      };
    }
    const [a, b, right, wrong] = PAIRS[p.k];
    if (difficulty === "medium") {
      return { stem: `A sample is either ${a} or ${b}.`, parts: [hashChoice("a", "(a)", "Which observation or data tells them apart?", right, wrong, `${right[0].toUpperCase() + right.slice(1)}.`)] };
    }
    const sel: SelectSpec = {
      type: "select",
      options: [
        { id: "dnph", text: "orange precipitate with 2,4-DNPH" },
        { id: "tollens", text: "silver mirror with Tollens' reagent" },
        { id: "carb", text: "effervescence with sodium carbonate" },
        { id: "dichrom", text: "orange to green with acidified dichromate(VI)" },
        { id: "iodo", text: "yellow precipitate with iodine in alkali" }
      ],
      answers: (
        {
          propanal: ["dnph", "tollens", "dichrom"],
          propanone: ["dnph", "iodo"],
          butanone: ["dnph", "iodo"],
          ethanal: ["dnph", "tollens", "dichrom", "iodo"],
          "propanoic acid": ["carb"],
          "propan-2-ol": ["dichrom", "iodo"],
          "2-methylpropan-2-ol": [] as string[]
        } as Record<string, string[]>
      )[["propanal", "propanone", "butanone", "ethanal", "propanoic acid", "propan-2-ol"][(p.c + p.k) % 6]]
    };
    const cmpd = ["propanal", "propanone", "butanone", "ethanal", "propanoic acid", "propan-2-ol"][(p.c + p.k) % 6];
    return {
      stem: `A compound is identified as ${cmpd}.`,
      parts: [
        { id: "a", label: "(a)", stem: `Select every positive test result ${cmpd} gives.`, boxes: [{ id: "s", label: "Results:", answer: sel }], rule: sel.answers.length > 1 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: sel.answers.length - 1, marks: 1 }] } : { kind: "all", marks: 1 }, markScheme: [`${sel.answers.length > 1 ? "2 marks" : "B1"} for: ${sel.options.filter((o) => sel.answers.includes(o.id)).map((o) => o.text).join("; ")} (score = right ticks − wrong ticks)`, ...(sel.answers.length > 1 ? ["1 mark for a score one less"] : [])], explanation: `${cmpd[0].toUpperCase() + cmpd.slice(1)}: ${sel.options.filter((o) => sel.answers.includes(o.id)).map((o) => o.text).join("; ")}. Carbonyls give 2,4-DNPH precipitates; aldehydes reduce Tollens'; primary and secondary alcohols and aldehydes are oxidised by dichromate; CH₃CO– or CH₃CH(OH)– groups give iodoform.` },
        hashChoice("b", "(b)", `How could ${a} be told apart from ${b}?`, right, wrong, `${right[0].toUpperCase() + right.slice(1)}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// OS3 · Purification
// ---------------------------------------------------------------------------

const PURE: Array<[string, string, Array<[string, string]>, string]> = [
  ["Which property must a solvent used for solvent extraction from an aqueous mixture have?", "it is immiscible with water and the product is more soluble in it", [["it mixes completely with water", "The layers must separate."], ["it has a higher boiling temperature than the product", "It should have a low boiling temperature to remove it easily."], ["it reacts with the product", "It must not react."]], "The solvent must form a separate layer and dissolve the product well."],
  ["In recrystallisation, why is the minimum volume of hot solvent used?", "so the solution is saturated and as much product as possible crystallises on cooling", [["to stop the impurities dissolving", "Soluble impurities should stay dissolved."], ["so the solvent boils off quickly", "The aim is a saturated hot solution."], ["to make the crystals larger", "It's about recovering as much product as possible."]], "Excess solvent would keep more product dissolved when cold."],
  ["In recrystallisation, why is the hot solution filtered?", "to remove insoluble impurities", [["to remove soluble impurities", "Soluble impurities stay in the filtrate when it is cooled."], ["to collect the crystals", "Crystals are collected by filtering the cold mixture."], ["to cool the solution quickly", "Hot filtration removes insoluble solids."]], "Insoluble impurities stay on the filter paper; the product stays dissolved."],
  ["Why are the crystals washed with a little cold solvent?", "to remove soluble impurities on the surface without dissolving much product", [["to dissolve the crystals", "Cold solvent dissolves little product."], ["to dry the crystals", "Washing removes impurities; drying is separate."], ["to remove insoluble impurities", "Those were removed by hot filtration."]], "Cold solvent rinses away the impure solution left on the crystals."],
  ["How does the melting temperature show that a solid is pure?", "it melts sharply at the value in the data book", [["it melts over a wide range", "Impurities widen the range and lower it."], ["it melts above the data book value", "Impurities lower the melting temperature."], ["it doesn't melt", "A pure solid has a sharp melting temperature."]], "A pure solid melts sharply at its known value."],
  ["Why is a 2,4-DNPH derivative used to identify a carbonyl compound?", "the derivative is a solid whose melting temperature can be compared with known values", [["it gives a different colour for each compound", "All are yellow-orange; melting temperatures differ."], ["it turns the carbonyl into an alcohol", "It forms a hydrazone derivative."], ["it shows whether the compound is an aldehyde or ketone", "Tollens' does that; the derivative identifies the specific compound."]], "Purified derivative crystals are identified by their melting temperature."]
];

type OS3 = { a: number; b: number };

export const os3: Pattern<OS3> = {
  pick(rng) {
    return { a: rng.int(0, PURE.length - 1), b: rng.int(0, PURE.length - 1) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => pickOne(id, label, PURE[i][0], PURE[i][1], PURE[i][2], PURE[i][3]);
    if (difficulty === "easy") return { stem: "Organic products are purified before they are identified.", parts: [q("a", "(a)", p.a)] };
    if (difficulty === "medium") return { stem: "An impure organic solid is purified by recrystallisation.", parts: [q("a", "(a)", p.a), q("b", "(b)", p.b)] };
    return {
      stem: "An unknown carbonyl compound is reacted with 2,4-DNPH, and the orange precipitate is collected and purified.",
      parts: [
        { id: "a", label: "(a)", stem: "Put the steps in order (1 = first).", boxes: [{ id: "o", label: "Order:", answer: { type: "order", items: [{ id: "dissolve", text: "dissolve in the minimum volume of hot solvent" }, { id: "dry", text: "dry the crystals and measure the melting temperature" }, { id: "filter", text: "filter hot, then cool to crystallise" }, { id: "collect", text: "collect the crystals by suction filtration and wash with cold solvent" }], answer: ["dissolve", "filter", "collect", "dry"] } }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }, markScheme: ["2 marks for: dissolve hot, filter hot and cool, collect and wash, dry and measure melting temperature", "1 mark for at least two in the right place"], explanation: "Recrystallise, then compare the derivative's melting temperature with data." },
        q("b", "(b)", p.a === 5 ? p.b : 5)
      ]
    };
  }
};
