// Acid-base titrations (pattern catalogue: content/ial-chemistry/analysis/patterns/acid-base-titrations.md).
// Spec 2F, Unit 2.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, fmt, perr, pickOne, plain, type Pattern, sgf } from "./common";

const s3 = (v: number) => plain(v, 3);
const p3 = (v: number) => v.toPrecision(3);
const near = (v: number, rel: number) => ({ ...plain(v), accuracy: { kind: "range" as const, min: v * (1 - rel), max: v * (1 + rel) } });

type Pair = { acid: string; base: string; aPerB: number; eq: string };
const ONE: Pair[] = [
  { acid: "hydrochloric acid", base: "sodium hydroxide", aPerB: 1, eq: "HCl + NaOH → NaCl + H₂O" },
  { acid: "nitric acid", base: "potassium hydroxide", aPerB: 1, eq: "HNO₃ + KOH → KNO₃ + H₂O" },
  { acid: "ethanoic acid", base: "sodium hydroxide", aPerB: 1, eq: "CH₃COOH + NaOH → CH₃COONa + H₂O" },
  { acid: "hydrochloric acid", base: "potassium hydroxide", aPerB: 1, eq: "HCl + KOH → KCl + H₂O" },
  { acid: "sulfuric acid", base: "sodium carbonate", aPerB: 1, eq: "H₂SO₄ + Na₂CO₃ → Na₂SO₄ + H₂O + CO₂" }
];
const TWO: Array<Pair & { solid: string; Mr: number; solidIsBase: boolean }> = [
  { acid: "hydrochloric acid", base: "sodium carbonate", aPerB: 2, eq: "Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂", solid: "anhydrous sodium carbonate, Na₂CO₃", Mr: 106.0, solidIsBase: true },
  { acid: "sulfuric acid", base: "sodium hydroxide", aPerB: 0.5, eq: "H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O", solid: "sodium hydroxide, NaOH", Mr: 40.0, solidIsBase: true },
  { acid: "sulfuric acid", base: "potassium hydroxide", aPerB: 0.5, eq: "H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O", solid: "potassium hydroxide, KOH", Mr: 56.1, solidIsBase: true },
  { acid: "hydrochloric acid", base: "potassium carbonate", aPerB: 2, eq: "K₂CO₃ + 2HCl → 2KCl + H₂O + CO₂", solid: "anhydrous potassium carbonate, K₂CO₃", Mr: 138.2, solidIsBase: true },
  { acid: "hydrochloric acid", base: "calcium hydroxide", aPerB: 2, eq: "Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O", solid: "calcium hydroxide, Ca(OH)₂", Mr: 74.1, solidIsBase: true }
];
const BACK: Array<{ name: string; f: string; Mr: number; eq: string }> = [
  { name: "calcium carbonate", f: "CaCO₃", Mr: 100.1, eq: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂" },
  { name: "magnesium carbonate", f: "MgCO₃", Mr: 84.3, eq: "MgCO₃ + 2HCl → MgCl₂ + H₂O + CO₂" },
  { name: "magnesium oxide", f: "MgO", Mr: 40.3, eq: "MgO + 2HCl → MgCl₂ + H₂O" },
  { name: "calcium oxide", f: "CaO", Mr: 56.1, eq: "CaO + 2HCl → CaCl₂ + H₂O" }
];
const round05 = (v: number) => Math.round(v * 20) / 20;

type AB1 = { pr: number; c: number; t: number; m: number; b: number; purity: number; mass: number; c2: number };

export const ab1: Pattern<AB1> = {
  pick(rng, difficulty) {
    return { pr: rng.int(0, difficulty === "easy" ? ONE.length - 1 : TWO.length - 1), c: rng.pick([0.100, 0.0500, 0.150, 0.200, 0.120]), t: round05(rng.int(1800, 3000) / 100), m: rng.int(0, 2), b: rng.int(0, BACK.length - 1), purity: rng.int(80, 98), mass: rng.int(80, 160) / 100, c2: rng.pick([0.100, 0.200, 0.150]) };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return true;
    const B = BACK[p.b];
    const reacted = (2 * (p.mass * p.purity) / 100) / B.Mr;
    const excess = 0.0500 - reacted;
    const titre = (excess / 10 / p.c2) * 1000;
    return excess > 0 && titre >= 12 && titre <= 45;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const P = ONE[p.pr];
      const nA = (p.t / 1000) * p.c;
      const nB = nA / P.aPerB;
      const conc = nB / 0.025;
      return {
        stem: `25.0 cm\\(^3\\) of ${P.base} solution is titrated with ${p.c.toPrecision(3)} mol dm\\(^{-3}\\) ${P.acid}. The mean titre is ${p.t.toFixed(2)} cm\\(^3\\). ${P.eq}`,
        parts: [calc("a", "(a)", `Calculate the concentration of the ${P.base} solution, in mol dm\\(^{-3}\\). Give your answer to three significant figures.`, { label: "Concentration / mol dm\\(^{-3}\\):", answer: s3(conc), errors: perr(conc, [[nB, "Divide the amount by the volume in dm³ (0.0250 dm³)."], [(p.t * p.c) / 25.0 / 1000, "Convert both volumes consistently."]]) }, 2, [`M1 amount of acid = ${p.t.toFixed(2)} ÷ 1000 × ${p.c.toPrecision(3)} = ${p3(nA)} mol`, `A1 ${p3(nA)} ÷ 0.0250 = ${sgf(conc, 3)} mol dm⁻³`], `Amount of acid = ${p3(nA)} mol = amount of ${P.base} (1 : 1). Concentration = ${p3(nB)} ÷ 0.0250 = ${sgf(conc, 3)} mol dm⁻³.`, [{ id: "w", label: "Amount of acid / mol:", answer: s3(nA), marks: 1 }])]
      };
    }
    if (difficulty === "medium") {
      const P = TWO[p.pr];
      const nA = (p.t / 1000) * p.c;
      const nB = nA / P.aPerB;
      const nTot = nB * 10;
      const mass = nTot * P.Mr;
      const ratio = P.aPerB === 2 ? "1 : 2, so divide by 2" : "2 : 1, so multiply by 2";
      return {
        stem: `A sample of ${P.solid}, is dissolved in water and made up to 250.0 cm\\(^3\\) in a volumetric flask. 25.0 cm\\(^3\\) portions are titrated with ${p.c.toPrecision(3)} mol dm\\(^{-3}\\) ${P.acid}; the mean titre is ${p.t.toFixed(2)} cm\\(^3\\). ${P.eq} [\\(M_r\\) = ${P.Mr.toFixed(1)}]`,
        parts: [calc("a", "(a)", "Calculate the mass of the sample, in g. Give your answer to three significant figures.", { label: "Mass / g:", answer: s3(mass), errors: perr(mass, [[mass / 10, "The 25.0 cm³ portion is a tenth of the 250.0 cm³ solution: multiply by 10."], [nA * 10 * P.Mr, `Use the ratio from the equation (${ratio}).`], [nA * P.aPerB * 10 * P.Mr, "The ratio is the other way round."]]) }, 4, [`M1 amount of acid = ${p3(nA)} mol`, `M1 amount of base in 25.0 cm³ = ${p3(nB)} mol (ratio)`, `M1 in 250.0 cm³ = ${p3(nTot)} mol`, `A1 mass = ${p3(nTot)} × ${P.Mr.toFixed(1)} = ${sgf(mass, 3)} g`], `Amount of acid = ${p.t.toFixed(2)} ÷ 1000 × ${p.c.toPrecision(3)} = ${p3(nA)} mol. Ratio ${ratio}: ${p3(nB)} mol of base in 25.0 cm³, so ${p3(nTot)} mol in 250.0 cm³. Mass = ${p3(nTot)} × ${P.Mr.toFixed(1)} = ${sgf(mass, 3)} g.`, [{ id: "w", label: "Amount of acid / mol:", answer: s3(nA), marks: 1 }, { id: "x", label: "Amount of base in 25.0 cm³ / mol:", answer: s3(nB), marks: 1 }, { id: "y", label: "Amount of base in 250.0 cm³ / mol:", answer: s3(nTot), marks: 1 }])]
      };
    }
    const B = BACK[p.b];
    const reacted0 = (2 * (p.mass * p.purity) / 100) / B.Mr;
    const titre = round05(((0.05 - reacted0) / 10 / p.c2) * 1000);
    const excess25 = (titre / 1000) * p.c2;
    const excess = excess25 * 10;
    const reacted = 0.0500 - excess;
    const nB = reacted / 2;
    const pct = ((nB * B.Mr) / p.mass) * 100;
    return {
      stem: `${p.mass.toFixed(2)} g of impure ${B.name}, ${B.f}, is added to 50.0 cm\\(^3\\) of 1.00 mol dm\\(^{-3}\\) hydrochloric acid (an excess). ${B.eq} The solution is made up to 250.0 cm\\(^3\\). 25.0 cm\\(^3\\) of it needs ${titre.toFixed(2)} cm\\(^3\\) of ${p.c2.toPrecision(3)} mol dm\\(^{-3}\\) sodium hydroxide to neutralise the excess acid. The impurities don't react. [\\(M_r\\)(${B.f}) = ${B.Mr.toFixed(1)}]`,
      parts: [calc("a", "(a)", `Calculate the percentage by mass of ${B.f} in the sample. Give your answer to three significant figures.`, { label: "Percentage / %:", answer: near(pct, 0.01), errors: perr(pct, [[((0.05 - excess25) / 2 * B.Mr / p.mass) * 100, "The titration used 25.0 cm³ of 250.0 cm³: multiply the excess by 10."], [((reacted * B.Mr) / p.mass) * 100, "Two moles of HCl react with one mole of the base: divide by 2."], [((0.05 / 2) * B.Mr / p.mass) * 100, "Only the acid that reacted counts: subtract the excess from the total."]]) }, 5, [`M1 excess HCl in 25.0 cm³ = ${titre.toFixed(2)} ÷ 1000 × ${p.c2.toPrecision(3)} = ${p3(excess25)} mol`, `M1 excess in 250.0 cm³ = ${p3(excess)} mol`, `M1 HCl reacted = 0.0500 − ${p3(excess)} = ${p3(reacted)} mol`, `M1 ${B.f} = ${p3(nB)} mol, mass = ${sgf(nB * B.Mr, 3)} g`, `A1 ${sgf(pct, 3)} %`], `Total HCl = 0.0500 mol. Excess: ${p3(excess25)} mol in 25.0 cm³, so ${p3(excess)} mol in all. Reacted = ${p3(reacted)} mol, so ${B.f} = ${p3(nB)} mol = ${sgf(nB * B.Mr, 3)} g. Purity = ${sgf(nB * B.Mr, 3)} ÷ ${p.mass.toFixed(2)} × 100 = ${sgf(pct, 3)} %.`, [{ id: "w", label: "Excess HCl in 25.0 cm³ / mol:", answer: s3(excess25), marks: 1 }, { id: "x", label: "HCl that reacted / mol:", answer: near(reacted, 0.01), marks: 2 }, { id: "y", label: `Mass of ${B.f} / g:`, answer: near(nB * B.Mr, 0.01), marks: 1 }])]
    };
  }
};

