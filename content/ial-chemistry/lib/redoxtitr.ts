// Redox titrations (pattern catalogue: content/ial-chemistry/analysis/patterns/redox-titrations.md). Spec 5B, Unit 5.
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, fmt, perr, pickOne, plain, type Pattern } from "./common";

const rel = (v: number, r = 0.01): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v * (1 - r), max: v * (1 + r) } });
const tex = (v: number, sf = 3) => {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return e >= -2 && e <= 3 ? fmt(v, sf) : `${(v / 10 ** e).toFixed(sf - 1)} \\(\\times 10^{${e}}\\)`;
};
/** Significant figures with trailing zeros kept (0.0200, 12.0). */
const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};

type RT1 = { c: number; v: number; m: number; k: number; x: number };

const OXIDANTS: Array<{ name: string; ratio: number; what: string; eq: string }> = [
  { name: "potassium iodate(V), KIO₃", ratio: 6, what: "IO₃⁻", eq: "IO₃⁻ + 5I⁻ + 6H⁺ → 3I₂ + 3H₂O, then I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻ (1 IO₃⁻ : 6 S₂O₃²⁻)" },
  { name: "copper(II) sulfate", ratio: 1, what: "Cu²⁺", eq: "2Cu²⁺ + 4I⁻ → 2CuI + I₂, then I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻ (1 Cu²⁺ : 1 S₂O₃²⁻)" },
  { name: "potassium dichromate(VI)", ratio: 6, what: "Cr₂O₇²⁻", eq: "Cr₂O₇²⁻ + 6I⁻ + 14H⁺ → 2Cr³⁺ + 3I₂ + 7H₂O, then I₂ + 2S₂O₃²⁻ → … (1 Cr₂O₇²⁻ : 6 S₂O₃²⁻)" },
  { name: "hydrogen peroxide", ratio: 2, what: "H₂O₂", eq: "H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O, then I₂ + 2S₂O₃²⁻ → … (1 H₂O₂ : 2 S₂O₃²⁻)" }
];
const MN: Array<{ name: string; ratio: number; what: string; eq: string; M: number }> = [
  { name: "iron(II) ions", ratio: 5, what: "Fe²⁺", eq: "MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺", M: 55.8 },
  { name: "ethanedioate ions", ratio: 2.5, what: "C₂O₄²⁻", eq: "2MnO₄⁻ + 16H⁺ + 5C₂O₄²⁻ → 2Mn²⁺ + 8H₂O + 10CO₂", M: 88.0 },
  { name: "hydrogen peroxide", ratio: 2.5, what: "H₂O₂", eq: "2MnO₄⁻ + 6H⁺ + 5H₂O₂ → 2Mn²⁺ + 8H₂O + 5O₂", M: 34.0 }
];

