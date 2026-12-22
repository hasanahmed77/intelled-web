// Energetics (pattern catalogue: content/chemistry/analysis/patterns/energetics.md). Spec 3A (both papers)
// and 3B (C statements: energy level diagrams and bond energies, Paper 2 only). Q = mcΔT with
// c = 4.2 J/g/°C, as Pearson's papers give it.
// Not asked: drawing energy level and reaction profile diagrams (M-9); their features are asked in words.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, choice, explain, fmt, pickOne, plain, s3, sig, tickOne, type Pattern, type Point } from "./common";
import { mr, near, relMass } from "./moles-and-reacting-masses";

// ---------------------------------------------------------------------------
// EN1 · Exothermic and endothermic
// ---------------------------------------------------------------------------

const CHANGES: Array<[string, "exothermic" | "endothermic"]> = [
  ["Methane burns in air.", "exothermic"],
  ["Dilute hydrochloric acid neutralises sodium hydroxide solution.", "exothermic"],
  ["Calcium carbonate is decomposed by heating.", "endothermic"],
  ["Ammonium nitrate dissolves in water and the temperature falls.", "endothermic"],
  ["Magnesium reacts with dilute sulfuric acid.", "exothermic"],
  ["Ice melts.", "endothermic"],
  ["Steam condenses to water.", "exothermic"],
  ["Citric acid reacts with sodium hydrogencarbonate and the temperature falls.", "endothermic"],
  ["Sodium reacts with water.", "exothermic"],
  ["Copper(II) carbonate is decomposed by heating.", "endothermic"]
];

export const EXO_BONDS: Point[] = [
  {
    id: "energy",
    text: "Breaking bonds takes in energy and making bonds gives out energy",
    accept: [["break*", "take* in|taken in|absorb*|needs energy|need energy|needed|requir*|endothermic|put in|uses energy|uses up energy", "making bonds|making the bonds|making new bonds|making them|bond making|bonds are made|bonds made|bonds form|bonds are formed|forming bonds|forming the bonds|forming new bonds|forming them|bond forming|bond formation|formation of bonds|formation of the bonds|form bonds|form new bonds|new bonds|bonds in the products", "release*|give* out|given out|exothermic"]],
    reject: [["breaking bonds releases|bond breaking releases|breaking bonds gives out|bond breaking gives out|breaking bonds is exothermic|making bonds takes in|making bonds absorbs|forming bonds takes in|forming bonds absorbs|bond making is endothermic|making bonds is endothermic"]]
  },
  {
    id: "more",
    text: "More energy is given out making the bonds in the products than is taken in breaking the bonds in the reactants",
    accept: [["more energy|more heat|greater energy|more is released|more is given out", "releas*|given out|give* out|produc*", "making bonds|making the bonds|making new bonds|making them|bond making|bonds are made|bonds made|bonds form|bonds are formed|forming bonds|forming the bonds|forming new bonds|forming them|bond forming|bond formation|formation of bonds|formation of the bonds|form bonds|form new bonds|new bonds|bonds in the products"]],
    reject: [["more energy is needed to break|more energy to break|more energy needed to break|more energy is taken in|more energy is absorbed|more energy is used to break|more energy is required to break|less energy is released|less energy is given out|more energy breaking"]]
  }
];

type EN1 = { rows: number[]; t: number[]; v: number };