// ---------------------------------------------------------------------------
// AB2 · Indicators, uncertainty, accuracy and precision
// ---------------------------------------------------------------------------

const ENDS: Array<[string, string, string]> = [
  ["methyl orange", "acid is added from the burette to an alkali", "yellow to orange"],
  ["methyl orange", "alkali is added from the burette to an acid", "red to orange"],
  ["phenolphthalein", "alkali is added from the burette to an acid", "colourless to pink"],
  ["phenolphthalein", "acid is added from the burette to an alkali", "pink to colourless"]
];
const COLOURS = ["yellow to orange", "red to orange", "colourless to pink", "pink to colourless", "orange to yellow", "pink to red"];
const KIT: Array<() => QuestionPart> = [
  () => pickOne("b", "(b)", "Which apparatus measures exactly 25.0 cm³ of solution into the conical flask?", "a pipette", [["a measuring cylinder", "Not precise enough for titrations."], ["a burette", "The burette delivers the titrant."], ["a beaker", "Beakers aren't for measuring volumes."]], "A (bulb) pipette, with a filler, delivers 25.0 cm³ precisely."),
  () => pickOne("b", "(b)", "Why is the burette rinsed with the solution it will contain, rather than with water?", "water left in it would dilute the solution", [["to remove any air bubbles", "Air bubbles are removed by running some solution through the tap."], ["to make the reading easier to see", "Rinsing doesn't change visibility."], ["to warm the burette", "Temperature isn't the reason."]], "Any water left inside would dilute the titrant and change its concentration."),
  () => pickOne("b", "(b)", "Why is the conical flask swirled during the titration?", "to mix the solutions so they react fully", [["to make the indicator change colour faster", "Mixing ensures the reaction, not the indicator itself."], ["to remove air bubbles", "Swirling mixes the reactants."], ["to cool the mixture", "Swirling is for mixing."]], "Swirling mixes the titrant with the solution so the end-point is seen sharply."),
  () => pickOne("b", "(b)", "Which titres should be used to work out the mean titre?", "concordant titres, within 0.10 cm³ of each other", [["all of them, including the rough titre", "The rough titre is only a guide."], ["the largest and smallest", "Use concordant results only."], ["only the first accurate titre", "Use all concordant titres."]], "Average the concordant titres (within 0.10 cm³); ignore the rough titre and outliers."),
  () => pickOne("b", "(b)", "What is a primary standard?", "a pure, stable solid of known Mr used to make a solution of accurately known concentration", [["any solution with a concentration of 1.00 mol dm⁻³", "Concentration alone doesn't make it a standard."], ["the indicator used in a titration", "Indicators show the end-point."], ["a solid that absorbs water from the air", "A primary standard must not absorb water."]], "A primary standard is pure, stable (not hygroscopic, doesn't react with air) and has a known Mr, so its solution's concentration is accurately known.")
];
const GLASS: Array<[string, number, number]> = [["pipette (25.0 cm³)", 0.06, 25.0], ["volumetric flask (250.0 cm³)", 0.2, 250.0], ["pipette (10.0 cm³)", 0.04, 10.0], ["volumetric flask (100.0 cm³)", 0.15, 100.0]];