export const rt1: Pattern<RT1> = {
  pick(rng) {
    return { c: rng.pick([0.0100, 0.0150, 0.0200, 0.0250, 0.100, 0.120]), v: rng.int(180, 290) / 10, m: rng.int(100, 400) / 100, k: rng.int(0, 3), x: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const O = OXIDANTS[p.k];
      const c = p.c >= 0.1 ? p.c : p.c * 10;
      const nT = (p.v * c) / 1000;
      const nI = nT / 2;
      const nO = nT / O.ratio;
      return {
        stem: `25.0 cm\\(^3\\) of a solution of ${O.name} is added to excess acidified potassium iodide. The iodine formed needs ${p.v.toFixed(1)} cm\\(^3\\) of ${sg(c, 3)} mol dm\\(^{-3}\\) sodium thiosulfate. ${O.eq}.`,
        parts: [calc("a", "(a)", `Calculate the concentration of ${O.what}, in mol dm\\(^{-3}\\). Give your answer to three significant figures.`, { label: "Concentration:", answer: rel(nO / 0.025), errors: perr(nO / 0.025, [[nI / 0.025, `Use the overall ratio 1 ${O.what} : ${O.ratio} S₂O₃²⁻.`], [nT / 0.025, `Use the ratio 1 ${O.what} : ${O.ratio} S₂O₃²⁻.`]]) }, 3, [`M1 moles S₂O₃²⁻ = ${tex(nT)}`, `M1 moles ${O.what} = ÷ ${O.ratio} = ${tex(nO)}`, `A1 ${sg(nO / 0.025, 3)} mol dm⁻³`], `Thiosulfate: ${tex(nT)} mol; iodine: ${tex(nI)} mol; ${O.what}: ${tex(nO)} mol in 0.0250 dm³ = ${sg(nO / 0.025, 3)} mol dm⁻³.`, [{ id: "w", label: "Moles of thiosulfate:", answer: rel(nT), marks: 1 }])]
      };
    }
    if (difficulty === "medium") {
      const X = MN[p.x];
      const cX = p.c >= 0.1 ? p.c / 2 : p.c * 5;
      const nX = (25.0 * cX) / 1000;
      const nMn = nX / X.ratio;
      const cMn = nMn / (p.v / 1000);
      return {
        stem: `25.0 cm\\(^3\\) of a ${sg(cX, 3)} mol dm\\(^{-3}\\) solution of ${X.name}, acidified with dilute sulfuric acid, reacts with ${p.v.toFixed(1)} cm\\(^3\\) of potassium manganate(VII) solution. ${X.eq}.`,
        parts: [
          calc("a", "(a)", "Calculate the concentration of the potassium manganate(VII), in mol dm\\(^{-3}\\). Give your answer to three significant figures.", { label: "Concentration:", answer: rel(cMn), errors: perr(cMn, [[(nX * X.ratio) / (p.v / 1000), `Divide by the ratio: ${X.ratio} ${X.what} per MnO₄⁻.`], [nX / (p.v / 1000), `Use the ratio ${X.ratio} : 1.`]]) }, 3, [`M1 moles ${X.what} = ${tex(nX)}`, `M1 moles MnO₄⁻ = ÷ ${X.ratio} = ${tex(nMn)}`, `A1 ${tex(cMn)} mol dm⁻³`], `${X.what}: ${tex(nX)} mol; MnO₄⁻: ${tex(nMn)} mol in ${(p.v / 1000).toFixed(4)} dm³ = ${tex(cMn)} mol dm⁻³.`, [{ id: "w", label: "Moles of MnO₄⁻:", answer: rel(nMn), marks: 2 }]),
          pickOne("b", "(b)", "Why is no indicator needed?", "MnO₄⁻ is purple and Mn²⁺ is almost colourless, so the first permanent pale pink shows the end point", [["the solution turns colourless at the end point", "It turns from colourless to pale pink."], ["sulfuric acid acts as the indicator", "The manganate(VII) is self-indicating."], ["Fe³⁺ ions are purple", "MnO₄⁻ is the purple species."]], "Manganate(VII) is self-indicating: excess gives a permanent pale pink.")
        ]
      };
    }
    const cMn = p.c >= 0.1 ? p.c / 5 : p.c;
    const nMn = (cMn * p.v) / 1000;
    const nFe25 = nMn * 5;
    const nFe = nFe25 * 10;
    const mFe = nFe * 55.8;
    const mass = Number((mFe / (0.12 + 0.05 * p.k)).toFixed(2));
    const pc = (mFe / mass) * 100;
    return {
      stem: `${mass.toFixed(2)} g of iron tablets is dissolved in dilute sulfuric acid and made up to 250 cm\\(^3\\). 25.0 cm\\(^3\\) portions are titrated with ${sg(cMn, 3)} mol dm\\(^{-3}\\) potassium manganate(VII); the mean titre is ${p.v.toFixed(2)} cm\\(^3\\). MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺. [\\(A_r\\) Fe = 55.8]`,
      parts: [
        calc("a", "(a)", "Calculate the percentage by mass of iron in the tablets. Give your answer to three significant figures.", { label: "Percentage:", answer: rel(pc), errors: perr(pc, [[pc / 10, "Scale up from 25.0 cm³ to 250 cm³ (× 10)."], [pc / 5, "Each MnO₄⁻ reacts with 5 Fe²⁺."]]) }, 4, [`M1 moles MnO₄⁻ = ${tex(nMn)}`, `M1 moles Fe²⁺ in 25.0 cm³ = × 5 = ${tex(nFe25)}`, `M1 in 250 cm³ = × 10 = ${tex(nFe)}; mass = ${sg(mFe, 3)} g`, `A1 ${sg(pc, 3)}%`], `MnO₄⁻: ${tex(nMn)} mol; Fe²⁺: ${tex(nFe25)} mol per portion, ${tex(nFe)} mol in total = ${sg(mFe, 3)} g; ${sg(mFe, 3)} ÷ ${mass.toFixed(2)} × 100 = ${sg(pc, 3)}%.`, [
          { id: "w", label: "Moles of Fe²⁺ in 25.0 cm\\(^3\\):", answer: rel(nFe25), marks: 2 },
          { id: "x", label: "Mass of iron / g:", answer: rel(mFe), marks: 1 }
        ])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RT2 · Indicators and practical points
// ---------------------------------------------------------------------------

const PRACT: Array<[string, string, Array<[string, string]>, string]> = [
  ["Why is starch added only near the end point of an iodine–thiosulfate titration?", "if added too early, a lot of iodine binds to the starch and is released slowly, so the end point is unclear", [["starch reacts with thiosulfate", "Starch is an indicator for iodine."], ["starch is only stable in dilute iodine", "The issue is iodine binding to starch."], ["starch would make the solution too dark to see the burette", "The problem is the iodine–starch complex."]], "A large amount of iodine forms a complex with starch that reacts slowly."],
  ["Starch is used as the indicator when thiosulfate is run into iodine. What colour change marks the end point?", "blue-black to colourless", [["colourless to blue-black", "Thiosulfate removes iodine: the blue-black disappears."], ["yellow to colourless", "That is without starch."], ["colourless to pale pink", "That is manganate(VII)."]], "Starch is blue-black with iodine; it goes colourless when the last iodine is used."],
  ["Why is hydrochloric acid not used to acidify manganate(VII) titrations?", "manganate(VII) oxidises chloride ions to chlorine, so the titre is too large", [["HCl is too weak an acid", "It is a strong acid; the problem is Cl⁻ being oxidised."], ["HCl reacts with Fe²⁺", "The problem is Cl⁻ being oxidised by MnO₄⁻."], ["HCl is coloured", "It is colourless."]], "Cl⁻ would be oxidised, using up extra manganate(VII)."],
  ["Why is dilute sulfuric acid added in excess in a manganate(VII) titration?", "H⁺ is needed for MnO₄⁻ to be reduced to Mn²⁺; too little gives brown MnO₂", [["to act as the indicator", "Manganate(VII) is self-indicating."], ["to stop iron(II) being oxidised by the air", "It's needed for the redox reaction itself."], ["to dissolve the manganate(VII)", "It is soluble in water."]], "Without enough acid, brown MnO₂ forms instead of Mn²⁺."],
  ["What is the colour at the end point of a manganate(VII) titration?", "the first permanent pale pink", [["colourless", "Excess MnO₄⁻ gives pink."], ["dark purple", "Only a slight excess is present: pale pink."], ["brown", "That would show too little acid (MnO₂)."]], "One drop of excess MnO₄⁻ turns the solution pale pink."],
  ["Which is a disadvantage of potassium manganate(VII) as a titrant?", "its solution is not a primary standard and must be standardised", [["it needs an indicator", "It is self-indicating."], ["it cannot be used with acids", "It needs acid."], ["it is a weak oxidising agent", "It is a strong oxidising agent."]], "KMnO₄ isn't pure enough and decomposes slowly, so its concentration is found by titration."]
];

type RT2 = { a: number; b: number; t: number; u: number };

export const rt2: Pattern<RT2> = {
  pick(rng) {
    return { a: rng.int(0, PRACT.length - 1), b: rng.int(0, PRACT.length - 1), t: rng.int(150, 300) / 10, u: rng.pick([0.05, 0.1]) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p, difficulty): QuestionContent {
    const q = (id: string, label: string, i: number) => pickOne(id, label, PRACT[i][0], PRACT[i][1], PRACT[i][2], PRACT[i][3]);
    if (difficulty !== "hard") return { stem: "This question is about redox titrations.", parts: [q("a", "(a)", p.a), q("b", "(b)", p.b)] };
    const pu = ((2 * p.u) / p.t) * 100;
    return {
      stem: `A burette reads to ±${p.u.toFixed(2)} cm\\(^3\\). A titre of ${p.t.toFixed(2)} cm\\(^3\\) is found from two readings.`,
      parts: [
        calc("a", "(a)", "Calculate the percentage uncertainty in the titre, to two significant figures.", { label: "Uncertainty / %:", answer: { ...plain(pu), accuracy: { kind: "range", min: pu * 0.97, max: pu * 1.03 } }, errors: perr(pu, [[pu / 2, "Two readings: the uncertainty is 2 × the reading uncertainty."]]) }, 1, [`B1 ${sg(pu, 2)}%`], `2 × ${p.u.toFixed(2)} ÷ ${p.t.toFixed(2)} × 100 = ${sg(pu, 2)}%.`),
        pickOne("b", "(b)", "How could the percentage uncertainty in the titre be reduced?", "use a more dilute titrant so the titre is larger", [["repeat the titration more times", "That improves reliability, not the uncertainty of one reading."], ["use a larger burette", "A larger burette usually reads less precisely."], ["read the burette from above", "That causes a parallax error."]], "A larger titre makes the same absolute uncertainty a smaller percentage.")
      ]
    };
  }
};