export const en1: Pattern<EN1> = {
  pick(rng) {
    const all = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    return { rows: all.slice(0, 4), t: [rng.int(16, 24), rng.int(3, 15)], v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Tick one box in each row to show whether each change is exothermic or endothermic.", ["exothermic", "endothermic"], p.rows.map((k) => CHANGES[k]), 2, "Exothermic changes give out heat energy to the surroundings (the temperature rises); endothermic changes take it in (the temperature falls). Burning, neutralisation and most metal–acid reactions are exothermic; thermal decomposition and melting are endothermic.");
    const start = p.t[0];
    const up = p.v === 0;
    const end = up ? start + p.t[1] : start - Math.min(p.t[1], 12);
    const temp = pickOne("b", "(b)", `A student mixes two solutions. The temperature changes from ${start} °C to ${end} °C. Which word describes this reaction?`, up ? "exothermic" : "endothermic", [[up ? "endothermic" : "exothermic", up ? "The temperature rose, so heat energy was given out: exothermic." : "The temperature fell, so heat energy was taken in: endothermic."], ["neutral", "Reactions are exothermic (give out heat) or endothermic (take in heat)."]], up ? "The temperature rose, so the reaction gave out heat energy to the surroundings: it is exothermic." : "The temperature fell, so the reaction took in heat energy from the surroundings: it is endothermic.");
    const sign = pickOne("c", "(c)", `What is the sign of ΔH for an ${up ? "exothermic" : "endothermic"} reaction?`, up ? "negative" : "positive", [[up ? "positive" : "negative", up ? "Exothermic reactions lose energy to the surroundings, so ΔH is negative." : "Endothermic reactions gain energy from the surroundings, so ΔH is positive."], ["zero", "ΔH is zero only if no heat energy is transferred."]], up ? "Energy is given out, so the products have less energy than the reactants: ΔH is negative." : "Energy is taken in, so the products have more energy than the reactants: ΔH is positive.");
    if (difficulty === "easy") return { stem: "This question is about energy changes in reactions.", parts: [table, temp] };
    if (difficulty === "medium") return { stem: "This question is about energy changes in reactions.", parts: [table, temp, sign] };
    return {
      stem: "This question is about energy changes in reactions.",
      parts: [
        { ...temp, id: "a", label: "(a)" },
        { ...sign, id: "b", label: "(b)" },
        explain("c", "(c)", "Explain, in terms of bond breaking and bond making, why a reaction is exothermic.", EXO_BONDS, 2, "Breaking bonds takes in energy and making bonds gives out energy. In an exothermic reaction more energy is given out making the bonds in the products than is taken in breaking the bonds in the reactants.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EN2 · Calorimetry and ΔH
// ---------------------------------------------------------------------------

const FUELS = [["methanol", "CH3OH"], ["ethanol", "C2H5OH"], ["propanol", "C3H7OH"], ["butanol", "C4H9OH"], ["pentanol", "C5H11OH"], ["hexane", "C6H14"]] as const;

const IMPROVE: Point[] = [
  { id: "lost", text: "Heat energy is lost to the surroundings", accept: [["heat|energy", "lost|loss|escap*|surroundings|air"]] },
  { id: "insulate", text: "Insulate the beaker or calorimeter (use a lid, a draught shield, or put the flame closer)", accept: [["insulat*|lid|cover|draught|shield|closer|nearer|polystyrene"]] },
  { id: "incomplete", text: "Incomplete combustion of the fuel (soot on the beaker)", accept: [["incomplete|soot|not enough oxygen|limited oxygen"]] },
  { id: "evaporate", text: "Some fuel evaporates from the wick before it is weighed again", accept: [["evaporat*", "fuel|alcohol|wick"]] }
];

type EN2 = { f: number; m: number; dt: number; burn: number; v: number; s: number };

export const en2: Pattern<EN2> = {
  pick(rng) {
    return { f: rng.int(0, FUELS.length - 1), m: rng.pick([50, 100, 150, 200, 250]), dt: rng.int(80, 450), burn: rng.int(18, 80), v: rng.int(0, 1), s: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const [name, f] = FUELS[p.f];
    const dT = p.dt / 10;
    const Q = p.m * 4.2 * dT;
    const qPart = calc(
      "a",
      "(a)",
      `Work out how much heat energy the water gained, in J. (Q = mcΔT; c for water = 4.2 J/g/°C)`,
      { label: "Q (J):", answer: { ...plain(Q), ...(sig(Q, 2) !== Q ? { alternatives: [sig(Q, 2)] } : {}) }, errors: [{ match: plain(4.2 * dT), feedback: "Use the mass of the water, in grams, for m." }, { match: plain(p.m * dT), feedback: "Multiply by c = 4.2 J/g/°C as well." }] },
      2,
      [`M1 ${p.m} × 4.2 × ${fmt(dT)}`, `M2 ${fmt(Q)} J`, `Allow ${fmt(sig(Q, 2))} J.`],
      `Q = mcΔT = ${p.m} × 4.2 × ${fmt(dT)} = ${fmt(Q)} J.`
    );
    if (difficulty === "easy") {
      const start = p.s + 17;
      return {
        stem: `A student heats ${p.m} cm³ of water (${p.m} g) with a ${name} burner. The temperature of the water rises from ${start}.0 °C to ${fmt(start + dT)} °C.`,
        parts: [
          calc("a", "(a)", "Calculate the temperature rise.", { label: "Temperature rise (°C):", answer: plain(dT) }, 1, [`B1 ${fmt(dT)} °C`], `${fmt(start + dT)} − ${start}.0 = ${fmt(dT)} °C.`),
          { ...qPart, id: "b", label: "(b)", stem: `Work out how much heat energy the water gained, in J. (Q = mcΔT; c for water = 4.2 J/g/°C)` },
          pickOne("c", "(c)", "Is the combustion of the fuel exothermic or endothermic?", "exothermic", [["endothermic", "Burning gives out heat energy: the water got hotter."]], "Combustion gives out heat energy, so it is exothermic.")
        ]
      };
    }
    const mass = p.burn / 100;
    const n = mass / mr(f);
    const dH = Q / 1000 / n;
    const dHPart = calc(
      "b",
      "(b)",
      `The burner lost ${fmt(mass)} g of ${name}. Work out ΔH, in kJ per mole of ${name} burned, giving its sign. [${relMass(f)}]`,
      {
        label: "ΔH (kJ/mol):",
        answer: plain(-dH, 3),
        errors: [
          { match: plain(dH, 3), feedback: "Combustion is exothermic, so ΔH is negative." },
          { match: plain(-Q / n, 3), feedback: "Change Q from J to kJ (÷ 1000) before dividing by the moles." },
          { match: plain(-Q / 1000 / mass, 3), feedback: "Divide by the amount in moles (mass ÷ \\(M_r\\)), not by the mass." }
        ]
      },
      4,
      [`M1 moles = ${fmt(mass)} ÷ ${fmt(mr(f))} = ${s3(n)}`, `M2 Q in kJ = ${fmt(Q / 1000)}`, `M3 ${fmt(Q / 1000)} ÷ ${s3(n)} = ${s3(dH)}`, `A1 −${s3(dH)} kJ/mol (negative sign needed)`, "Allow ecf from (a)."],
      `Moles of ${name} = ${fmt(mass)} ÷ ${fmt(mr(f))} = ${s3(n)} mol. Q = ${fmt(Q / 1000)} kJ. ΔH = −${fmt(Q / 1000)} ÷ ${s3(n)} = −${s3(dH)} kJ/mol (negative because heat is given out).`,
      [
        { id: "n", label: "Moles of fuel:", answer: near(n), marks: 1 },
        { id: "k", label: "Q in kJ:", answer: near(Q / 1000), marks: 1 },
        { id: "d", label: "Energy per mole without the sign (kJ):", answer: near(dH), marks: 1 }
      ]
    );
    const stem = `A student uses a ${name} burner to heat ${p.m} g of water in a copper can. The temperature of the water rises by ${fmt(dT)} °C.`;
    if (difficulty === "medium") return { stem, parts: [qPart, dHPart] };
    return {
      stem,
      parts: [
        qPart,
        dHPart,
        explain("c", "(c)", `The value of ΔH from this experiment is less exothermic than the data book value. Give two reasons, or one reason and an improvement.`, IMPROVE, 2, "Heat is lost to the surroundings (insulate the can, use a lid and a draught shield) and the fuel may burn incompletely; some fuel can also evaporate from the wick.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EN3 · Bond energies and energy level diagrams (C, Paper 2)
// ---------------------------------------------------------------------------

const BOND: Record<string, number> = { "H–H": 436, "O=O": 498, "O–H": 464, "C–H": 413, "C=O": 805, "Cl–Cl": 243, "H–Cl": 432, "N≡N": 945, "N–H": 391, "C–C": 347, "C=C": 612, "Br–Br": 193, "C–Br": 290, "H–Br": 366, "C–Cl": 346 };

type BondReaction = { words: string; eq: string; broken: Array<[string, number]>; made: Array<[string, number]> };
const BREACT: BondReaction[] = [
  { words: "Hydrogen reacts with chlorine.", eq: "\\(\\mathrm{H–H + Cl–Cl \\rightarrow 2H–Cl}\\)", broken: [["H–H", 1], ["Cl–Cl", 1]], made: [["H–Cl", 2]] },
  { words: "Hydrogen burns in oxygen.", eq: "\\(\\mathrm{2H–H + O{=}O \\rightarrow 2H–O–H}\\)", broken: [["H–H", 2], ["O=O", 1]], made: [["O–H", 4]] },
  { words: "Nitrogen reacts with hydrogen to make ammonia.", eq: "\\(\\mathrm{N{\\equiv}N + 3H–H \\rightarrow 2NH_{3}}\\) (each ammonia molecule has three N–H bonds)", broken: [["N≡N", 1], ["H–H", 3]], made: [["N–H", 6]] },
  { words: "Methane burns in oxygen.", eq: "\\(\\mathrm{CH_{4} + 2O{=}O \\rightarrow O{=}C{=}O + 2H–O–H}\\) (methane has four C–H bonds)", broken: [["C–H", 4], ["O=O", 2]], made: [["C=O", 2], ["O–H", 4]] },
  { words: "Hydrogen reacts with bromine.", eq: "\\(\\mathrm{H–H + Br–Br \\rightarrow 2H–Br}\\)", broken: [["H–H", 1], ["Br–Br", 1]], made: [["H–Br", 2]] },
  { words: "Ethene reacts with hydrogen to make ethane.", eq: "\\(\\mathrm{CH_{2}{=}CH_{2} + H–H \\rightarrow CH_{3}–CH_{3}}\\)", broken: [["C=C", 1], ["H–H", 1]], made: [["C–C", 1], ["C–H", 2]] },
  { words: "Ethene reacts with bromine.", eq: "\\(\\mathrm{CH_{2}{=}CH_{2} + Br–Br \\rightarrow CH_{2}Br–CH_{2}Br}\\)", broken: [["C=C", 1], ["Br–Br", 1]], made: [["C–C", 1], ["C–Br", 2]] }
];

const sumBonds = (list: Array<[string, number]>) => list.reduce((s, [b, k]) => s + BOND[b] * k, 0);
const bondWords = (list: Array<[string, number]>) => list.map(([b, k]) => (k === 1 ? `${BOND[b]}` : `${k} × ${BOND[b]}`)).join(" + ");

type EN3 = { r: number; v: number };

export const en3: Pattern<EN3> = {
  pick(rng) {
    return { r: rng.int(0, BREACT.length - 1), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const R = BREACT[p.r];
    const inE = sumBonds(R.broken);
    const outE = sumBonds(R.made);
    const dH = inE - outE;
    const bonds = [...new Set([...R.broken, ...R.made].map(([b]) => b))];
    const table = `Bond energies (kJ/mol): ${bonds.map((b) => `${b} ${BOND[b]}`).join("; ")}.`;
    const calcPart = calc(
      "a",
      "(a)",
      `Use the bond energies to calculate the enthalpy change, ΔH, for the reaction, in kJ/mol. Include a sign in your answer.`,
      { label: "ΔH (kJ/mol):", answer: plain(dH), errors: [{ match: plain(-dH), feedback: "ΔH = energy to break bonds − energy released making bonds. Check the sign." }].filter(() => dH !== 0) },
      3,
      [`M1 bonds broken = ${bondWords(R.broken)} = ${inE}`, `M2 bonds made = ${bondWords(R.made)} = ${outE}`, `M3 ΔH = ${inE} − ${outE} = ${dH > 0 ? "+" : "−"}${Math.abs(dH)} kJ/mol (sign needed)`, "Allow ecf for M3."],
      `Energy in to break bonds = ${bondWords(R.broken)} = ${inE} kJ. Energy out making bonds = ${bondWords(R.made)} = ${outE} kJ. ΔH = ${inE} − ${outE} = ${dH > 0 ? "+" : "−"}${Math.abs(dH)} kJ/mol.`,
      [
        { id: "b", label: "Energy to break bonds (kJ):", answer: plain(inE), marks: 1 },
        { id: "m", label: "Energy released making bonds (kJ):", answer: plain(outE), marks: 1 }
      ]
    );
    const exo = dH < 0;
    const kind = pickOne("b", "(b)", "Is the reaction exothermic or endothermic?", exo ? "exothermic" : "endothermic", [[exo ? "endothermic" : "exothermic", exo ? "ΔH is negative: more energy is released making bonds than is taken in breaking them." : "ΔH is positive: more energy is taken in breaking bonds than is released making them."]], exo ? "ΔH is negative, so the reaction is exothermic." : "ΔH is positive, so the reaction is endothermic.");
    const diagram: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `On an energy level diagram for this reaction, where are the products?`,
      boxes: [{ id: "c", label: "Answer:", answer: choice(exo ? "below-the-reactants" : "above-the-reactants", [{ id: "below-the-reactants", text: "below the reactants", feedback: exo ? undefined : "An endothermic reaction takes in energy, so the products have more energy than the reactants." }, { id: "above-the-reactants", text: "above the reactants", feedback: exo ? "An exothermic reaction gives out energy, so the products have less energy than the reactants." : undefined }, { id: "level-with-the-reactants", text: "level with the reactants", feedback: "The energy change ΔH is the gap between the reactant and product levels." }], true) }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${exo ? "below" : "above"} the reactants`],
      explanation: exo ? "Energy is given out, so the products are at a lower energy level than the reactants." : "Energy is taken in, so the products are at a higher energy level than the reactants."
    };
    const breaking = pickOne("a", "(a)", "Which statement about bonds is correct?", "breaking bonds takes in energy", [["breaking bonds gives out energy", "Energy is needed to pull atoms apart: bond breaking is endothermic."], ["making bonds takes in energy", "Making bonds releases energy: bond making is exothermic."], ["bond breaking and bond making involve no energy change", "Every bond has a bond energy, taken in when it breaks and given out when it forms."]], "Breaking bonds takes in energy (endothermic); making bonds gives out energy (exothermic).");
    if (difficulty === "easy") return { stem: `${R.words} ${R.eq}`, parts: [breaking, { ...diagram, id: "b", label: "(b)", stem: `This reaction is ${exo ? "exothermic" : "endothermic"}. On an energy level diagram for this reaction, where are the products?` }] };
    return { stem: `${R.words} ${R.eq} ${table}`, parts: difficulty === "medium" ? [calcPart, kind] : [calcPart, kind, diagram] };
  }
};