type AB2 = { e: number; k: number; t: number; g: number; true_: number; order: number[]; v: number };

export const ab2: Pattern<AB2> = {
  pick(rng) {
    return { e: rng.int(0, ENDS.length - 1), k: rng.int(0, KIT.length - 1), t: round05(rng.int(1500, 3500) / 100), g: rng.int(0, GLASS.length - 1), true_: round05(rng.int(2000, 3000) / 100), order: rng.shuffle([0, 1, 2, 3]), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [ind, how, change] = ENDS[p.e];
      return { stem: `In a titration, ${how}, with ${ind} as the indicator.`, parts: [pickOne("a", "(a)", "What is the colour change at the end-point?", change, COLOURS.filter((c) => c !== change).slice(0, 3).map((c) => [c, `${ind[0].toUpperCase() + ind.slice(1)}: ${ind === "methyl orange" ? "red in acid, yellow in alkali, orange at the end-point" : "colourless in acid, pink in alkali"}.`] as [string, string]), `${ind[0].toUpperCase() + ind.slice(1)} goes from ${change} at the end-point.`), KIT[p.k]()] };
    }
    if (difficulty === "medium") {
      const pct = (0.1 / p.t) * 100;
      const [g, u, vol] = GLASS[p.g];
      const gp = (u / vol) * 100;
      const start = round05(p.t > 25 ? 1.0 : 0.5 + (p.t * 10) % 1 / 10);
      return {
        stem: `A burette reads ${start.toFixed(2)} cm\\(^3\\) at the start and ${(start + p.t).toFixed(2)} cm\\(^3\\) at the end of a titration. Each burette reading has an uncertainty of ±0.05 cm\\(^3\\).`,
        parts: [
          calc("a", "(a)", "Calculate the percentage uncertainty in the titre. Give your answer to two significant figures.", { label: "Uncertainty / %:", answer: plain(pct, 2), errors: perr(pct, [[pct / 2, "The titre comes from two readings, so its uncertainty is ±0.10 cm³."]]) }, 2, [`M1 titre ${p.t.toFixed(2)} cm³ with uncertainty ±0.10 cm³ (two readings)`, `A1 0.10 ÷ ${p.t.toFixed(2)} × 100 = ${sgf(pct, 2)} %`], `Titre = ${p.t.toFixed(2)} cm³. Two readings, each ±0.05, so ±0.10 cm³. Percentage uncertainty = 0.10 ÷ ${p.t.toFixed(2)} × 100 = ${sgf(pct, 2)} %.`, [{ id: "w", label: "Uncertainty in the titre / cm³:", answer: plain(0.1), marks: 1 }]),
          calc("b", "(b)", `A ${g} has an uncertainty of ±${u} cm\\(^3\\). Calculate its percentage uncertainty. Give your answer to two significant figures.`, { label: "Uncertainty / %:", answer: plain(gp, 2), errors: perr(gp, [[2 * gp, "A single measurement: don't double the uncertainty."]]) }, 1, [`B1 ${u} ÷ ${vol.toFixed(1)} × 100 = ${sgf(gp, 2)} %`], `${u} ÷ ${vol.toFixed(1)} × 100 = ${sgf(gp, 2)} %.`)
        ]
      };
    }
    const T = p.true_;
    const sets = [
      [T - 0.05, T, T + 0.05],
      [T + 0.6, T + 0.65, T + 0.6],
      [T - 0.4, T + 0.45, T - 0.05],
      [T + 0.8, T + 0.2, T + 1.3]
    ].map((s) => s.map(round05));
    const names = ["A", "B", "C", "D"];
    const label = (k: number) => names[p.order.indexOf(k)];
    const table = [0, 1, 2, 3].map((i) => `Set ${names[i]}: ${sets[p.order[i]].map((x) => x.toFixed(2)).join(", ")}`).join("; ");
    const opts = (right: number, fb: Record<number, string>) => [0, 1, 2, 3].filter((k) => k !== right).map((k) => [`set ${label(k)}`, fb[k]] as [string, string]);
    const fb: Record<number, string> = { 0: "This set is both accurate and precise.", 1: "Close together (precise) but all far from the true value (not accurate).", 2: "The mean is close to the true value, but the results are spread out.", 3: "Spread out and far from the true value: neither." };
    return {
      stem: `The true titre is ${T.toFixed(2)} cm\\(^3\\). Four students obtain these titres, in cm\\(^3\\): ${table}.`,
      parts: [
        pickOne("a", "(a)", "Which set is precise but not accurate?", `set ${label(1)}`, opts(1, fb), `Set ${label(1)}: the values agree closely (precise) but their mean is ${(T + 0.62).toFixed(2)}, well above the true value.`),
        pickOne("b", "(b)", "Which set is accurate but not precise?", `set ${label(2)}`, opts(2, fb), `Set ${label(2)}: the mean is ${T.toFixed(2)}, the true value, but the results are spread out.`),
        p.v === 0
          ? pickOne("c", "(c)", "How could the percentage uncertainty in a titre be reduced?", "use a more concentrated sample so the titre is larger, or a burette with a smaller uncertainty", [["repeat the titration and take the mean", "That improves reliability, but each titre still has ±0.10 cm³ uncertainty."], ["use a larger conical flask", "The flask doesn't affect the measurement."], ["add more indicator", "More indicator doesn't change the measurement uncertainty."]], "Percentage uncertainty = uncertainty ÷ titre × 100: a larger titre (or a more precise burette) reduces it.")
          : KIT[p.k]()
      ].map((x, i) => ({ ...x, id: ["a", "b", "c"][i], label: ["(a)", "(b)", "(c)"][i] }))
    };
  }
};
